const hospitalController = require('../controllers/hospitalController');
const pendingConfirmations = new Map();
const TIMEOUT_MS = 60000;

function checkHospitalTimeouts() {
    const now = Date.now();
    for (let [emergencyId, { timestamp }] of pendingConfirmations.entries()) {
        if (now - timestamp > TIMEOUT_MS) {
            console.log(`Scheduler: Timeout for ${emergencyId}. Reassigning...`);
            hospitalController.handleReassignment(emergencyId);
        }
    }
}
setInterval(checkHospitalTimeouts, 10000);

module.exports = { pendingConfirmations };