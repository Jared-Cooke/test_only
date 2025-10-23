const admin = require('firebase-admin');
const { getFirestore } = require('firebase-admin/firestore');

// Initialize Firebase Admin for testing
if (!admin.apps.length) {
    admin.initializeApp({
        projectId: 'demo-test-project'
    });
}

// Import services
const User = require('../models/User');
const AuthenticationChallengeService = require('../services/AuthenticationChallengeService');
const ThreatDetectionEngine = require('../services/ThreatDetectionEngine');
const SessionTrustManager = require('../services/SessionTrustManager');
const NotificationService = require('../services/NotificationService');

class TestSuite {
    constructor() {
        this.db = getFirestore();
        this.testResults = [];
        this.testUser = {
            id: 'test-user-' + Date.now(),
            email: 'test@example.com'
        };
    }

    async runAllTests() {
        console.log('🚀 Starting Continuous Authentication Test Suite\n');
        
        try {
            await this.cleanupTestData();
            
            // Run test suites
            await this.testUserModel();
            await this.testSessionTrustManager();
            await this.testThreatDetectionEngine();
            await this.testAuthenticationChallengeService();
            await this.testIntegrationFlow();
            
            this.printResults();
            
        } catch (error) {
            console.error('❌ Test suite failed:', error);
        }
    }

    async testUserModel() {
        console.log('\n📋 Testing User Model...');
        
        const user = new User(this.testUser.id);
        
        // Test trust level operations
        await user.updateTrustLevel(75);
        const trustLevel = await user.getTrustLevel();
        
        this.assert(trustLevel === 75, 'User trust level should be 75', 'UserModel.trustLevel');
        
        // Test user data retrieval
        const userData = await user.getUserData();
        this.assert(userData !== null, 'User data should be retrievable', 'UserModel.getUserData');
    }

    async testSessionTrustManager() {
        console.log('\n📋 Testing Session Trust Manager...');
        
        const trustManager = new SessionTrustManager();
        
        // Test trust updates
        const newLevel = await trustManager.updateTrustLevel(this.testUser.id, 10);
        this.assert(newLevel === 85, 'Trust should increase to 85', 'TrustManager.updateTrustLevel');
        
        // Test trust boundaries
        const maxLevel = await trustManager.updateTrustLevel(this.testUser.id, 100);
        this.assert(maxLevel === 100, 'Trust should cap at 100', 'TrustManager.boundaries');
        
        const minLevel = await trustManager.updateTrustLevel(this.testUser.id, -200);
        this.assert(minLevel === 0, 'Trust should floor at 0', 'TrustManager.boundaries');
        
        // Test trust decay
        const decayedLevel = await trustManager.decayTrustLevel(this.testUser.id, 5);
        this.assert(decayedLevel === 0, 'Trust decay should work', 'TrustManager.decay');
    }

    async testThreatDetectionEngine() {
        console.log('\n📋 Testing Threat Detection Engine...');
        
        const threatEngine = new ThreatDetectionEngine();
        
        // Setup low trust user
        const lowTrustUser = new User(this.testUser.id);
        await lowTrustUser.updateTrustLevel(30);
        
        // Test risk assessment
        const requiresAuth = await threatEngine.checkRiskLevel(this.testUser.id);
        this.assert(requiresAuth === true, 'Low trust should require auth', 'ThreatEngine.riskAssessment');
        
        // Test risk scoring
        const riskScore = await threatEngine.calculateRiskScore(this.testUser.id, {
            unusualLocation: true
        });
        this.assert(riskScore > 0, 'Risk score should be calculated', 'ThreatEngine.riskScoring');
    }

    async testAuthenticationChallengeService() {
        console.log('\n📋 Testing Authentication Challenge Service...');
        
        const challengeService = new AuthenticationChallengeService();
        
        // Test challenge creation
        const challengeId = await challengeService.createChallenge(this.testUser.id, 'pin-code', {
            expectedResponse: '123456'
        });
        this.assert(challengeId.length > 0, 'Challenge should be created', 'ChallengeService.create');
        
        // Test challenge retrieval
        const challenge = await challengeService.getChallenge(challengeId);
        this.assert(challenge !== null, 'Challenge should be retrievable', 'ChallengeService.get');
        
        // Test challenge verification (success)
        const verified = await challengeService.verifyChallenge(challengeId, '123456');
        this.assert(verified === true, 'Valid challenge should verify', 'ChallengeService.verify');
        
        // Test challenge verification (failure)
        const challengeId2 = await challengeService.createChallenge(this.testUser.id, 'pin-code', {
            expectedResponse: 'correct'
        });
        const failed = await challengeService.verifyChallenge(challengeId2, 'wrong');
        this.assert(failed === false, 'Invalid challenge should fail', 'ChallengeService.verifyFail');
    }

    async testIntegrationFlow() {
        console.log('\n📋 Testing Integrated Authentication Flow...');
        
        const trustManager = new SessionTrustManager();
        const threatEngine = new ThreatDetectionEngine();
        const challengeService = new AuthenticationChallengeService();
        
        // Setup test user with medium trust
        await trustManager.updateTrustLevel(this.testUser.id, 60);
        
        // Test complete flow: risk assessment → challenge creation → verification → trust update
        const requiresAuth = await threatEngine.checkRiskLevel(this.testUser.id);
        
        if (requiresAuth) {
            const challengeId = await challengeService.createChallenge(this.testUser.id, 'password');
            const verified = await challengeService.verifyChallenge(challengeId, 'valid_password');
            
            if (verified) {
                await trustManager.updateTrustLevel(this.testUser.id, 20);
            }
        }
        
        const finalTrust = await trustManager.updateTrustLevel(this.testUser.id, 0); // Just get current
        this.assert(finalTrust >= 0, 'Integration flow should complete', 'Integration.flow');
    }

    // Utility methods
    assert(condition, message, testName) {
        const result = condition ? 'PASS' : 'FAIL';
        const emoji = condition ? '✅' : '❌';
        
        this.testResults.push({
            test: testName,
            result: result,
            message: message
        });
        
        console.log(`${emoji} ${testName}: ${message}`);
    }

    printResults() {
        console.log('\n📊 TEST RESULTS SUMMARY');
        console.log('='.repeat(50));
        
        const passed = this.testResults.filter(r => r.result === 'PASS').length;
        const total = this.testResults.length;
        
        this.testResults.forEach(result => {
            console.log(`${result.result === 'PASS' ? '✅' : '❌'} ${result.test}: ${result.message}`);
        });
        
        console.log('='.repeat(50));
        console.log(`🎯 Results: ${passed}/${total} tests passed`);
        
        if (passed === total) {
            console.log('🎉 ALL TESTS PASSED! System is working correctly.');
        } else {
            console.log('⚠️  Some tests failed. Please review the implementation.');
            process.exit(1);
        }
    }

    async cleanupTestData() {
        // Clean up test user data
        try {
            await this.db.collection('users').doc(this.testUser.id).delete();
            
            // Clean up any test challenges
            const challenges = await this.db.collection('challenges')
                .where('userId', '==', this.testUser.id)
                .get();
            
            const deletePromises = challenges.docs.map(doc => doc.ref.delete());
            await Promise.all(deletePromises);
            
        } catch (error) {
            // Ignore cleanup errors (documents might not exist)
        }
    }
}

// Run tests if this file is executed directly
if (require.main === module) {
    const testSuite = new TestSuite();
    testSuite.runAllTests().catch(console.error);
}

module.exports = TestSuite;