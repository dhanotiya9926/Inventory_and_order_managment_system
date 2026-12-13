def test_home(client):
    response = client.get("/")

    assert response.status_code == 200
    assert response.json() == {
        "message": "Inventory Management System is running!"
    }


def test_health_check(client):
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {
        "status": "healthy"
    }


def test_create_product(client, admin_headers):
    product_data = {
        "name": "Test Shirt",
        "description": "Cotton Shirt",
        "price": 500,
        "quantity": 20,
        "category": "Clothing"
    }

    response = client.post(
        "/products/",
        json=product_data,
        headers=admin_headers
    )

    assert response.status_code == 201
    assert response.json()["name"] == "Test Shirt"
    assert response.json()["price"] == 500
    assert response.json()["quantity"] == 20


def test_get_all_products(client):
    response = client.get("/products/")

    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_get_product_by_id(client, admin_headers):
    product_data = {
        "name": "Test Shoes",
        "description": "Running Shoes",
        "price": 1200,
        "quantity": 10,
        "category": "Footwear"
    }

    create_response = client.post(
        "/products/",
        json=product_data,
        headers=admin_headers
    )

    assert create_response.status_code == 201

    product_id = create_response.json()["id"]

    response = client.get(f"/products/{product_id}")

    assert response.status_code == 200
    assert response.json()["id"] == product_id
    assert response.json()["name"] == "Test Shoes"


def test_product_not_found(client):
    response = client.get("/products/999999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Product not found"


def test_update_product(client, admin_headers):
    product_data = {
        "name": "Old Shirt",
        "description": "Cotton Shirt",
        "price": 500,
        "quantity": 10,
        "category": "Clothing"
    }

    create_response = client.post(
        "/products/",
        json=product_data,
        headers=admin_headers
    )

    assert create_response.status_code == 201

    product_id = create_response.json()["id"]

    updated_data = {
        "name": "New Shirt",
        "description": "Premium Cotton Shirt",
        "price": 800,
        "quantity": 15,
        "category": "Clothing"
    }

    response = client.put(
        f"/products/{product_id}",
        json=updated_data,
        headers=admin_headers
    )

    assert response.status_code == 200
    assert response.json()["name"] == "New Shirt"
    assert response.json()["price"] == 800
    assert response.json()["quantity"] == 15


def test_delete_product(client, admin_headers):
    product_data = {
        "name": "Delete Shirt",
        "description": "Test Product",
        "price": 300,
        "quantity": 5,
        "category": "Clothing"
    }

    create_response = client.post(
        "/products/",
        json=product_data,
        headers=admin_headers
    )

    assert create_response.status_code == 201

    product_id = create_response.json()["id"]

    response = client.delete(
        f"/products/{product_id}",
        headers=admin_headers
    )

    assert response.status_code == 200
    assert response.json()["message"] == "Product deleted successfully"


def test_delete_product_not_found(client, admin_headers):
    response = client.delete(
        "/products/999999",
        headers=admin_headers
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Product not found"