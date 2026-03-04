from extensions import db
from datetime import datetime


class MedicalRecord(db.Model):
    __tablename__ = 'medical_records'

    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    record_type = db.Column(db.String(50))
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    file_path = db.Column(db.String(255))
    file_type = db.Column(db.String(50))
    is_archived = db.Column(db.Boolean, default=False)
    created_by = db.Column(db.Integer, db.ForeignKey('users.id'))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Explicit foreign_keys — two FKs to users
    patient = db.relationship('User', foreign_keys=[patient_id])
    creator = db.relationship('User', foreign_keys=[created_by])

    def to_dict(self):
        return {
            'id': self.id,
            'patient_id': self.patient_id,
            'record_type': self.record_type,
            'title': self.title,
            'description': self.description,
            'file_path': self.file_path,
            'file_type': self.file_type,
            'is_archived': self.is_archived,
            'created_by': self.created_by,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }


class MedicationOrder(db.Model):
    __tablename__ = 'medication_orders'

    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    prescription_id = db.Column(db.Integer, db.ForeignKey('prescriptions.id'))
    total_amount = db.Column(db.Float, nullable=False)
    status = db.Column(db.String(20), default='pending')
    payment_status = db.Column(db.String(20), default='unpaid')
    payment_method = db.Column(db.String(50))
    stripe_payment_id = db.Column(db.String(100))
    delivery_address = db.Column(db.Text)
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    items = db.relationship('OrderItem', backref='order', lazy=True, cascade='all, delete-orphan')

    def to_dict(self):
        return {
            'id': self.id,
            'patient_id': self.patient_id,
            'prescription_id': self.prescription_id,
            'total_amount': self.total_amount,
            'status': self.status,
            'payment_status': self.payment_status,
            'payment_method': self.payment_method,
            'delivery_address': self.delivery_address,
            'notes': self.notes,
            'items': [item.to_dict() for item in self.items],
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }


class OrderItem(db.Model):
    __tablename__ = 'order_items'

    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey('medication_orders.id'), nullable=False)
    medication_name = db.Column(db.String(100), nullable=False)
    quantity = db.Column(db.Integer, nullable=False)
    unit_price = db.Column(db.Float, nullable=False)
    total_price = db.Column(db.Float, nullable=False)

    def to_dict(self):
        return {
            'id': self.id,
            'medication_name': self.medication_name,
            'quantity': self.quantity,
            'unit_price': self.unit_price,
            'total_price': self.total_price,
        }


class Feedback(db.Model):
    __tablename__ = 'feedback'

    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    doctor_id = db.Column(db.Integer, db.ForeignKey('users.id'))
    appointment_id = db.Column(db.Integer, db.ForeignKey('appointments.id'))
    rating = db.Column(db.Integer, nullable=False)
    review = db.Column(db.Text)
    category = db.Column(db.String(50))
    is_anonymous = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Explicit foreign_keys — two FKs to users
    patient = db.relationship('User', foreign_keys=[patient_id])
    doctor = db.relationship('User', foreign_keys=[doctor_id])

    def to_dict(self):
        return {
            'id': self.id,
            'patient_id': self.patient_id,
            'doctor_id': self.doctor_id,
            'appointment_id': self.appointment_id,
            'rating': self.rating,
            'review': self.review,
            'category': self.category,
            'is_anonymous': self.is_anonymous,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }


class EmergencyContact(db.Model):
    __tablename__ = 'emergency_contacts'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    relationship = db.Column(db.String(50))
    phone = db.Column(db.String(20), nullable=False)
    email = db.Column(db.String(120))
    address = db.Column(db.Text)
    is_primary = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'name': self.name,
            'relationship': self.relationship,
            'phone': self.phone,
            'email': self.email,
            'address': self.address,
            'is_primary': self.is_primary,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }


class DiagnosticResult(db.Model):
    __tablename__ = 'diagnostic_results'

    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    image_path = db.Column(db.String(255), nullable=False)
    image_type = db.Column(db.String(20))
    caries_detected = db.Column(db.Boolean)
    caries_confidence = db.Column(db.Float)
    caries_severity = db.Column(db.String(20))
    caries_locations = db.Column(db.Text)
    malocclusion_class = db.Column(db.String(20))
    malocclusion_confidence = db.Column(db.Float)
    malocclusion_details = db.Column(db.Text)
    wounds_detected = db.Column(db.Boolean)
    wound_count = db.Column(db.Integer)
    wound_confidence = db.Column(db.Float)
    wound_locations = db.Column(db.Text)
    calculus_detected = db.Column(db.Boolean)
    calculus_density = db.Column(db.String(20))
    calculus_confidence = db.Column(db.Float)
    calculus_locations = db.Column(db.Text)
    overall_severity = db.Column(db.String(20))
    treatment_recommendations = db.Column(db.Text)
    inference_time_ms = db.Column(db.Float)
    heatmap_path = db.Column(db.String(255))
    report_path = db.Column(db.String(255))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        import json
        return {
            'id': self.id,
            'patient_id': self.patient_id,
            'image_path': self.image_path,
            'image_type': self.image_type,
            'caries': {
                'detected': self.caries_detected,
                'confidence': self.caries_confidence,
                'severity': self.caries_severity,
                'locations': json.loads(self.caries_locations) if self.caries_locations else [],
            },
            'malocclusion': {
                'class': self.malocclusion_class,
                'confidence': self.malocclusion_confidence,
                'details': json.loads(self.malocclusion_details) if self.malocclusion_details else {},
            },
            'wounds': {
                'detected': self.wounds_detected,
                'count': self.wound_count,
                'confidence': self.wound_confidence,
                'locations': json.loads(self.wound_locations) if self.wound_locations else [],
            },
            'calculus': {
                'detected': self.calculus_detected,
                'density': self.calculus_density,
                'confidence': self.calculus_confidence,
                'locations': json.loads(self.calculus_locations) if self.calculus_locations else [],
            },
            'overall_severity': self.overall_severity,
            'treatment_recommendations': (
                json.loads(self.treatment_recommendations) if self.treatment_recommendations else []
            ),
            'inference_time_ms': self.inference_time_ms,
            'heatmap_path': self.heatmap_path,
            'report_path': self.report_path,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }
