"""
Seed script - creates demo users for development/testing.
Run with: .\venv\Scripts\python seed.py
"""
from app import app
from extensions import db
from models.user import User


def seed():
    with app.app_context():
        db.create_all()

        demo_users = [
            {
                'email': 'patient@demo.com',
                'password': 'demo123',
                'first_name': 'Alex',
                'last_name': 'Johnson',
                'role': 'patient',
                'phone': '+94 71 234 5678',
                'gender': 'male',
            },
            {
                'email': 'doctor@demo.com',
                'password': 'demo123',
                'first_name': 'Sarah',
                'last_name': 'Williams',
                'role': 'doctor',
                'phone': '+94 77 987 6543',
                'gender': 'female',
                'specialization': 'Orthodontics',
                'license_number': 'SLDC-2024-001',
                'years_experience': 8,
                'consultation_fee': 50.00,
            },
            {
                'email': 'admin@demo.com',
                'password': 'demo123',
                'first_name': 'Admin',
                'last_name': 'User',
                'role': 'admin',
                'phone': '+94 70 000 0000',
                'gender': 'other',
            },
        ]

        created = 0
        for data in demo_users:
            if User.query.filter_by(email=data['email']).first():
                print(f"  ⚠️  {data['email']} already exists, skipping.")
                continue

            user = User(
                email=data['email'],
                first_name=data['first_name'],
                last_name=data['last_name'],
                role=data['role'],
                phone=data.get('phone'),
                gender=data.get('gender'),
                specialization=data.get('specialization'),
                license_number=data.get('license_number'),
                years_experience=data.get('years_experience'),
                consultation_fee=data.get('consultation_fee'),
                is_active=True,
            )
            user.set_password(data['password'])
            db.session.add(user)
            created += 1
            print(f"  ✅ Created {data['role']}: {data['email']}")

        db.session.commit()
        print(f"\n🎉 Seeding complete! {created} user(s) created.")
        print("\nDemo credentials:")
        print("  Patient : patient@demo.com / demo123")
        print("  Doctor  : doctor@demo.com  / demo123")
        print("  Admin   : admin@demo.com   / demo123")


if __name__ == '__main__':
    seed()
