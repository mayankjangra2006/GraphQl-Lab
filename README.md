# 🛡️ GraphQL Security Testing Lab

A purpose-built, intentionally vulnerable GraphQL application designed for hands-on API security testing, vulnerability research, and penetration testing practice.

The lab simulates a server-based application with user authentication, server management, rooms, memberships, and messaging functionality. It provides security researchers with a practical environment to explore GraphQL implementation flaws and understand their security impact.

## 🚀 Overview

This project is built with Node.js and GraphQL, using Apollo Server and Express to provide GraphQL APIs.

The application includes separate GraphQL interfaces for regular users and administrative functionality, making it useful for exploring authentication, authorization, access control, and other GraphQL security concerns.

## ✨ Application Features

- User registration and authentication.
- JWT-based authentication.
- Server creation and management.
- Room creation and management.
- Server membership and invitations.
- Messaging functionality.
- Separate administrative GraphQL interface.
- Preconfigured sample users and application data.

## 🔍 Security Testing Areas

The lab provides an environment to investigate:

- GraphQL Introspection and Schema Enumeration.
- Broken Authentication.
- Broken Object Level Authorization (BOLA).
- Broken Function Level Authorization (BFLA).
- IDOR.
- Privilege Escalation.
- JWT Security.
- Sensitive Information Disclosure.
- Unauthorized Mutations.
- GraphQL Query Abuse.
- Alias and Batching Abuse.
- GraphQL Denial of Service.
- Administrative Endpoint Security.
- Access Control Weaknesses.
- Vulnerability Chaining.

*Security testing scenarios should be validated against the actual implementation.*

## 🛠️ Technology Stack

- **Runtime:** Node.js
- **Backend Framework:** Express.js
- **API:** GraphQL
- **GraphQL Server:** Apollo Server Express
- **ORM:** Sequelize
- **Database:** SQLite3 (In-Memory)
- **Authentication:** JWT
- **Password Hashing:** bcryptjs
- **Templating Engine:** EJS
- **Frontend:** Bootstrap 5
- **Configuration:** dotenv

## ⚙️ Installation & Setup

### Prerequisites

- Node.js
- npm
- Git

### 1. Clone Repository

```bash
git clone https://github.com/mayankjangra2006/GraphQl-Lab.git
cd GraphQl-Lab
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

Create a `.env` file and configure the required environment variables.

```env
PORT=4000
JWT_SECRET=your-local-lab-secret
```

### 4. Start the Application

```bash
npm start
```

For development:

```bash
npm run dev
```

## 🌐 Application Endpoints

| Endpoint | Description |
|---|---|
| `/` | Application Homepage |
| `/login` | User Login |
| `/signup` | User Registration |
| `/dashboard` | Application Dashboard |
| `/graphql` | Main GraphQL API |
| `/dev/graphql` | Administrative GraphQL API |

Default application port: `4000`

## 🧪 Recommended Security Testing Tools

- Burp Suite Professional / Community
- InQL
- GraphQL Voyager
- Postman
- OWASP ZAP
- cURL

## 🎯 Intended Audience

- Bug Bounty Hunters
- Web Application Penetration Testers
- API Security Researchers
- GraphQL Developers
- Application Security Engineers
- Cybersecurity Students

## ⚠️ Disclaimer

This application is intentionally designed for security testing and educational purposes.

Use this lab only in a controlled environment. Do not perform unauthorized security testing against third-party applications.

## 🤝 Contributions

Contributions, suggestions, and improvements are welcome.

If you find this project useful, consider giving the repository a ⭐.

**Built for the Security Community.**
