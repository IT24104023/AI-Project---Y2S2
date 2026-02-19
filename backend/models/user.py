from extensions import db
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash


class User(db.Model):
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(256), nullable=False)
    first_name = db.Column(db.String(50), nullable=False)
    last_name = db.Column(db.String(50), nullable=False)
    phone = db.Column(db.String(20))
    date_of_birth = db.Column(db.Date)
    gender = db.Column(db.String(10))
    address = db.Column(db.Text)
    profile_image = db.Column(db.String(255))
    role = db.Column(db.String(20), default='patient')  # patient, doctor, admin
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Doctor-specific fields
    specialization = db.Column(db.String(100))
    license_number = db.Column(db.String(50))
    years_experience = db.Column(db.Integer)
    consultation_fee = db.Column(db.Float)
    available_days = db.Column(db.String(100))  # JSON string

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            'id': self.id,
            'email': self.email,
            'first_name': self.first_name,
            'last_name': self.last_name,
            'full_name': f"{self.first_name} {self.last_name}",
            'phone': self.phone,
            'date_of_birth': self.date_of_birth.isoformat() if self.date_of_birth else None,
            'gender': self.gender,
            'address': self.address,
            'profile_image': self.profile_image,
            'role': self.role,
            'is_active': self.is_active,
            'specialization': self.specialization,
            'license_number': self.license_number,
            'years_experience': self.years_experience,
            'consultation_fee': self.consultation_fee,
            'available_days': self.available_days,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }
