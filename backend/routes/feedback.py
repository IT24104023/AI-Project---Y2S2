from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models.models import Feedback
from models.user import User
from sqlalchemy import func

feedback_bp = Blueprint('feedback', __name__)


@feedback_bp.route('/', methods=['GET'])
@jwt_required()
def get_feedback():
    doctor_id = request.args.get('doctor_id', type=int)
    category = request.args.get('category')

    query = Feedback.query
    if doctor_id:
        query = query.filter_by(doctor_id=doctor_id)
    if category:
        query = query.filter_by(category=category)

    feedbacks = query.order_by(Feedback.created_at.desc()).all()
    return jsonify([f.to_dict() for f in feedbacks])


@feedback_bp.route('/summary', methods=['GET'])
@jwt_required()
def get_feedback_summary():
    doctor_id = request.args.get('doctor_id', type=int)
    query = Feedback.query
    if doctor_id:
        query = query.filter_by(doctor_id=doctor_id)

    avg_rating = db.session.query(func.avg(Feedback.rating)).scalar() or 0
    total = query.count()
    distribution = {}
    for i in range(1, 6):
        distribution[str(i)] = query.filter_by(rating=i).count()

    return jsonify({
        'average_rating': round(float(avg_rating), 2),
        'total_reviews': total,
        'rating_distribution': distribution,
    })


@feedback_bp.route('/', methods=['POST'])
@jwt_required()
def create_feedback():
    user_id = int(get_jwt_identity())
    data = request.get_json()

    if not data.get('rating') or not (1 <= int(data['rating']) <= 5):
        return jsonify({'error': 'Rating must be between 1 and 5'}), 400

    feedback = Feedback(
        patient_id=user_id,
        doctor_id=data.get('doctor_id'),
        appointment_id=data.get('appointment_id'),
        rating=int(data['rating']),
        review=data.get('review'),
        category=data.get('category', 'doctor'),
        is_anonymous=data.get('is_anonymous', False),
    )
    db.session.add(feedback)
    db.session.commit()
    return jsonify({'message': 'Feedback submitted', 'feedback': feedback.to_dict()}), 201


@feedback_bp.route('/<int:feedback_id>', methods=['PUT'])
@jwt_required()
def update_feedback(feedback_id):
    user_id = int(get_jwt_identity())
    feedback = Feedback.query.get_or_404(feedback_id)

    if feedback.patient_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403

    from datetime import datetime, timedelta
    if datetime.utcnow() - feedback.created_at > timedelta(days=7):
        return jsonify({'error': 'Feedback can only be edited within 7 days'}), 400

    data = request.get_json()
    if 'rating' in data:
        feedback.rating = int(data['rating'])
    if 'review' in data:
        feedback.review = data['review']

    db.session.commit()
    return jsonify({'message': 'Feedback updated', 'feedback': feedback.to_dict()})


@feedback_bp.route('/<int:feedback_id>', methods=['DELETE'])
@jwt_required()
def delete_feedback(feedback_id):
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    feedback = Feedback.query.get_or_404(feedback_id)

    if feedback.patient_id != user_id and user.role != 'admin':
        return jsonify({'error': 'Unauthorized'}), 403

    db.session.delete(feedback)
    db.session.commit()
    return jsonify({'message': 'Feedback deleted'})
