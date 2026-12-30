# MediVault
### Unified Health Record & Appointment Manager

MediVault is a full-stack healthcare management application that streamlines digital health record management and appointment scheduling through a centralized platform.

It enables patients to manage medical records and book appointments, doctors to manage availability and appointment requests, and administrators to oversee platform activity and doctor-patient assignments.

Built using React, Node.js, Express.js, and PostgreSQL, the application combines role-based access control, secure authentication, and reliable appointment management.

## Key Features

### Patient Portal
- Patient registration and login.
- Profile management.
- Upload, view, edit, and download health records.
- Book appointments with available doctors.
- View appointment history and status.
- Cancel appointments.
- Receive appointment notifications.

### Doctor Portal
- Dedicated doctor dashboard.
- Manage availability and consultation schedules.
- View appointment requests.
- Approve or reject appointments.
- Access patient appointment details.
- Receive appointment notifications.

### Admin Portal
- Dashboard with platform statistics.
- Manage doctor-patient assignments.
- Monitor platform activity.

### Authentication & Security
- Role-based access control for patients, doctors, and administrators.
- Protected frontend routes.
- Authenticated API requests.
- Password strength validation.
- Token-based authentication.
- Backend authorization for restricted operations.

### Appointment Management
- Dynamic doctor availability and slot calculation.
- Prevention of conflicting appointments.
- Appointment status management.
- Database-level concurrency control for simultaneous booking requests.
- Standardized consultation fee of ₹400.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | JWT, bcrypt |
| API | REST APIs |
| Testing & Development | VS Code, npm, Git |

## Application Architecture

```text
                 MediVault
                     |
              React Frontend
                     |
                REST APIs
                     |
              Express Backend
                     |
          Authentication & Authorization
                     |
              Role-Based Access
                     |
          -------------------------
          |           |           |
        Patient     Doctor       Admin
          |           |           |
          -------------------------
                     |
               Business Logic
                     |
          -------------------------
          |           |           |
       Health     Appointment  Assignment
       Records    Management   Management
          |           |           |
          -------------------------
                     |
                 PostgreSQL
```

## Project Structure

```text
health-record-manager/
│
├── client/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── context/
│       └── services/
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
- Node.js and npm
- PostgreSQL
- Git

### Installation

**1. Clone the repository**

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd health-record-manager
```

**2. Install backend dependencies**

```bash
cd server
npm install
```

**3. Configure environment variables**

Create a `.env` file inside the `server` directory with the required database and authentication configuration.

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secret_key
```

**4. Start the backend**

```bash
npm start
```

**5. Start the frontend**

Open another terminal:

```bash
cd client
npm install
npm run dev
```

The application will be available at the local Vite development URL.

## API Modules

| Endpoint | Functionality |
|---|---|
| `/api/auth` | User registration and authentication |
| `/api/health-records` | Health record management |
| `/api/appointments` | Appointment scheduling and management |
| `/api/assignments` | Doctor-patient assignments |

## Database

PostgreSQL provides relational data storage for:

- User accounts and roles.
- Patient health records.
- Doctor availability schedules.
- Appointment details and statuses.
- Doctor-patient assignments.
- Notifications.

## Engineering Highlights

- Developed a multi-role full-stack application with separate patient, doctor, and administrator workflows.
- Designed RESTful backend APIs using Node.js and Express.js.
- Implemented authentication and role-based authorization.
- Developed appointment scheduling with dynamic slot availability.
- Implemented database-level concurrency control to prevent conflicting bookings.
- Integrated React frontend components with PostgreSQL-backed backend services.

## Future Enhancements

- Online payment gateway integration.
- Advanced medical report analytics.
- Enhanced health record visualization.
- Integration with external healthcare systems.

## Author

**M. Jayashri**

[GitHub](https://github.com/jayashrimahesh)

---

*MediVault — Simplifying healthcare management through connected digital experiences.*
