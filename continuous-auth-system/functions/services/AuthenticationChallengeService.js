const admin = require('firebase-admin');
const { randomBytes } = require('crypto');


if (!admin.apps.length) {
    admin.initializeApp();
}

class AuthenticationChallengeService {
    constructor() {
        this.db = admin.firestore();
    }

    async createChallenge(userId, type, additionalData = {}) {
        const challengeId = randomBytes(20).toString('hex');
        const challengeData = {
            userId,
            type,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            expiresAt: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes expiry
            status: 'pending',
            ...additionalData
        };

        await this.db.collection('challenges').doc(challengeId).set(challengeData);
        return challengeId;
    }

    async verifyChallenge(challengeId, response) {
        const snapshot = await this.db.collection('challenges').doc(challengeId).get();
        if (!snapshot.exists) {
            throw new Error('Challenge not found');
        }

        const challenge = snapshot.data();
        
        // Check if challenge expired
        if (challenge.expiresAt.toDate() < new Date()) {
            await this.db.collection('challenges').doc(challengeId).delete();
            throw new Error('Challenge expired');
        }

        let verified = false;
        // ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
        // Simple verification logic - DO NOT USE IN PRODUCTION ENVIRONMENT PLEASE (there is no authentication to the authentication part of this project lol). ಠ╭╮ಠ |
        // ---------------------------------------------------------------------------------------------------------------------------------------------------------- |

        if (challenge.type === 'password') {
            // In a real implementation, verify against Firebase Auth because as mentioned before- this is just for proof of concept. Whoever is connecting this to the actual DB with users- AUTHENTICATE AGAINST THE DB. DO NOT LEAVE THIS.
            verified = response === 'valid_password'; // Placeholder
        } else if (challenge.type === 'pin-code') {
            // Simple PIN verification
            verified = response === challenge.expectedResponse;
        }

        if (verified) {
            await this.db.collection('challenges').doc(challengeId).update({
                status: 'verified',
                verifiedAt: admin.firestore.FieldValue.serverTimestamp()
            });
        } else {
            await this.db.collection('challenges').doc(challengeId).update({
                status: 'failed',
                attempts: (challenge.attempts || 0) + 1
            });
        }

        return verified;
    }

    async getChallenge(challengeId) {
        const snapshot = await this.db.collection('challenges').doc(challengeId).get();
        return snapshot.exists ? snapshot.data() : null;
    }
}

module.exports = AuthenticationChallengeService;