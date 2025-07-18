const express = require("express");
const {
  createQuiz,
  joinQuiz,
  startQuiz,
  submitAnswer,
  getCurrentQuestion,
  getUserQuizStats,
  getMyScheduledQuizzes,
  getMyCompletedQuizzes,
} = require("../controllers/quiz.controller");
const { authMiddleware } = require("../middleware/auth.middleware");
const { quizCreationLimiter } = require("../middleware/rateLimit.middleware");

const router = express.Router();

/**
 * @route POST /api/quiz/create
 * @desc Create a new quiz
 * @access Private
 */
router.post("/create", authMiddleware, quizCreationLimiter, createQuiz);

/**
 * @route POST /api/quiz/join
 * @desc Join a quiz waiting room
 * @access Private
 */
router.post("/join", authMiddleware, joinQuiz);

/**
 * @route POST /api/quiz/start/:id
 * @desc Start a quiz manually (admin or creator only)
 * @access Private
 */
router.post("/start/:id", authMiddleware, startQuiz);

/**
 * @route POST /api/quiz/submit-answer
 * @desc Submit an answer to a quiz question
 * @access Private
 */
router.post("/submit-answer", authMiddleware, submitAnswer);

/**
 * @route GET /api/quiz/user-stats
 * @desc Get quiz statistics for the current user
 * @access Private
 */
router.get("/user-stats", authMiddleware, getUserQuizStats);

/**
 * @route GET /api/quiz/my-scheduled-quizzes
 * @desc Get all scheduled quizzes created by the current user
 * @access Private
 */
router.get("/my-scheduled-quizzes", authMiddleware, getMyScheduledQuizzes);

/**
 * @route GET /api/quiz/my-completed-quizzes
 * @desc Get all completed quizzes that the user has participated in
 * @access Private
 */
router.get("/my-completed-quizzes", authMiddleware, getMyCompletedQuizzes);

/**
 * @route GET /api/quiz/:id/current-question
 * @desc Get the current question for a quiz
 * @access Private
 */
router.get("/:id/current-question", authMiddleware, getCurrentQuestion);

module.exports = router;
