const SensorData = require('../models/SensorData');

exports.getSensorData = async (req, res) => {
  try {
    const { fieldId } = req.params;
    const data = await SensorData.find({ fieldId }).sort({ timestamp: -1 }).limit(50);
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAnalytics = async (req, res) => {
  try {
    // Return mock analytics for demo purposes
    res.json({
      waterSaved: 1250, // liters
      efficiency: 85, // percentage
      predictions: [
        { day: 'Mon', needed: true },
        { day: 'Tue', needed: false },
        { day: 'Wed', needed: true }
      ]
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
