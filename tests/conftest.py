import pytest

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.database import Base, get_db
from app.models import User
from app.core.security import hash_password, create_access_token


# SQLite test database
SQLALCHEMY_DATABASE_URL = "sqlite://"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)

TestingSessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)


# Database override for testing
def override_get_db():
    db = TestingSessionLocal()

    try:
        yield db
    finally:
        db.close()


@pytest.fixture
def client():
    Base.metadata.create_all(bind=engine)

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=engine)


# Create test user
@pytest.fixture
def test_user():
    db = TestingSessionLocal()

    user = User(
        username="testuser",
        email="test@example.com",
        hashed_password=hash_password("TestPass123"),
        is_active=True,
        role="staff",
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    db.close()

    return user


# Staff authentication token
@pytest.fixture
def staff_headers(test_user):
    token = create_access_token(
        data={"sub": str(test_user.id), "role": "staff"}
    )

    return {
        "Authorization": f"Bearer {token}"
    }


# Admin authentication token
@pytest.fixture
def admin_headers():
    db = TestingSessionLocal()

    user = User(
        username="adminuser",
        email="admin@example.com",
        hashed_password=hash_password("AdminPass123"),
        is_active=True,
        role="admin",
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(
        data={"sub": str(user.id), "role": "admin"}
    )

    db.close()

    return {
        "Authorization": f"Bearer {token}"
    }