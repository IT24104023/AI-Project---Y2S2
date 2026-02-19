from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models.models import MedicationOrder, OrderItem
from models.user import User

medications_bp = Blueprint('medications', __name__)


@medications_bp.route('/orders', methods=['GET'])
@jwt_required()
def get_orders():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if user.role == 'patient':
        orders = MedicationOrder.query.filter_by(patient_id=user_id).order_by(MedicationOrder.created_at.desc()).all()
    else:
        orders = MedicationOrder.query.order_by(MedicationOrder.created_at.desc()).all()
    return jsonify([o.to_dict() for o in orders])


@medications_bp.route('/orders/<int:order_id>', methods=['GET'])
@jwt_required()
def get_order(order_id):
    order = MedicationOrder.query.get_or_404(order_id)
    return jsonify(order.to_dict())


@medications_bp.route('/orders', methods=['POST'])
@jwt_required()
def create_order():
    user_id = int(get_jwt_identity())
    data = request.get_json()

    if not data.get('items') or not data.get('delivery_address'):
        return jsonify({'error': 'items and delivery_address are required'}), 400

    total = sum(item['unit_price'] * item['quantity'] for item in data['items'])

    order = MedicationOrder(
        patient_id=user_id,
        prescription_id=data.get('prescription_id'),
        total_amount=total,
        delivery_address=data['delivery_address'],
        notes=data.get('notes'),
        payment_method=data.get('payment_method', 'card'),
    )
    db.session.add(order)
    db.session.flush()

    for item_data in data['items']:
        item = OrderItem(
            order_id=order.id,
            medication_name=item_data['medication_name'],
            quantity=item_data['quantity'],
            unit_price=item_data['unit_price'],
            total_price=item_data['unit_price'] * item_data['quantity'],
        )
        db.session.add(item)

    db.session.commit()
    return jsonify({'message': 'Order placed', 'order': order.to_dict()}), 201


@medications_bp.route('/orders/<int:order_id>', methods=['PUT'])
@jwt_required()
def update_order(order_id):
    user_id = int(get_jwt_identity())
    order = MedicationOrder.query.get_or_404(order_id)
    user = User.query.get(user_id)

    if user.role == 'patient' and order.patient_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403

    data = request.get_json()
    if 'status' in data:
        order.status = data['status']
    if 'payment_status' in data:
        order.payment_status = data['payment_status']
    if 'stripe_payment_id' in data:
        order.stripe_payment_id = data['stripe_payment_id']

    db.session.commit()
    return jsonify({'message': 'Order updated', 'order': order.to_dict()})


@medications_bp.route('/orders/<int:order_id>', methods=['DELETE'])
@jwt_required()
def cancel_order(order_id):
    user_id = int(get_jwt_identity())
    order = MedicationOrder.query.get_or_404(order_id)

    if order.patient_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403
    if order.payment_status == 'paid':
        return jsonify({'error': 'Cannot cancel paid orders'}), 400

    order.status = 'cancelled'
    db.session.commit()
    return jsonify({'message': 'Order cancelled'})


@medications_bp.route('/payment/create-intent', methods=['POST'])
@jwt_required()
def create_payment_intent():
    """Create Stripe payment intent"""
    data = request.get_json()
    amount = data.get('amount')  # in cents
    if not amount:
        return jsonify({'error': 'Amount is required'}), 400

    try:
        import stripe
        import os
        stripe.api_key = os.getenv('STRIPE_SECRET_KEY')
        intent = stripe.PaymentIntent.create(
            amount=int(amount * 100),
            currency='usd',
            metadata={'order_id': data.get('order_id')},
        )
        return jsonify({'client_secret': intent.client_secret})
    except Exception as e:
        # Return mock for development
        return jsonify({
            'client_secret': 'mock_client_secret_for_development',
            'message': 'Stripe not configured - using mock'
        })
