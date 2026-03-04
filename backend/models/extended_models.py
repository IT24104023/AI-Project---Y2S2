"""
Extended database models:
  - PatientProfile   : detailed patient health info (linked 1-to-1 with User)
  - DoctorProfile    : detailed doctor professional info (linked 1-to-1 with User)
  - Supplier         : medication/equipment suppliers
  - SupplierProduct  : products offered by a supplier
  - SupplierOrder    : orders placed to suppliers (by clinic/admin)
  - Notification     : in-app notifications for any user
  - AuditLog         : tracks important system actions
"""

from extensions import db
from datetime import datetime


# ─── Patient Profile ──────────────────────────────────────────────────────────

class PatientProfile(db.Model):
    __tablename__ = 'patient_profiles'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), unique=True, nullable=False)

    # Medical background
    blood_type = db.Column(db.String(5))          # A+, B-, O+, AB+, etc.
    allergies = db.Column(db.Text)                # JSON list
    chronic_conditions = db.Column(db.Text)       # JSON list
    current_medications = db.Column(db.Text)      # JSON list
    past_surgeries = db.Column(db.Text)           # JSON list
    family_history = db.Column(db.Text)           # JSON list

    # Dental-specific
    last_dental_visit = db.Column(db.Date)
    dental_insurance_provider = db.Column(db.String(100))
    dental_insurance_number = db.Column(db.String(50))
    preferred_doctor_id = db.Column(db.Integer, db.ForeignKey('users.id'))
    dental_anxiety_level = db.Column(db.Integer)  # 1-5

    # Lifestyle
    smoking_status = db.Column(db.String(20))     # never, former, current
    alcohol_consumption = db.Column(db.String(20))
    diet_type = db.Column(db.String(50))

    # Emergency
    emergency_contact_name = db.Column(db.String(100))
    emergency_contact_phone = db.Column(db.String(20))
    emergency_contact_relation = db.Column(db.String(50))

    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = db.relationship('User', foreign_keys=[user_id])
    preferred_doctor = db.relationship('User', foreign_keys=[preferred_doctor_id])

    def to_dict(self):
        import json
        return {
            'id': self.id,
            'user_id': self.user_id,
            'blood_type': self.blood_type,
            'allergies': json.loads(self.allergies) if self.allergies else [],
            'chronic_conditions': json.loads(self.chronic_conditions) if self.chronic_conditions else [],
            'current_medications': json.loads(self.current_medications) if self.current_medications else [],
            'past_surgeries': json.loads(self.past_surgeries) if self.past_surgeries else [],
            'family_history': json.loads(self.family_history) if self.family_history else [],
            'last_dental_visit': self.last_dental_visit.isoformat() if self.last_dental_visit else None,
            'dental_insurance_provider': self.dental_insurance_provider,
            'dental_insurance_number': self.dental_insurance_number,
            'preferred_doctor_id': self.preferred_doctor_id,
            'dental_anxiety_level': self.dental_anxiety_level,
            'smoking_status': self.smoking_status,
            'alcohol_consumption': self.alcohol_consumption,
            'diet_type': self.diet_type,
            'emergency_contact_name': self.emergency_contact_name,
            'emergency_contact_phone': self.emergency_contact_phone,
            'emergency_contact_relation': self.emergency_contact_relation,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }


# ─── Doctor Profile ───────────────────────────────────────────────────────────

class DoctorProfile(db.Model):
    __tablename__ = 'doctor_profiles'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), unique=True, nullable=False)

    # Professional
    specializations = db.Column(db.Text)          # JSON list e.g. ["Orthodontics","Endodontics"]
    sub_specializations = db.Column(db.Text)      # JSON list
    qualifications = db.Column(db.Text)           # JSON list e.g. ["BDS","MDS"]
    certifications = db.Column(db.Text)           # JSON list
    professional_memberships = db.Column(db.Text)  # JSON list

    # Practice
    clinic_name = db.Column(db.String(200))
    clinic_address = db.Column(db.Text)
    clinic_phone = db.Column(db.String(20))
    clinic_email = db.Column(db.String(120))
    working_hours = db.Column(db.Text)            # JSON: {"Mon": "09:00-17:00", ...}
    max_patients_per_day = db.Column(db.Integer, default=20)

    # Stats (updated periodically)
    total_patients_treated = db.Column(db.Integer, default=0)
    average_rating = db.Column(db.Float, default=0.0)
    total_reviews = db.Column(db.Integer, default=0)

    # Bio
    biography = db.Column(db.Text)
    languages_spoken = db.Column(db.Text)         # JSON list
    accepts_new_patients = db.Column(db.Boolean, default=True)
    telemedicine_available = db.Column(db.Boolean, default=False)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = db.relationship('User', foreign_keys=[user_id])

    def to_dict(self):
        import json
        return {
            'id': self.id,
            'user_id': self.user_id,
            'specializations': json.loads(self.specializations) if self.specializations else [],
            'sub_specializations': json.loads(self.sub_specializations) if self.sub_specializations else [],
            'qualifications': json.loads(self.qualifications) if self.qualifications else [],
            'certifications': json.loads(self.certifications) if self.certifications else [],
            'professional_memberships': (
                json.loads(self.professional_memberships) if self.professional_memberships else []
            ),
            'clinic_name': self.clinic_name,
            'clinic_address': self.clinic_address,
            'clinic_phone': self.clinic_phone,
            'clinic_email': self.clinic_email,
            'working_hours': json.loads(self.working_hours) if self.working_hours else {},
            'max_patients_per_day': self.max_patients_per_day,
            'total_patients_treated': self.total_patients_treated,
            'average_rating': self.average_rating,
            'total_reviews': self.total_reviews,
            'biography': self.biography,
            'languages_spoken': json.loads(self.languages_spoken) if self.languages_spoken else [],
            'accepts_new_patients': self.accepts_new_patients,
            'telemedicine_available': self.telemedicine_available,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }


