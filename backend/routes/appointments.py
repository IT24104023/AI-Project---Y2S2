from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models.appointment import Appointment
from models.user import User
from datetime import datetime

appointments_bp = Blueprint('appointments', __name__)


@appointments_bp.route('/', methods=['GET'])
@jwt_required()
def get_appointments():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if user.role == 'patient':
        appointments = Appointment.query.filter_by(patient_id=user_id) \
            .order_by(Appointment.appointment_date.desc()).all()
    elif user.role == 'doctor':
        appointments = Appointment.query.filter_by(doctor_id=user_id) \
            .order_by(Appointment.appointment_date.desc()).all()
    else:
        appointments = Appointment.query.order_by(Appointment.appointment_date.desc()).all()

    return jsonify([a.to_dict() for a in appointments])


@appointments_bp.route('/<int:appt_id>', methods=['GET'])
@jwt_required()
def get_appointment(appt_id):
    appt = Appointment.query.get_or_404(appt_id)
    return jsonify(appt.to_dict())


@appointments_bp.route('/', methods=['POST'])
@jwt_required()
def create_appointment():
    user_id = int(get_jwt_identity())
    data = request.get_json()

    required = ['doctor_id', 'appointment_date', 'appointment_time']
    for field in required:
        if not data.get(field):
            return jsonify({'error': f'{field} is required'}), 400

    doctor = User.query.get(data['doctor_id'])
    if not doctor or doctor.role != 'doctor':
        return jsonify({'error': 'Invalid doctor'}), 400

    appt_date = datetime.strptime(data['appointment_date'], '%Y-%m-%d').date()
    appt_time = datetime.strptime(data['appointment_time'], '%H:%M').time()

    conflict = Appointment.query.filter_by(
        doctor_id=data['doctor_id'],
        appointment_date=appt_date,
        appointment_time=appt_time,
    ).filter(Appointment.status.notin_(['cancelled'])).first()

    if conflict:
        return jsonify({'error': 'This time slot is already booked'}), 409

    appt = Appointment(
        patient_id=user_id,
        doctor_id=data['doctor_id'],
        appointment_date=appt_date,
        appointment_time=appt_time,
        duration_minutes=data.get('duration_minutes', 30),
        appointment_type=data.get('appointment_type', 'consultation'),
        reason=data.get('reason'),
        fee=doctor.consultation_fee,
    )
    db.session.add(appt)
    db.session.commit()
    return jsonify({'message': 'Appointment booked', 'appointment': appt.to_dict()}), 201


@appointments_bp.route('/<int:appt_id>', methods=['PUT'])
@jwt_required()
def update_appointment(appt_id):
    user_id = int(get_jwt_identity())
    appt = Appointment.query.get_or_404(appt_id)
    user = User.query.get(user_id)

    if user.role == 'patient' and appt.patient_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403

    data = request.get_json()
    if 'appointment_date' in data:
        appt.appointment_date = datetime.strptime(data['appointment_date'], '%Y-%m-%d').date()
    if 'appointment_time' in data:
        appt.appointment_time = datetime.strptime(data['appointment_time'], '%H:%M').time()
    if 'status' in data:
        appt.status = data['status']
    if 'notes' in data:
        appt.notes = data['notes']
    if 'reason' in data:
        appt.reason = data['reason']

    db.session.commit()
    return jsonify({'message': 'Appointment updated', 'appointment': appt.to_dict()})


@appointments_bp.route('/<int:appt_id>', methods=['DELETE'])
@jwt_required()
def cancel_appointment(appt_id):
    user_id = int(get_jwt_identity())
    appt = Appointment.query.get_or_404(appt_id)

    if appt.patient_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403

    appt.status = 'cancelled'
    db.session.commit()
    return jsonify({'message': 'Appointment cancelled'})


@appointments_bp.route('/available-slots', methods=['GET'])
@jwt_required()
def get_available_slots():
    doctor_id = request.args.get('doctor_id', type=int)
    date_str = request.args.get('date')

    if not doctor_id or not date_str:
        return jsonify({'error': 'doctor_id and date are required'}), 400

    appt_date = datetime.strptime(date_str, '%Y-%m-%d').date()
    booked = Appointment.query.filter_by(
        doctor_id=doctor_id,
        appointment_date=appt_date,
    ).filter(Appointment.status.notin_(['cancelled'])).all()

    booked_times = {a.appointment_time.strftime('%H:%M') for a in booked}

    all_slots = []
    for hour in range(9, 17):
        for minute in [0, 30]:
            slot = f"{hour:02d}:{minute:02d}"
            all_slots.append({'time': slot, 'available': slot not in booked_times})

    return jsonify(all_slots)
