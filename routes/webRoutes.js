const router = require('express').Router();
const { readWebsite } = require('../controllers/webController');
const { protect } = require('../middleware/authMiddleware');

router.post('/read', protect, readWebsite);
module.exports = router;