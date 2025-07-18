const Quiz = require("../models/quiz.model");
const User = require("../models/user.model");
const Result = require("../models/result.model");
const { generateQuestions } = require("../services/ai.service");
const { io } = require("../services/socket.service");

/**
 * @desc Get quiz statistics for the current user
 * @route GET /api/quiz/user-stats
 * @access Private
 */
const getUserQuizStats = async (req, res) => {
  try {
    const userId = req.user.id;

    // Find quizzes created by the user
    const createdQuizzes = await Quiz.find({ creator: userId });

    // Find quizzes participated in by the user
    const participatedQuizzes = await Quiz.find({
      "participants.user": userId,
    });

    // Calculate statistics
    const stats = {
      totalCreated: createdQuizzes.length,
      totalParticipated: participatedQuizzes.length,
      categoriesCreated: [...new Set(createdQuizzes.map((q) => q.category))],
      averageScore: 0,
      totalQuestionsAnswered: 0,
      correctAnswers: 0,
    };

    // Calculate score statistics
    let totalScore = 0;
    let totalQuestions = 0;
    let correctCount = 0;

    participatedQuizzes.forEach((quiz) => {
      const participant = quiz.participants.find(
        (p) => p.user.toString() === userId
      );

      if (participant && participant.score !== undefined) {
        totalScore += participant.score;
        totalQuestions += quiz.questions.length;
        correctCount += Math.round(
          (participant.score / 100) * quiz.questions.length
        );
      }
    });

    if (participatedQuizzes.length > 0) {
      stats.averageScore = totalScore / participatedQuizzes.length;
      stats.totalQuestionsAnswered = totalQuestions;
      stats.correctAnswers = correctCount;
    }

    // Get recent activity (completed quizzes with scores)
    const recentActivity = [];
    
    // Find completed quiz results for the user
    const completedResults = await Result.find({ user: userId, status: 'completed' })
      .populate('quiz', 'title')
      .sort({ completedAt: -1 })
      .limit(5);
      
    // Format recent activity data
    completedResults.forEach(result => {
      if (result.quiz) {
        recentActivity.push({
          quizId: result.quiz._id,
          quizTitle: result.quiz.title,
          score: result.totalScore,
          completedAt: result.completedAt
        });
      }
    });

    res.json({
      success: true,
      data: {
        stats,
        recentActivity
      },
    });
  } catch (error) {
    console.error("Error getting user quiz stats:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

/**
 * @desc Create a new quiz
 * @route POST /api/quiz/create
 * @access Private
 */
const createQuiz = async (req, res) => {
  try {
    const {
      title,
      topicDescription,
      category,
      topicName,
      numberOfQuestions,
      difficulty,
      timePerQuestion,
      scheduledFor,
      isPublic,
    } = req.body;

    // Validate required fields
    if (
      !title ||
      !topicDescription ||
      !category ||
      !topicName ||
      !numberOfQuestions ||
      !difficulty ||
      !timePerQuestion ||
      !scheduledFor
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    // Check if user has created too many quizzes recently (rate limiting)
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const recentQuizCount = await Quiz.countDocuments({
      creator: req.user.id,
      createdAt: { $gte: oneHourAgo },
    });

    if (recentQuizCount >= 5) {
      return res.status(429).json({
        success: false,
        message: "Rate limit exceeded. You can create up to 5 quizzes per hour.",
      });
    }

    // Create a new quiz
    const quiz = new Quiz({
      title,
      topicDescription,
      category,
      topicName,
      creator: req.user.id,
      difficulty,
      totalTimeLimit: timePerQuestion * numberOfQuestions,
      status: "scheduled",
      scheduledFor: new Date(scheduledFor),
      isPublic: isPublic !== undefined ? isPublic : true,
    });

    // Generate a random access code if the quiz is not public
    if (!quiz.isPublic) {
      const accessCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      quiz.accessCode = accessCode;
    }

    // Generate questions using AI service
    try {
      const questions = await generateQuestions(
        topicDescription,
        numberOfQuestions,
        difficulty
      );
      quiz.questions = questions;
    } catch (error) {
      console.error("Error generating questions:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to generate questions. Please try again.",
      });
    }

    // Save the quiz
    await quiz.save();

    // Notify clients about the new quiz
    io.emit("quiz-created", {
      quizId: quiz._id,
      title: quiz.title,
      creator: req.user.username,
      scheduledFor: quiz.scheduledFor,
    });

    res.status(201).json({
      success: true,
      message: "Quiz created successfully",
      data: {
        quizId: quiz._id,
        title: quiz.title,
        scheduledFor: quiz.scheduledFor,
      },
    });
  } catch (error) {
    console.error("Error creating quiz:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

/**
 * @desc Get all scheduled quizzes created by the current user
 * @route GET /api/quiz/my-scheduled-quizzes
 * @access Private
 */
const getMyScheduledQuizzes = async (req, res) => {
  try {
    const userId = req.user.id;

    // Find all scheduled quizzes created by the user
    const quizzes = await Quiz.find({
      creator: userId,
      status: "scheduled"
    })
    .select('_id title topicName questions difficulty totalTimeLimit scheduledFor')
    .sort({ scheduledFor: 1 }); // Sort by scheduled time ascending

    // Format the response data
    const formattedQuizzes = quizzes.map(quiz => ({
      quizId: quiz._id,
      title: quiz.title,
      topicName: quiz.topicName,
      numberOfQuestions: quiz.questions.length,
      difficulty: quiz.difficulty,
      totalTimeLimit: quiz.totalTimeLimit,
      scheduledFor: quiz.scheduledFor
    }));

    res.json({
      success: true,
      data: formattedQuizzes
    });
  } catch (error) {
    console.error("Error getting scheduled quizzes:", error);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

/**
 * @desc Get all completed quizzes that the user has participated in
 * @route GET /api/quiz/my-completed-quizzes
 * @access Private
 */
const getMyCompletedQuizzes = async (req, res) => {
  try {
    const userId = req.user.id;

    // Find all results for the user with status 'completed'
    const results = await Result.find({
      user: userId,
      status: "completed"
    }).populate({
      path: 'quiz',
      select: 'topicName questions difficulty totalTimeLimit scheduledFor status',
      match: { status: 'completed' } // Only include quizzes with 'completed' status
    }).sort({ completedAt: -1 }); // Sort by completion time, newest first

    // Filter out results where quiz is null (might happen if quiz was deleted)
    const validResults = results.filter(result => result.quiz);

    // Format the response data
    const formattedQuizzes = validResults.map(result => ({
      quizId: result.quiz._id,
      topicName: result.quiz.topicName,
      numberOfQuestions: result.quiz.questions.length,
      difficulty: result.quiz.difficulty,
      totalTimeLimit: result.quiz.totalTimeLimit,
      scheduledFor: result.quiz.scheduledFor,
      totalScore: result.totalScore,
      correctAnswers: result.correctAnswers,
      incorrectAnswers: result.incorrectAnswers,
      completedAt: result.completedAt
    }));

    res.json({
      success: true,
      data: formattedQuizzes
    });
  } catch (error) {
    console.error("Error getting completed quizzes:", error);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

/**
 * @desc Join a quiz waiting room
 * @route POST /api/quiz/join
 * @access Private
 */
const joinQuiz = async (req, res) => {
  try {
    const { quizId, accessCode } = req.body;

    if (!quizId) {
      return res.status(400).json({
        success: false,
        message: "Quiz ID is required",
      });
    }

    // Find the quiz
    const quiz = await Quiz.findById(quizId);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found",
      });
    }

    // Check if the quiz requires an access code
    if (!quiz.isPublic) {
      if (!accessCode) {
        return res.status(400).json({
          success: false,
          message: "Access code is required for this quiz",
        });
      }

      if (accessCode !== quiz.accessCode) {
        return res.status(401).json({
          success: false,
          message: "Invalid access code",
        });
      }
    }

    // Check if the quiz has already started or ended
    if (quiz.status !== "scheduled" && quiz.status !== "waiting") {
      return res.status(400).json({
        success: false,
        message: `Cannot join quiz. Status is ${quiz.status}`,
      });
    }

    // Check if the scheduled time is in the future
    const now = new Date();
    const scheduledTime = new Date(quiz.scheduledFor);
    const timeUntilStart = scheduledTime - now;

    // If the quiz is scheduled more than 30 minutes in the future, don't allow joining yet
    if (timeUntilStart > 30 * 60 * 1000) {
      return res.status(400).json({
        success: false,
        message: `Quiz waiting room will open 30 minutes before the scheduled start time`,
        scheduledFor: quiz.scheduledFor,
      });
    }

    // Get user details
    const user = await User.findById(req.user.id).select(
      "username profilePicture"
    );

    // Check if user is already in the participants list
    const existingParticipantIndex = quiz.participants.findIndex(
      (p) => p.user.toString() === req.user.id
    );

    if (existingParticipantIndex !== -1) {
      // Update existing participant's status and joinedAt time
      quiz.participants[existingParticipantIndex].status = "waiting";
      quiz.participants[existingParticipantIndex].joinedAt = new Date();
    } else {
      // Add user to participants
      quiz.participants.push({
        user: req.user.id,
        username: user.username,
        profilePicture: user.profilePicture,
        status: "waiting",
        joinedAt: new Date(),
        score: 0,
        answers: [],
      });
    }

    // If the quiz is scheduled but the waiting room is open, change status to waiting
    if (quiz.status === "scheduled" && timeUntilStart <= 30 * 60 * 1000) {
      quiz.status = "waiting";
    }

    await quiz.save();

    // Notify clients about the new participant
    io.to(`quiz:${quiz._id}`).emit("user-joined", {
      userId: req.user.id,
      username: user.username,
      profilePicture: user.profilePicture,
      status: "waiting",
      joinedAt: new Date(),
    });

    res.json({
      success: true,
      message: "Joined quiz waiting room",
      data: {
        quizId: quiz._id,
        title: quiz.title,
        status: quiz.status,
        scheduledFor: quiz.scheduledFor,
        timeUntilStart: Math.max(0, timeUntilStart),
        participants: quiz.participants.map((p) => ({
          userId: p.user,
          username: p.username,
          profilePicture: p.profilePicture,
          status: p.status,
          joinedAt: p.joinedAt,
        })),
      },
    });
  } catch (error) {
    console.error("Error joining quiz:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

/**
 * @desc Start a quiz manually (admin or creator only)
 * @route POST /api/quiz/start/:id
 * @access Private
 */
const startQuiz = async (req, res) => {
  try {
    const quizId = req.params.id;

    // Find the quiz
    const quiz = await Quiz.findById(quizId);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found",
      });
    }

    // Check if the user is the creator or an admin
    if (
      quiz.creator.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to start this quiz",
      });
    }

    // Check if the quiz can be started
    if (quiz.status !== "waiting") {
      return res.status(400).json({
        success: false,
        message: `Cannot start quiz. Status is ${quiz.status}`,
      });
    }

    // Update quiz status and start time
    quiz.status = "active";
    quiz.startedAt = new Date();
    quiz.currentQuestionIndex = 0;

    // Update participant status to active
    quiz.participants.forEach((participant) => {
      if (participant.status === "waiting") {
        participant.status = "active";
      }
    });

    await quiz.save();

    // Notify clients that the quiz has started
    io.to(`quiz:${quiz._id}`).emit("quiz-started", {
      quizId: quiz._id,
      startedAt: quiz.startedAt,
      currentQuestionIndex: quiz.currentQuestionIndex,
    });

    res.json({
      success: true,
      message: "Quiz started successfully",
      data: {
        quizId: quiz._id,
        status: quiz.status,
        startedAt: quiz.startedAt,
        currentQuestionIndex: quiz.currentQuestionIndex,
      },
    });
  } catch (error) {
    console.error("Error starting quiz:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

/**
 * @desc Submit an answer to a quiz question
 * @route POST /api/quiz/submit-answer
 * @access Private
 */
const submitAnswer = async (req, res) => {
  try {
    const { quizId, questionIndex, selectedOption } = req.body;

    if (!quizId || questionIndex === undefined || selectedOption === undefined) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    // Find the quiz
    const quiz = await Quiz.findById(quizId);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found",
      });
    }

    // Check if the quiz is active
    if (quiz.status !== "active") {
      return res.status(400).json({
        success: false,
        message: `Cannot submit answer. Quiz status is ${quiz.status}`,
      });
    }

    // Check if the question index is valid
    if (questionIndex < 0 || questionIndex >= quiz.questions.length) {
      return res.status(400).json({
        success: false,
        message: "Invalid question index",
      });
    }

    // Find the participant
    const participantIndex = quiz.participants.findIndex(
      (p) => p.user.toString() === req.user.id
    );

    if (participantIndex === -1) {
      return res.status(400).json({
        success: false,
        message: "You are not a participant in this quiz",
      });
    }

    // Check if the participant has already answered this question
    const existingAnswerIndex = quiz.participants[participantIndex].answers.findIndex(
      (a) => a.questionIndex === questionIndex
    );

    if (existingAnswerIndex !== -1) {
      return res.status(400).json({
        success: false,
        message: "You have already answered this question",
      });
    }

    // Get the question and check if the answer is correct
    const question = quiz.questions[questionIndex];
    const isCorrect = selectedOption === question.correctOption;

    // Add the answer to the participant's answers
    quiz.participants[participantIndex].answers.push({
      questionIndex,
      selectedOption,
      isCorrect,
      answeredAt: new Date(),
    });

    // Update the participant's score
    const totalQuestions = quiz.questions.length;
    const correctAnswers = quiz.participants[participantIndex].answers.filter(
      (a) => a.isCorrect
    ).length;
    const score = Math.round((correctAnswers / totalQuestions) * 100);
    quiz.participants[participantIndex].score = score;

    await quiz.save();

    res.json({
      success: true,
      message: "Answer submitted successfully",
      data: {
        isCorrect,
        correctOption: question.correctOption,
        explanation: question.explanation,
        score,
      },
    });
  } catch (error) {
    console.error("Error submitting answer:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

/**
 * @desc Get the current question for a quiz
 * @route GET /api/quiz/:id/current-question
 * @access Private
 */
const getCurrentQuestion = async (req, res) => {
  try {
    const quizId = req.params.id;

    // Find the quiz
    const quiz = await Quiz.findById(quizId);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found",
      });
    }

    // Check if the quiz is active
    if (quiz.status !== "active") {
      return res.status(400).json({
        success: false,
        message: `Cannot get current question. Quiz status is ${quiz.status}`,
      });
    }

    // Check if the user is a participant
    const participant = quiz.participants.find(
      (p) => p.user.toString() === req.user.id
    );

    if (!participant) {
      return res.status(400).json({
        success: false,
        message: "You are not a participant in this quiz",
      });
    }

    // Get the current question
    const currentQuestionIndex = quiz.currentQuestionIndex;
    const question = quiz.questions[currentQuestionIndex];

    if (!question) {
      return res.status(400).json({
        success: false,
        message: "No current question available",
      });
    }

    // Check if the participant has already answered this question
    const hasAnswered = participant.answers.some(
      (a) => a.questionIndex === currentQuestionIndex
    );

    // Calculate time remaining for the question
    const now = new Date();
    const startedAt = new Date(quiz.startedAt);
    const timePerQuestion = quiz.totalTimeLimit / quiz.questions.length;
    const questionStartTime = new Date(
      startedAt.getTime() + currentQuestionIndex * timePerQuestion * 1000
    );
    const timeElapsed = (now - questionStartTime) / 1000;
    const timeRemaining = Math.max(0, timePerQuestion - timeElapsed);

    res.json({
      success: true,
      data: {
        questionIndex: currentQuestionIndex,
        totalQuestions: quiz.questions.length,
        question: question.question,
        options: question.options,
        timeRemaining,
        hasAnswered,
      },
    });
  } catch (error) {
    console.error("Error getting current question:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

module.exports = {
  createQuiz,
  joinQuiz,
  startQuiz,
  submitAnswer,
  getCurrentQuestion,
  getUserQuizStats,
  getMyScheduledQuizzes,
  getMyCompletedQuizzes,
};
