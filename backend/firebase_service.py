import os
import firebase_admin
from firebase_admin import credentials, storage

# Path to your Firebase service account key (JSON)
# You should get this from the Firebase Console: Project Settings -> Service accounts
SERVICE_ACCOUNT_PATH = os.getenv('FIREBASE_SERVICE_ACCOUNT_JSON')


import json

def initialize_firebase():
    if not firebase_admin._apps:
        auth_info = os.getenv('FIREBASE_SERVICE_ACCOUNT_JSON')
        
        if auth_info:
            try:
                # 1. Try to see if it's the JSON content itself
                parsed_info = json.loads(auth_info)
                cred = credentials.Certificate(parsed_info)
            except (ValueError, json.JSONDecodeError):
                # 2. If it's not JSON, it must be the path to the file
                if os.path.exists(auth_info):
                    cred = credentials.Certificate(auth_info)
                else:
                    print("❌ Error: FIREBASE_SERVICE_ACCOUNT_JSON file path does not exist.")
                    cred = None
            
            if cred:
                firebase_admin.initialize_app(cred, {
                    'storageBucket': os.getenv('FIREBASE_STORAGE_BUCKET')
                })
                print("✅ Firebase initialized with service account.")
            else:
                firebase_admin.initialize_app(options={
                    'storageBucket': os.getenv('FIREBASE_STORAGE_BUCKET')
                })
                print("⚠️ Firebase initialized with fallback options.")
        else:
            # Fallback for development if no service account
            firebase_admin.initialize_app(options={
                'storageBucket': os.getenv('FIREBASE_STORAGE_BUCKET')
            })
            print("⚠️ Firebase initialized with fallback options (no account provided).")


def upload_file_to_firebase(file_stream, blob_name, content_type):
    """Uploads a file to Firebase Storage and returns the public URL"""
    try:
        bucket = storage.bucket()
        blob = bucket.blob(blob_name)

        # Upload from stream
        blob.upload_from_string(
            file_stream.read(),
            content_type=content_type
        )

        # Make public and return URL
        blob.make_public()
        return blob.public_url
    except Exception:
        return None


def get_file_url(blob_name):
    """Get public URL for a blob in Firebase Storage"""
    if not blob_name:
        return None
    try:
        bucket = storage.bucket()
        blob = bucket.blob(blob_name)
        return blob.public_url
    except Exception:
        return None
