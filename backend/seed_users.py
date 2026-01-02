# scripts/seed_users.py
from app.database import SessionLocal
from app.models import User
from app.auth import get_password_hash  # <– reuse your existing helper


def get_or_create_user(db, email, username, password, role="rep", manager_id=None):
    user = db.query(User).filter(User.email == email).first()
    if user:
        print(f"User {email} already exists (role={user.role})")
        return user

    user = User(
        email=email,
        username=username,
        password_hash=get_password_hash(password),
        role=role,
        manager_id=manager_id,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    print(f"Created {role} user: {email}")
    return user


def main():
    db = SessionLocal()
    try:
        # Admin
        admin = get_or_create_user(
            db,
            email="admin@example.com",
            username="Admin",
            password="admin123",
            role="admin",
        )

        # Manager
        manager = get_or_create_user(
            db,
            email="manager@example.com",
            username="Manager One",
            password="manager123",
            role="manager",
        )

        # Reps under this manager
        rep1 = get_or_create_user(
            db,
            email="rep1@example.com",
            username="Rep One",
            password="rep123",
            role="rep",
            manager_id=manager.user_id,
        )

        rep2 = get_or_create_user(
            db,
            email="rep2@example.com",
            username="Rep Two",
            password="rep123",
            role="rep",
            manager_id=manager.user_id,
        )

    finally:
        db.close()


if __name__ == "__main__":
    main()
