from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models.extended_models import PatientProfile, DoctorProfile
from models.user import User
import json

profiles_bp = Blueprint('profiles', __name__)


# ─── Patient Profile ──────────────────────────────────────────────────────────

@profiles_bp.route('/patient/<int:user_id>', methods=['GET'])
@jwt_required()
def get_patient_profile(user_id):
    current_id = int(get_jwt_identity())
    current_user = User.query.get(current_id)
    if current_id != user_id and current_user.role not in ['admin', 'doctor']:
        return jsonify({'error': 'Unauthorized'}), 403

    profile = PatientProfile.query.filter_by(user_id=user_id).first()
    if not profile:
        return jsonify({'message': 'No profile found', 'profile': None}), 200
    return jsonify(profile.to_dict())


@profiles_bp.route('/patient/<int:user_id>', methods=['PUT'])
@jwt_required()
def upsert_patient_profile(user_id):
    current_id = int(get_jwt_identity())
    if current_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403

    data = request.get_json()
    profile = PatientProfile.query.filter_by(user_id=user_id).first()
    if not profile:
        profile = PatientProfile(user_id=user_id)
        db.session.add(profile)

    # JSON list fields
    for list_field in ['allergies', 'chronic_conditions', 'current_medications', 'past_surgeries', 'family_history']:
        if list_field in data:
            val = data[list_field]
            setattr(profile, list_field, json.dumps(val) if isinstance(val, list) else val)

    # Scalar fields
    for field in ['blood_type', 'dental_insurance_provider', 'dental_insurance_number',
                  'preferred_doctor_id', 'dental_anxiety_level', 'smoking_status',
                  'alcohol_consumption', 'diet_type', 'emergency_contact_name',
                  'emergency_contact_phone', 'emergency_contact_relation']:
        if field in data:
            setattr(profile, field, data[field])

    if 'last_dental_visit' in data and data['last_dental_visit']:
        from datetime import datetime
        profile.last_dental_visit = datetime.strptime(data['last_dental_visit'], '%Y-%m-%d').date()

    db.session.commit()
    return jsonify({'message': 'Patient profile updated', 'profile': profile.to_dict()})


# ─── Doctor Profile ───────────────────────────────────────────────────────────

@profiles_bp.route('/doctor/<int:user_id>', methods=['GET'])
@jwt_required()
def get_doctor_profile(user_id):
    profile = DoctorProfile.query.filter_by(user_id=user_id).first()
    if not profile:
        return jsonify({'message': 'No profile found', 'profile': None}), 200
    return jsonify(profile.to_dict())


@profiles_bp.route('/doctor/<int:user_id>', methods=['PUT'])
@jwt_required()
def upsert_doctor_profile(user_id):
    current_id = int(get_jwt_identity())
    current_user = User.query.get(current_id)
    if current_id != user_id and current_user.role != 'admin':
        return jsonify({'error': 'Unauthorized'}), 403

    data = request.get_json()
    profile = DoctorProfile.query.filter_by(user_id=user_id).first()
    if not profile:
        profile = DoctorProfile(user_id=user_id)
        db.session.add(profile)

    # JSON list/dict fields
    for json_field in ['specializations', 'sub_specializations', 'qualifications',
                       'certifications', 'professional_memberships', 'working_hours', 'languages_spoken']:
        if json_field in data:
            val = data[json_field]
            setattr(profile, json_field, json.dumps(val) if isinstance(val, (list, dict)) else val)

    # Scalar fields
    for field in ['clinic_name', 'clinic_address', 'clinic_phone', 'clinic_email',
                  'max_patients_per_day', 'biography', 'accepts_new_patients', 'telemedicine_available']:
        if field in data:
            setattr(profile, field, data[field])

    db.session.commit()
    return jsonify({'message': 'Doctor profile updated', 'profile': profile.to_dict()})


@profiles_bp.route('/doctors', methods=['GET'])
@jwt_required()
def list_doctors_with_profiles():
    """List all active doctors with their profiles."""
    doctors = User.query.filter_by(role='doctor', is_active=True).all()
    result = []
    for doc in doctors:
        d = doc.to_dict()
        profile = DoctorProfile.query.filter_by(user_id=doc.id).first()
        d['doctor_profile'] = profile.to_dict() if profile else None
        result.append(d)
    return jsonify(result)
