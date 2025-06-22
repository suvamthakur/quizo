const express = require('express');
const { 
  createQuiz, 
  joinQuiz, 
  startQuiz, 
  submitAnswer, 
  getCurrentQuestion 
} = require('../controllers/quiz.controller');
const { authMiddleware } = require('../middleware/auth.middleware');
const { quizCreationLimiter } = require('../middleware/rateLimit.middleware');

const router = express.Router();

/**
 * @route POST /api/quiz/create
 * @desc Create a new quiz
 * @access Private
 */
router.post('/create', authMiddleware, quizCreationLimiter, createQuiz);

/**
 * @route POST /api/quiz/join
 * @desc Join a quiz waiting room
 * @access Private
 */
router.post('/join', authMiddleware, joinQuiz);

/**
 * @route POST /api/quiz/start/:id
 * @desc Start a quiz manually (admin or creator only)
 * @access Private
 */
router.post('/start/:id', authMiddleware, startQuiz);

/**
 * @route POST /api/quiz/submit-answer
 * @desc Submit an answer to a quiz question
 * @access Private
 */
router.post('/submit-answer', authMiddleware, submitAnswer);

/**
 * @route GET /api/quiz/:id/current-question
 * @desc Get the current question for a quiz
 * @access Private
 */
router.get('/:id/current-question', authMiddleware, getCurrentQuestion);

module.exports = router;