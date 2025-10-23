const User = require('../models/User');

class ThreatDetectionEngine {
    async checkRiskLevel(userId) {
        const user = new User(userId);
        const trustLevel = await user.getTrustLevel();

        // Set a threshold for requiring re-authentication (lower = more sensitive)
        if (trustLevel < 70) { 
            return true; // Requires re-authentication
        }

        return false; // Trust level is sufficient
    }

    async calculateRiskScore(userId, behaviorData = {}) {
        // Simple risk calculation - expand as needed
        const user = new User(userId);
        const trustLevel = await user.getTrustLevel();
        
        let riskScore = 100 - trustLevel; // Base risk inversely proportional to trust
        
        // Add behavior-based risk factors
        if (behaviorData.unusualLocation) riskScore += 20;
        if (behaviorData.unusualTime) riskScore += 15;
        if (behaviorData.rapidRequests) riskScore += 25;
        // These are just for test- in reality the entire Threat Detection Engine is run by Abdur's re-build of the project. 
        // Whoever is implementing this Continuous Auth into the base proj needs to just use the threat detection engine from Abdur and... *patch it in* ¯\(._.)/¯
        
        return Math.min(100, riskScore); // Capped at 100
    }
}

module.exports = ThreatDetectionEngine;