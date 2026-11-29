const express = require('express');
const { body, validationResult } = require('express-validator');
const authController = require('../controllers/auth.controller');

const router = express.Router();

const validateRegister = [
  body('name').trim().notEmpty().withMessage('Name is required')
    .isLength({ max: 255 }).withMessage('Name must be at most 255 characters'),
  body('email').isEmail().withMessage('Valid email is required')
    .isLength({ max: 255 }).withMessage('Email must be at most 255 characters'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];

const validateLogin = [
  body('email').isEmail().withMessage('Valid email is required')
    .isLength({ max: 255 }).withMessage('Email must be at most 255 characters'),
  body('password').notEmpty().withMessage('Password is required')
];

router.post('/register', validateRegister, authController.register);
router.post('/login', validateLogin, authController.login);

module.exports = router;
