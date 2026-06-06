const Field = require('../models/Field');

exports.getFields = async (req, res) => {
  try {
    const fields = await Field.find();
    res.json(fields);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createField = async (req, res) => {
  try {
    const { name, location, cropType, areaSize } = req.body;
    // Hardcoded owner for demo
    const field = await Field.create({ name, location, cropType, areaSize, owner: "60d0fe4f5311236168a109ca" });
    res.status(201).json(field);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
