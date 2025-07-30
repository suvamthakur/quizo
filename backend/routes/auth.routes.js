const express = require('express');
const { 
  register, 
  login, 
  getCurrentUser, 
  logout, 
  forgotPassword, 
  verifyOTP, 
  resetPassword,
  verifyEmail
} = require('../controllers/auth.controller');
const { authMiddleware } = require('../middleware/auth.middleware');
const { authLimiter } = require('../middleware/rateLimit.middleware');

const router = express.Router();

/**
 * @route POST /api/auth/register
 * @desc Register a new user
 * @access Public
 */
router.post('/register', authLimiter, register);

/**
 * @route POST /api/auth/verify-email
 * @desc Verify user email with OTP
 * @access Public
 */
router.post('/verify-email', authLimiter, verifyEmail);

/**
 * @route POST /api/auth/login
 * @desc Login user and return JWT token
 * @access Public
 */
router.post('/login', authLimiter, login);

/**
 * @route POST /api/auth/forgot-password
 * @desc Send OTP to user's email for password reset
 * @access Public
 */
router.post('/forgot-password', authLimiter, forgotPassword);

/**
 * @route POST /api/auth/verify-otp
 * @desc Verify OTP for password reset
 * @access Public
 */
router.post('/verify-otp', authLimiter, verifyOTP);

/**
 * @route POST /api/auth/reset-password
 * @desc Reset password with OTP verification
 * @access Public
 */
router.post('/reset-password', authLimiter, resetPassword);

/**
 * @route GET /api/auth/me
 * @desc Get current user profile
 * @access Private
 */
router.get('/me', authMiddleware, getCurrentUser);

/**
 * @route POST /api/auth/logout
 * @desc Logout user (client-side)
 * @access Private
 */
router.post('/logout', authMiddleware, logout);

module.exports = router;