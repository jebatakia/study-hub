const { body, query } = require('express-validator');

const TIME = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

const create = [
  body('seat_id').isInt({ min: 1 }).withMessage('Choose a seat').toInt(),
  body('booking_date').matches(DATE).withMessage('Date must be YYYY-MM-DD'),
  body('start_time').matches(TIME).withMessage('Start time must be HH:mm'),
  body('end_time').matches(TIME).withMessage('End time must be HH:mm'),
];

const availability = [
  query('date').optional().matches(DATE).withMessage('Date must be YYYY-MM-DD'),
  query('start').optional().matches(TIME).withMessage('Start must be HH:mm'),
  query('end').optional().matches(TIME).withMessage('End must be HH:mm'),
];

module.exports = { create, availability };
