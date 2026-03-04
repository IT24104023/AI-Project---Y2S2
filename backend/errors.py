from flask import jsonify
from werkzeug.exceptions import HTTPException

def register_error_handlers(app):
    @app.errorhandler(Exception)
    def handle_exception(e):
        # Pass through HTTP errors
        if isinstance(e, HTTPException):
            return jsonify({
                "status": "error",
                "code": e.code,
                "name": e.name,
                "message": e.description,
            }), e.code

        # Log non-HTTP exceptions (unexpected server errors)
        app.logger.error(f"Unhandled Exception: {str(e)}", exc_info=True)
        
        return jsonify({
            "status": "error",
            "code": 500,
            "name": "Internal Server Error",
            "message": "An unexpected error occurred on our server. Please try again later."
        }), 500

    @app.errorhandler(404)
    def handle_404(e):
        return jsonify({
            "status": "error",
            "code": 404,
            "name": "Not Found",
            "message": "The requested resource could not be found."
        }), 404

    @app.errorhandler(401)
    def handle_401(e):
        return jsonify({
            "status": "error",
            "code": 401,
            "name": "Unauthorized",
            "message": "You must be logged in to access this resource."
        }), 401

    @app.errorhandler(403)
    def handle_403(e):
        return jsonify({
            "status": "error",
            "code": 403,
            "name": "Forbidden",
            "message": "You do not have permission to perform this action."
        }), 403
