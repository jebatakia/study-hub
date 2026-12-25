const router = require('express').Router();
const auth = require('../middleware/auth');
const { allowRoles } = require('../middleware/role');
const spaces = require('../controllers/space.controller');
const bookings = require('../controllers/booking.controller');

router.use(auth, allowRoles('provider'));
router.get('/spaces', spaces.listMySpaces);
router.get('/bookings', bookings.providerBookings);

module.exports = router;
