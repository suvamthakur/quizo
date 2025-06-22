/**
 * Socket.io service for quiz-related real-time functionality
 */

let io;

// Store active quiz data in memory for quick access
// Make it global so it can be accessed by other modules
global.activeQuizzes = new Map();

/**
 * Initialize Socket.io instance
 * @param {Object} socketIo - Socket.io instance
 */
const initialize = (socketIo) => {
  io = socketIo;
  
  // Set up event handlers once io is initialized
  setupEventHandlers();
};

/**
 * Set up socket event handlers
 */
const setupEventHandlers = () => {
  if (!io) return;
  
  io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);
    
    // Quiz room events
    handleQuizRoomEvents(socket);
    
    // Live quiz events
    handleLiveQuizEvents(socket);
    
    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });
};

/**
 * Handle quiz room related socket events
 * @param {Object} socket - Socket instance
 */
const handleQuizRoomEvents = (socket) => {
  // Join a quiz waiting room
  socket.on('join-quiz-room', (data) => {
    const { quizId, userId, username } = data;
    
    if (!quizId) {
      socket.emit('error', { message: 'Quiz ID is required' });
      return;
    }
    
    // Join the room
    socket.join(`quiz:${quizId}`);
    
    // Store user data in socket for easy access
    socket.quizData = {
      quizId,
      userId,
      username
    };
    
    // Notify others in the room
    socket.to(`quiz:${quizId}`).emit('user-joined', {
      userId,
      username,
      timestamp: new Date()
    });
    
    // Confirm to the user that they joined
    socket.emit('joined-quiz-room', {
      quizId,
      success: true
    });
    
    console.log(`User ${userId} joined quiz room ${quizId}`);
  });
  
  // Leave a quiz room
  socket.on('leave-quiz-room', async (data) => {
    const { quizId, userId, username } = data;
    
    if (quizId) {
      socket.leave(`quiz:${quizId}`);
      
      // Update participant status in database
      try {
        const Quiz = require('../models/quiz.model');
        const quiz = await Quiz.findById(quizId);
        
        if (quiz) {
          // Find the participant and update their status to 'left'
          const participantIndex = quiz.participants.findIndex(
            p => p.user.toString() === userId.toString() && p.status !== 'left'
          );
          
          if (participantIndex !== -1) {
            quiz.participants[participantIndex].status = 'left';
            await quiz.save();
            console.log(`Updated participant ${userId} status to 'left' in quiz ${quizId}`);
          }
        }
      } catch (error) {
        console.error(`Error updating participant status: ${error.message}`);
      }
      
      // Notify others
      socket.to(`quiz:${quizId}`).emit('user-left', {
        userId,
        username,
        timestamp: new Date()
      });
      
      console.log(`User ${userId} left quiz room ${quizId}`);
      
      // Clean up socket data
      delete socket.quizData;
    }
  });
};

/**
 * Emit event to all clients in a quiz room
 * @param {string} quizId - Quiz ID
 * @param {string} event - Event name
 * @param {Object} data - Event data
 */
const emitToQuizRoom = (quizId, event, data) => {
  if (!io) return;
  
  io.to(`quiz:${quizId}`).emit(event, data);
};

/**
 * Notify waiting room participants about quiz creation
 * @param {Object} quiz - Quiz object
 */
const notifyQuizCreated = (quiz) => {
  if (!io) return;
  
  // Broadcast to anyone who might be listening
  io.emit('quiz-created', {
    quizId: quiz._id,
    title: quiz.title,
    creator: quiz.creator,
    scheduledFor: quiz.scheduledFor
  });
  
  console.log(`Notified about quiz creation: ${quiz._id}`);
};

/**
 * Notify waiting room participants that a quiz has started
 * @param {Object} quiz - Quiz object
 */
const notifyQuizStarted = (quiz) => {
  if (!io) return;
  
  // Initialize quiz data in memory
  initializeActiveQuiz(quiz);
  
  emitToQuizRoom(quiz._id, 'quiz-started', {
    quizId: quiz._id,
    title: quiz.title,
    startTime: new Date(),
    totalTimeLimit: quiz.totalTimeLimit,
    totalQuestions: quiz.questions.length
  });
  
  // Send the first question after a short delay
  setTimeout(() => {
    sendNextQuestion(quiz._id);
  }, 3000); // 3 seconds delay to allow clients to prepare
  
  console.log(`Notified about quiz start: ${quiz._id}`);
};

/**
 * Notify participants that a quiz has completed
 * @param {Object} quiz - Quiz object
 */
const notifyQuizCompleted = (quiz) => {
  if (!io) return;
  
  // Get final statistics
  const quizData = global.activeQuizzes.get(quiz._id.toString());
  const finalStats = quizData ? quizData.statistics : {};
  
  emitToQuizRoom(quiz._id, 'quiz-completed', {
    quizId: quiz._id,
    completionTime: new Date(),
    statistics: finalStats
  });
  
  // Clean up quiz data from memory
  global.activeQuizzes.delete(quiz._id.toString());
  
  console.log(`Notified about quiz completion: ${quiz._id}`);
};

/**
 * Initialize active quiz data in memory
 * @param {Object} quiz - Quiz object
 */
const initializeActiveQuiz = (quiz) => {
  const quizId = quiz._id.toString();
  
  // Store quiz data in memory for quick access
  global.activeQuizzes.set(quizId, {
    quiz: quiz,
    currentQuestionIndex: -1, // Start with -1, will be incremented to 0 when first question is sent
    participants: {},
    answers: {},
    statistics: {
      totalParticipants: quiz.participants.length,
      answeredCount: 0,
      correctCount: 0,
      incorrectCount: 0,
      percentCorrect: 0,
      percentIncorrect: 0
    },
    questionStatistics: []
  });
};

