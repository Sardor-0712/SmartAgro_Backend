const mongoose = require('mongoose');

const irrigationScheduleSchema = new mongoose.Schema({
  fieldId: { type: mongoose.Schema.Types.ObjectId, ref: 'Field', required: true },
  startTime: { type: Date, required: true },
  duration: { type: Number, required: true }, // in minutes
  mode: { type: String, enum: ['manual', 'auto'], default: 'manual' },
  status: { type: String, enum: ['pending', 'active', 'completed'], default: 'pending' },
  waterUsed: { type: Number, default: 0 } // in liters
}, { timestamps: true });

module.exports = mongoose.model('IrrigationSchedule', irrigationScheduleSchema);
