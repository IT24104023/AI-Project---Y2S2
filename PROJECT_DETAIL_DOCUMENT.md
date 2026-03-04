# 🦷 DentAI — AI-Powered Dental Diagnostic & Treatment System

> **Project ID:** 14 &nbsp;|&nbsp; **Stream:** AIML &nbsp;|&nbsp; **Batch:** Weekend
> **Status:** 🟢 Fully Operational (Local)  &nbsp;|&nbsp; **Last Verified:** March 4, 2026

---

## 📌 Project Overview

**DentAI** is a full-stack, AI-powered clinical platform designed to unify dental diagnostics and patient management into a single system. At its core is the **Multi-Condition Dental Diagnostic Engine (MC-DDE)** — a deep learning pipeline that analyses a single dental image and simultaneously identifies four major oral health conditions in under 3 seconds.

The system serves four user roles — **Patient, Doctor, Admin, and Pharmacy** — each with a dedicated dashboard and CRUD-complete feature modules.

---

## 👥 Development Team

| Reg. Number | Name | Feature Module | AI/ML Role |
|---|---|---|---|
| IT24104023 | Zakee M.N.M | User Profile Management | Model Integration & API Development |
| IT24103679 | Thathsala I.G.D | Doctor's Prescription & Appointments | Dataset Collection & Visualization |
| IT24101772 | Kumarasiri A.Y.D | Medication Ordering & Payment | Model Validation & Evaluation |
| IT24100022 | Pavesh T. | Feedback & Rating | Image Preprocessing & Predictive Analytics |
| IT24103652 | Ilham M. H. M | Emergency Contact Management | Deep Learning Model Development |
| IT24100052 | Ahamed M. S. A | Medical Resource & History Vault | — |

---

## 🤖 AI / ML Engine — MC-DDE

The **Multi-Condition Dental Diagnostic Engine** processes a single dental photograph or X-ray through a full inference pipeline:

### Diagnostic Capabilities
| Condition | Model Type | Output |
|---|---|---|
| **Caries (Cavities)** | MobileNetV2 Classifier | Detected / Severity (mild/moderate/severe) / Locations |
| **Malocclusion** | Structural inference from classifier | Class I / II / III alignment |
| **Oral Wounds & Lesions** | Probability mapping | Count / Type (ulcer/inflammation) / Area % |
| **Calculus (Tartar)** | Density mapping | Low / Medium / High density / Regions |

### Inference Pipeline
```
📸 Image Input (JPG/PNG/WEBP)
      ↓
🔧 Preprocessing  (OpenCV + Pillow)
   - Contrast Enhancement  (1.3x factor)
   - Noise Reduction        (Median Filter)
   - Resize to 224×224 px
      ↓
🧠 MobileNetV2 Classifier
   - 6 oral disease classes
   - Outputs probability vector
      ↓
📊 MC-DDE Result Aggregator
   - Maps probabilities → 4 diagnostic categories
   - Calculates overall severity score
   - Generates urgency level (Routine / Moderate / Urgent)
   - Produces treatment recommendations
      ↓
💾 Saved Locally
   - Result stored in SQLite database
   - Image saved to  backend/uploads/diagnostics/
   - Served back via  /uploads/diagnostics/<filename>
```

### AI Performance Targets
- ⏱️ Inference Time: **< 3 seconds** per image
- 🎯 Accuracy Target: **> 85%** across all 4 conditions
- 📡 Sensitivity Target: **> 90%** for critical conditions (Caries, Wounds)

---

## 🛠️ Technology Stack (Verified & Running)

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React | 19.2.0 | UI framework (SPA) |
| Vite | 7.3.1 | Build tool & dev server |
| TailwindCSS | 3.4.19 | Utility-first styling |
| Framer Motion | 12.x | Animations & transitions |
| Recharts | 3.x | Data visualization & charts |
| Material UI | 7.3.8 | Icon library & components |
| Lucide React | 0.574.0 | Icon set |
| Axios | 1.13.5 | HTTP client for API calls |
| React Router DOM | 7.13.0 | Client-side routing |
| React Hook Form | 7.71.1 | Form handling |
| React Hot Toast | 2.6.0 | Notification toasts |

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Flask | 3.1.2 | REST API framework |
| Flask-SQLAlchemy | 3.1.1 | ORM / Database abstraction |
| Flask-JWT-Extended | 4.7.1 | JWT authentication |
| Flask-Migrate | 4.1.0 | Database migrations (Alembic) |
| Flask-CORS | 6.0.2 | Cross-origin request handling |
| Werkzeug | 3.1.5 | Password hashing & WSGI |
| SQLAlchemy | 2.0.46 | Database ORM engine |
| Python-dotenv | 1.2.1 | Environment variable management |

### Database & Storage
| Component | Technology | Details |
|---|---|---|
| **Relational Database** | SQLite (local file) | `backend/dental_diagnostic.db` — zero setup, fully offline |
| **Image Storage** | Local File System | `backend/uploads/` — served via Flask static routes |
| **Schema** | 18 relational tables | Auto-created by SQLAlchemy on first run |

### AI / Machine Learning
| Technology | Version | Purpose |
|---|---|---|
| TensorFlow CPU | 2.20.0 | Deep learning framework |
| Keras | 3.13.2 | High-level model API |
| OpenCV (headless) | 4.13.0 | Image preprocessing |
| Pillow (PIL) | 12.1.1 | Image manipulation |
| NumPy | 2.4.2 | Numerical computation |
| Scikit-learn | 1.8.0 | Metrics & evaluation utilities |

