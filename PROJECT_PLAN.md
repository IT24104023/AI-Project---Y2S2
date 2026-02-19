# 🦷 Comprehensive AI-Powered Dental Diagnostic & Treatment System
## Project ID: 14 | AIML Stream | Weekend Batch

---

## 📋 Project Overview

A unified AI platform that integrates **four key diagnostic capabilities** into one system:
1. **Caries Detection** - Cavity identification and depth assessment
2. **Malocclusion Classification** - Bite alignment analysis (Angle classification)
3. **Oral Wound Detection** - Lesion and wound boundary identification
4. **Calculus Assessment** - Tartar deposit density mapping

### 🎯 Problem Statement
Current dental diagnostics are fragmented - requiring different tools for each condition. Manual inspection misses early-stage diseases, and diagnostic processes are time-consuming and error-prone.

### 💡 Solution
**Multi-Condition Dental Diagnostic Engine (MC-DDE)** - A unified AI system that detects all 4 conditions from a single dental photograph or X-ray in under 3 seconds.

---

## 👥 Team Structure & Responsibilities

| Reg. Number | Name | Primary Feature | AI/ML Responsibility |
|-------------|------|-----------------|---------------------|
| IT24104023 | Zakee M.N.M | User Profile Management | Model Integration & API Development |
| IT24103679 | Thathsala I.G.D | Doctor's Prescription + Appointments | Dataset Collection & Visualization Engine |
| IT24101772 | Kumarasiri A.Y.D | Medication Ordering & Payment | Model Validation & Evaluation |
| IT24102916 | Jayasooriya G.D.R.M. | - | - |
| IT24100022 | Pavesh T. | Feedback & Rating | Image Preprocessing + Predictive Analytics |
| IT24103652 | Ilham M. H. M | Emergency Contact Management | Deep Learning Model Development |
| IT24100052 | Ahamed M. S. A | Medical Resource & History Vault | - |

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     FRONTEND (React)                         │
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────────┐    │
│  │   Patient   │  │    Doctor    │  │  Admin Panel    │    │
│  │   Portal    │  │  Dashboard   │  │                 │    │
│  └─────────────┘  └──────────────┘  └─────────────────┘    │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│                  BACKEND API (Flask/FastAPI)                 │
│  ┌──────────┐  ┌───────────┐  ┌──────────┐  ┌───────────┐  │
│  │  Auth &  │  │  Booking  │  │  Rx &    │  │  Payment  │  │
│  │  Users   │  │  System   │  │  Records │  │  Gateway  │  │
│  └──────────┘  └───────────┘  └──────────┘  └───────────┘  │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│           AI/ML ENGINE (MC-DDE)                              │
│  ┌─────────┐  ┌────────────┐  ┌────────┐  ┌──────────┐    │
│  │ Caries  │  │Malocclusion│  │ Wounds │  │ Calculus │    │
│  │  Model  │  │   Model    │  │ Model  │  │  Model   │    │
│  │(ResNet) │  │    (CNN)   │  │ (U-Net)│  │(Seg-Net) │    │
│  └─────────┘  └────────────┘  └────────┘  └──────────┘    │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│                    DATABASE (PostgreSQL)                     │
│  Users | Appointments | Prescriptions | Medical History      │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎨 Core Features (CRUD Operations)

### 1️⃣ User Profile Management (IT24104023)
- **Create:** Register with profile image upload
- **Read:** View consultation history and status
- **Update:** Modify profile, reschedule appointments
- **Delete:** Deactivate/delete account

### 2️⃣ Doctor's Digital Prescription Module (IT24103679)
- **Create:** Generate digital prescriptions with medications
- **Read:** Access patient prescription history
- **Update:** Modify prescriptions before submission
- **Delete:** Remove prescription drafts

### 3️⃣ Medication Ordering & E-Payment (IT24101772)
- **Create:** Place medication orders from prescriptions
- **Read:** Track order and payment status
- **Update:** Confirm payment and update order status
- **Delete:** Cancel unpaid orders

