from app.models import Product


# =========================
# Helper: Create Test Product
# =========================

def create_test_product(client, admin_headers, quantity=20, price=500):
    response = client.post(
        "/products/",
        json={
            "name": "Test Product",
            "description": "Inventory test product",
            "price": price,
            "quantity": quantity,
            "category": "Clothing"
        },
        headers=admin_headers
    )

    assert response.status_code == 201

    return response.json()["id"]


# =========================
# Add Stock Tests
# =========================

def test_add_stock(client, admin_headers):
    product_id = create_test_product(client, admin_headers)

    response = client.post(
        f"/inventory/{product_id}/add-stock",
        json={"quantity": 10},
        headers=admin_headers
    )

    assert response.status_code == 200
    assert response.json()["message"] == "Stock added successfully"
    assert response.json()["current_stock"] == 30


def test_add_stock_product_not_found(client, admin_headers):
    response = client.post(
        "/inventory/9999/add-stock",
        json={"quantity": 10},
        headers=admin_headers
    )

    assert response.status_code == 404


def test_add_stock_staff_forbidden(client, staff_headers, admin_headers):
    product_id = create_test_product(client, admin_headers)

    response = client.post(
        f"/inventory/{product_id}/add-stock",
        json={"quantity": 10},
        headers=staff_headers
    )

    assert response.status_code == 403


# =========================
# Remove Stock Tests
# =========================

def test_remove_stock(client, staff_headers, admin_headers):
    product_id = create_test_product(client, admin_headers)

    response = client.post(
        f"/inventory/{product_id}/remove-stock",
        json={"quantity": 5},
        headers=staff_headers
    )

    assert response.status_code == 200
    assert response.json()["message"] == "Stock removed successfully"
    assert response.json()["current_stock"] == 15


def test_remove_stock_insufficient(client, staff_headers, admin_headers):
    product_id = create_test_product(client, admin_headers, quantity=5)

    response = client.post(
        f"/inventory/{product_id}/remove-stock",
        json={"quantity": 10},
        headers=staff_headers
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Insufficient stock"


def test_remove_stock_product_not_found(client, staff_headers):
    response = client.post(
        "/inventory/9999/remove-stock",
        json={"quantity": 5},
        headers=staff_headers
    )

    assert response.status_code == 404


# =========================
# Low Stock Tests
# =========================

def test_get_low_stock_products(client, staff_headers, admin_headers):
    create_test_product(client, admin_headers, quantity=5)

    response = client.get(
        "/inventory/low-stock",
        headers=staff_headers
    )

    assert response.status_code == 200

    products = response.json()
    assert any(product["quantity"] == 5 for product in products)


def test_low_stock_admin(client, admin_headers):
    response = client.get(
        "/inventory/low-stock",
        headers=admin_headers
    )

    assert response.status_code == 200


# =========================
# Inventory History Tests
# =========================

def test_get_inventory_history(client, admin_headers, staff_headers):
    product_id = create_test_product(client, admin_headers)

    client.post(
        f"/inventory/{product_id}/add-stock",
        json={"quantity": 10},
        headers=admin_headers
    )

    response = client.get(
        "/inventory/history",
        headers=admin_headers
    )

    assert response.status_code == 200
    assert len(response.json()) >= 1


def test_inventory_history_staff_forbidden(client, staff_headers):
    response = client.get(
        "/inventory/history",
        headers=staff_headers
    )

    assert response.status_code == 403