---

## 🏗️ System Architecture

```
┌──────────────────────────────────────────────────────┐
│            FRONTEND  (React 19 + Vite)               │
│  Patient Portal │ Doctor Dashboard │ Admin Panel      │
│  React Router → Axios → JWT Interceptor              │
└─────────────────────────┬────────────────────────────┘
                          │  HTTP REST API (port 5000)
┌─────────────────────────▼────────────────────────────┐
│            BACKEND  (Flask 3.1 - Python)             │
│                                                      │
│  /api/auth          → JWT Login / Register           │
│  /api/users         → Profile Management             │
│  /api/appointments  → Booking System                 │
│  /api/prescriptions → Digital Prescriptions          │
│  /api/medications   → Medication Orders              │
│  /api/medical-history → Record Vault                 │
│  /api/feedback      → Ratings System                 │
│  /api/emergency-contacts → Emergency Data            │
│  /api/diagnostics   → AI Analysis Engine             │
│  /api/suppliers     → Supplier Management            │
│  /api/notifications → Notification System            │
│  /api/profiles      → Extended Profiles              │
│                                                      │
│  /uploads/<path>    → Serve local images             │
└────────────┬─────────────────┬────────────────────────┘
             │                 │
┌────────────▼──────┐  ┌───────▼──────────────────────┐
│  SQLite Database  │  │  ML Engine  (MC-DDE)          │
│  18 Tables        │  │  MobileNetV2 Classifier        │
│  dental_          │  │  4-condition diagnosis         │
│  diagnostic.db    │  │  Urgency classification        │
└───────────────────┘  └───────┬──────────────────────┘
                               │
                    ┌──────────▼───────────┐
                    │  Local File Storage  │
                    │  backend/uploads/    │
                    │  ├── diagnostics/    │
                    │  ├── profiles/       │
                    │  └── medical_records/│
                    └──────────────────────┘
```

---

## 🗄️ Database Schema — 18 Tables

| Table | Description | Key Fields |
|---|---|---|
| `users` | All system users | `id, email, role, password_hash` |
| `appointments` | Booking records | `patient_id, doctor_id, date, status` |
| `prescriptions` | Digital prescriptions | `patient_id, doctor_id, diagnosis` |
| `prescription_medications` | Prescription items | `prescription_id, medication_name, dosage` |
| `medication_orders` | Pharmacy orders | `patient_id, total_amount, status` |
| `order_items` | Order line items | `order_id, medication_name, quantity` |
| `medical_records` | Patient record vault | `patient_id, title, file_path` |
| `diagnostic_results` | AI analysis results | `patient_id, image_path, caries_detected, severity` |
| `patient_profiles` | Extended patient data | `blood_type, allergies, conditions` |
| `doctor_profiles` | Extended doctor data | `specializations, clinic_name, rating` |
| `feedback` | Ratings & reviews | `patient_id, doctor_id, rating, review` |
| `emergency_contacts` | Emergency contacts | `user_id, name, phone, is_primary` |
| `notifications` | System notifications | `user_id, title, message, is_read` |
| `suppliers` | Medical suppliers | `name, category, contact_person` |
| `supplier_products` | Supplier inventory | `supplier_id, name, unit_price, stock` |
| `supplier_orders` | Procurement orders | `supplier_id, total_amount, status` |
| `supplier_order_items` | Order components | `order_id, product_id, quantity` |
| `audit_logs` | System audit trail | `user_id, action, resource_type` |

---

## 🔐 Security Implementation

- **Authentication:** JWT (JSON Web Tokens) — stateless, signed with `HS256`
- **Password Storage:** Werkzeug `pbkdf2:sha256` hashing — never stored in plaintext
- **Authorization:** Role-based access control (`patient`, `doctor`, `admin`, `pharmacy`)
- **Headers:** `X-Content-Type-Options`, `X-Frame-Options`, `X-XSS-Protection`, `Strict-Transport-Security`, `Content-Security-Policy`
- **CORS:** Restricted to `/api/*` routes only

---

## ✅ Live System Status (Verified March 4, 2026)

| Check | Result |
|---|---|
| API Health | ✅ OK |
| Patient Login | ✅ PASS |
| Doctor Login | ✅ PASS |
| Admin Login | ✅ PASS |
| All 10 API modules | ✅ 200 OK |
| JWT Security | ✅ Blocks unauthenticated requests |
| **Total:** 15/15 checks | ✅ **ALL PASSED** |

---

## 🚀 Running the System

### Prerequisites
- Python 3.11+ with virtual environment (`backend/venv/`)
- Node.js 18+ for the frontend

### Start Backend
```bash
cd "d:\AI Project - Y2S2\backend"
venv\Scripts\python app.py
# → Running on http://localhost:5000
```

### Start Frontend
```bash
cd "d:\AI Project - Y2S2\frontend"
npm run dev
# → Running on http://localhost:5173
```

### Demo Accounts
| Role | Email | Password |
|---|---|---|
| Patient | `patient@demo.com` | `demo123` |
| Doctor | `doctor@demo.com` | `demo123` |
| Admin | `admin@demo.com` | `demo123` |

