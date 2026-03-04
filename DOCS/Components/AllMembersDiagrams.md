# 👤 Component: User Profile & AI Model Pipeline
**Member**: IT24104023 (Zakee M.N.M)

## 📊 Process Workflow (User Profile & AI Integration)
```mermaid
graph LR
    A[User Registration] --> B[Profile Image Upload]
    B --> C[Firebase Storage]
    C --> D[Neon DB Entry]
    D --> E[Login Successful]
    E --> F[MC-DDE Pipeline]
    F --> G[Analyze Dental Image]
    G --> H[Unified JSON Response]
```

## 📉 Entity-Relationship (ER) Diagram
```mermaid
erDiagram
    User ||--o1 PatientProfile : "has"
    User ||--o1 DoctorProfile : "has"
    User ||--o{ DiagnosticResult : "submits"

    User {
        int id
        string email
        string password_hash
        string role
        string firebase_uid
    }
    PatientProfile {
        int id
        int user_id
        string blood_type
        text allergies
    }
    DiagnosticResult {
        int id
        int patient_id
        string image_path
        string overall_severity
        float confidence_score
    }
```
<!-- slide -->
# 👤 Component: Digital Prescription & Appointments
**Member**: IT24103679 (Thathsala I.G.D)

## 📊 Process Workflow (Booking & Prescribing)
```mermaid
graph LR
    A[Dashboard View] --> B[Check Doctor Slots]
    B --> C[Book Appointment]
    C --> D[Doctor Consultation]
    D --> E[Generate Prescription]
    E --> F[Pharmacy Update]
    F --> G[Patient Notified]
```

## 📉 Entity-Relationship (ER) Diagram
```mermaid
erDiagram
    Doctor ||--o{ Appointment : "manages"
    Patient ||--o{ Appointment : "attends"
    Appointment ||--o1 Prescription : "leads to"

    Appointment {
        int id
        int doctor_id
        int patient_id
        datetime appt_time
        string status
        string notes
    }
    Prescription {
        int id
        int appointment_id
        text medications
        string signature
        datetime issued_at
    }
```
<!-- slide -->
# 👤 Component: Medication Ordering & E-Payment
**Member**: IT24101772 (Kumarasiri A.Y.D)

## 📊 Process Workflow (Order & Pay)
```mermaid
graph LR
    A[Prescription Ready] --> B[Select Medications]
    B --> C[Checkout]
    C --> D[Stripe Payment Gateway]
    D --> E[Payment Verification]
    E --> F[Order Status: Paid]
    F --> G[Pharmacy Pickup Notification]
    G --> H[Delivery Tracked]
```

## 📉 Entity-Relationship (ER) Diagram
```mermaid
erDiagram
    Prescription ||--o{ MedicationOrder : "originates"
    MedicationOrder ||--o{ OrderItem : "contains"
    Supplier ||--o{ OrderItem : "provides"

    MedicationOrder {
        int id
        int patient_id
        float total_amount
        string status
        string transaction_id
        datetime created_at
    }
    OrderItem {
        int id
        string med_name
        int quantity
        float price
        int supplier_id
    }
    Supplier {
        int id
        string name
        string contact
        string license_no
    }
```
<!-- slide -->
# 👤 Component: System Intelligence & Notifications
**Member**: IT24102916 (Jayasooriya G.D.R.M.)

## 📊 Process Workflow (Intelligent Triggering)
```mermaid
graph LR
    A[Event Triggered] --> B[System Intelligence Check]
    B --> C{Urgent?}
    C -- Yes --> D[Broadcast Notification]
    C -- No --> E[Internal User Notification]
    D --> F[Email/In-app Alert]
    E --> F
    F --> G[Notification Stored in DB]
```

## 📉 Entity-Relationship (ER) Diagram
```mermaid
erDiagram
    User ||--o{ Notification : "reads"

    Notification {
        int id
        int user_id
        string title
        text message
        bool is_read
        string type
        datetime created_at
    }
```
<!-- slide -->
# 👤 Component: Feedback & Predictive Analytics
**Member**: IT24100022 (Pavesh T.)

## 📊 Process Workflow (Insight Engine)
```mermaid
graph LR
    A[Appointment Finished] --> B[Submit Feedback]
    B --> C[Aggregate Rating]
    C --> D[Predictive Analytics Engine]
    D --> E[Disease Progression Simulation]
    E --> F[Admin Analytics Dashboard]
    F --> G[Generate Reports]
```

