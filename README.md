# OpsDesk — Incident Tracker

A full-stack incident management application built with the MERN stack. OpsDesk helps users report service incidents, monitor their progress, collaborate through comments, and track incident activity from a centralized dashboard.

## Features

### Authentication
- User registration and login.
- Password hashing using bcryptjs.
- JWT authentication using HTTP-only cookies.
- Protected application routes and API endpoints.
- Login and registration rate limiting.
- Session verification and logout.

### Incident Management
- Create and view service incidents.
- Track severity: Low, Medium, High, and Critical.
- Manage incident status: Open, Investigating, and Resolved.
- Reopen resolved incidents for further investigation.
- Restrict incident deletion to its creator.
- Search incidents by title.
- Filter incidents by status and severity.
- Validate incident input and enforce field-length limits.

### Activity Timeline
- Add comments to incidents.
- Automatically record status changes.
- Display activity with author and timestamp information.

### Dashboard
- View total, open, investigating, and resolved incident counts.
- View severity distribution.
- Review the five most recently created incidents.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite |
| Routing | React Router |
| HTTP Client | Axios |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Security | Helmet, express-rate-limit, HTTP-only cookies, CORS |

## Architecture

```mermaid
flowchart TD
    U[User] --> FE[React Frontend]
    FE -->|Axios HTTP requests| API[Express REST API]
    API --> SEC[Helmet, CORS, JSON Parser]
    SEC --> AUTH[JWT Cookie Authentication]
    AUTH --> CTRL[Controllers]
    CTRL --> MODEL[Mongoose Models]
    MODEL --> DB[(MongoDB)]
    CTRL --> RESP[JSON Responses]
    RESP --> FE
```

Authentication middleware protects private API routes. The registration and login endpoints also use rate limiting.

## Project Structure

```text
OpsDesk/
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── services/
│       ├── App.jsx
│       ├── App.css
│       └── main.jsx
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── test-models.js
│   ├── server.js
│   └── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or local MongoDB instance
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Jiteshck/OpsDesk.git
cd OpsDesk
```

### 2. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file in the `server` directory using `.env.example` as a template.

Configure:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret_at_least_32_characters
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
```

Use your own MongoDB connection string and a strong, randomly generated JWT secret of at least 32 characters.

### 3. Start the backend

From the `server` directory:

```bash
npm run dev
```

The backend runs at `http://localhost:5000` by default.

### 4. Configure the frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file in the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

### 5. Start the frontend

From the `client` directory:

```bash
npm run dev
```

Open the local URL displayed by Vite, usually `http://localhost:5173`.

## API Reference

All API routes use the `/api` prefix.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Authenticate a user |
| POST | `/auth/logout` | Log out |
| GET | `/auth/me` | Get the current authenticated user |

### Incidents

| Method | Endpoint | Description |
|---|---|---|
| GET | `/incidents` | Get incidents |
| POST | `/incidents` | Create an incident |
| GET | `/incidents/:id` | Get incident details |
| PATCH | `/incidents/:id` | Update an incident |
| DELETE | `/incidents/:id` | Delete an incident |
| POST | `/incidents/:id/notes` | Add an incident comment |

Incident listing supports these query parameters:

- `search` — search incident titles.
- `status` — filter by incident status.
- `severity` — filter by severity.

### Dashboard

| Method | Endpoint | Description |
|---|---|---|
| GET | `/stats` | Get dashboard statistics |

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check backend availability |

## Incident Status Workflow

```text
Open
  |
  v
Investigating
  |
  v
Resolved
  |
  | Reopen
  v
Investigating
```

Status transitions are validated by the backend.

## Testing

### Backend model tests

```bash
cd server
npm run test:models
```

### Frontend production build

```bash
cd client
npm run build
```

The model test script checks user creation, incident creation and retrieval, relationships, embedded notes, password-field protection, and test-data cleanup.

## Security

OpsDesk includes the following security measures:

- Passwords are hashed using bcryptjs before storage.
- Password hashes are excluded from normal user queries.
- JWTs are stored in HTTP-only cookies.
- JWT verification explicitly restricts the algorithm to HS256.
- JWT secret length is validated during backend startup.
- Login and registration endpoints have rate limiting.
- Helmet adds HTTP security headers.
- JSON request bodies are limited to 10 KB.
- Incident inputs are validated, with field-length restrictions.
- Email format and password length are validated during registration.
- CORS is configured for the permitted frontend origin.
- Environment files and secrets are excluded from version control.
- Incident deletion is restricted to the incident creator.

## Code0 AI-Assisted Development Experience

Code0 was used as a development assistance tool during the development and review of OpsDesk. Its role was primarily code analysis and review. The suggestions were independently checked against the source code and application behavior before being accepted or rejected.

### Development activities performed using Code0

| No. | Activity | Code0 contribution | Independent verification |
|---|---|---|---|
| 1 | Authentication middleware review | Explained JWT cookie extraction, verification, user lookup and error handling. | Inspected `authMiddleware.js` and compared the implementation with the review. |
| 2 | Incident controller review | Analyzed input validation, filtering, status transitions, timeline handling and deletion permissions. | Inspected `incidentController.js` and `Incident.js`. |
| 3 | Incident route security review | Checked authentication middleware coverage, route mappings and HTTP methods. | Reviewed route configuration and cross-checked controller mappings. |
| 4 | Dashboard API review | Analyzed statistics routes, authentication protection, database queries and response data. | Checked `statsRoutes.js`, `statsController.js` and the route mounting in `server.js`. |
| 5 | Authentication security review | Reviewed registration, password hashing, JWT handling, cookies, logout and possible security gaps. | Inspected `authController.js`, `authRoutes.js`, `authMiddleware.js` and `User.js`. |

### How AI assistance was used

- Used Code0 to understand existing code and identify potential edge cases.
- Compared its suggestions with the actual implementation.
- Distinguished genuine security concerns from behavior intentionally allowed by the application design.
- Independently tested application workflows and verified the final behavior.
- Did not blindly accept AI-generated suggestions.

**Note:** These five Code0 activities were code-review tasks. Code0 did not directly modify project files during these reviews.

## Screenshots



![OpsDesk Dashboard](client/public/screenshots/dashboard.png)

![Incident Management](client/public/screenshots/incidents.png)

![Incident Details](client/public/screenshots/incident-details.png)


## Demo

**Live Demo:** 
https://opsdesk-frontend-ycgp.onrender.com/

**GitHub Repository:**  
https://github.com/Jiteshck/OpsDesk

## Current Limitations

The current version does not include:

- Email notifications or alerts.
- Real-time incident updates.
- File attachments.
- Team-level access separation.
- Role-based administration.

These can be considered for future development.

## Future Improvements

- Real-time updates using WebSockets.
- Email notifications for critical incidents.
- File and screenshot attachments.
- Team and role-based permissions.
- Advanced reporting and analytics.

## License

This project is currently available for educational and portfolio purposes.
