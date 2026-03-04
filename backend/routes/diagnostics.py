from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from sqlalchemy import func
from models.models import DiagnosticResult
from models.user import User
import os
import json

diagnostics_bp = Blueprint('diagnostics', __name__)


@diagnostics_bp.route('/analyze', methods=['POST'])
@jwt_required()
def analyze_image():
    """Upload and analyze a dental image through the MC-DDE engine."""
    user_id = int(get_jwt_identity())

    if 'image' not in request.files:
        return jsonify({'error': 'No image provided'}), 400

    file = request.files['image']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400

    allowed = {'png', 'jpg', 'jpeg', 'webp', 'bmp'}
    ext = file.filename.rsplit('.', 1)[1].lower() if '.' in file.filename else ''
    if ext not in allowed:
        return jsonify({'error': f'Invalid file type. Allowed: {", ".join(allowed)}'}), 400

    # Save uploaded image locally in uploads/diagnostics/
    upload_dir = os.path.join(current_app.config['UPLOAD_FOLDER'], 'diagnostics')
    os.makedirs(upload_dir, exist_ok=True)
    filename = f"diag_{user_id}_{int(__import__('time').time())}.{ext}"
    filepath = os.path.join(upload_dir, filename)
    file.save(filepath)

    # 📁 Store path locally — served via /uploads/diagnostics/<filename>
    image_storage_path = f"/uploads/diagnostics/{filename}"

    image_type = request.form.get('image_type', 'photo')
    # Optional: user-provided location for hospital lookup
    user_lat = request.form.get('latitude', type=float)
    user_lon = request.form.get('longitude', type=float)

    try:
        from ml_engine.diagnostic_engine import get_engine
        engine = get_engine()
        results = engine.analyze(filepath, image_type)

        # If urgent and location provided, find nearby hospitals
        nearby_hospitals = []
        if results['urgency']['is_urgent'] and user_lat and user_lon:
            nearby_hospitals = _find_nearby_hospitals(user_lat, user_lon)

        # Save to database
        diagnostic = DiagnosticResult(
            patient_id=user_id,
            image_path=image_storage_path,
            image_type=image_type,
            caries_detected=results['caries']['detected'],
            caries_confidence=results['caries']['confidence'],
            caries_severity=results['caries']['severity'],
            caries_locations=json.dumps(results['caries']['locations']),
            malocclusion_class=results['malocclusion']['class'],
            malocclusion_confidence=results['malocclusion']['confidence'],
            malocclusion_details=json.dumps(results['malocclusion']['details']),
            wounds_detected=results['wounds']['detected'],
            wound_count=results['wounds']['count'],
            wound_confidence=results['wounds']['confidence'],
            wound_locations=json.dumps(results['wounds']['locations']),
            calculus_detected=results['calculus']['detected'],
            calculus_density=results['calculus']['density'],
            calculus_confidence=results['calculus']['confidence'],
            calculus_locations=json.dumps(results['calculus']['locations']),
            overall_severity=results['overall_severity'],
            treatment_recommendations=json.dumps(results['treatment_recommendations']),
            inference_time_ms=results['inference_time_ms'],
        )
        db.session.add(diagnostic)
        db.session.commit()

        response_data = {
            'message': 'Analysis complete',
            'diagnostic_id': diagnostic.id,
            'results': diagnostic.to_dict(),
            'urgency': results['urgency'],
            'primary_diagnosis': results['primary_diagnosis'],
            'model_used': results.get('model_used', 'mock'),
        }

        if nearby_hospitals:
            response_data['nearby_hospitals'] = nearby_hospitals

        return jsonify(response_data)

    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'error': f'Analysis failed: {str(e)}'}), 500


