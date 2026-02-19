import os
from flask import Flask, send_from_directory
from flask_cors import CORS
from dotenv import load_dotenv
from extensions import db, jwt, migrate

load_dotenv()


def create_app():
    # Point static folder to the frontend build directory
    frontend_dist = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'frontend', 'dist'))
    app = Flask(__name__, static_folder=frontend_dist)

    # Configuration
    app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'dev-secret-key-change-in-prod')
    app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'dev-jwt-secret-change-in-prod')
    app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'sqlite:///dental_diagnostic.db')
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['UPLOAD_FOLDER'] = os.path.abspath(os.getenv('UPLOAD_FOLDER', 'uploads'))
    app.config['MAX_CONTENT_LENGTH'] = int(os.getenv('MAX_CONTENT_LENGTH', 16 * 1024 * 1024))

    # Ensure upload subdirectories exist
    for sub in ['profiles', 'diagnostics', 'medical_records']:
        os.makedirs(os.path.join(app.config['UPLOAD_FOLDER'], sub), exist_ok=True)

    # Initialize extensions
    db.init_app(app)
    jwt.init_app(app)
    migrate.init_app(app, db)
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    # ─── Serve uploaded files as static ──────────────────────────────────────
    @app.route('/uploads/<path:filename>')
    def serve_upload(filename):
        return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

    # Register blueprints
    from routes.auth import auth_bp
    from routes.users import users_bp
    from routes.appointments import appointments_bp
    from routes.prescriptions import prescriptions_bp
    from routes.medications import medications_bp
    from routes.medical_history import medical_history_bp
    from routes.feedback import feedback_bp
    from routes.emergency_contacts import emergency_contacts_bp
    from routes.diagnostics import diagnostics_bp
    from routes.suppliers import suppliers_bp
    from routes.notifications import notifications_bp
    from routes.profiles import profiles_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(users_bp, url_prefix='/api/users')
    app.register_blueprint(appointments_bp, url_prefix='/api/appointments')
    app.register_blueprint(prescriptions_bp, url_prefix='/api/prescriptions')
    app.register_blueprint(medications_bp, url_prefix='/api/medications')
    app.register_blueprint(medical_history_bp, url_prefix='/api/medical-history')
    app.register_blueprint(feedback_bp, url_prefix='/api/feedback')
    app.register_blueprint(emergency_contacts_bp, url_prefix='/api/emergency-contacts')
    app.register_blueprint(diagnostics_bp, url_prefix='/api/diagnostics')
    app.register_blueprint(suppliers_bp, url_prefix='/api/suppliers')
    app.register_blueprint(notifications_bp, url_prefix='/api/notifications')
    app.register_blueprint(profiles_bp, url_prefix='/api/profiles')

    # Health check
    @app.route('/api/health')
    def health():
        return {'status': 'ok', 'message': 'Dental Diagnostic API is running', 'version': '1.0.0'}

    # ─── Serve Frontend ──────────────────────────────────────────────────────
    @app.route('/', defaults={'path': ''})
    @app.route('/<path:path>')
    def serve_frontend(path):
        if not os.path.exists(app.static_folder):
            return {'message': 'Backend API is running. Frontend is served separately.'}
            
        if path != "" and os.path.exists(os.path.join(app.static_folder, path)):
            return send_from_directory(app.static_folder, path)
        else:
            return send_from_directory(app.static_folder, 'index.html')

    return app


app = create_app()

if __name__ == '__main__':
    with app.app_context():
        # Import all models so SQLAlchemy registers them before create_all
        import models  # noqa: F401
        db.create_all()
        print('✅ Database tables created')
    app.run(debug=True, host='0.0.0.0', port=5000)