### 4️⃣ Medical Resource & History Vault (IT24100052)
- **Create:** Add new medical records
- **Read:** Access complete patient history
- **Update:** Modify doctor schedules, inventory
- **Delete:** Archive outdated records (admin only)

### 5️⃣ Feedback & Rating System (IT24100022)
- **Create:** Submit ratings and reviews
- **Read:** View feedback summaries
- **Update:** Edit feedback within timeframe
- **Delete:** Remove feedback

### 6️⃣ Appointment Scheduling (IT24103679)
- **Create:** Book appointments with date/time selection
- **Read:** View upcoming and past appointments
- **Update:** Reschedule appointments
- **Delete:** Cancel appointments

### 7️⃣ Emergency Contact Management (IT24103652)
- **Create:** Add emergency contacts
- **Read:** View contact details
- **Update:** Modify contact information
- **Delete:** Remove contacts

---

## 🤖 AI/ML Pipeline - Multi-Condition Diagnostic Engine

### Input Methods
1. **Smartphone/Intraoral Photos** - Standard camera photos
2. **Dental X-rays** - Periapical/bitewing radiographs
3. **Hybrid Approach** - Combined photo + X-ray analysis

### Processing Pipeline

```
📸 Image Input
    ↓
🔧 Preprocessing (IT24100022)
    - Contrast enhancement
    - Noise reduction
    - ROI extraction
    ↓
🧠 Multi-Model Inference
    ├─→ Caries Model (ResNet50)
    ├─→ Malocclusion Model (EfficientNet)
    ├─→ Wounds Model (U-Net)
    └─→ Calculus Model (Semantic Segmentation)
    ↓
📊 Result Aggregation (IT24104023)
    - Unified JSON response
    - Severity scoring
    - Treatment recommendations
    ↓
🎨 Visualization Engine (IT24103679)
    - Color overlays
    - Heatmaps
    - 3D arch visualization
    - Clinical reports
    ↓
🔮 Predictive Analytics (IT24100022)
    - 6-month disease progression
    - Treatment outcome simulation
    - Cost estimation
```

### Model Development Tasks

#### 1. Dataset Collection (IT24103679)
- **Caries:** 2000+ labeled X-rays/photos
- **Malocclusion:** 1500+ intraoral photos with Angle classification
- **Wounds:** 1000+ clinical photographs (ethical sourcing)
- **Calculus:** 1200+ anterior/posterior teeth images
- Data cleaning, de-identification, augmentation

#### 2. Preprocessing Pipeline (IT24100022)
- X-ray: Contrast enhancement, noise reduction, tooth isolation
- Photos: Color correction, glare removal, ROI cropping
- Feature extraction for each condition
- Augmentation for varied lighting/angles

#### 3. Model Architecture (IT24103652)
- **Caries:** CNN (ResNet50/EfficientNet) + bounding box regression
- **Malocclusion:** Classification model for arch relationships
- **Wounds:** U-Net for boundary detection
- **Calculus:** Semantic segmentation for deposit mapping
- Explore multi-task learning (single unified model)

#### 4. API Integration (IT24104023)
- Connect all 4 models to Flask backend
- Unified REST API accepting images
- Model versioning & A/B testing
- Real-time inference (<3 seconds)

#### 5. Validation (IT24101772)
- **Metrics:** Sensitivity, Specificity, IoU, F1-score, Dice coefficient
- Cross-validation & external dataset testing
- Generate confusion matrices, ROC curves
- Model cards documenting limitations

#### 6. Visualization (IT24103679)
- Interactive overlays for all conditions
- Unified dental chart
- Automated clinical reports
- Patient-friendly visualizations

#### 7. Predictive Features (IT24100022)
- Disease progression simulation (6-month forecast)
- Treatment outcome visualization
- Automated procedure recommendations
- Cost estimation

---

## 🛠️ Technology Stack