def _find_nearby_hospitals(lat: float, lon: float, radius_km: int = 10) -> list:
    """
    Find nearby dental clinics/hospitals using Nominatim (free, no API key).
    Returns up to 5 nearby facilities.
    """
    try:
        import urllib.request
        import urllib.parse

        query = urllib.parse.urlencode({
            'q': 'dental clinic hospital',
            'format': 'json',
            'limit': 5,
            'addressdetails': 1,
            'viewbox': f'{lon-0.1},{lat+0.1},{lon+0.1},{lat-0.1}',
            'bounded': 1,
        })
        url = f'https://nominatim.openstreetmap.org/search?{query}'
        req = urllib.request.Request(url, headers={'User-Agent': 'DentAI/1.0'})
        with urllib.request.urlopen(req, timeout=5) as resp:
            data = json.loads(resp.read())

        hospitals = []
        for place in data[:5]:
            hospitals.append({
                'name': place.get('display_name', 'Dental Clinic').split(',')[0],
                'address': place.get('display_name', ''),
                'lat': float(place.get('lat', 0)),
                'lon': float(place.get('lon', 0)),
                'maps_url': f"https://www.google.com/maps/search/?api=1&query={place.get('lat')},{place.get('lon')}",
            })
        return hospitals
    except Exception as e:
        print(f"Hospital lookup failed: {e}")
        return []


@diagnostics_bp.route('/nearby-hospitals', methods=['GET'])
@jwt_required()
def get_nearby_hospitals():
    """Get nearby dental hospitals given a location."""
    lat = request.args.get('lat', type=float)
    lon = request.args.get('lon', type=float)
    if not lat or not lon:
        return jsonify({'error': 'lat and lon are required'}), 400
    hospitals = _find_nearby_hospitals(lat, lon)
    return jsonify({'hospitals': hospitals, 'count': len(hospitals)})


@diagnostics_bp.route('/history', methods=['GET'])
@jwt_required()
def get_diagnostic_history():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    patient_id = request.args.get('patient_id', type=int)
    if user.role == 'patient':
        patient_id = user_id

    query = DiagnosticResult.query
    if patient_id:
        query = query.filter_by(patient_id=patient_id)

    results = query.order_by(DiagnosticResult.created_at.desc()).limit(50).all()
    return jsonify([r.to_dict() for r in results])


@diagnostics_bp.route('/<int:diagnostic_id>', methods=['GET'])
@jwt_required()
def get_diagnostic(diagnostic_id):
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    diagnostic = DiagnosticResult.query.get_or_404(diagnostic_id)

    if user.role == 'patient' and diagnostic.patient_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403

    return jsonify(diagnostic.to_dict())


@diagnostics_bp.route('/stats', methods=['GET'])
@jwt_required()
def get_diagnostic_stats():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    query = DiagnosticResult.query
    if user.role == 'patient':
        query = query.filter_by(patient_id=user_id)

    total = query.count()
    caries_count = query.filter_by(caries_detected=True).count()
    wounds_count = query.filter_by(wounds_detected=True).count()
    calculus_count = query.filter_by(calculus_detected=True).count()

    severity_dist = {}
    for sev in ['none', 'mild', 'moderate', 'severe']:
        severity_dist[sev] = query.filter_by(overall_severity=sev).count()

    res = {
        'total_analyses': total,
        'conditions_detected': {
            'caries': caries_count,
            'wounds': wounds_count,
            'calculus': calculus_count,
        },
        'severity_distribution': severity_dist,
    }

    if user.role in ['admin', 'doctor']:
        res['total_patients'] = User.query.filter_by(role='patient', is_active=True).count()

    if user.role == 'admin':
        # Roles breakdown
        res['role_distribution'] = {
            'patients': User.query.filter_by(role='patient').count(),
            'doctors': User.query.filter_by(role='doctor').count(),
            'pharmacy': User.query.filter_by(role='pharmacy').count(),
            'admins': User.query.filter_by(role='admin').count(),
        }

        # Revenue Overview (Medication Orders + Appointments)
        from models.models import MedicationOrder
        from models.appointment import Appointment

        med_revenue = db.session.query(
            func.sum(MedicationOrder.total_amount)
        ).filter_by(payment_status='paid').scalar() or 0
        appt_revenue = db.session.query(func.sum(Appointment.fee)).filter_by(payment_status='paid').scalar() or 0

        res['revenue_stats'] = {
            'medication_orders': round(med_revenue, 2),
            'appointments': round(appt_revenue, 2),
            'total_revenue': round(med_revenue + appt_revenue, 2)
        }

        # System Health (Active items)
        from models.extended_models import Supplier, Notification
        res['system_health'] = {
            'active_suppliers': Supplier.query.filter_by(is_active=True).count(),
            'total_notifications_sent': Notification.query.count(),
            'db_status': 'Healthy'
        }

    return jsonify(res)
