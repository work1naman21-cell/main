# scripts/init_db.py
from app.database import engine, Base
from app import models  # important: this imports all model classes


def main():
    print("Creating all tables...")
    Base.metadata.create_all(bind=engine)
    print("Done.")


if __name__ == "__main__":
    main()
