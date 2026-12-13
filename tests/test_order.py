import uuid


# ==============================
# Helper Functions
# ==============================

def create_test_customer(client, staff_headers):
    customer_data = {
        "name": "Test Customer",
        "email": f"order_test_{uuid.uuid4().hex[:8]}@gmail.com",
        "phone": "9876543210",
        "address": "Bhopal"
    }

    response = client.post(
        "/customers/",
        json=customer_data,
        headers=staff_headers
    )

    assert response.status_code == 201, response.json()

    return response.json()["id"]


def create_test_product(client, admin_headers, quantity=20, price=500):
    product_data = {
        "name": "Test Shirt",
        "description": "Cotton Shirt",
        "price": price,
        "quantity": quantity,
        "category": "Clothing"
    }

    response = client.post(
        "/products/",
        json=product_data,
        headers=admin_headers
    )

    assert response.status_code == 201, response.json()

    return response.json()["id"]


def create_test_order(client, staff_headers, admin_headers, quantity=2):
    customer_id = create_test_customer(client, staff_headers)
    product_id = create_test_product(client, admin_headers)

    order_data = {
        "customer_id": customer_id,
        "items": [
            {
                "product_id": product_id,
                "quantity": quantity
            }
        ]
    }

    response = client.post(
        "/orders/",
        json=order_data,
        headers=staff_headers
    )

    return response, product_id


# ==============================
# Place Order Tests
# ==============================

def test_place_order(client, staff_headers, admin_headers):
    response, product_id = create_test_order(
        client, staff_headers, admin_headers
    )

    assert response.status_code == 200
    assert response.json()["message"] == "Order placed successfully"
    assert response.json()["total_amount"] == 1000
    assert response.json()["status"] == "PENDING"


def test_get_all_orders(client, staff_headers, admin_headers):
    create_test_order(client, staff_headers, admin_headers)

    response = client.get(
        "/orders/",
        headers=staff_headers
    )

    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_get_order_by_id(client, staff_headers, admin_headers):
    create_response, product_id = create_test_order(
        client, staff_headers, admin_headers
    )

    order_id = create_response.json()["order_id"]

    response = client.get(
        f"/orders/{order_id}",
        headers=staff_headers
    )

    assert response.status_code == 200
    assert response.json()["id"] == order_id


def test_get_order_not_found(client, staff_headers):
    response = client.get(
        "/orders/999999",
        headers=staff_headers
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Order not found"


# ==============================
# Order Details Tests
# ==============================

def test_get_order_details(client, staff_headers, admin_headers):
    create_response, product_id = create_test_order(
        client, staff_headers, admin_headers
    )

    order_id = create_response.json()["order_id"]

    response = client.get(
        f"/orders/{order_id}/details",
        headers=staff_headers
    )

    assert response.status_code == 200
    assert response.json()["order_id"] == order_id
    assert len(response.json()["items"]) == 1


def test_order_details_not_found(client, staff_headers):
    response = client.get(
        "/orders/999999/details",
        headers=staff_headers
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Order not found"


# ==============================
# Cancel Order Tests
# ==============================

def test_cancel_order(client, staff_headers, admin_headers):
    create_response, product_id = create_test_order(
        client, staff_headers, admin_headers
    )

    order_id = create_response.json()["order_id"]

    response = client.put(
        f"/orders/{order_id}/cancel",
        headers=staff_headers
    )

    assert response.status_code == 200
    assert response.json()["status"] == "CANCELLED"


def test_cancel_order_restores_stock(client, staff_headers, admin_headers):
    create_response, product_id = create_test_order(
        client, staff_headers, admin_headers
    )

    product_response = client.get(f"/products/{product_id}")
    assert product_response.json()["quantity"] == 18

    order_id = create_response.json()["order_id"]

    client.put(
        f"/orders/{order_id}/cancel",
        headers=staff_headers
    )

    product_response = client.get(f"/products/{product_id}")
    assert product_response.json()["quantity"] == 20


def test_cancel_order_not_found(client, staff_headers):
    response = client.put(
        "/orders/999999/cancel",
        headers=staff_headers
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Order not found"


def test_cancel_order_after_shipped(client, staff_headers, admin_headers):
    create_response, product_id = create_test_order(
        client, staff_headers, admin_headers
    )

    order_id = create_response.json()["order_id"]

    client.put(
        f"/orders/{order_id}/status",
        json={"status": "CONFIRMED"},
        headers=admin_headers
    )

    client.put(
        f"/orders/{order_id}/status",
        json={"status": "SHIPPED"},
        headers=admin_headers
    )

    response = client.put(
        f"/orders/{order_id}/cancel",
        headers=staff_headers
    )

    assert response.status_code == 400


# ==============================
# Update Order Status Tests
# ==============================

def test_update_order_status(client, staff_headers, admin_headers):
    create_response, product_id = create_test_order(
        client, staff_headers, admin_headers
    )

    order_id = create_response.json()["order_id"]

    response = client.put(
        f"/orders/{order_id}/status",
        json={"status": "CONFIRMED"},
        headers=admin_headers
    )

    assert response.status_code == 200
    assert response.json()["status"] == "CONFIRMED"


def test_update_order_status_invalid_transition(
    client, staff_headers, admin_headers
):
    create_response, product_id = create_test_order(
        client, staff_headers, admin_headers
    )

    order_id = create_response.json()["order_id"]

    response = client.put(
        f"/orders/{order_id}/status",
        json={"status": "DELIVERED"},
        headers=admin_headers
    )

    assert response.status_code == 400


def test_update_order_status_not_found(client, admin_headers):
    response = client.put(
        "/orders/999999/status",
        json={"status": "CONFIRMED"},
        headers=admin_headers
    )

    assert response.status_code == 404


# ==============================
# Order Validation Tests
# ==============================

def test_order_customer_not_found(client, staff_headers, admin_headers):
    product_id = create_test_product(client, admin_headers)

    order_data = {
        "customer_id": 999999,
        "items": [
            {
                "product_id": product_id,
                "quantity": 1
            }
        ]
    }

    response = client.post(
        "/orders/",
        json=order_data,
        headers=staff_headers
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Customer not found"


def test_order_product_not_found(client, staff_headers):
    customer_id = create_test_customer(client, staff_headers)

    order_data = {
        "customer_id": customer_id,
        "items": [
            {
                "product_id": 999999,
                "quantity": 1
            }
        ]
    }

    response = client.post(
        "/orders/",
        json=order_data,
        headers=staff_headers
    )

    assert response.status_code == 404
    assert "Product" in response.json()["detail"]


def test_insufficient_stock(client, staff_headers, admin_headers):
    customer_id = create_test_customer(client, staff_headers)

    product_id = create_test_product(
        client,
        admin_headers,
        quantity=10
    )

    order_data = {
        "customer_id": customer_id,
        "items": [
            {
                "product_id": product_id,
                "quantity": 100
            }
        ]
    }

    response = client.post(
        "/orders/",
        json=order_data,
        headers=staff_headers
    )

    assert response.status_code == 400
    assert "Insufficient stock" in response.json()["detail"]