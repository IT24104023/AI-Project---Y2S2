# 🦷 DentAI — AI-Powered Dental Diagnostic & Treatment System

[![Status](https://img.shields.io/badge/Status-🟢_Fully_Operational-brightgreen)](#)
[![Python](https://img.shields.io/badge/Python-3.11+-blue?logo=python)](https://www.python.org/)
[![React](https://img.shields.io/badge/React-19-blue?logo=react)](https://reactjs.org/)
[![Flask](https://img.shields.io/badge/Flask-3.1-black?logo=flask)](https://flask.palletsprojects.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow)](#)

**DentAI** is a cutting-edge, full-stack clinical platform designed to revolutionize dental care by unifying advanced AI diagnostics with comprehensive patient management. At its heart lies the **Multi-Condition Dental Diagnostic Engine (MC-DDE)**, a deep learning pipeline capable of analyzing dental images to detect multiple conditions simultaneously in seconds.

---

## 🌟 Key Features

- **🤖 AI Diagnostic Engine**: Simultaneous detection of Caries, Malocclusion, Oral Wounds, and Calculus.Cn
- **👥 Multi-Role Support**: Tailored experiences for Patients, Doctors, Admins, and Pharmacists.
- **📅 Appointment Management**: Seamless booking and scheduling system.
- **💊 E-Prescriptions**: Digital prescription generation and medication ordering.
- **📊 Real-time Analytics**: Visual dashboards for clinical performance and patient health trends.
- **🔐 Enterprise Security**: JWT-based authentication with role-based access control.

---

## 🏗️ System Architecture

DentAI follows a modern decoupled architecture with a React frontend, a Flask REST API, and a specialized ML inference pipeline.

```mermaid
graph TD
    subgraph Client_Side [Frontend - React 19]
        P[Patient Portal]
        D[Doctor Dashboard]
        A[Admin Panel]
        Ph[Pharmacy Portal]
    end

    subgraph Server_Side [Backend - Flask 3.1]
        Auth[JWT Auth]
        API[RESTful API]
        Logic[Business Logic]
        Files[File Handler]
    end

    subgraph Data_Layer [Persistence]
        DB[(Local SQL DB)]
        Storage[(Local File Storage)]
    end

    subgraph AI_Engine [ML MC-DDE]
        Model[MobileNetV2 Classifier]
        Pre[OpenCV Preprocessing]
        Post[Diagnostic Aggregator]
    end

    %% Connections
    Client_Side <-->|HTTPS / JSON / JWT| Server_Side
    Server_Side <-->|SQLAlchemy| DB
    Server_Side <-->|FS Operations| Storage
    Logic <-->|Inference Request| AI_Engine
```

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, TailwindCSS, Framer Motion, Material UI, Recharts, Axios |
| **Backend** | Flask 3.1, Flask-SQLAlchemy, Flask-JWT-Extended, Flask-Migrate |
| **AI / ML** | TensorFlow 2.20, Keras, OpenCV, NumPy, Scikit-learn |
| **Database** | MySQL / SQLite (Flexible via SQLAlchemy) |
| **Storage** | Local File System (Cloud-ready for Firebase) |

---

## 🚀 Getting Started

### Prerequisites
- **Python 3.11+**
- **Node.js 18+**
- **MySQL** (Optional: defaults to local file storage if configured)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-repo/dentai.git
   cd dentai
   ```

2. **Setup Backend:**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   # Ensure .env is configured correctly
   python app.py
   ```

3. **Setup Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. **Access the Application:**
   Open [http://localhost:5173](http://localhost:5173) in your browser.

### 🔑 Demo Accounts
| Role | Email | Password |
| :--- | :--- | :--- |
| **Patient** | `patient@demo.com` | `demo123` |
| **Doctor** | `doctor@demo.com` | `demo123` |
| **Admin** | `admin@demo.com` | `demo123` |
| **Pharmacy** | `pharmacy@demo.com` | `demo123` |

---

## 🤖 AI Inference Pipeline

The **MC-DDE** processes images through a sophisticated 4-stage pipeline:
1. **Preprocessing**: Contrast enhancement and noise reduction via OpenCV.
2. **Classification**: MobileNetV2-based multi-label classification.
3. **Aggregation**: Mapping probability vectors to clinical diagnostic categories.
4. **Recommendation**: Generating automated treatment plans and urgency levels.

---

## 🌐 Deployment (Cloud Hosting)

DentAI is designed for a hybrid deployment model:

### 1. Backend & Database (Render)
The Flask API and database are configured for **Render** using the provided `render.yaml`.
- **Dynamic Host**: Required for Python ML processing and SQL persistence.
- **Link**: [Apply via Render Blueprint](https://render.com/)

### 2. Frontend (Vercel or GitHub Pages)
The React SPA can be hosted on static platforms.
- **GitHub Pages**: Best for documentation and simple static hosting. *Note: GH Pages alone cannot run the backend.*
- **Vercel**: Recommended for React/Vite apps due to excellent routing support.

> [!TIP]
> Always ensure your frontend `VITE_API_URL` environment variable points to your deployed Render URL.

---

## 👥 Meet the Team

| Name | Role | Focus Area |
| :--- | :--- | :--- |
| **Zakee M.N.M** | Lead Dev | User Profiles & API Integration |
| **Thathsala I.G.D** | AI / Data | Appointments & Data Visualization |
| **Kumarasiri A.Y.D** | Backend / QA | Med Orders & Model Validation |
| **Pavesh T.** | UI/UX / AI | Feedback & Image Preprocessing |
| **Ilham M. H. M** | AI Researcher | Emergency Systems & Model Dev |
| **Ahamed M. S. A** | Fullstack | Resource Management & History Vault |

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---
*Created for the AI Project - Year 2 Semester 2.*
