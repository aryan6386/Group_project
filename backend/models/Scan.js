const mongoose = require('mongoose');

const scanSchema = new mongoose.Schema({
  patientName: { type: String, required: true },
  scanType: { type: String, enum: ['X-Ray', 'CT-Scan'], required: true },
  imageUrl: { type: String, required: true },
  prediction: { type: String },
  confidence: { type: Number },
  status: { type: String, enum: ['Pending', 'Completed', 'Failed'], default: 'Pending' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Scan', scanSchema);
