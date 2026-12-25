const router = require('express').Router();
const auth = require('../middleware/auth');
const { allowRoles } = require('../middleware/role');
const validate = require('../middleware/validate');
const sv = require('../validators/space.validator');
const bv = require('../validators/booking.validator');
const c = require('../controllers/space.controller');
const r = require('../controllers/review.controller');

router.get('/', c.listSpaces);
router.post('/', auth, allowRoles('provider'), sv.space, validate, c.createSpace);
router.get('/:id', c.getSpace);
router.put('/:id', auth, allowRoles('provider', 'admin'), sv.space, validate, c.updateSpace);
router.delete('/:id', auth, allowRoles('provider', 'admin'), c.deleteSpace);

router.get('/:id/availability', bv.availability, validate, c.getAvailability);
router.post('/:id/seats', auth, allowRoles('provider'), sv.seat, validate, c.addSeat);

router.get('/:id/reviews', r.listForSpace);
router.get('/:id/reviews/eligibility', auth, r.eligibility);
router.post('/:id/reviews', auth, allowRoles('student'), sv.review, validate, r.createReview);

module.exports = router;
