const IrrigationSchedule = require('../models/IrrigationSchedule');

exports.getSchedules = async (req, res) => {
  try {
    const { fieldId } = req.params;
    const schedules = await IrrigationSchedule.find({ fieldId }).sort({ startTime: -1 }).limit(10);
    res.json(schedules);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAllSchedules = async (req, res) => {
  try {
    const schedules = await IrrigationSchedule.find()
      .populate('fieldId', 'name')
      .sort({ startTime: -1 })
      .limit(50);
    res.json(schedules);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.startIrrigation = async (req, res) => {
  try {
    const { fieldId, duration } = req.body;
    console.log(`Starting irrigation request for field: ${fieldId}`);
    const io = req.app.get('io');
    
    // Check if already active
    const active = await IrrigationSchedule.findOne({ fieldId, status: 'active' });
    if (active) {
      return res.status(400).json({ message: 'Irrigation is already active for this field' });
    }

    const schedule = await IrrigationSchedule.create({
      fieldId,
      startTime: new Date(),
      duration: duration || 15,
      mode: 'manual',
      status: 'active'
    });

    if (io) {
      io.emit('irrigationStarted', { fieldId, scheduleId: schedule._id });
    }

    res.status(201).json(schedule);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.stopIrrigation = async (req, res) => {
  try {
    const { fieldId } = req.params;
    const io = req.app.get('io');
    const schedule = await IrrigationSchedule.findOne({ fieldId, status: 'active' });
    
    if (!schedule) {
      return res.status(404).json({ message: 'No active irrigation found' });
    }

    schedule.status = 'completed';
    await schedule.save();

    if (io) {
      io.emit('irrigationStopped', { fieldId, scheduleId: schedule._id });
    }

    res.json(schedule);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getIrrigationStatus = async (req, res) => {
  try {
    const { fieldId } = req.params;
    const active = await IrrigationSchedule.findOne({ fieldId, status: 'active' });
    res.json({ isWatering: !!active });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
