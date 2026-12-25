const { body } = require('express-validator');

const register = [
  body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Name must be 2 to 60 characters'),
  body('email').trim().isEmail().withMessage('Please enter a valid email').normalizeEmail({ gmail_remove_dots: false }),
  body('password').isLength({ min: 6, max: 100 }).withMessage('Password must be at least 6 characters'),
  body('role').isIn(['student', 'provider']).withMessage('Role must be Student or Provider'),
];

const login = [
  body('email').trim().isEmail().withMessage('Please enter a valid email').normalizeEmail({ gmail_remove_dots: false }),
  body('password').notEmpty().withMessage('Password is required'),
];

const updateProfile = [
  body('name').optional().trim().isLength({ min: 2, max: 60 }).withMessage('Name must be 2 to 60 characters'),
  body('new_password').optional().isLength({ min: 6, max: 100 }).withMessage('New password must be at least 6 characters'),
  body('current_password')
    .if(body('new_password').exists())
    .notEmpty()
    .withMessage('Enter your current password to set a new one'),
];

module.exports = { register, login, updateProfile };
