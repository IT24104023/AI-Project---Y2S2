# 🦷 DentAI - System Architecture

This document outlines the high-level architecture of the AI-Powered Dental Diagnostic System.

## 🏗️ Technical Stack
- **Frontend**: React 18, Vite, Material UI, Recharts.
- **Backend**: Flask (Python), JWT Authentication.
- **AI/ML Engine**: TensorFlow/PyTorch (ResNet50, EfficientNet, U-Net).
- **Relational DB**: Cloud Neon DB (PostgreSQL).
- **Asset Storage**: Google Firebase Storage.

## 📊 Architecture Diagram

```mermaid
graph TD
    subgraph Client_Side [Frontend - React]
        P[Patient Portal]
        D[Doctor Dashboard]
        A[Admin Panel]
    end

    subgraph Server_Side [Backend - Flask]
        Auth[JWT Authentication]
        API[Diagnostic REST API]
        Logic[Business Logic]
    end

    subgraph Data_Layer [Data & Persistence]
        Neon[(Neon DB - SQL)]
        Firebase[(Firebase - Assets)]
    end

    subgraph AI_Engine [AI/ML MC-DDE]
        Caries[Caries Model]
        Bite[Malocclusion Model]
        Wounds[Oral Wounds Model]
        Calculus[Calculus Model]
    end

    %% Connections
    Client_Side <-->|REST/HTTPS| Server_Side
    Server_Side <-->|SQL| Neon
    Server_Side <-->|File Upload| Firebase
    Logic <-->|Inference| AI_Engine
```

---

# 👤 System Use Case Diagram

```mermaid
useCaseDiagram
    actor Patient
    actor Doctor
    actor Admin

    Patient --> (Register/Login)
    Patient --> (Upload Dental Image)
    Patient --> (View AI Diagnosis)
    Patient --> (Book Appointment)
    Patient --> (Pay for Medication)

    Doctor --> (Login)
    Doctor --> (Review AI Reports)
    Doctor --> (Generate Prescription)
    Doctor --> (Manage Appointments)

    Admin --> (System Monitoring)
    Admin --> (Manage Clinical History)
    Admin --> (Supply Chain Management)
```
