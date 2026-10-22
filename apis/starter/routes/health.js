const express = require('express');
const { sendSuccess } = require('../utils/apiResponse');

const router = express.Router();

router.get('/', (req, res) => {
  sendSuccess(res, {
    status: 'ok',
    service: process.env.SERVICE_NAME || 'mother-template',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
