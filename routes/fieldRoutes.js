const express = require('express');
const router = express.Router();
const { getFields, createField } = require('../controllers/fieldController');

router.get('/', getFields);
router.post('/', createField);

module.exports = router;
