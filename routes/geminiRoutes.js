const router = require('express').Router();
const { chat } = require('../controllers/geminiController');
const { protect } = require('../middleware/authMiddleware');

router.post('/chat', protect, chat);

module.exports = router;