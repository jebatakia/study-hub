const router = require('express').Router();
const auth = require('../middleware/auth');
const { allowRoles } = require('../middleware/role');
const validate = require('../middleware/validate');
const sv = require('../validators/space.validator');
const c = require('../controllers/seat.controller');

router.put('/:id', auth, allowRoles('provider'), sv.seatUpdate, validate, c.updateSeat);
router.delete('/:id', auth, allowRoles('provider'), c.deleteSeat);

module.exports = router;
