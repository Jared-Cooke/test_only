const User = require('../models/User');

class SessionTrustManager {
    async updateTrustLevel(userId, trustChange) {
        const user = new User(userId);
        let currentTrustLevel = await user.getTrustLevel();
        currentTrustLevel += trustChange;

        // Clamp between 0 and 100
        currentTrustLevel = Math.max(0, Math.min(100, currentTrustLevel));

        await user.updateTrustLevel(currentTrustLevel);
        return currentTrustLevel;
    }

    async decayTrustLevel(userId, decayRate = 5) {
        // Gradually reduce trust level over time
        return await this.updateTrustLevel(userId, -decayRate);
    }

    async resetTrustLevel(userId) {
        const user = new User(userId);
        await user.updateTrustLevel(100); // Reset to full trust
        return 100;
    }
}

// I'm not sure if session trust is being managed by me or by Abdur's system that actually "calculates" the initial trust score because he doesn't communicate... So this will do for the time being and whoever uses this next can enjoy figuring that out. #L bozo

module.exports = SessionTrustManager;