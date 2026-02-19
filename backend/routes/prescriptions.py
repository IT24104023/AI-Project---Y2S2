from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models.appointment import Prescription, PrescriptionMedication
from models.user import User
from datetime import datetime

prescriptions_bp = Blueprint('prescriptions', __name__)


@prescriptions_bp.route('/', methods=['GET'])
@jwt_required()
def get_prescriptions():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if user.role == 'patient':
        prescriptions = Prescription.query.filter_by(patient_id=user_id).order_by(Prescription.created_at.desc()).all()
    elif user.role == 'doctor':
        prescriptions = Prescription.query.filter_by(doctor_id=user_id).order_by(Prescription.created_at.desc()).all()
    else:
        prescriptions = Prescription.query.order_by(Prescription.created_at.desc()).all()

    return jsonify([p.to_dict() for p in prescriptions])


@prescriptions_bp.route('/<int:rx_id>', methods=['GET'])
@jwt_required()
def get_prescription(rx_id):
    rx = Prescription.query.get_or_404(rx_id)
    return jsonify(rx.to_dict())


@prescriptions_bp.route('/', methods=['POST'])
@jwt_required()
def create_prescription():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if user.role != 'doctor':
        return jsonify({'error': 'Only doctors can create prescriptions'}), 403

    data = request.get_json()
    if not data.get('patient_id') or not data.get('diagnosis'):
        return jsonify({'error': 'patient_id and diagnosis are required'}), 400

    rx = Prescription(
        patient_id=data['patient_id'],
        doctor_id=user_id,
        appointment_id=data.get('appointment_id'),
        diagnosis=data['diagnosis'],
        notes=data.get('notes'),
        status=data.get('status', 'draft'),
        valid_until=datetime.strptime(data['valid_until'], '%Y-%m-%d').date() if data.get('valid_until') else None,
    )
    db.session.add(rx)
    db.session.flush()

    for med_data in data.get('medications', []):
        med = PrescriptionMedication(
            prescription_id=rx.id,
            medication_name=med_data['medication_name'],
            dosage=med_data.get('dosage'),
            frequency=med_data.get('frequency'),
            duration=med_data.get('duration'),
            instructions=med_data.get('instructions'),
            quantity=med_data.get('quantity'),
        )
        db.session.add(med)

    if data.get('status') == 'issued':
        rx.issued_at = datetime.utcnow()

    db.session.commit()
    return jsonify({'message': 'Prescription created', 'prescription': rx.to_dict()}), 201


@prescriptions_bp.route('/<int:rx_id>', methods=['PUT'])
@jwt_required()
def update_prescription(rx_id):
    user_id = int(get_jwt_identity())
    rx = Prescription.query.get_or_404(rx_id)

    if rx.doctor_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403
    if rx.status in ['issued', 'dispensed']:
        return jsonify({'error': 'Cannot modify issued or approved prescription'}), 400

    data = request.get_json()
    if 'diagnosis' in data:
        rx.diagnosis = data['diagnosis']
    if 'notes' in data:
        rx.notes = data['notes']
    if 'status' in data:
        rx.status = data['status']
        if data['status'] == 'issued' and not rx.issued_at:
            rx.issued_at = datetime.utcnow()

    if 'medications' in data:
        PrescriptionMedication.query.filter_by(prescription_id=rx_id).delete()
        for med_data in data['medications']:
            med = PrescriptionMedication(
                prescription_id=rx.id,
                medication_name=med_data['medication_name'],
                dosage=med_data.get('dosage'),
                frequency=med_data.get('frequency'),
                duration=med_data.get('duration'),
                instructions=med_data.get('instructions'),
                quantity=med_data.get('quantity'),
            )
            db.session.add(med)

    db.session.commit()
    return jsonify({'message': 'Prescription updated', 'prescription': rx.to_dict()})


@prescriptions_bp.route('/<int:rx_id>', methods=['DELETE'])
@jwt_required()
def delete_prescription(rx_id):
    user_id = int(get_jwt_identity())
    rx = Prescription.query.get_or_404(rx_id)

    if rx.doctor_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403
    if rx.status != 'draft':
        return jsonify({'error': 'Only draft prescriptions can be deleted'}), 400

    db.session.delete(rx)
    db.session.commit()
    return jsonify({'message': 'Prescription deleted'})
