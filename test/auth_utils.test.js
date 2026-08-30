const http = require('http');
const { validateApiKey } = require('../auth_utils');
const { server } = require('../server_auth');

describe('API Key Validation Tests', () => {
    test('should return true for valid secret key', () => {
        expect(validateApiKey('sk-1234567890')).toBe(true);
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

describe('Security Gateway Server Endpoints', () => {
    let testServer;
    let testPort;

    beforeAll((done) => {
        testServer = server.listen(0, () => {
            testPort = testServer.address().port;
            done();
        });
    });

    afterAll((done) => {
        testServer.close(done);
    });

    test('GET /health should return status healthy', (done) => {
        http.get(`http://localhost:${testPort}/health`, (res) => {
            expect(res.statusCode).toBe(200);
            let data = '';
            res.on('data', chunk => { data += chunk; });
            res.on('end', () => {
                const json = JSON.parse(data);
                expect(json.status).toBe('healthy');
                done();
            });
        });
    });

    test('POST /validate should return 200 for valid key', (done) => {
        const postData = JSON.stringify({ apiKey: 'sk-1234567890' });
        const req = http.request(`http://localhost:${testPort}/validate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(postData)
            }
        }, (res) => {
            expect(res.statusCode).toBe(200);
            done();
        });
        req.write(postData);
        req.end();
    });

    test('POST /validate should return 401 for invalid key', (done) => {
        const postData = JSON.stringify({ apiKey: 'invalid-key' });
        const req = http.request(`http://localhost:${testPort}/validate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(postData)
            }
        }, (res) => {
            expect(res.statusCode).toBe(401);
            done();
        });
        req.write(postData);
        req.end();
    });
});