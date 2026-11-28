# Sit-In Management System

A web-based laboratory sit-in management system designed to streamline student registration, laboratory usage monitoring, and sit-in record management.

## Overview

The Sit-In Management System provides a centralized platform for managing computer laboratory usage. It allows students to register, log in, and participate in laboratory sit-in sessions, while administrators can monitor laboratory activities, manage student records, and view usage statistics.

The system aims to reduce manual recordkeeping, improve monitoring, and make laboratory management more organized and accessible.

## Features

### Student

- **Account Registration** – Register an account using student information and credentials.
- **Authentication** – Securely access the system through the login interface.
- **Profile Management** – View and update personal information.
- **Profile Photo** – Upload and manage profile pictures.
- **Sit-In Monitoring** – View relevant sit-in information and session records.
- **Session Tracking** – Monitor remaining sit-in sessions.
- **Password Management** – Change account passwords.

### Administrator

- **Dashboard** – View an overview of laboratory usage.
- **Student Management** – View and search registered students.
- **Sit-In Management** – Monitor active sit-in sessions.
- **Sit-In Records** – Access historical laboratory usage records.
- **Session Management** – End active sit-in sessions and deduct corresponding student sessions.
- **Usage Statistics** – View registered student counts, active sit-ins, total sit-ins, and sit-in purposes.
- **Reservations** – Access the reservation management interface.
- **Reports** – Access sit-in reports and feedback reports.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React |
| Routing | React Router |
| Styling | Tailwind CSS |
| Backend | Python, Flask |
| API Communication | REST API |
| Database | SQLite |
| Authentication | Flask-JWT-Extended |
| Cross-Origin Requests | Flask-CORS |
| Deployment | Railway |
| Version Control | Git and GitHub |

## Project Structure

```text
sitin-system/
│
├── app/
│   ├── components/
│   ├── routes/
│   ├── welcome/
│   ├── config.js
│   ├── root.tsx
│   └── app.css
│
├── backend/
│   ├── static/
│   │   └── uploads/
│   ├── app.py
│   └── sitin_system.db
│
├── public/
├── package.json
├── package-lock.json
├── requirements.txt
├── Dockerfile
└── README.md
```

*The structure above is a general representation. Adjust it to match the actual repository.*

## Getting Started

### Prerequisites

Make sure the following are installed:

- Node.js and npm
- Python 3
- Git

### 1. Clone the Repository

```bash
git clone <repository-url>
cd sitin-system
```

### 2. Set Up the Backend

Navigate to the backend directory:

```bash
cd backend
```

Create and activate a virtual environment:

```bash
python -m venv venv
```

Windows:

```bash
venv\Scripts\activate
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

Start the Flask API:

```bash
python app.py
```

The backend will run locally at:

```text
http://localhost:5000
```

### 3. Set Up the Frontend

Open another terminal and navigate to the frontend project directory.

Install the dependencies:

```bash
npm install
```

Configure the backend URL in `app/config.js`:

```javascript
const SERVER = "http://localhost:5000";

export default SERVER;
```

For production deployment, replace the local URL with your deployed backend URL.

Start the development server:

```bash
npm run dev
```

The frontend will be accessible at the local development address displayed in your terminal.

## API Endpoints

The Flask backend exposes REST API endpoints for account management and laboratory operations.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/register` | Register a student account |
| POST | `/login` | Authenticate a user |
| POST | `/getaccinfo` | Retrieve account information |
| POST | `/updateaccinfo` | Update account information |
| POST | `/resetpassword` | Change account password |
| POST | `/api/getstudents` | Retrieve registered students |
| POST | `/api/searchstudent` | Search for a student |
| POST | `/api/createsitin` | Create a sit-in session |
| GET | `/api/getsitins` | Retrieve active sit-ins |
| PUT | `/api/endsitin/<sit_in_id>` | End a sit-in session |
| GET | `/api/getsitinrecords` | Retrieve sit-in records |
| GET | `/api/sitin-purpose-stats` | Retrieve sit-in statistics |

## Deployment

The application is deployed using [Railway](https://railway.com/), with separate services for the frontend and backend.

- **Frontend:** React Router application.
- **Backend:** Flask REST API.
- **Database:** SQLite.

The frontend communicates with the backend through HTTP requests using the deployed backend URL configured in `app/config.js`.

The backend uses Flask-CORS to allow requests from the deployed frontend origin.

**Note:** Uploaded files and SQLite database files require persistent storage configuration in production. Railway's container filesystem should not be assumed to persist across deployments.

## Security Considerations

The system uses JSON Web Tokens (JWT) for authentication and role information for account management.

For production deployment, the following should be configured:

- Store JWT secrets in environment variables rather than source code.
- Hash passwords before storing them in the database.
- Validate and sanitize user inputs.
- Restrict CORS to trusted frontend origins.
- Implement appropriate authorization checks for administrative endpoints.
- Use persistent database and file storage.

## Contributors

Developed as an Information Technology project focused on improving computer laboratory sit-in management and monitoring.
