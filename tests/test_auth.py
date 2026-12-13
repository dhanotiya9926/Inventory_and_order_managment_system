
# =========================
# Authentication Tests
# =========================

# Register User
def test_register_user(client):
    response = client.post(
        "/auth/register",
        json={
            "username": "testuser",
            "email": "testuser@gmail.com",
            "password": "password123"
        }
    )

    assert response.status_code == 201
    assert response.json()["username"] == "testuser"
    assert response.json()["email"] == "testuser@gmail.com"


# Duplicate Username or Email
def test_register_duplicate_user(client):
    client.post(
        "/auth/register",
        json={
            "username": "testuser",
            "email": "testuser@gmail.com",
            "password": "password123"
        }
    )

    response = client.post(
        "/auth/register",
        json={
            "username": "testuser",
            "email": "another@gmail.com",
            "password": "password123"
        }
    )

    assert response.status_code == 400


# Login Successfully
def test_login_success(client):
    client.post(
        "/auth/register",
        json={
            "username": "loginuser",
            "email": "loginuser@gmail.com",
            "password": "password123"
        }
    )

    response = client.post(
        "/auth/login",
        data={
            "username": "loginuser",
            "password": "password123"
        }
    )

    assert response.status_code == 200
    assert "access_token" in response.json()
    assert response.json()["token_type"] == "bearer"


# Wrong Password
def test_login_wrong_password(client):
    client.post(
        "/auth/register",
        json={
            "username": "wronguser",
            "email": "wronguser@gmail.com",
            "password": "password123"
        }
    )

    response = client.post(
        "/auth/login",
        data={
            "username": "wronguser",
            "password": "wrongpassword"
        }
    )

    assert response.status_code == 401


# User Not Found
def test_login_user_not_found(client):
    response = client.post(
        "/auth/login",
        data={
            "username": "unknownuser",
            "password": "password123"
        }
    )

    assert response.status_code == 401


# =========================
# JWT Authentication Tests
# =========================

# Protected API Without Token
def test_access_protected_api_without_token(client):
    response = client.get("/customers/")

    assert response.status_code == 401


# Invalid Token
def test_access_protected_api_invalid_token(client):
    headers = {
        "Authorization": "Bearer invalidtoken123"
    }

    response = client.get(
        "/customers/",
        headers=headers
    )

    assert response.status_code == 401


# =========================
# Role-Based Authorization
# =========================

# Staff Cannot Create Product
def test_staff_cannot_create_product(client, staff_headers):
    response = client.post(
        "/products/",
        json={
            "name": "Test Shirt",
            "description": "Test Product",
            "price": 500,
            "quantity": 10,
            "category": "Clothing"
        },
        headers=staff_headers
    )

    assert response.status_code == 403


# Admin Can Create Product
def test_admin_can_create_product(client, admin_headers):
    response = client.post(
        "/products/",
        json={
            "name": "Admin Shirt",
            "description": "Admin Product",
            "price": 500,
            "quantity": 10,
            "category": "Clothing"
        },
        headers=admin_headers
    )

    assert response.status_code == 201


# Staff Cannot Add Stock
def test_staff_cannot_add_stock(client, staff_headers, admin_headers):
    product_response = client.post(
        "/products/",
        json={
            "name": "Stock Shirt",
            "description": "Test Product",
            "price": 500,
            "quantity": 10,
            "category": "Clothing"
        },
        headers=admin_headers
    )

    product_id = product_response.json()["id"]

    response = client.post(
        f"/inventory/{product_id}/add-stock",
        json={"quantity": 5},
        headers=staff_headers
    )

    assert response.status_code == 403
