const cron = require('node-cron');
const Field = require('../models/Field');
const SensorData = require('../models/SensorData');
const IrrigationSchedule = require('../models/IrrigationSchedule');
const { sendSMS } = require('./smsService');

const startSimulator = (io) => {
  // Run every 10 seconds to simulate real-time IoT updates
  cron.schedule('*/10 * * * * *', async () => {
    try {
      const fields = await Field.find();
      
      for (const field of fields) {
        // Find if there's an active irrigation for this field
        const activeIrrigation = await IrrigationSchedule.findOne({
          fieldId: field._id,
          status: 'active'
        });

        // Get latest sensor data to simulate based on previous state
        const lastData = await SensorData.findOne({ fieldId: field._id }).sort({ timestamp: -1 });

        let moisture = lastData ? lastData.soilMoisture : 40 + Math.random() * 20; // Default 40-60
        let temp = lastData ? lastData.temperature : 20 + Math.random() * 10;
        let humidity = lastData ? lastData.humidity : 50 + Math.random() * 20;

        // Simulate natural changes
        // Temperature fluctuates slightly
        temp += (Math.random() - 0.5);
        // Humidity fluctuates
        humidity += (Math.random() - 0.5) * 2;
        
        // Moisture decreases naturally, but increases if active irrigation
        if (activeIrrigation) {
          moisture += 2; // Moisture goes up fast when watering
          if (moisture > 95) moisture = 95; // Max 95%
          
          // Also update water used
          activeIrrigation.waterUsed += 5; // 5 liters per 10 seconds
          await activeIrrigation.save();
        } else {
          moisture -= 0.1 + (temp / 100); // Moisture drops faster when it's hot
          if (moisture < 5) moisture = 5; // Min 5%
        }

        const newData = new SensorData({
          fieldId: field._id,
          soilMoisture: parseFloat(moisture.toFixed(2)),
          temperature: parseFloat(temp.toFixed(2)),
          humidity: parseFloat(humidity.toFixed(2))
        });

        await newData.save();

        // Emit to frontend
        io.emit('sensorDataUpdate', newData);

        // Check for alerts
        if (moisture < 20) {
          io.emit('alert', {
            fieldId: field._id,
            fieldName: field.name,
            messageKey: 'CriticalMoistureAlert',
            type: 'warning'
          });

          // Simulate SMS
          sendSMS(io, '+998948691219', `SmartAgri: ${field.name} namligi 20% dan past! Sug'orish talab qilinadi.`);
        }
      }
    } catch (error) {
      console.error('IoT Simulator Error:', error);
    }
  });
  console.log('IoT Simulator started');
};

module.exports = startSimulator;
