const cron = require('node-cron');
const Field = require('../models/Field');
const SensorData = require('../models/SensorData');
const IrrigationSchedule = require('../models/IrrigationSchedule');

const startOptimizer = () => {
  // Run every minute to check if irrigation is needed or needs to be stopped
  cron.schedule('* * * * *', async () => {
    try {
      const fields = await Field.find();

      for (const field of fields) {
        // 1. Check for active irrigations that need to be completed
        const activeIrrs = await IrrigationSchedule.find({ fieldId: field._id, status: 'active' });
        for (const irr of activeIrrs) {
          const endTime = new Date(irr.startTime.getTime() + irr.duration * 60000);
          if (new Date() >= endTime) {
            irr.status = 'completed';
            await irr.save();
            console.log(`Auto-completed irrigation for field: ${field.name}`);
          }
        }

        // 2. Optimization logic: If moisture is very low, auto-start irrigation (if enabled, we'll assume it is for the demo)
        const lastData = await SensorData.findOne({ fieldId: field._id }).sort({ timestamp: -1 });
        if (lastData && lastData.soilMoisture < 25) {
          // Check if there's already an active or pending schedule
          const existingIrr = await IrrigationSchedule.findOne({
            fieldId: field._id,
            status: { $in: ['active', 'pending'] }
          });

          if (!existingIrr) {
            const autoIrr = new IrrigationSchedule({
              fieldId: field._id,
              startTime: new Date(),
              duration: 15, // Auto-water for 15 minutes
              mode: 'auto',
              status: 'active'
            });
            await autoIrr.save();
            console.log(`Smart Optimizer auto-started irrigation for field: ${field.name}`);
          }
        }
        
        // 3. Optimization logic: If moisture is high enough, stop irrigation to save water
        if (lastData && lastData.soilMoisture > 80) {
           const activeIrr = await IrrigationSchedule.findOne({
             fieldId: field._id,
             status: 'active'
           });
           if (activeIrr) {
             activeIrr.status = 'completed';
             await activeIrr.save();
             console.log(`Smart Optimizer auto-stopped irrigation to prevent overwatering for field: ${field.name}`);
           }
        }

      }
    } catch (error) {
      console.error('Irrigation Optimizer Error:', error);
    }
  });
  console.log('Irrigation Optimizer started');
};

module.exports = startOptimizer;