/**
 * Send the next question to all participants
 * @param {string} quizId - Quiz ID
 */
const sendNextQuestion = (quizId) => {
  const quizData = global.activeQuizzes.get(quizId.toString());
  
  if (!quizData) return;
  
  // Increment to next question
  quizData.currentQuestionIndex++;
  
  // Check if we've reached the end of questions
  if (quizData.currentQuestionIndex >= quizData.quiz.questions.length) {
    // No more questions, quiz is complete
    return;
  }
  
  const questionIndex = quizData.currentQuestionIndex;
  const question = quizData.quiz.questions[questionIndex];
  
  // Reset statistics for this question
  quizData.statistics.answeredCount = 0;
  quizData.statistics.correctCount = 0;
  quizData.statistics.incorrectCount = 0;
  quizData.statistics.percentCorrect = 0;
  quizData.statistics.percentIncorrect = 0;
  
  // Prepare question data (without correct answer)
  const questionData = {
    quizId: quizId,
    questionIndex: questionIndex,
    questionNumber: questionIndex + 1,
    totalQuestions: quizData.quiz.questions.length,
    text: question.text,
    options: question.options.map(option => ({
      _id: option._id,
      text: option.text
    })),
    timeLimit: question.timeLimit,
    points: question.points
  };
  
  // Send question to all participants
  emitToQuizRoom(quizId, 'quiz-question', questionData);
  
  // Initialize question statistics
  quizData.questionStatistics[questionIndex] = {
    answeredCount: 0,
    correctCount: 0,
    incorrectCount: 0,
    percentCorrect: 0,
    percentIncorrect: 0
  };
  
  // Schedule the next question after the time limit
  setTimeout(() => {
    // Send the correct answer and statistics
    const correctOption = question.options.find(option => option.isCorrect);
    
    emitToQuizRoom(quizId, 'question-ended', {
      quizId: quizId,
      questionIndex: questionIndex,
      correctOptionId: correctOption ? correctOption._id : null,
      explanation: question.explanation,
      statistics: quizData.questionStatistics[questionIndex]
    });
    
    // Wait 5 seconds before sending the next question
    setTimeout(() => {
      sendNextQuestion(quizId);
    }, 5000);
    
  }, question.timeLimit * 1000);
  
  console.log(`Sent question ${questionIndex + 1} for quiz ${quizId}`);
};

/**
 * Handle live quiz events
 * @param {Object} socket - Socket instance
 */
const handleLiveQuizEvents = (socket) => {
  // Handle answer submission
  socket.on('submit-answer', (data) => {
    const { quizId, questionIndex, optionId } = data;
    const userId = socket.quizData?.userId;
    
    if (!quizId || questionIndex === undefined || !optionId || !userId) {
      socket.emit('error', { message: 'Invalid answer submission' });
      return;
    }
    
    // Get quiz data
    const quizData = global.activeQuizzes.get(quizId.toString());
    
    if (!quizData || quizData.currentQuestionIndex !== questionIndex) {
      socket.emit('error', { message: 'Question is no longer active' });
      return;
    }
    
    // Check if user already answered this question
    const answerKey = `${quizId}-${questionIndex}-${userId}`;
    if (quizData.answers[answerKey]) {
      socket.emit('error', { message: 'You have already answered this question' });
      return;
    }
    
    // Get the question and check if the answer is correct
    const question = quizData.quiz.questions[questionIndex];
    const selectedOption = question.options.find(option => option._id.toString() === optionId.toString());
    
    if (!selectedOption) {
      socket.emit('error', { message: 'Invalid option selected' });
      return;
    }
    
    const isCorrect = selectedOption.isCorrect;
    
    // Store the answer
    quizData.answers[answerKey] = {
      userId,
      optionId,
      isCorrect,
      timestamp: new Date()
    };
    
    // Update statistics
    quizData.statistics.answeredCount++;
    quizData.questionStatistics[questionIndex].answeredCount++;
    
    if (isCorrect) {
      quizData.statistics.correctCount++;
      quizData.questionStatistics[questionIndex].correctCount++;
    } else {
      quizData.statistics.incorrectCount++;
      quizData.questionStatistics[questionIndex].incorrectCount++;
    }
    
    // Calculate percentages
    const totalAnswered = quizData.questionStatistics[questionIndex].answeredCount;
    if (totalAnswered > 0) {
      quizData.questionStatistics[questionIndex].percentCorrect = 
        Math.round((quizData.questionStatistics[questionIndex].correctCount / totalAnswered) * 100);
      quizData.questionStatistics[questionIndex].percentIncorrect = 
        Math.round((quizData.questionStatistics[questionIndex].incorrectCount / totalAnswered) * 100);
    }
    
    // Acknowledge the answer
    socket.emit('answer-received', {
      quizId,
      questionIndex,
      received: true
    });
    
    // Broadcast updated statistics to all participants
    emitToQuizRoom(quizId, 'statistics-update', {
      quizId,
      questionIndex,
      totalParticipants: quizData.statistics.totalParticipants,
      answeredCount: quizData.questionStatistics[questionIndex].answeredCount,
      percentCorrect: quizData.questionStatistics[questionIndex].percentCorrect,
      percentIncorrect: quizData.questionStatistics[questionIndex].percentIncorrect
    });
    
    console.log(`User ${userId} submitted answer for question ${questionIndex + 1} in quiz ${quizId}`);
  });
};

module.exports = {
  initialize,
  emitToQuizRoom,
  notifyQuizCreated,
  notifyQuizStarted,
  notifyQuizCompleted,
  sendNextQuestion
};