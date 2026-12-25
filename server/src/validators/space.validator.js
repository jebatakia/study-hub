const { body } = require('express-validator');

const TIME = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

const space = [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2 to 100 characters'),
  body('location').trim().isLength({ min: 2, max: 200 }).withMessage('Location is required'),
  body('description').optional({ nullable: true }).isString().isLength({ max: 1000 }),
  body('open_time').matches(TIME).withMessage('Open time must be HH:mm'),
  body('close_time').matches(TIME).withMessage('Close time must be HH:mm'),
  body('close_time').custom((value, { req }) => {
    if (String(req.body.open_time) >= String(value)) throw new Error('Close time must be after open time');
    return true;
  }),
  body('price_per_hour').optional().isFloat({ min: 0, max: 100000 }).withMessage('Price must be 0 or more'),
  body('facilities').optional().isArray({ max: 20 }).withMessage('Facilities must be a list'),
  body('facilities.*').optional().isString().trim().isLength({ min: 1, max: 40 }),
];

const seat = [
  body('seat_number').trim().isLength({ min: 1, max: 20 }).withMessage('Seat number is required (max 20 characters)'),
  body('status').optional().isIn(['available', 'reserved', 'occupied', 'unavailable']).withMessage('Invalid seat status'),
];

const seatUpdate = [
  body('seat_number').optional().trim().isLength({ min: 1, max: 20 }).withMessage('Seat number must be 1 to 20 characters'),
  body('status').optional().isIn(['available', 'reserved', 'occupied', 'unavailable']).withMessage('Invalid seat status'),
];

const review = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1 to 5 stars').toInt(),
  body('comment').optional({ nullable: true }).isString().trim().isLength({ max: 500 }).withMessage('Comment can be up to 500 characters'),
];

module.exports = { space, seat, seatUpdate, review, TIME };
