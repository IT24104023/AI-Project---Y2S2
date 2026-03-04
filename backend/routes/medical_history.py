from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models.models import MedicalRecord
from models.user import User
import os

medical_history_bp = Blueprint('medical_history', __name__)


@medical_history_bp.route('/', methods=['GET'])
@jwt_required()
def get_records():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    patient_id = request.args.get('patient_id', type=int, default=user_id)

    if user.role == 'patient' and patient_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403

    records = MedicalRecord.query.filter_by(patient_id=patient_id, is_archived=False)\
        .order_by(MedicalRecord.created_at.desc()).all()
    return jsonify([r.to_dict() for r in records])


@medical_history_bp.route('/<int:record_id>', methods=['GET'])
@jwt_required()
def get_record(record_id):
    record = MedicalRecord.query.get_or_404(record_id)
    return jsonify(record.to_dict())


@medical_history_bp.route('/', methods=['POST'])
@jwt_required()
def create_record():
    user_id = int(get_jwt_identity())
    data = request.get_json()

    if not data.get('title'):
        return jsonify({'error': 'title is required'}), 400

    record = MedicalRecord(
        patient_id=data.get('patient_id', user_id),
        record_type=data.get('record_type', 'clinical_note'),
        title=data['title'],
        description=data.get('description'),
        created_by=user_id,
    )
    db.session.add(record)
    db.session.commit()
    return jsonify({'message': 'Record created', 'record': record.to_dict()}), 201


@medical_history_bp.route('/<int:record_id>', methods=['PUT'])
@jwt_required()
def update_record(record_id):
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    record = MedicalRecord.query.get_or_404(record_id)

    if user.role == 'patient' and record.patient_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403

    data = request.get_json()
    if 'title' in data:
        record.title = data['title']
    if 'description' in data:
        record.description = data['description']
    if 'record_type' in data:
        record.record_type = data['record_type']

    db.session.commit()
    return jsonify({'message': 'Record updated', 'record': record.to_dict()})


@medical_history_bp.route('/<int:record_id>', methods=['DELETE'])
@jwt_required()
def archive_record(record_id):
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    record = MedicalRecord.query.get_or_404(record_id)

    if user.role not in ['admin', 'doctor']:
        return jsonify({'error': 'Admin/Doctor access required'}), 403

    record.is_archived = True
    db.session.commit()
    return jsonify({'message': 'Record archived'})


@medical_history_bp.route('/upload', methods=['POST'])
@jwt_required()
def upload_record_file():
    user_id = int(get_jwt_identity())
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400

    file = request.files['file']
    patient_id = request.form.get('patient_id', user_id)
    title = request.form.get('title', file.filename)
    record_type = request.form.get('record_type', 'document')

    from flask import current_app
    upload_dir = os.path.join(current_app.config['UPLOAD_FOLDER'], 'medical_records')
    os.makedirs(upload_dir, exist_ok=True)

    ext = file.filename.rsplit('.', 1)[1].lower() if '.' in file.filename else 'bin'
    filename = f"record_{patient_id}_{int(__import__('time').time())}.{ext}"
    filepath = os.path.join(upload_dir, filename)
    file.save(filepath)

    # 📁 Store locally — served via /uploads/medical_records/<filename>
    image_storage_path = f"/uploads/medical_records/{filename}"

    record = MedicalRecord(
        patient_id=int(patient_id),
        record_type=record_type,
        title=title,
        file_path=image_storage_path,
        file_type=ext,
        created_by=user_id,
    )
    db.session.add(record)
    db.session.commit()
    return jsonify({'message': 'File uploaded', 'record': record.to_dict()}), 201
