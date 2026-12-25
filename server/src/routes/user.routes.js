const router = require('express').Router();
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const v = require('../validators/auth.validator');
const c = require('../controllers/user.controller');

router.get('/me', auth, c.getMe);
router.put('/me', auth, v.updateProfile, validate, c.updateMe);

module.exports = router;
