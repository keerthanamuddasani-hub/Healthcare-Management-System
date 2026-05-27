# MediCare HMS — Health Management System

A premium full-stack Health Management System built for a DBMS college project using:

- Frontend: HTML, CSS, Vanilla JavaScript
- Backend: Node.js + Express.js
- Database: MySQL
- Authentication: JWT
- Charts: Chart.js
- Icons: Lucide CDN

## Project Structure

```txt
medicare-hms/
│
├── database/
│   └── schema.sql
│
├── server/
│   ├── app.js
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   └── auth.js
│   └── routes/
│       ├── auth.js
│       ├── patients.js
│       ├── doctors.js
│       ├── appointments.js
│       ├── billing.js
│       ├── labtests.js
│       ├── rooms.js
│       └── admin.js
│
├── frontend/
│   ├── index.html
│   ├── login.html
│   ├── patient-dashboard.html
│   ├── doctor-dashboard.html
│   ├── admin.html
│   └── appointments.html
│
├── package.json
├── .env.example
└── README.md