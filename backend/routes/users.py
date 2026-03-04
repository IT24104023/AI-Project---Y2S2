from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models.user import User
import os

users_bp = Blueprint('users', __name__)


@users_bp.route('/', methods=['GET'])
@jwt_required()
def get_users():
    current_user = User.query.get(int(get_jwt_identity()))
    if current_user.role != 'admin':
        return jsonify({'error': 'Admin access required'}), 403
    users = User.query.all()
    return jsonify([u.to_dict() for u in users])


@users_bp.route('/patients', methods=['GET'])
@jwt_required()
def get_patients():
    current_user = User.query.get(int(get_jwt_identity()))
    if current_user.role not in ['admin', 'doctor']:
        return jsonify({'error': 'Unauthorized'}), 403
    patients = User.query.filter_by(role='patient', is_active=True).all()
    return jsonify([p.to_dict() for p in patients])


@users_bp.route('/doctors', methods=['GET'])
@jwt_required()
def get_doctors():
    doctors = User.query.filter_by(role='doctor', is_active=True).all()
    return jsonify([d.to_dict() for d in doctors])


@users_bp.route('/<int:user_id>', methods=['GET'])
@jwt_required()
def get_user(user_id):
    current_id = int(get_jwt_identity())
    current_user = User.query.get(current_id)
    if current_id != user_id and current_user.role not in ['admin', 'doctor']:
        return jsonify({'error': 'Unauthorized'}), 403
    user = User.query.get_or_404(user_id)
    return jsonify(user.to_dict())


@users_bp.route('/<int:user_id>', methods=['PUT'])
@jwt_required()
def update_user(user_id):
    current_id = int(get_jwt_identity())
    current_user = User.query.get(current_id)
    is_admin = current_user.role == 'admin'

    # Admins can update anyone; users can only update themselves
    if current_id != user_id and not is_admin:
        return jsonify({'error': 'Unauthorized'}), 403

    user = User.query.get_or_404(user_id)
    data = request.get_json()

    # Fields anyone can update on their own profile
    updatable = ['first_name', 'last_name', 'phone', 'gender', 'address',
                 'specialization', 'license_number', 'years_experience',
                 'consultation_fee', 'available_days']
    for field in updatable:
        if field in data:
            setattr(user, field, data[field])

    # Admin-only fields
    if is_admin:
        if 'is_active' in data:
            user.is_active = bool(data['is_active'])
        if 'role' in data and data['role'] in ['patient', 'doctor', 'pharmacy', 'admin']:
            user.role = data['role']

    if 'password' in data and data['password'] and current_id == user_id:
        user.set_password(data['password'])

    db.session.commit()
    return jsonify({'message': 'Profile updated', 'user': user.to_dict()})


@users_bp.route('/<int:user_id>', methods=['DELETE'])
@jwt_required()
def delete_user(user_id):
    current_id = int(get_jwt_identity())
    current_user = User.query.get(current_id)
    if current_id != user_id and current_user.role != 'admin':
        return jsonify({'error': 'Unauthorized'}), 403

    user = User.query.get_or_404(user_id)
    user.is_active = False  # Soft delete
    db.session.commit()
    return jsonify({'message': 'Account deactivated successfully'})


@users_bp.route('/<int:user_id>/profile-image', methods=['POST'])
@jwt_required()
def upload_profile_image(user_id):
    current_id = int(get_jwt_identity())
    if current_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403

    if 'image' not in request.files:
        return jsonify({'error': 'No image provided'}), 400

    file = request.files['image']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400

    allowed = {'png', 'jpg', 'jpeg', 'gif', 'webp'}
    ext = file.filename.rsplit('.', 1)[1].lower() if '.' in file.filename else ''
    if ext not in allowed:
        return jsonify({'error': 'Invalid file type'}), 400

    from flask import current_app
    upload_dir = os.path.join(current_app.config['UPLOAD_FOLDER'], 'profiles')
    os.makedirs(upload_dir, exist_ok=True)
    filename = f"user_{user_id}_profile.{ext}"
    filepath = os.path.join(upload_dir, filename)
    file.save(filepath)

    # 📁 Store locally — served via /uploads/profiles/<filename>
    image_storage_path = f"/uploads/profiles/{filename}"

    user = User.query.get_or_404(user_id)
    user.profile_image = image_storage_path
    db.session.commit()

    return jsonify({'message': 'Profile image uploaded', 'image_url': user.profile_image})