## 📉 Entity-Relationship (ER) Diagram
```mermaid
erDiagram
    Doctor ||--o{ Feedback : "receives"
    Patient ||--o{ Feedback : "gives"
    Feedback }o--|| Appointment : "linked to"

    Feedback {
        int id
        int patient_id
        int doctor_id
        int appointment_id
        int rating
        text review
        datetime created_at
    }
```
<!-- slide -->
# 👤 Component: Emergency Contact Management
**Member**: IT24103652 (Ilham M. H. M)

## 📊 Process Workflow (Emergency Ops)
```mermaid
graph LR
    A[User Profile] --> B[Add Emergency Contacts]
    B --> C[Immediate Trigger Check]
    C --> D[Share AI Report Link]
    D --> E[Nearby Hospital Lookup]
    E --> F[Emergency SMS/Alert Sent]
```

## 📉 Entity-Relationship (ER) Diagram
```mermaid
erDiagram
    Patient ||--o{ EmergencyContact : "has"

    EmergencyContact {
        int id
        int user_id
        string name
        string phone
        string email
        string relationship
        bool notify_on_alert
    }
```
<!-- slide -->
# 👤 Component: Medical Resource & History Vault
**Member**: IT24100052 (Ahamed M. S. A)

## 📊 Process Workflow (History Archiving)
```mermaid
graph LR
    A[New Diagnosis/Rx] --> B[Hash Medical Record]
    B --> C[Firebase Storage Upload]
    C --> D[Secure Archive Vault in Neon DB]
    D --> E[Admin Read Access]
    E --> F[Historical Data Analysis]
    F --> G[Export Report PDF]
```

## 📉 Entity-Relationship (ER) Diagram
```mermaid
erDiagram
    Patient ||--o{ MedicalRecord : "owns"
    MedicalRecord }o--|| DiagnosticResult : "references"

    MedicalRecord {
        int id
        int patient_id
        string record_type
        string file_path
        string firebase_url
        datetime created_at
        bool is_archived
    }
```
<!-- slide -->
# 🖥️ System Architecture — Full Stack Overview
**DentAI Platform · Y2S2 Group Project**

## 🏗️ High-Level Architecture
```mermaid
graph TD
    subgraph "Frontend (Vite + React)"
        LP[LandingPage] --> LG[Login / Register]
        LG --> DA[Dashboard - Patient]
        LG --> DD[Dashboard - Doctor]
        LG --> AD[Admin Dashboard]
    end

    subgraph "Backend (Flask REST API)"
        API[Flask App - app.py]
        API --> Auth[/api/auth]
        API --> Users[/api/users]
        API --> Diag[/api/diagnostics]
        API --> Appt[/api/appointments]
        API --> Presc[/api/prescriptions]
        API --> Med[/api/medications]
        API --> Notif[/api/notifications]
    end

    subgraph "AI Engine"
        ML[ML Models - ml_models/]
        ML --> MC[Multi-Condition DDE]
        MC --> CAV[Cavity Detector]
        MC --> PLA[Plaque Detector]
        MC --> GIN[Gingivitis Detector]
    end

    subgraph "Storage Layer"
        NDB[(Neon PostgreSQL)]
        FB[(Firebase Storage)]
    end

    DA & DD & AD --> API
    API --> ML
    API --> NDB
    API --> FB
```

## 🌐 Deployment Stack
| Layer | Technology | Cloud |
|-------|-----------|-------|
| Frontend | React + Vite + TailwindCSS | Vercel |
| Backend  | Flask + SQLAlchemy + JWT   | Render |
| Database | PostgreSQL (Neon DB)       | Neon Cloud (Free Tier) |
| Storage  | Firebase Storage           | Google Firebase |
| AI/ML    | scikit-learn / TensorFlow  | Bundled with Backend |
| Auth     | JWT + bcrypt               | Self-hosted via Flask |

## 🔐 Data Flow — Where Data Lives

### Firebase Console
- **Project**: `dentai-3ed6b`
- **Storage bucket**: `dentai-3ed6b.firebasestorage.app`
- **Stored data**: Profile photos, dental X-ray images, medical record files
- **Path structure**: `profiles/{user_id}/photo.jpg`, `diagnostics/{result_id}/scan.png`
- **Access**: Firebase Console → Build → Storage → Files

### Neon DB Console
- **Database**: `neondb`
- **Host**: `ep-green-tooth-ai1fntah-pooler.c-4.us-east-1.aws.neon.tech`
- **Stored data**: All relational data (users, appointments, prescriptions, medications, notifications, feedback)
- **Access**: console.neon.tech → Your Project → Tables
- **Note**: Currently running on SQLite locally; switch `DATABASE_URL` in `backend/.env` to Neon for cloud
