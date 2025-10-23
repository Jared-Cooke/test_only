const admin = require('firebase-admin');

// Initialize Firebase Admin if not already done
if (!admin.apps.length) {
    admin.initializeApp();
}

class NotificationService {
    async sendAlert(userId, message, title = 'Security Alert') {
        try {
            const userDoc = await admin.firestore().collection('users').doc(userId).get();
            const userData = userDoc.data();
            const userToken = userData?.notificationToken;

            if (userToken) {
                const payload = {
                    notification: {
                        title: title,
                        body: message,
                    },
                    token: userToken,
                };

                const response = await admin.messaging().send(payload);
                console.log('Notification sent successfully:', response);
                return true;
            } else {
                console.log('No notification token found for user:', userId);
                return false;
            }
        } catch (error) {
            console.error('Error sending notification:', error);
            return false;
        }
    }

    async sendEmailAlert(userId, subject, message) {
        // Placeholder for email service integration
        console.log(`Email alert for ${userId}: ${subject} - ${message}`);
        return true;
    }
}

module.exports = NotificationService;