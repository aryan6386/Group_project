const express = require('express');
const router = express.Router();
const multer = require('multer');
const { uploadAndPredict, getAllScans, getStats, deleteAllScans } = require('../controllers/scanController');

// Multer storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});

const upload = multer({ storage });

router.post('/upload', upload.single('scan'), uploadAndPredict);
router.get('/list', getAllScans);
router.get('/stats', getStats);
router.delete('/clear', deleteAllScans);

module.exports = router;
