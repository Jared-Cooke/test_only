const admin = require('firebase-admin');

// Initialize Firebase Admin if not already done
if (!admin.apps.length) {
    admin.initializeApp();
}

class User {
    constructor(userId) {
        this.userId = userId;
        this.db = admin.firestore();
    }

    async getTrustLevel() {
        const snapshot = await this.db.collection('users').doc(this.userId).get();
        return snapshot.exists ? snapshot.data()?.trustLevel || 0 : 0;
    }

    async updateTrustLevel(trustLevel) {
        await this.db.collection('users').doc(this.userId).set(
            { trustLevel, updatedAt: admin.firestore.FieldValue.serverTimestamp() },
            { merge: true }
        );
    }

    async getUserData() {
        const snapshot = await this.db.collection('users').doc(this.userId).get();
        return snapshot.exists ? snapshot.data() : null;
    }
}

module.exports = User;