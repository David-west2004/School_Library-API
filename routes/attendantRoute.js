const express = require('express');
const { createAttendant, getAllAttendants } = require('../controller/attendantcontroller');

const router = express.Router();

router.post('/', createAttendant);
router.get('/', getAllAttendants);

module.exports = router;
