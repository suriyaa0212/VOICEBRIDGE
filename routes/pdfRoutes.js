const router = require('express').Router();
const multer = require('multer');
const { extractText } = require('../controllers/pdfController');
const { protect } = require('../middleware/authMiddleware');

const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('PDF only'));
  }
});

router.post('/extract', protect, upload.single('pdf'), extractText);
module.exports = router;