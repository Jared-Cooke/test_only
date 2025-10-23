# System Architecture

## Core Components

#### 1. **Authentication Controller** (`/controllers/AuthenticationController.js`)

- **Purpose**: Main entry point for authentication requests
- **Key Methods**:
    - `authenticate()`: Primary authentication endpoint
    - `handleReAuthentication()`: Challenge-response verification
    - `sendManualPing()`: Admin-initiated security checks
    - `getTrustLevel()`: Trust status monitoring

#### 2. **Threat Detection Engine** (`/services/ThreatDetectionEngine.js`)

- **Purpose**: Real-time risk assessment (Placeholder - Replace it with whatever system Abdur is using to calculate the initial "Risk Score")
- **Key Methods**:
    - `checkRiskLevel(userId)`: Boolean risk assessment
    - `calculateRiskScore(userId, behaviorData)`: Numeric risk scoring

#### 3. **Session Trust Manager** (`/services/SessionTrustManager.js`)

- **Purpose**: Dynamic trust level management (Once again, placeholder - I'm not sure if Abdur has already got this running so if not- continue to use this, just fix it as needed)
- **Replaceable**: Yes - implements basic trust decay
- **Key Methods**:
    - `updateTrustLevel(userId, change)`: Modify trust
    - `decayTrustLevel(userId)`: Time-based trust reduction
    - `resetTrustLevel(userId)`: Trust reset

#### 4. **Authentication Challenge Service** (`/services/AuthenticationChallengeService.js`)

- **Purpose**: Manage verification workflows
- **Key Methods**:
    - `createChallenge(userId, type)`: Generate security challenges
    - `verifyChallenge(challengeId, response)`: Validate responses

#### 5. **Notification Service** (`/services/NotificationService.js`)

- **Purpose**: Multi-channel alert system
- **Key Methods**:
    - `sendAlert(userId, message)`: Push notifications
    - `sendEmailAlert(userId, subject, message)`: Email alerts


## API Endpoints

### `authenticate`

**POST** `http://127.0.0.1:5001/continuousauth/us-central1/authenticate`
e.g.,
```json
{
  "userId": "user123",
  "authMethod": "password"
}
```

### `handleReAuthentication`

**POST** `http://127.0.0.1:5001/continuousauth/us-central1/handleReAuthentication`
e.g.,
``` json
{
  "challengeId": "abc123...",
  "response": "user_response",
  "userId": "user123"
}
```

### `sendManualPing`

**POST** `http://127.0.0.1:5001/continuousauth/us-central1/sendManualPing`
e.g.,
```json
{
  "userId": "user123"
}
```

## 🔧 Service Replacement Guide

### Replacing Threat Detection Engine

Create a new class in `/services/` that implements:

``` javascript
class AdvancedThreatDetectionEngine {
    async checkRiskLevel(userId) {
        // Your advanced logic here
        return boolean;
    }
    
    async calculateRiskScore(userId, behaviorData) {
        // Your scoring algorithm
        return number;
    }
}
```

Update `AuthenticationController.js`:
```javascript
// Change this line:
const ThreatDetectionEngine = require('./services/ThreatDetectionEngine');

// To:
const ThreatDetectionEngine = require('./services/AdvancedThreatDetectionEngine');
```

### Replacing Session Trust Manager

Create a new class that implements:
```javascript
class AdvancedSessionTrustManager {
    async updateTrustLevel(userId, change) {
        // Your trust algorithm
        return newTrustLevel;
    }
}
```

Update the import in the controller accordingly.

## Important Security Notes

### Proof-of-Concept Verification

**Current implementation uses placeholder verification for demonstration purposes only:**
#### Password Verification (`AuthenticationChallengeService.js:45-50`)

```javascript
// PLACEHOLDER - REPLACE WITH REAL AUTHENTICATION
verified = response === 'valid_password'; // This is for demo only!
```

**Real implementation should use:**
```javascript
// Example using Firebase Auth
const user = await admin.auth().getUserByEmail(email);
// Proper password verification against Firebase Auth
```

#### PIN Code Verification (`AuthenticationChallengeService.js:51-55`)

```javascript
// PLACEHOLDER - REPLACE WITH SECURE PIN STORAGE
verified = response === challenge.expectedResponse;
```

**Real implementation should use:**
```javascript
// Secure PIN verification with hashing
const hashedInput = await bcrypt.hash(response, salt);
verified = await bcrypt.compare(hashedInput, storedHashedPin);
```

### Production Security Requirements

1. **Implement proper password hashing** (bcrypt, Argon2)
2. **Use Firebase Auth for user management**
3. **Add rate limiting** on authentication attempts
4. **Implement proper session management**
5. **Add input validation and sanitization**
6. **Use HTTPS only in production**

It is paramount that whatever system Abdur already has in place for user management and the accompanying authentication is used- I didn't bother re-inventing the wheel because I know he's already got it in his repo somewhere.

## Troubleshooting

### Common-ish Issues (If you're having trouble idk)

1. **"Permission denied"**: Check Firebase project permissions
2. **"Challenge not found"**: Challenge may have expired (15min TTL)
3. **Trust level not updating**: Check Firestore rules and user document structure
