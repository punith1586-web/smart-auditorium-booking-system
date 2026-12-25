# Smart Auditorium Booking System

A modern full-stack auditorium reservation platform featuring a role-based login portal, an interactive monthly availability calendar, automated WhatsApp notifications (Twilio), and an executive admin analytics dashboard.

## Features

- **Role-Based Login & Registration Portal**: Separate **Organizer** (`Sign In` / `Create Account`) and **Administrator** authentication flows with hashed passwords (`werkzeug.security`), Bearer token sessions stored in SQLite, protected routes, and one-click demo credential autofill.
- **Interactive Monthly Calendar**: Animated month switcher, live availability dots (approved, pending, full), `Today` jump button, timezone-safe local date handling, and a real-time day capacity meter.
- **Time Slot Booking Flow**: Organized Morning / Afternoon / Evening slot cards with status filter chips, past-date protection, auto-prefilled organizer contact details, and animated modal transitions.
- **Executive Admin Dashboard**: KPI summary cards, animated SVG **Status Distribution Donut Chart**, **7-Day Utilization Forecast Bar Chart**, searchable/filterable booking requests table, approve/reject actions, and a dedicated **Override Cancellation Modal** with reason tracking.
- **Activity & Alerts Center**: Navbar notification dropdown displaying recent booking and WhatsApp delivery logs from SQLite.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite, Tailwind CSS v4, Framer Motion, Lucide React, React Router, Axios |
| **Backend** | Python, Flask, Flask-CORS, Werkzeug Security, python-dotenv |
| **Database** | SQLite (`backend/bookings.db`) |
| **Notifications** | Twilio WhatsApp API (optional; falls back cleanly to DB logging) |

## Project Structure

```text
smart-auditorium-booking-system/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── app.py
│   ├── bookings.db
│   └── requirements.txt
└── frontend/
    ├── .oxlintrc.json
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── postcss.config.js
    ├── vite.config.js
    ├── public/
    │   └── favicon.svg
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── components/
        │   ├── BookingModal.jsx
        │   ├── InteractiveCalendar.jsx
        │   └── Navbar.jsx
        ├── context/
        │   └── AuthContext.jsx
        ├── pages/
        │   ├── Admin.jsx
        │   ├── Home.jsx
        │   └── Login.jsx
        └── utils/
            └── dateUtils.js
```

## Quick Start

### 1. Start the Backend API

```bash
cd backend
pip install -r requirements.txt
# Optional: copy .env.example to .env and add your Twilio credentials
python app.py
```

The Flask API runs at `http://127.0.0.1:5000`.

### 2. Start the Frontend App

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173/` in your browser. Unauthenticated visitors are automatically routed to `/login`.

## Demo Credentials

| Role | Username | Password |
| --- | --- | --- |
| **Organizer** | `user1` | `pass123` |
| **Administrator** | `admin1` | `pass123` |

You can also register a new organizer account directly from the **Create Account** tab on `/login`.

## API Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | API health and Twilio configuration status |
| `POST` | `/api/auth/register` | Register a new organizer account and issue a session token |
| `POST` | `/api/auth/login` | Sign in as Organizer or Administrator |
| `GET` | `/api/auth/me` | Fetch current authenticated user via Bearer token |
| `POST` | `/api/auth/logout` | Invalidate the current session token |
| `GET` | `/api/bookings` | Retrieve all booking records |
| `POST` | `/api/book` | Submit a new booking request (conflict-checked) |
| `GET` | `/api/admin/stats` | Retrieve aggregate booking statistics |
| `POST` | `/api/admin/action` | Approve or reject a pending booking (admin auth required) |
| `POST` | `/api/admin/override` | Cancel an approved booking with reason (admin auth required) |
| `GET` | `/api/notifications` | Retrieve the latest 10 activity/notification logs |

## Environment Variables (`backend/.env`)

```env
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
PORT=5000
```
