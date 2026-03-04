from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models.extended_models import Supplier, SupplierProduct, SupplierOrder, SupplierOrderItem
from models.user import User

suppliers_bp = Blueprint('suppliers', __name__)


def _require_admin_or_doctor(user_id):
    user = User.query.get(user_id)
    if not user or user.role not in ['admin', 'doctor']:
        return None, jsonify({'error': 'Admin or Doctor access required'}), 403
    return user, None, None


# ─── Suppliers ────────────────────────────────────────────────────────────────

@suppliers_bp.route('/', methods=['GET'])
@jwt_required()
def get_suppliers():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if user.role not in ['admin', 'doctor']:
        return jsonify({'error': 'Access denied'}), 403

    category = request.args.get('category')
    query = Supplier.query.filter_by(is_active=True)
    if category:
        query = query.filter_by(category=category)
    suppliers = query.order_by(Supplier.name).all()
    return jsonify([s.to_dict() for s in suppliers])


@suppliers_bp.route('/<int:supplier_id>', methods=['GET'])
@jwt_required()
def get_supplier(supplier_id):
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if user.role not in ['admin', 'doctor']:
        return jsonify({'error': 'Access denied'}), 403
    supplier = Supplier.query.get_or_404(supplier_id)
    data = supplier.to_dict()
    data['products'] = [p.to_dict() for p in supplier.products]
    return jsonify(data)


@suppliers_bp.route('/', methods=['POST'])
@jwt_required()
def create_supplier():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if user.role != 'admin':
        return jsonify({'error': 'Admin access required'}), 403

    data = request.get_json()
    if not data.get('name') or not data.get('email'):
        return jsonify({'error': 'name and email are required'}), 400

    supplier = Supplier(
        name=data['name'],
        contact_person=data.get('contact_person'),
        email=data['email'],
        phone=data.get('phone'),
        address=data.get('address'),
        website=data.get('website'),
        category=data.get('category', 'medications'),
        tax_id=data.get('tax_id'),
        payment_terms=data.get('payment_terms'),
        notes=data.get('notes'),
    )
    db.session.add(supplier)
    db.session.commit()
    return jsonify({'message': 'Supplier created', 'supplier': supplier.to_dict()}), 201


@suppliers_bp.route('/<int:supplier_id>', methods=['PUT'])
@jwt_required()
def update_supplier(supplier_id):
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if user.role != 'admin':
        return jsonify({'error': 'Admin access required'}), 403

    supplier = Supplier.query.get_or_404(supplier_id)
    data = request.get_json()
    for field in ['name', 'contact_person', 'email', 'phone', 'address', 'website',
                  'category', 'tax_id', 'payment_terms', 'notes', 'is_active', 'rating']:
        if field in data:
            setattr(supplier, field, data[field])
    db.session.commit()
    return jsonify({'message': 'Supplier updated', 'supplier': supplier.to_dict()})


@suppliers_bp.route('/<int:supplier_id>', methods=['DELETE'])
@jwt_required()
def deactivate_supplier(supplier_id):
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if user.role != 'admin':
        return jsonify({'error': 'Admin access required'}), 403
    supplier = Supplier.query.get_or_404(supplier_id)
    supplier.is_active = False
    db.session.commit()
    return jsonify({'message': 'Supplier deactivated'})


# ─── Supplier Products ────────────────────────────────────────────────────────

@suppliers_bp.route('/<int:supplier_id>/products', methods=['GET'])
@jwt_required()
def get_products(supplier_id):
    products = SupplierProduct.query.filter_by(supplier_id=supplier_id, is_available=True).all()
    return jsonify([p.to_dict() for p in products])


@suppliers_bp.route('/<int:supplier_id>/products', methods=['POST'])
@jwt_required()
def add_product(supplier_id):
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if user.role != 'admin':
        return jsonify({'error': 'Admin access required'}), 403

    data = request.get_json()
    if not data.get('name') or not data.get('unit_price'):
        return jsonify({'error': 'name and unit_price are required'}), 400

    product = SupplierProduct(
        supplier_id=supplier_id,
        name=data['name'],
        sku=data.get('sku'),
        category=data.get('category', 'medication'),
        description=data.get('description'),
        unit=data.get('unit', 'piece'),
        unit_price=float(data['unit_price']),
        minimum_order_qty=data.get('minimum_order_qty', 1),
        stock_quantity=data.get('stock_quantity', 0),
        reorder_level=data.get('reorder_level', 10),
    )
    db.session.add(product)
    db.session.commit()
    return jsonify({'message': 'Product added', 'product': product.to_dict()}), 201


