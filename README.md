# Physio Medical Clinic

A modern, responsive Web Application for Physiotherapy Clinic management integrated with **Google Sheets** as the database backend.

## 🔗 Live Deployed Application
You can access the live application here:
👉 **[Physio Medical Clinic Web App](https://script.google.com/macros/s/AKfycbx-LuimKLaG424tTr0SEggeKF5NEvN-YSWUG1l5CD2e5caNn1e53Y71yfBIebeJVX7k/exec)**

---

## 🔐 Credentials & Demo Account
- **Administrator**:
  - Username: `admin`
  - Password: `admin123`
- **Therapist (Anisah Ainiyah)**:
  - Username: `terapis`
  - Password: `terapis123`

---

## ✨ Features
1. **🔐 Multi-Role Authentication**: Split access between Administrator and Therapist.
2. **🔎 Public Patient Tracking (No Login)**: Allows patients to query their scheduled appointments and last medical records instantly using their Patient ID (e.g., `FSM001`).
3. **📊 Interactive Dashboard**: Key metrics display (Total Patients, Today's Appointments, Pending, Completed) with status filters and quick detail view modals.
4. **📝 Patient Registration**: Clean workflow to register patients, automatically creating Patient Profile and Appointment Schedule records.
5. **👥 Patient Database**: Centralized patient master directory with active status toggles.
6. **📅 Today's Timeline**: Chronological order of scheduled sessions with dynamic status modifiers.
7. **🗂️ Medical Records (Rekam Medis)**: Archives diagnoses and recommendations securely.
8. **👥 Therapists Management**: Shift times and therapist details.
9. **🏥 Therapy Catalog**: Comprehensive list of active therapy types and durations.
10. **📈 Reports & Analytics**: Interactive charts showing therapy distributions and patient attendance metrics.

---

## ⚙️ Offline Mode / Local Testing
The application has a smart built-in **Local Mockup Fallback Mode**. If you double-click `index.html` locally on your machine or run it on a local server, it will automatically bypass Google Sheets server requests and run completely offline using pre-seeded local database records.

---

## 🛠️ Technology Stack
- **Frontend**: Single Page Application (SPA) written in semantic HTML5, clean vanilla CSS3, and native JavaScript (ES6).
- **Backend & DB**: Google Apps Script (GAS) API linked to Google Sheets.
- **Icons**: Lucide & Dev icons served via Iconify SVG.
