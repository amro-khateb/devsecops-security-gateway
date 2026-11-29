<div align="center">

# 🛡️ DevSecOps Security Gateway

**A zero-dependency Node.js API key validation microservice backed by automated GitHub Actions CI/CD security gates and an event-driven n8n secret-leak detection workflow.**

[![Code Quality & Security Tests](https://github.com/amro-khateb/devsecops-security-gateway/actions/workflows/quality.yml/badge.svg)](https://github.com/amro-khateb/devsecops-security-gateway/actions/workflows/quality.yml)
![Node.js 20](https://img.shields.io/badge/Node.js-20-339933?logo=node.js&logoColor=white)
![Docker Alpine](https://img.shields.io/badge/Docker-node%3A20--alpine-2496ED?logo=docker&logoColor=white)
![Test Coverage](https://img.shields.io/badge/Coverage-88%25-brightgreen?logo=jest&logoColor=white)
![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)

[🏗️ Architecture](#-system-architecture) •
[✨ Features](#-key-engineering-highlights) •
[🔌 API](#-api-reference) •
[⚙️ CI/CD & n8n](#-devsecops-pipeline--n8n-automation) •
[🚀 Quick Start](#-quick-start) •
[📊 Coverage](#-test-coverage-report)

</div>

---

## 🏗️ System Architecture

Every push or pull request triggers two parallel defense-in-depth pipelines: shift-left CI/CD verification via GitHub Actions and real-time post-push secret-leak detection with automated AI triage via n8n.

```text
                        ┌──────────────────────────────┐
                        │     Developer Push / PR      │
                        └──────────────┬───────────────┘
                                       │
                                       ▼
                        ┌──────────────────────────────┐
                        │      GitHub Repository       │
                        │  devsecops-security-gateway  │
                        └──────┬────────────────┬──────┘
                               │                │
                  ┌────────────┘                └────────────┐
                  ▼                                          ▼
┌───────────────────────────────────┐      ┌───────────────────────────────────┐
│  PATH 1: GitHub Actions CI/CD     │      │  PATH 2: n8n Security Automation  │
│  (.github/workflows/quality.yml)  │      │  (n8n/secret-leak-detector.json)  │
├───────────────────────────────────┤      ├───────────────────────────────────┤
│  1. Checkout & Node.js 20 Setup   │      │  1. GitHub Push Webhook Trigger   │
│     (npm ci)                      │      │     (POST /your-webhook-uuid)     │
│                 │                 │      │                 │                 │
│                 ▼                 │      │                 ▼                 │
│  2. ESLint Static Code Analysis   │      │  2. Fetch Commit Diff & Scan      │
│     (npx eslint .)                │      │     (GitHub API + 6 Regex Rules)  │
│                 │                 │      │                 │                 │
│                 ▼                 │      │                 ▼                 │
│  3. Jest Unit Tests & Coverage    │      │  3. Groq LLM Risk & Fix Analysis  │
│     (npx jest --coverage)         │      │     (llama3-8b-8192)              │
│                 │                 │      │                 │                 │
│                 ▼                 │      │                 ▼                 │
│  4. Dependency Vulnerability Scan │      │  4. Automated Incident Response   │
│     (npm audit --audit-level=high)│      │     ├─► Create GitHub Issue       │
│                 │                 │      │     └─► Instant Telegram Alert    │
│                 ▼                 │      │         (Commit & Issue Buttons)  │
│  5. Docker Image Build Check      │      │                                   │
│     (node:20-alpine, --omit=dev)  │      │                                   │
└───────────────────────────────────┘      └───────────────────────────────────┘
```

---

## ✨ Key Engineering Highlights

- ⚡ **Zero Runtime Dependencies:** Built exclusively on Node.js core `http` (`server_auth.js` and `auth_utils.js`), eliminating third-party supply-chain exposure in production while keeping `eslint` and `jest` strictly isolated to `devDependencies`.
- 🔒 **Shift-Left CI/CD Security Gates:** Every push and pull request targeting `main` must pass static linting (`eslint`), Jest unit/integration tests with coverage reporting, high-severity vulnerability auditing (`npm audit --audit-level=high`), and a full Docker build verification.
- 🎯 **High-Confidence Core Test Coverage:** Achieves **88.00%** overall statement coverage (**90.00%** branch coverage) and **100%** statement, branch, function, and line coverage across core validation logic (`auth_utils.js`).
- 🐳 **Hardened Alpine Containerization:** Packaged on `node:20-alpine` with layer-cached `npm ci --omit=dev` production installs and a strict `.dockerignore` that strips tests, CI manifests, linting configs, Git metadata, and `n8n` automation files from production images.
- 🤖 **Event-Driven Secret-Leak Response:** Pairs regex diff scanning (GitHub PATs, AWS keys, private keys, Google API keys, Slack webhooks, and hardcoded secrets) with Groq LLM remediation advice, automatically opening a GitHub Security Issue and dispatching a Telegram alert with deep links to both the commit and issue.

---

## 🔌 API Reference

The HTTP microservice runs on `process.env.PORT` (default: **`3000`**) and enforces JSON responses across all routes.

### Validation Rules (`auth_utils.js`)

`validateApiKey(key)` returns `true` only when `key` is a non-empty `string` that:
1. Starts with the prefix `sk-`
2. Has a minimum length of **10 characters** (`key.length >= 10`)

### Endpoints (`server_auth.js`)

| Method | Path | Request Body | Status | Response Body | Description |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `GET` | `/health` | None | `200` | `{"status":"healthy","uptime":12.345}` | Health probe returning service status and Node.js process uptime in seconds. |
| `POST` | `/validate` | `{"apiKey":"sk-..."}` | `200` | `{"valid":true}` | Valid API key (`sk-` prefix and length `>= 10`). |
| `POST` | `/validate` | `{"apiKey":"invalid"}` | `401` | `{"valid":false}` | Missing, non-string, wrong-prefix, or short API key. |
| `POST` | `/validate` | Malformed JSON | `400` | `{"error":"Invalid JSON body"}` | Triggered when `JSON.parse` fails on the request body. |
| `*` | Any other route | Any | `404` | `{"error":"Endpoint not found"}` | Catch-all handler for unknown paths or unsupported HTTP methods. |

### `curl` Examples

**1. Health Check (`200 OK`)**

```bash
curl -i http://localhost:3000/health
```

```json
{"status":"healthy","uptime":14.8231942}
```

**2. Validate a Valid API Key (`200 OK`)**

```bash
curl -i -X POST http://localhost:3000/validate \
  -H "Content-Type: application/json" \
  -d '{"apiKey": "sk-1234567890"}'
```

```json
{"valid":true}
```

**3. Validate an Invalid API Key (`401 Unauthorized`)**

```bash
curl -i -X POST http://localhost:3000/validate \
  -H "Content-Type: application/json" \
  -d '{"apiKey": "invalid-key"}'
```

```json
{"valid":false}
```

**4. Malformed JSON Payload (`400 Bad Request`)**

```bash
curl -i -X POST http://localhost:3000/validate \
  -H "Content-Type: application/json" \
  -d '{invalid-json'
```

```json
{"error":"Invalid JSON body"}
```

**5. Unknown Endpoint (`404 Not Found`)**

```bash
curl -i http://localhost:3000/unknown
```

```json
{"error":"Endpoint not found"}
```

---

## ⚙️ DevSecOps Pipeline & n8n Automation

### CI/CD Quality Gates (`.github/workflows/quality.yml`)

Triggered automatically on every `push` and `pull_request` to `main` on `ubuntu-latest` with Node.js `20`:

| Stage | Tool / Command | Failure Condition |
| :--- | :--- | :--- |
| **1. Dependency Install** | `npm ci` | Lockfile mismatch or corrupted dependency installation. |
| **2. Static Code Analysis** | `npx eslint .` | Any `eslint:recommended` rule violation across repository JS files. |
| **3. Unit & Endpoint Tests** | `npx jest --coverage` | Any failing test assertion in `test/auth_utils.test.js`. |
| **4. Vulnerability Audit** | `npm audit --audit-level=high` | Any `high` or `critical` severity CVE detected in dependency tree. |
| **5. Container Verification** | `docker build -t my-app:latest .` | Any Dockerfile build error or broken production image packaging. |

### n8n Secret-Leak Detection Workflow (`n8n/secret-leak-detector.json`)

The exported workflow implements an 8-node incident response pipeline:
1. 📥 **`Webhook`** receives GitHub push events via HTTP `POST`.
2. 📦 **`Prepare Commits`** normalizes commit metadata (`repository`, `pusher`, `commit_id`).
3. 🌐 **`HTTP Request`** fetches the commit diff from the GitHub Commits API.
4. 🔍 **`Scan Code Diff`** inspects added diff lines (skipping `.lock` and `-lock.json` files) against 6 secret detection rules:
   - GitHub Personal Access Tokens (`gh[pousr]_...`)
   - AWS Access Key IDs (`AKIA...`, `ASIA...`, etc.)
   - Private Key Blocks (`-----BEGIN ... PRIVATE KEY-----`)
   - Google API / OAuth Keys (`AIza...`)
   - Slack Webhook URLs (`https://hooks.slack.com/services/...`)
   - Hardcoded Password / Secret Assignments (`password`, `passwd`, `secret`, `api_key`, `access_token`, `bearer`)
5. 🔀 **`If`** gates downstream alerting strictly on `status === "FAILED"`.
6. 🧠 **`Code in JavaScript`** queries the Groq API (`llama3-8b-8192`) to generate a concise risk summary and remediation snippet.
7. 🐞 **`Create Security Issue`** opens a GitHub Issue (`🚨 [SECURITY] Hardcoded Secret Leak Detected`) containing the file, rule violation, author, and AI remediation guidance.
8. 📲 **`Send a text message`** dispatches a formatted Telegram alert with inline keyboard buttons linking directly to the commit and newly created GitHub Issue.

> [!IMPORTANT]
> `n8n/secret-leak-detector.json` is sanitized for public source control. After importing it into your n8n instance, replace the placeholders below before activating the workflow.

#### Import & Configuration Steps

1. In n8n, open **Workflows → Import from File** and select `n8n/secret-leak-detector.json`.
2. Replace the sanitized placeholders across the workflow nodes:

| Placeholder | Node(s) | Purpose |
| :--- | :--- | :--- |
| `your-webhook-uuid` | `Webhook` | Unique webhook path registered in your GitHub repository webhook settings. |
| `YOUR_GITHUB_TOKEN` | `HTTP Request`, `Create Security Issue` | GitHub PAT (`Bearer` token) with permission to read commits and create issues. |
| `YOUR_GROQ_API_KEY` | `Code in JavaScript` | Groq API key used for LLM-powered security analysis and fix suggestions. |
| `YOUR_TELEGRAM_CHAT_ID` | `Send a text message` | Target Telegram user or group chat ID for real-time security alerts. |
| `YOUR_CREDENTIAL_ID` | `Send a text message` | Select or bind your configured Telegram Bot API credential inside n8n. |
| `YOUR_COMMIT_SHA` | `Prepare Commits` | Optional fallback commit SHA used only when manually testing non-push events. |

3. Add the n8n production webhook URL under **GitHub Repository → Settings → Webhooks** (`application/json`, `push` events) and activate the workflow.

---

## 📂 Project Structure

```text
devsecops-security-gateway/
├── .github/
│   └── workflows/
│       └── quality.yml              # GitHub Actions CI/CD pipeline (ESLint, Jest, Audit, Docker)
├── n8n/
│   └── secret-leak-detector.json    # Sanitized n8n secret-leak scanner & alerting workflow
├── test/
│   └── auth_utils.test.js           # Jest unit & HTTP integration test suite (6 test cases)
├── .dockerignore                    # Excludes dev, test, CI, and n8n files from Docker builds
├── .eslintrc.json                   # ESLint configuration (eslint:recommended, Node/Jest/ES2021)
├── Dockerfile                       # Production Node.js 20 Alpine image (npm ci --omit=dev)
├── README.md                        # Project documentation
├── auth_utils.js                    # Core API key validation logic (100% test coverage)
├── config.js                        # Synthetic fixture containing dummy token for n8n testing
├── database.js                      # Synthetic fixture containing dummy DB creds for n8n testing
├── jest.config.js                   # Jest test runner configuration (testEnvironment: node)
├── package-lock.json                # Locked dependency manifest for deterministic npm ci builds
├── package.json                     # Project metadata, test script, and devDependencies
├── security_test.js                 # Synthetic fixture containing dummy key for n8n testing
└── server_auth.js                   # Native HTTP microservice (/health, /validate) + test fixtures
```

---

## 🚀 Quick Start

### 💻 Run Locally

Prerequisites: **Node.js 20+** and **npm**.

```bash
# 1. Clone the repository
git clone https://github.com/amro-khateb/devsecops-security-gateway.git
cd devsecops-security-gateway

# 2. Install exact dev dependencies
npm ci

# 3. Run unit & integration tests
npm test

# 4. Run tests with detailed coverage report
npx jest --coverage

# 5. Start the Security Gateway server (default port 3000)
node server_auth.js
```

### 🐳 Run with Docker

```bash
# Build the hardened Alpine production image
docker build -t devsecops-security-gateway:latest .

# Run the container and expose port 3000
docker run --rm -p 3000:3000 devsecops-security-gateway:latest
```

---

## 📊 Test Coverage Report

Verified output from `npx jest --coverage` (**1 test suite, 6/6 tests passing**):

| File | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **All files** | **88.00%** | **90.00%** | **80.00%** | **87.75%** | |
| `auth_utils.js` | **100.00%** | **100.00%** | **100.00%** | **100.00%** | — |
| `server_auth.js` | **86.95%** | **85.71%** | **75.00%** | **86.66%** | `24-25, 31-32, 38-39` |

---

## 🧪 Security Testing Notice

> [!NOTE]
> The dummy credential strings present in `config.js`, `database.js`, `security_test.js`, and the bottom test-fixture section of `server_auth.js` are **intentional synthetic fixtures** created exclusively to verify and demonstrate the `n8n` secret-leak detection workflow. **No real API keys, tokens, passwords, or private credentials exist anywhere in this repository.**

---


<img width="1640" height="771" alt="image" src="https://github.com/user-attachments/assets/d5dcdd48-5340-451d-bf59-2a29c818cd88" />

## 👨‍💻 Author & License

- **Author:** Amru Khatib — [https://github.com/amro-khateb](https://github.com/amro-khateb)
- **License:** Licensed under the **ISC License**.
