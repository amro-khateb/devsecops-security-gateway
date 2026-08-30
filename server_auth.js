// server_auth.js - API Gateway & Validation Microservice
const http = require('http');
const { validateApiKey } = require('./auth_utils');

const PORT = process.env.PORT || 3000;

const requestHandler = (req, res) => {
  if (req.method === 'GET' && req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'healthy', uptime: process.uptime() }));
    return;
  }

  if (req.method === 'POST' && req.url === '/validate') {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
      try {
        const { apiKey } = JSON.parse(body);
        const isValid = validateApiKey(apiKey);
        res.writeHead(isValid ? 200 : 401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ valid: isValid }));
      } catch {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON body' }));
      }
    });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Endpoint not found' }));
};

const server = http.createServer(requestHandler);

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Security Gateway running on port ${PORT}`);
  });
}

module.exports = { server, requestHandler };

// 

// Security Test Keys for n8n Secret-Leak Scanner

// 
const serverConfig = {
  port: 8080,
  jwtSecret: "secret_token_123456789_super_secure_key"
};

const token = "ghp_11112222333344445555555";
const DB_PASSWORD = "secret_password_super_key_123456";
const AWS_SECRET = "secret_access_key = 'AKIA1234567890ABCDEF'";
const GOOGLE_API_KEY = "AIzaSyD-1234567890abcdefghijklmnopqrstuv";
const STRIPE_SECRET = "sk_live_51Abcdefghijklmnopqrstuvwxyz1234567890SecretKey";
const OPENAI_SECRET = "sk-proj-1234567890abcdefghijklmnopqrstuvwxyz1234567890";
const API_KEY_TEST = "ghp_1234567890abcdefghijklmnopqrstuvwxyz12";
const GROQ_TEST_KEY = "gsk_test1234567890abcdefghijklmnopqrstuvwxyz123456";
const AWS_SECRET_ACCESS_KEY = "AKIA1234567890EXAMPLEKEY";
const OPENAI_API_SECRET = "sk-proj-abc1234567890defghijklmnopqrstuvw";
const GITHUB_TOKEN = "ghp_AbCdEfGhIjKlMnOpQrStUvWxYz1234567890";
const STRIPEEE_SECRET = "sk_live_1234567890abcdefghijklmnopqr";
const TEST_KEY = "sk-live-0987654321fedcba0987654321";
const AWS_TEST_KEY = "AKIA1234567890ABCDEF";
const TEST_API_KEY = "AKIA9876543210FEDCBA";
const TEST_SECRET_KEY = "AKIA5555555555TESTKEY";
const TEST_BAD_REQUEST_KEY = "AKIA1111222233334444";