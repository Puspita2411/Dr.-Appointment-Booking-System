const express = require('express');
const router = express.Router();
const { chat, symptomCheck } = require('../controllers/aiController');

router.post('/chat', chat);
router.post('/symptom-check', symptomCheck);

module.exports = router;
