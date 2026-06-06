const express = require('express');
const router = express.Router();
const { getSensorData, getAnalytics } = require('../controllers/dataController');

router.get('/field/:fieldId', getSensorData);
router.get('/analytics', getAnalytics);

module.exports = router;
