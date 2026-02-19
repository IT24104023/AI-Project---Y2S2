from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models.extended_models import Notification
from models.user import User

notifications_bp = Blueprint('notifications', __name__)


@notifications_bp.route('/', methods=['GET'])
@jwt_required()
def get_notifications():
    user_id = int(get_jwt_identity())
    unread_only = request.args.get('unread', 'false').lower() == 'true'
    query = Notification.query.filter_by(user_id=user_id)
    if unread_only:
        query = query.filter_by(is_read=False)
    notifications = query.order_by(Notification.created_at.desc()).limit(50).all()
    unread_count = Notification.query.filter_by(user_id=user_id, is_read=False).count()
    return jsonify({'notifications': [n.to_dict() for n in notifications], 'unread_count': unread_count})


@notifications_bp.route('/<int:notif_id>/read', methods=['PUT'])
@jwt_required()
def mark_read(notif_id):
    user_id = int(get_jwt_identity())
    notif = Notification.query.get_or_404(notif_id)
    if notif.user_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403
    notif.is_read = True
    db.session.commit()
    return jsonify({'message': 'Marked as read'})


@notifications_bp.route('/read-all', methods=['PUT'])
@jwt_required()
def mark_all_read():
    user_id = int(get_jwt_identity())
    Notification.query.filter_by(user_id=user_id, is_read=False).update({'is_read': True})
    db.session.commit()
    return jsonify({'message': 'All notifications marked as read'})


@notifications_bp.route('/<int:notif_id>', methods=['DELETE'])
@jwt_required()
def delete_notification(notif_id):
    user_id = int(get_jwt_identity())
    notif = Notification.query.get_or_404(notif_id)
    if notif.user_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403
    db.session.delete(notif)
    db.session.commit()
    return jsonify({'message': 'Notification deleted'})


@notifications_bp.route('/broadcast', methods=['POST'])
@jwt_required()
def broadcast():
    """Admin-only: send a notification to all users."""
    caller_id = int(get_jwt_identity())
    caller = User.query.get_or_404(caller_id)
    if caller.role != 'admin':
        return jsonify({'error': 'Admins only'}), 403

    data = request.get_json()
    title = data.get('title', 'System Announcement')
    message = data.get('message', '')
    if not message:
        return jsonify({'error': 'message is required'}), 400

    all_users = User.query.filter_by(is_active=True).all()
    notifs = [
        Notification(
            user_id=u.id,
            title=title,
            message=message,
            type='system',
        )
        for u in all_users
    ]
    db.session.bulk_save_objects(notifs)
    db.session.commit()
    return jsonify({'message': f'Broadcast sent to {len(notifs)} users', 'count': len(notifs)})