# ─── Supplier Orders ──────────────────────────────────────────────────────────

@suppliers_bp.route('/orders', methods=['GET'])
@jwt_required()
def get_supplier_orders():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if user.role not in ['admin', 'doctor']:
        return jsonify({'error': 'Access denied'}), 403

    orders = SupplierOrder.query.order_by(SupplierOrder.created_at.desc()).all()
    return jsonify([o.to_dict() for o in orders])


@suppliers_bp.route('/orders', methods=['POST'])
@jwt_required()
def create_supplier_order():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if user.role not in ['admin', 'doctor']:
        return jsonify({'error': 'Access denied'}), 403

    data = request.get_json()
    if not data.get('supplier_id') or not data.get('items'):
        return jsonify({'error': 'supplier_id and items are required'}), 400

    total = sum(item['unit_price'] * item['quantity'] for item in data['items'])

    from datetime import datetime
    order = SupplierOrder(
        supplier_id=data['supplier_id'],
        ordered_by=user_id,
        total_amount=total,
        expected_delivery=(
            datetime.strptime(data['expected_delivery'], '%Y-%m-%d').date()
            if data.get('expected_delivery')
            else None
        ),
        invoice_number=data.get('invoice_number'),
        notes=data.get('notes'),
    )
    db.session.add(order)
    db.session.flush()

    for item_data in data['items']:
        item = SupplierOrderItem(
            order_id=order.id,
            product_id=item_data.get('product_id'),
            product_name=item_data['product_name'],
            quantity=item_data['quantity'],
            unit_price=item_data['unit_price'],
            total_price=item_data['unit_price'] * item_data['quantity'],
        )
        db.session.add(item)

    db.session.commit()
    return jsonify({'message': 'Supplier order created', 'order': order.to_dict()}), 201


@suppliers_bp.route('/orders/<int:order_id>', methods=['PUT'])
@jwt_required()
def update_supplier_order(order_id):
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if user.role != 'admin':
        return jsonify({'error': 'Admin access required'}), 403

    order = SupplierOrder.query.get_or_404(order_id)
    data = request.get_json()
    for field in ['status', 'invoice_number', 'notes']:
        if field in data:
            setattr(order, field, data[field])

    if 'actual_delivery' in data:
        from datetime import datetime
        order.actual_delivery = datetime.strptime(data['actual_delivery'], '%Y-%m-%d').date()
        if data.get('status') != 'cancelled':
            order.status = 'received'

    db.session.commit()
    return jsonify({'message': 'Order updated', 'order': order.to_dict()})


@suppliers_bp.route('/insights', methods=['GET'])
@jwt_required()
def get_procurement_insights():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if user.role not in ['admin', 'doctor', 'pharmacy']:
        return jsonify({'error': 'Unauthorized'}), 403

    from models.appointment import PrescriptionMedication
    from sqlalchemy import func

    # 1. Get most prescribed medications (Demand)
    demand = db.session.query(
        PrescriptionMedication.medication_name,
        func.count(PrescriptionMedication.id).label('total_prescribed')
    ).group_by(PrescriptionMedication.medication_name).order_by(
        func.count(PrescriptionMedication.id).desc()
    ).limit(10).all()

    # 2. Check stock levels of related products in our Supplier system
    recommendations = []
    for med_name, count in demand:
        # Find products with similar names
        products = SupplierProduct.query.filter(SupplierProduct.name.ilike(f"%{med_name}%")).all()

        status = 'In Stock'
        stock_qty = 0
        suppliers_list = []

        if products:
            stock_qty = sum(p.stock_quantity for p in products)
            suppliers_list = list(set([p.supplier.name for p in products]))
            if stock_qty < 20:  # Arbitrary low stock threshold
                status = 'Critical'
            elif stock_qty < 50:
                status = 'Low Stock'
        else:
            status = 'Not Sourced'

        recommendations.append({
            'medication': med_name,
            'demand_score': count,
            'current_stock': stock_qty,
            'status': status,
            'suppliers': suppliers_list,
            'suggested_qty': max(0, 100 - stock_qty) if status != 'In Stock' else 0
        })

    return jsonify({
        'summary': 'Procurement AI analyzed prescription trends vs supplier availability.',
        'recommendations': recommendations
    })
