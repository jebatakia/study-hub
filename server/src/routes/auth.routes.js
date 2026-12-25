const router = require('express').Router();
const v = require('../validators/auth.validator');
const validate = require('../middleware/validate');
const c = require('../controllers/auth.controller');

router.post('/register', v.register, validate, c.register);
router.post('/login', v.login, validate, c.login);

module.exports = router;
