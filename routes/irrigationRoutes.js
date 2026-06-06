const express = require('express');
const router = express.Router();
const { getSchedules, getAllSchedules, startIrrigation, stopIrrigation, getIrrigationStatus } = require('../controllers/irrigationController');

router.get('/', getAllSchedules);
router.get('/field/:fieldId', getSchedules);
router.get('/status/:fieldId', getIrrigationStatus);
router.post('/start', startIrrigation);
router.post('/stop/:fieldId', stopIrrigation);

module.exports = router;
