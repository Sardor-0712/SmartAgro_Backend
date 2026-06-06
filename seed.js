const mongoose = require('mongoose');
const Field = require('./models/Field');
const SensorData = require('./models/SensorData');
const dotenv = require('dotenv');

dotenv.config();

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/smart-irrigation');
    
    // Clear existing
    await Field.deleteMany({});
    
    const field = await Field.create({
      _id: '60d0fe4f5311236168a109cb',
      name: 'North Corn Field',
      location: { lat: 41.311081, lng: 69.240562 },
      cropType: 'Corn',
      areaSize: 45,
      owner: new mongoose.Types.ObjectId()
    });

    console.log('Seeded Field:', field.name);
    
    // Initial data
    await SensorData.create({
      fieldId: field._id,
      soilMoisture: 45,
      temperature: 24,
      humidity: 55
    });

    console.log('Database Seeded Successfully!');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seed();
