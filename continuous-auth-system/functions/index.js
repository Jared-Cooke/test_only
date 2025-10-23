const { setGlobalOptions } = require("firebase-functions/v2");
const { onRequest } = require("firebase-functions/v2/https");
const logger = require("firebase-functions/logger");

// Global configuration
setGlobalOptions({
    maxInstances: 10,
    region: 'us-central1'
});

// Import controllers
const AuthenticationController = require('./controllers/AuthenticationController');

// CORS handler middleware
const cors = require('cors')({ origin: true });

function handleCORS(req, res, callback) {
    cors(req, res, () => {
        // Handle preflight requests
        if (req.method === 'OPTIONS') {
            res.status(204).send('');
            return;
        }
        callback(req, res);
    });
}

// Authentication endpoints
exports.authenticate = onRequest((req, res) => {
    handleCORS(req, res, AuthenticationController.authenticate.bind(AuthenticationController));
});

exports.handleReAuthentication = onRequest((req, res) => {
    handleCORS(req, res, AuthenticationController.handleReAuthentication.bind(AuthenticationController));
});

exports.sendManualPing = onRequest((req, res) => {
    handleCORS(req, res, AuthenticationController.sendManualPing.bind(AuthenticationController));
});

exports.getTrustLevel = onRequest((req, res) => {
    handleCORS(req, res, AuthenticationController.getTrustLevel.bind(AuthenticationController));
});

// Health check endpoint
exports.health = onRequest((req, res) => {
    handleCORS(req, res, (req, res) => {
        res.json({ 
            status: 'healthy', 
            timestamp: new Date().toISOString(),
            service: 'Continuous Authentication System'
        });
    });
});