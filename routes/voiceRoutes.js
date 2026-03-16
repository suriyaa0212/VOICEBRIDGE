const router = require('express').Router();
const { logSession, getSessions, processCommand } = require('../controllers/voiceController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.post('/log', logSession);
router.get('/sessions', getSessions);
router.post('/command', processCommand);
module.exports = router;