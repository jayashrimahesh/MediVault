# MediVault
### Unified Health Record & Appointment Manager

MediVault is a full-stack healthcare management application designed to simplify digital health record management and appointment scheduling.

The platform provides a centralized system where patients can manage their health records, book medical appointments, and track appointment status. Doctors can manage their availability and patient appointments, while administrators can monitor platform activity and manage assignments.

Built with React, Node.js, Express.js, and PostgreSQL, MediVault focuses on secure authentication, role-based access control, structured healthcare data management, and efficient appointment workflows.

## Key Features

### Patient Portal
- Patient registration and secure login.
- Profile management.
- Upload, view, edit, and download health records.
- Book appointments with available doctors.
- View appointment history and status.
- Cancel existing appointments.
- Notifications for appointment updates.

### Doctor Portal
- Dedicated doctor dashboard.
- Manage availability and consultation schedules.
- View assigned appointments.
- Approve or reject appointment requests.
- View patient appointment details.
- Receive appointment notifications.

### Admin Portal
- Administrative dashboard with platform statistics.
- Manage doctor-patient assignments.
- Monitor healthcare platform activity.

### Authentication & Security
- Role-based access control for patients, doctors, and administrators.
- Protected routes and authenticated API requests.
- Password validation.
- Token-based authentication.
- Backend authorization for restricted operations.

### Appointment Management
- Dynamic doctor availability.
- Automatic available-slot calculation.
- Prevention of conflicting bookings.
- Appointment status management.
- Concurrency handling during simultaneous booking requests.
- Consultation fee management (₹400 per appointment).

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | JWT, bcrypt |
| API Architecture | REST APIs |
| Development Tools | VS Code, npm, Git |

## Application Architecture

```text
              MediVault
                  |
          React Frontend
                  |
          REST API Requests
                  |
          Express.js Backend
                  |
       Authentication Middleware
                  |
          Role-Based Access
                  |
       -----------------------
       |          |          |
    Patient    Doctor      Admin
       |          |          |
       -----------------------
                  |
           Business Logic
                  |
       -----------------------
       |          |          |
    Health    Appointment  Assignment
    Records   Management   Management
       |          |          |
       -----------------------
                  |
             PostgreSQL
                  |
          Persistent Storage
```

## Project Structure

```text
health-record-manager/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── context/
│       ├── services/
│       └── App.jsx
│
├── server/
│   ├── routes/
│   │   ├── auth.js
│   │   ├── healthRecords.js
│   │   ├── assignments.js
│   │   └── appointments.js
│   ├── middleware/
│   ├── db.js
│   └── server.js
│
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd health-record-manager
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the server directory and configure the required environment variables.

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secret_key
```

Configure your PostgreSQL database and execute the required database schema.

### 3. Start the Backend

```bash
npm start
```

The backend runs at:

```text
http://localhost:5000
```

### 4. Frontend Setup

Open another terminal:

```bash
cd client
npm install
npm run dev
```

The Vite development server will provide the frontend URL, typically:

```text
http://localhost:5173
```

## API Modules

The backend provides REST API modules for the following operations:

| Module | Functionality |
|---|---|
| `/api/auth` | Registration, login, and authentication |
| `/api/health-records` | Health record management |
| `/api/appointments` | Appointment booking and management |
| `/api/assignments` | Doctor-patient assignments |

## Database

MediVault uses PostgreSQL for persistent storage and relational data management.

The database manages:
- User accounts and roles.
- Patient health records.
- Doctor availability schedules.
- Appointment details and statuses.
- Doctor-patient assignments.
- Notifications.

## Engineering Highlights

- Implemented a multi-role healthcare application with separate patient, doctor, and administrator workflows.
- Developed RESTful APIs using Node.js and Express.js.
- Designed relational database operations using PostgreSQL.
- Implemented authentication and role-based authorization.
- Developed appointment scheduling logic with conflict prevention.
- Used database-level concurrency control to prevent simultaneous booking conflicts.
- Integrated frontend and backend functionality into a unified application.

## Future Enhancements

- Integration with online payment gateways.
- Real-time appointment notifications.
- Medical report analytics.
- Enhanced health record visualization.
- Integration with external healthcare systems.

## Author

**M. Jayashri**

[GitHub](https://github.com/jayashrimahesh)

---

*MediVault — Simplifying healthcare management through connected digital experiences.*
