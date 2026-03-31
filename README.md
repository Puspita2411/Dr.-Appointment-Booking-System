# 🏥 Dr. Appointment — AI-Powered Doctor Booking System

A full-stack doctor appointment booking platform with AI features, built with React + Vite (frontend) and Node.js + Express + MongoDB (backend).

---

## ✨ Features

- 🔐 **JWT Authentication** — Patient, Doctor, Admin roles
- 🔍 **Advanced Doctor Search** — Filter by specialization, location, name
- 📅 **Online Appointment Booking** — Real-time slot availability
- 🤖 **AI Chatbot (MediBot)** — Powered by Google Gemini (or rule-based fallback)
- 🩺 **Symptom Checker** — AI recommends the right specialist
- 📊 **Patient Dashboard** — Manage appointments, profile, reviews
- 👨‍⚕️ **Doctor Dashboard** — View schedule, manage appointments
- ⚙️ **Admin Panel** — Monitor stats, verify/remove doctors
- ⭐ **Ratings & Reviews** — Patients can rate doctors
- 💳 **Payment System** — Mock Razorpay integration (or real with API keys)
- 📱 **Fully Responsive** — Mobile, tablet, desktop optimized
- 🌙 **Dark Mode** — Beautiful dark theme with glassmorphism

---

## 🚀 Quick Start

### Step 1 — Install MongoDB

Download and install **MongoDB Community Server**:
👉 https://www.mongodb.com/try/download/community

- Choose: **Windows** → **msi** package
- During install, **check "Install MongoDB as a Service"** so it runs automatically

### Step 2 — Install Dependencies

Open a terminal (PowerShell or Command Prompt):

```powershell
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ..\client
npm install
```

### Step 3 — Seed the Database

```powershell
cd ..\server
npm run seed
```

This creates demo accounts and 12 doctors:

| Role | Email | Password |
|------|-------|----------|
| 👑 Admin | `admin@drappointment.com` | `admin123` |
| 🧑 Patient | `patient@test.com` | `patient123` |
| 👨‍⚕️ Doctor | `rajesh@doc.com` | `doctor123` |

### Step 4 — Run the App

**Terminal 1 — Backend:**
```powershell
cd server
npm run dev
# ✅ Server running at http://localhost:5000
```

**Terminal 2 — Frontend:**
```powershell
cd client
npm run dev
# ✅ App running at http://localhost:5173
```

Open **http://localhost:5173** in your browser 🎉

---

## ⚙️ Environment Variables (`server/.env`)

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/drappointment
JWT_SECRET=drAppointmentSecretKey2024SuperSecure
JWT_EXPIRE=30d

# Optional: Get free Gemini API key at https://aistudio.google.com
GEMINI_API_KEY=

# Optional: Razorpay (leave empty to use built-in mock payments)
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=

# Optional: Email notifications via Gmail SMTP
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-gmail@gmail.com
EMAIL_PASS=your-app-password
```

---

## 🗂️ Project Structure

```
Dr.AppointmentBook/
├── client/                    # React + Vite frontend
│   ├── public/favicon.svg
│   ├── src/
│   │   ├── components/        # Navbar, Footer, ChatBot, DoctorCard
│   │   ├── pages/             # Home, Doctors, DoctorProfile, Login, Register, SymptomChecker
│   │   │   └── dashboard/     # PatientDashboard, DoctorDashboard, AdminDashboard
│   │   ├── context/           # AuthContext (JWT state)
│   │   └── utils/api.js       # Axios instance + helpers
│   └── index.html
├── server/                    # Node.js + Express backend
│   ├── controllers/           # authController, doctorController, appointmentController,
│   │                          # adminController, aiController, reviewController, paymentController
│   ├── models/                # User, Doctor, Appointment, Review (Mongoose schemas)
│   ├── routes/                # authRoutes, doctorRoutes, appointmentRoutes,
│   │                          # adminRoutes, aiRoutes, reviewRoutes, paymentRoutes
│   ├── middleware/            # authMiddleware (JWT), errorMiddleware
│   ├── utils/seedData.js      # Database seeder
│   └── index.js               # Server entry point
└── README.md
```

---

## 📡 API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Register patient or doctor |
| POST | `/api/auth/login` | — | Login (returns JWT) |
| GET | `/api/auth/me` | JWT | Get current user |
| PUT | `/api/auth/update-profile` | JWT | Update patient profile |
| GET | `/api/doctors` | — | List doctors (with filters) |
| GET | `/api/doctors/:id` | — | Doctor profile |
| GET | `/api/doctors/:id/slots/:date` | — | Available time slots |
| PUT | `/api/doctors/:id` | JWT+Doctor | Update doctor profile |
| POST | `/api/appointments` | JWT | Book appointment |
| GET | `/api/appointments` | JWT | Get user appointments |
| PUT | `/api/appointments/:id/cancel` | JWT | Cancel appointment |
| PUT | `/api/appointments/:id/reschedule` | JWT | Reschedule appointment |
| PUT | `/api/appointments/:id/complete` | JWT+Doctor | Mark complete |
| POST | `/api/ai/chat` | — | AI chatbot |
| POST | `/api/ai/symptom-check` | — | Symptom analysis |
| POST | `/api/payment/create-order` | JWT | Create payment order |
| POST | `/api/payment/verify` | JWT | Verify Razorpay payment |
| POST | `/api/payment/mock-pay` | JWT | Instant mock payment (demo) |
| POST | `/api/reviews` | JWT | Submit review |
| GET | `/api/reviews/:doctorId` | — | Get doctor reviews |
| GET | `/api/admin/stats` | JWT+Admin | Dashboard stats |
| GET | `/api/admin/doctors` | JWT+Admin | All doctors |
| PUT | `/api/admin/doctors/:id/verify` | JWT+Admin | Verify doctor |
| DELETE | `/api/admin/doctors/:id` | JWT+Admin | Remove doctor |
| GET | `/api/admin/users` | JWT+Admin | All patients |
| GET | `/api/admin/appointments` | JWT+Admin | All appointments |

---

## 🤖 AI Features

### MediBot Chatbot
- Floating chat bubble on every page
- Handles booking guidance, emergency alerts, symptom questions
- Uses **Google Gemini API** if `GEMINI_API_KEY` is set; otherwise uses a smart **rule-based engine** that works offline

### Symptom Checker
- Input any symptoms → AI analyzes and recommends specialist type
- Shows matching available doctors with ratings and fees
- Supports 50+ conditions across all major specializations

---

## 💳 Payment

- **Mock mode** (default): Appointments are instantly confirmed — great for demo
- **Razorpay mode**: Add your Razorpay test keys in `.env` to enable real checkout flow

---

## 🎨 Design System

| Token | Value |
|-------|-------|
| Primary | `#00D4AA` (Teal) |
| Secondary | `#7B61FF` (Purple) |
| Danger | `#FF6B6B` (Red) |
| Background | `#0A0F1E` (Deep Navy) |
| Typography | Inter (headings) + Nunito (body) |
| Style | Glassmorphism, gradient hero, micro-animations |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite 5, CSS (custom) |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| AI | Google Gemini API + Rule-based engine |
| Email | NodeMailer |
| Payments | Razorpay (with mock fallback) |

---

## 📝 License

MIT — Feel free to use, modify, and build on top of this project.
