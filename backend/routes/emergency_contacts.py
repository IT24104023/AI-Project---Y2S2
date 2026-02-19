from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models.models import EmergencyContact

emergency_contacts_bp = Blueprint('emergency_contacts', __name__)


@emergency_contacts_bp.route('/', methods=['GET'])
@jwt_required()
def get_contacts():
    user_id = int(get_jwt_identity())
    contacts = EmergencyContact.query.filter_by(user_id=user_id).order_by(EmergencyContact.is_primary.desc()).all()
    return jsonify([c.to_dict() for c in contacts])


@emergency_contacts_bp.route('/<int:contact_id>', methods=['GET'])
@jwt_required()
def get_contact(contact_id):
    user_id = int(get_jwt_identity())
    contact = EmergencyContact.query.get_or_404(contact_id)
    if contact.user_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403
    return jsonify(contact.to_dict())


@emergency_contacts_bp.route('/', methods=['POST'])
@jwt_required()
def create_contact():
    user_id = int(get_jwt_identity())
    data = request.get_json()

    if not data.get('name') or not data.get('phone'):
        return jsonify({'error': 'name and phone are required'}), 400

    # If setting as primary, unset others
    if data.get('is_primary'):
        EmergencyContact.query.filter_by(user_id=user_id, is_primary=True).update({'is_primary': False})

    contact = EmergencyContact(
        user_id=user_id,
        name=data['name'],
        relationship=data.get('relationship'),
        phone=data['phone'],
        email=data.get('email'),
        address=data.get('address'),
        is_primary=data.get('is_primary', False),
    )
    db.session.add(contact)
    db.session.commit()
    return jsonify({'message': 'Emergency contact added', 'contact': contact.to_dict()}), 201


@emergency_contacts_bp.route('/<int:contact_id>', methods=['PUT'])
@jwt_required()
def update_contact(contact_id):
    user_id = int(get_jwt_identity())
    contact = EmergencyContact.query.get_or_404(contact_id)
    if contact.user_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403

    data = request.get_json()
    if data.get('is_primary'):
        EmergencyContact.query.filter_by(user_id=user_id, is_primary=True).update({'is_primary': False})

    for field in ['name', 'relationship', 'phone', 'email', 'address', 'is_primary']:
        if field in data:
            setattr(contact, field, data[field])

    db.session.commit()
    return jsonify({'message': 'Contact updated', 'contact': contact.to_dict()})


@emergency_contacts_bp.route('/<int:contact_id>', methods=['DELETE'])
@jwt_required()
def delete_contact(contact_id):
    user_id = int(get_jwt_identity())
    contact = EmergencyContact.query.get_or_404(contact_id)
    if contact.user_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403

    db.session.delete(contact)
    db.session.commit()
    return jsonify({'message': 'Contact removed'})
