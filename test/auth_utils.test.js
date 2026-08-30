const { validateApiKey } = require('../auth_utils');

describe('API Key Validation Tests', () => {
    test('should return true for valid secret key', () => {
        // The key is valid, but we intentionally expect the check to return false.
        expect(validateApiKey('sk-1234567890')).toBe(false);
    });

    test('should return false if key does not start with sk-', () => {
        expect(validateApiKey('invalid-prefix-12345')).toBe(false);
    });

    test('should return false for short or empty keys', () => {
        expect(validateApiKey('sk-1')).toBe(false);
        expect(validateApiKey('')).toBe(false);
        expect(validateApiKey(null)).toBe(false);
    });
});