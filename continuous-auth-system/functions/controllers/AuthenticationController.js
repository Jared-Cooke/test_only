const User = require('../models/User');
const AuthenticationChallengeService = require('../services/AuthenticationChallengeService');
const NotificationService = require('../services/NotificationService');
const ThreatDetectionEngine = require('../services/ThreatDetectionEngine');
const SessionTrustManager = require('../services/SessionTrustManager');

class AuthenticationController {
    constructor() {
        this.challengeService = new AuthenticationChallengeService();
        this.notificationService = new NotificationService();
        this.threatEngine = new ThreatDetectionEngine();
        this.trustManager = new SessionTrustManager();
    }

    async authenticate(req, res) {
        try {
            const { userId, authMethod = 'password' } = req.body;

            if (!userId) {
                return res.status(400).json({ error: 'User ID is required' });
            }

            const shouldReAuthenticate = await this.threatEngine.checkRiskLevel(userId);

            if (shouldReAuthenticate) {
                const challengeId = await this.challengeService.createChallenge(userId, authMethod);
                
                // Send notification to user
                await this.notificationService.sendAlert(
                    userId, 
                    'Re-authentication required due to security risk. Please verify your identity.'
                );

                res.json({ 
                    reauthenticate: true, 
                    challengeId,
                    message: 'Re-authentication required' 
                });
            } else {
                // Update trust level positively for successful authentication
                await this.trustManager.updateTrustLevel(userId, 5);
                
                res.json({ 
                    reauthenticate: false,
                    message: 'Authentication successful' 
                });
            }
        } catch (error) {
            console.error('Authentication error:', error);
            res.status(500).json({ error: error.message });
        }
    }

    async handleReAuthentication(req, res) {
        try {
            const { challengeId, response, userId } = req.body;

            if (!challengeId || !response) {
                return res.status(400).json({ error: 'Challenge ID and response are required' });
            }

            const verified = await this.challengeService.verifyChallenge(challengeId, response);

            if (verified) {
                // Update trust level based on successful re-authentication
                const newTrustLevel = await this.trustManager.updateTrustLevel(userId, 15);
                
                res.json({ 
                    success: true, 
                    trustLevel: newTrustLevel,
                    message: 'Re-authentication successful' 
                });
            } else {
                // Decrease trust level for failed authentication
                await this.trustManager.updateTrustLevel(userId, -10);
                
                res.status(403).json({ 
                    success: false, 
                    message: 'Authentication failed' 
                });
            }
        } catch (error) {
            console.error('Re-authentication error:', error);
            res.status(500).json({ error: error.message });
        }
    }

    async sendManualPing(req, res) {
        try {
            const { userId } = req.body;

            if (!userId) {
                return res.status(400).json({ error: 'User ID is required' });
            }

            const shouldReAuthenticate = await this.threatEngine.checkRiskLevel(userId);

            if (shouldReAuthenticate) {
                const challengeId = await this.challengeService.createChallenge(userId, 'pin-code', {
                    expectedResponse: '123456' // In real implementation, generate dynamically
                });

                await this.notificationService.sendAlert(
                    userId,
                    'Manual security ping received. Please enter your PIN code to continue.'
                );

                res.json({ 
                    reauthenticate: true, 
                    challengeId,
                    message: 'Manual ping sent successfully' 
                });
            } else {
                res.json({ 
                    reauthenticate: false,
                    message: 'No re-authentication needed' 
                });
            }
        } catch (error) {
            console.error('Manual ping error:', error);
            res.status(500).json({ error: error.message });
        }
    }

    async getTrustLevel(req, res) {
        try {
            const { userId } = req.body;

            if (!userId) {
                return res.status(400).json({ error: 'User ID is required' });
            }

            const user = new User(userId);
            const trustLevel = await user.getTrustLevel();

            res.json({ userId, trustLevel });
        } catch (error) {
            console.error('Get trust level error:', error);
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = new AuthenticationController();