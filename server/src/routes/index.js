const router = require('express').Router();

router.use('/auth', require('./auth.routes'));
router.use('/users', require('./user.routes'));
router.use('/spaces', require('./space.routes'));
router.use('/seats', require('./seat.routes'));
router.use('/bookings', require('./booking.routes'));
router.use('/provider', require('./provider.routes'));
router.use('/reviews', require('./review.routes'));
router.use('/admin', require('./admin.routes'));

module.exports = router;
