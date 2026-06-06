const mongoose = require('mongoose');

const sensorDataSchema = new mongoose.Schema({
  fieldId: { type: mongoose.Schema.Types.ObjectId, ref: 'Field', required: true },
  soilMoisture: { type: Number, required: true }, // percentage
  temperature: { type: Number, required: true }, // Celsius
  humidity: { type: Number, required: true }, // percentage
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('SensorData', sensorDataSchema);
