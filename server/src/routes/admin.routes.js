const router = require('express').Router();
const auth = require('../middleware/auth');
const { allowRoles } = require('../middleware/role');
const c = require('../controllers/admin.controller');

router.use(auth, allowRoles('admin'));
router.get('/stats', c.stats);
router.get('/users', c.listUsers);
router.patch('/users/:id/deactivate', c.deactivateUser);
router.patch('/users/:id/activate', c.activateUser);
router.get('/reviews', c.listReviews);

module.exports = router;
