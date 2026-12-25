const router = require('express').Router();
const auth = require('../middleware/auth');
const { allowRoles } = require('../middleware/role');
const validate = require('../middleware/validate');
const v = require('../validators/booking.validator');
const c = require('../controllers/booking.controller');

router.post('/', auth, allowRoles('student'), v.create, validate, c.createBooking);
router.get('/me', auth, allowRoles('student'), c.myBookings);
router.get('/:id', auth, c.getBooking);
router.patch('/:id/cancel', auth, allowRoles('student'), c.cancel);
router.patch('/:id/checkin', auth, allowRoles('student'), c.checkIn);
router.patch('/:id/checkout', auth, allowRoles('student'), c.checkOut);

module.exports = router;
