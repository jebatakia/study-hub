const router = require('express').Router();
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const sv = require('../validators/space.validator');
const c = require('../controllers/review.controller');

router.put('/:id', auth, sv.review, validate, c.updateReview);
router.delete('/:id', auth, c.deleteReview);

module.exports = router;
