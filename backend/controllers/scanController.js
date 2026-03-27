const Scan = require('../models/Scan');
const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');

exports.uploadAndPredict = async (req, res) => {
  try {
    const { patientName, scanType } = req.body;
    const filePath = req.file.path;

    // 1. Create a pending scan record
    const newScan = new Scan({
      patientName,
      scanType,
      imageUrl: filePath,
    });
    
    try {
      await newScan.save();
    } catch (dbError) {
      console.error('Database Error:', dbError.message);
      return res.status(500).json({ 
        error: 'Database error. Is MongoDB running?', 
        details: dbError.message 
      });
    }

    // 2. Call AI Microservice
    const form = new FormData();
    // Providing filename and contentType for better FastAPI compatibility
    form.append('file', fs.createReadStream(filePath), {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    });

    try {
      const response = await axios.post('http://localhost:8000/predict', form, {
        headers: { ...form.getHeaders() }
      });

      // 3. Update scan with results
      newScan.prediction = response.data.prediction;
      newScan.confidence = response.data.confidence;
      newScan.status = 'Completed';
      await newScan.save();

      res.status(200).json(newScan);
    } catch (aiError) {
      console.error('AI Service Error:', aiError.message);
      newScan.status = 'Failed';
      await newScan.save();
      res.status(500).json({ 
        error: 'AI Analysis failed', 
        details: aiError.response?.data?.detail || aiError.message 
      });
    }
  } catch (error) {
    console.error('Global Error:', error.message);
    res.status(500).json({ error: error.message });
  }
};

exports.getAllScans = async (req, res) => {
  try {
    const scans = await Scan.find().sort({ createdAt: -1 });
    res.status(200).json(scans);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getStats = async (req, res) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const todayScans = await Scan.countDocuments({ createdAt: { $gte: startOfDay } });
    const highRisk = await Scan.countDocuments({ prediction: 'Cancer Detected' });
    const totalScans = await Scan.countDocuments();
    const completedScans = await Scan.countDocuments({ status: 'Completed' });

    res.status(200).json({
      todayScans,
      highRisk,
      totalScans,
      completedScans,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteAllScans = async (req, res) => {
  try {
    const result = await Scan.deleteMany({});
    // Clean up upload files
    const fs = require('fs');
    const path = require('path');
    const uploadsDir = path.join(__dirname, '..', 'uploads');
    const files = fs.readdirSync(uploadsDir);
    let fileCount = 0;
    for (const file of files) {
      if (file.match(/\.(png|jpg|jpeg)$/i)) {
        fs.unlinkSync(path.join(uploadsDir, file));
        fileCount++;
      }
    }
    res.status(200).json({ message: `Deleted ${result.deletedCount} records and ${fileCount} files` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
