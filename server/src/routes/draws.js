const express = require('express');
const multer = require('multer');
const path = require('path');
const { protect } = require('../middleware/auth');
const {
  getLatestDraw,
  getDrawHistory,
  getMyParticipation,
  uploadWinnerProof,
} = require('../controllers/drawController');

const router = express.Router();

const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => {
    cb(null, `proof-${req.user._id}-${Date.now()}${path.extname(file.originalname)}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp/;
    if (allowed.test(path.extname(file.originalname).toLowerCase())) {
      cb(null, true);
    } else {
      cb(new Error('Only image files allowed'));
    }
  },
});

router.get('/', getLatestDraw);
router.get('/history', getDrawHistory);
router.get('/my-participation', protect, getMyParticipation);
router.post('/upload-proof', protect, upload.single('proof'), uploadWinnerProof);

module.exports = router;