### Frontend
- **Framework:** React 18+ with Vite
- **Styling:** TailwindCSS + Custom CSS
- **State:** React Context/Redux
- **UI Library:** Material-UI / Ant Design
- **Charts:** Chart.js / Recharts
- **3D Viz:** Three.js (for arch visualization)

### Backend
- **API:** Flask / FastAPI
- **Auth:** JWT tokens
- **Database:** PostgreSQL / MySQL
- **ORM:** SQLAlchemy
- **File Storage:** AWS S3 / Local storage
- **Payment:** Stripe/PayPal integration

### AI/ML
- **Framework:** TensorFlow / PyTorch
- **Models:** ResNet50, EfficientNet, U-Net
- **Image Processing:** OpenCV, Pillow
- **Deployment:** TensorFlow Serving / ONNX Runtime

### DevOps
- **Version Control:** Git
- **Deployment:** Docker containers
- **CI/CD:** GitHub Actions
- **Hosting:** AWS / Azure / Railway

---

## 📅 Development Phases

### Phase 1: Foundation (Weeks 1-2)
- [ ] Project setup & repository structure
- [ ] Database schema design
- [ ] Authentication system
- [ ] Basic frontend layout

### Phase 2: Core Features (Weeks 3-6)
- [ ] User profile management
- [ ] Appointment scheduling
- [ ] Doctor dashboard
- [ ] Prescription module
- [ ] Medical history vault

### Phase 3: AI/ML Development (Weeks 4-10)
- [ ] Dataset collection & annotation
- [ ] Model training (4 models)
- [ ] Preprocessing pipeline
- [ ] Model validation
- [ ] API integration

### Phase 4: Advanced Features (Weeks 7-11)
- [ ] Payment gateway integration
- [ ] Medication ordering
- [ ] Feedback system
- [ ] Emergency contacts
- [ ] Visualization engine
- [ ] Predictive analytics

### Phase 5: Testing & Deployment (Weeks 12-14)
- [ ] Integration testing
- [ ] User acceptance testing
- [ ] Performance optimization
- [ ] Documentation
- [ ] Deployment

---

## 🎯 Success Criteria

### AI Performance
- ✅ **Inference Time:** <3 seconds per image
- ✅ **Accuracy:** >85% for all 4 conditions
- ✅ **Sensitivity:** >90% for critical conditions (caries, wounds)
- ✅ **Multi-task:** Single model capability

### System Performance
- ✅ **User Registration:** <2 seconds
- ✅ **Appointment Booking:** <5 seconds
- ✅ **Payment Processing:** <10 seconds
- ✅ **Report Generation:** <15 seconds

### User Experience
- ✅ Premium, modern UI design
- ✅ Mobile-responsive (all devices)
- ✅ Intuitive navigation
- ✅ Real-time notifications
- ✅ Multi-language support (English, Sinhala, Tamil)

---

## 📝 Deliverables

1. ✅ **Source Code** - GitHub repository
2. ✅ **Trained Models** - 4 AI models with weights
3. ✅ **Documentation** - API docs, user manual, technical guide
4. ✅ **Datasets** - Curated and annotated datasets
5. ✅ **Deployed Application** - Live web platform
6. ✅ **Presentation** - Project demo and findings
7. ✅ **Research Paper** - Model performance analysis

---

## 🚀 Quick Start Commands

```bash
# Clone repository
git clone <repository-url>

# Backend setup
cd backend
pip install -r requirements.txt
python app.py

# Frontend setup
cd frontend
npm install
npm run dev

# AI model training
cd ml_models
python train_all_models.py
```

---

## 📞 Team Contacts

- **Project Lead:** Zakee M.N.M (0706103115)
- **Dataset Lead:** Thathsala I.G.D (0763887783)
- **AI Development:** Ilham M. H. M (0740524646)
- **Model Validation:** Kumarasiri A.Y.D (0707831020)

---

**Last Updated:** February 17, 2026
**Version:** 1.0
**Status:** 🟢 Active Development