# ─── Supplier ─────────────────────────────────────────────────────────────────

class Supplier(db.Model):
    __tablename__ = 'suppliers'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    contact_person = db.Column(db.String(100))
    email = db.Column(db.String(120), unique=True)
    phone = db.Column(db.String(20))
    address = db.Column(db.Text)
    website = db.Column(db.String(255))
    category = db.Column(db.String(50))           # medications, equipment, consumables, lab
    tax_id = db.Column(db.String(50))
    payment_terms = db.Column(db.String(100))     # e.g. "Net 30"
    is_active = db.Column(db.Boolean, default=True)
    rating = db.Column(db.Float, default=0.0)
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    products = db.relationship('SupplierProduct', backref='supplier', lazy=True, cascade='all, delete-orphan')
    orders = db.relationship('SupplierOrder', backref='supplier', lazy=True)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'contact_person': self.contact_person,
            'email': self.email,
            'phone': self.phone,
            'address': self.address,
            'website': self.website,
            'category': self.category,
            'tax_id': self.tax_id,
            'payment_terms': self.payment_terms,
            'is_active': self.is_active,
            'rating': self.rating,
            'notes': self.notes,
            'product_count': len(self.products),
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }


class SupplierProduct(db.Model):
    __tablename__ = 'supplier_products'

    id = db.Column(db.Integer, primary_key=True)
    supplier_id = db.Column(db.Integer, db.ForeignKey('suppliers.id'), nullable=False)
    name = db.Column(db.String(200), nullable=False)
    sku = db.Column(db.String(50))
    category = db.Column(db.String(50))           # medication, equipment, consumable
    description = db.Column(db.Text)
    unit = db.Column(db.String(20))               # tablet, box, piece, ml
    unit_price = db.Column(db.Float, nullable=False)
    minimum_order_qty = db.Column(db.Integer, default=1)
    stock_quantity = db.Column(db.Integer, default=0)
    reorder_level = db.Column(db.Integer, default=10)
    is_available = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'supplier_id': self.supplier_id,
            'name': self.name,
            'sku': self.sku,
            'category': self.category,
            'description': self.description,
            'unit': self.unit,
            'unit_price': self.unit_price,
            'minimum_order_qty': self.minimum_order_qty,
            'stock_quantity': self.stock_quantity,
            'reorder_level': self.reorder_level,
            'is_available': self.is_available,
        }


class SupplierOrder(db.Model):
    __tablename__ = 'supplier_orders'

    id = db.Column(db.Integer, primary_key=True)
    supplier_id = db.Column(db.Integer, db.ForeignKey('suppliers.id'), nullable=False)
    ordered_by = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    total_amount = db.Column(db.Float, nullable=False)
    status = db.Column(db.String(20), default='pending')  # pending, confirmed, shipped, received, cancelled
    expected_delivery = db.Column(db.Date)
    actual_delivery = db.Column(db.Date)
    invoice_number = db.Column(db.String(50))
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    items = db.relationship('SupplierOrderItem', backref='supplier_order', lazy=True, cascade='all, delete-orphan')
    orderer = db.relationship('User', foreign_keys=[ordered_by])

    def to_dict(self):
        return {
            'id': self.id,
            'supplier_id': self.supplier_id,
            'supplier_name': self.supplier.name if self.supplier else None,
            'ordered_by': self.ordered_by,
            'total_amount': self.total_amount,
            'status': self.status,
            'expected_delivery': self.expected_delivery.isoformat() if self.expected_delivery else None,
            'actual_delivery': self.actual_delivery.isoformat() if self.actual_delivery else None,
            'invoice_number': self.invoice_number,
            'notes': self.notes,
            'items': [i.to_dict() for i in self.items],
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }


class SupplierOrderItem(db.Model):
    __tablename__ = 'supplier_order_items'

    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey('supplier_orders.id'), nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey('supplier_products.id'))
    product_name = db.Column(db.String(200), nullable=False)
    quantity = db.Column(db.Integer, nullable=False)
    unit_price = db.Column(db.Float, nullable=False)
    total_price = db.Column(db.Float, nullable=False)

    def to_dict(self):
        return {
            'id': self.id,
            'product_name': self.product_name,
            'quantity': self.quantity,
            'unit_price': self.unit_price,
            'total_price': self.total_price,
        }


# ─── Notification ─────────────────────────────────────────────────────────────

class Notification(db.Model):
    __tablename__ = 'notifications'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    message = db.Column(db.Text, nullable=False)
    type = db.Column(db.String(30))               # appointment, diagnostic, prescription, system, urgent
    reference_id = db.Column(db.Integer)          # ID of related record
    reference_type = db.Column(db.String(30))     # appointment, diagnostic, etc.
    is_read = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'title': self.title,
            'message': self.message,
            'type': self.type,
            'reference_id': self.reference_id,
            'reference_type': self.reference_type,
            'is_read': self.is_read,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }


# ─── Audit Log ────────────────────────────────────────────────────────────────

class AuditLog(db.Model):
    __tablename__ = 'audit_logs'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'))
    action = db.Column(db.String(100), nullable=False)  # login, upload, analyze, etc.
    resource_type = db.Column(db.String(50))
    resource_id = db.Column(db.Integer)
    details = db.Column(db.Text)                  # JSON
    ip_address = db.Column(db.String(45))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'action': self.action,
            'resource_type': self.resource_type,
            'resource_id': self.resource_id,
            'details': self.details,
            'ip_address': self.ip_address,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }
