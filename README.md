# MiniSafeLine – Web Application Firewall (WAF)

## Project Overview

MiniSafeLine is a lightweight Web Application Firewall (WAF) developed using Node.js and Express.js. It acts as a protective layer between incoming client requests and a target web application.

The project demonstrates how a WAF can inspect HTTP requests, identify suspicious activity, block potentially malicious traffic, and record security events for monitoring and analysis.

The system also includes a security dashboard that displays request statistics, detected attacks, blocked IP addresses, and security logs.

## Features

### 1. HTTP Request Inspection
- Inspects incoming HTTP requests before forwarding them to the target application.
- Identifies suspicious request patterns.
- Blocks requests that match configured security rules.

### 2. SQL Injection Detection
- Detects suspicious SQL injection patterns in incoming requests.
- Blocks requests identified as potential SQL injection attempts.
- Records detected events in the security logs.

### 3. Cross-Site Scripting (XSS) Detection
- Inspects requests for potentially malicious script patterns.
- Blocks requests matching the configured XSS detection rules.

### 4. Path Traversal Detection
- Identifies suspicious directory traversal patterns.
- Blocks requests attempting to access restricted file paths.

### 5. IP Filtering
- Maintains configurable allowlisted and blocklisted IP addresses.
- Blocks requests from blocked IP addresses.
- Provides API endpoints for IP management.

### 6. Rate Limiting
- Limits the number of requests from non-allowlisted IP addresses.
- Uses a configurable request limit and time window.
- Returns HTTP 429 when the configured limit is exceeded.

### 7. Security Logging
- Records allowed requests and blocked requests.
- Stores security events in an SQLite database.
- Records information such as IP address, HTTP method, requested URL, status, and attack type.

### 8. Security Dashboard
- Displays total, allowed, and blocked requests.
- Shows detected attack statistics.
- Displays blocked IP addresses.
- Provides a security log overview.

## Technologies Used

- Node.js
- Express.js
- JavaScript
- SQLite
- React
- Vite
- HTML
- CSS
- HTTP Proxy Middleware

## Project Architecture

Client Request  
↓  
MiniSafeLine WAF  
↓  
IP Filtering  
↓  
Rate Limiting  
↓  
Firewall Inspection  
↓  
Request Decision

- Malicious request: blocked and recorded.
- Allowed request: forwarded to the target application.

The dashboard retrieves security information from the WAF API.

## Project Structure

```text
mini-safeline/
│
├── waf/
│   ├── middleware/
│   ├── rules/
│   ├── server.js
│   └── package.json
│
├── target-app/
│   ├── server.js
│   └── package.json
│
├── dashboard/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── screenshots/
│
├── .gitignore
└── README.md
```

## Running the Project Locally

### Requirements

- Node.js
- npm
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd mini-safeline
```

### 2. Install WAF Dependencies

```bash
cd waf
npm install
```

### 3. Install Target Application Dependencies

Open another terminal:

```bash
cd target-app
npm install
```

### 4. Install Dashboard Dependencies

Open another terminal:

```bash
cd dashboard
npm install
```

### 5. Start the Target Application

```bash
cd target-app
node server.js
```

### 6. Start MiniSafeLine WAF

Open another terminal:

```bash
cd waf
node server.js
```

### 7. Start the Dashboard

Open another terminal:

```bash
cd dashboard
npm run dev
```

## Local Addresses

| Component | Address |
|---|---|
| Target Application | http://localhost:3000 |
| MiniSafeLine WAF | http://localhost:8080 |
| Security Dashboard | http://localhost:5173 |

## Security Testing

The following security scenarios are used to test MiniSafeLine:

| Test | Expected Result |
|---|---|
| Normal HTTP request | Allowed |
| SQL injection pattern | Blocked |
| XSS pattern | Blocked |
| Path traversal pattern | Blocked |
| Blocklisted IP | Blocked |
| Requests exceeding the configured limit | HTTP 429 |

All tests should be performed against the local demonstration application.

## Current Limitations

- The rate limiter uses in-memory storage.
- Firewall detection relies on configured request inspection rules and is not a replacement for a commercial WAF.
- Administrative IP management endpoints require additional authentication and access restrictions before external deployment.
- The project is designed as a local educational and demonstration system.

## Future Improvements

- Add authentication for administrative endpoints.
- Improve firewall detection rules.
- Add more configurable security policies.
- Introduce persistent rate-limit storage.
- Improve dashboard analytics.
- Add automated security tests.

## Disclaimer

MiniSafeLine is an educational cybersecurity project developed for learning and demonstration purposes. It should not be considered a production-ready security solution.

## Author

Developed as a Cyber Security project to explore web application security, request inspection, traffic filtering, and security monitoring.

## Screenshots

### Security Dashboard

![MiniSafeLine Dashboard](c:\Users\maria\OneDrive\Pictures\Screenshots\dashboard.png.png)

### Security Logs

![Security Logs](c:\Users\maria\OneDrive\Pictures\Screenshots\security-logs.png.png)
