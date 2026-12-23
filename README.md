# OpsDesk — Incident Tracker

A full-stack incident management application built with the MERN stack. OpsDesk helps users report service incidents, monitor their progress, collaborate through comments, and track incident activity from a centralized dashboard.

## Features

### Authentication
- User registration and login.
- Password hashing using bcrypt.
- JWT authentication using HTTP-only cookies.
- Protected application routes and API endpoints.
- Logout and session verification.

### Incident Management
- Create and view service incidents.
- Track incident severity: Low, Medium, High, and Critical.
- Manage incident status:
  - Open
  - Investigating
  - Resolved
- Reopen resolved incidents for further investigation.
- Restrict incident deletion to its creator.
- Search incidents by title.
- Filter incidents by status and severity.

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
| Security | HTTP-only cookies, CORS |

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
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── test-models.js
│   ├── server.js
│   └── package.json
│
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or a local MongoDB instance
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Jiteshck/OpsDesk
cd OpsDesk
```

### 2. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file in the `server` directory using `.env.example` as a template.

Configure these environment variables:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
```

Use your own MongoDB connection string and a strong, randomly generated JWT secret.

### 3. Start the backend

From the `server` directory:

```bash
npm run dev
```

The backend runs on `http://localhost:5000` by default.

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
| GET | `/auth/me` | Get the current user |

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
| GET | `/health` | Check backend availability |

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

To test the Mongoose models, run:

```bash
cd server
npm run test:models
```

The script checks user creation, incident creation and retrieval, relationships, embedded notes, password-field protection, and test-data cleanup.

To verify the frontend production build:

```bash
cd client
npm run build
```

## Security

- Passwords are hashed using bcryptjs before storage.
- Password hashes are excluded from normal user queries.
- JWTs are stored in HTTP-only cookies.
- Protected routes require authentication.
- Incident deletion is restricted to the incident creator.
- Environment variables are excluded from version control.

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