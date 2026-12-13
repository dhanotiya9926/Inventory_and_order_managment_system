
def test_create_customer(client, staff_headers):
    customer_data = {
        "name": "Test Customer",
        "email": "testcustomer@gmail.com",
        "phone": "9876543210",
        "address": "Bhopal"
    }

    response = client.post(
        "/customers/",
        json=customer_data,
        headers=staff_headers
    )

    assert response.status_code == 201
    assert response.json()["name"] == "Test Customer"
    assert response.json()["email"] == "testcustomer@gmail.com"


def test_create_duplicate_customer(client, staff_headers):
    customer_data = {
        "name": "Test Customer",
        "email": "duplicate@gmail.com",
        "phone": "9876543210",
        "address": "Bhopal"
    }

    client.post(
        "/customers/",
        json=customer_data,
        headers=staff_headers
    )

    response = client.post(
        "/customers/",
        json=customer_data,
        headers=staff_headers
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Email already registered"


def test_get_all_customers(client, staff_headers):
    response = client.get(
        "/customers/",
        headers=staff_headers
    )

    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_get_customer_by_id(client, staff_headers):
    customer_data = {
        "name": "Rahul Sharma",
        "email": "rahul@gmail.com",
        "phone": "9876543210",
        "address": "Indore"
    }

    create_response = client.post(
        "/customers/",
        json=customer_data,
        headers=staff_headers
    )

    customer_id = create_response.json()["id"]

    response = client.get(
        f"/customers/{customer_id}",
        headers=staff_headers
    )

    assert response.status_code == 200
    assert response.json()["name"] == "Rahul Sharma"


def test_customer_not_found(client, staff_headers):
    response = client.get(
        "/customers/999999",
        headers=staff_headers
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Customer not found"


def test_update_customer(client, admin_headers):
    customer_data = {
        "name": "Old Name",
        "email": "oldname@gmail.com",
        "phone": "9876543210",
        "address": "Bhopal"
    }

    create_response = client.post(
        "/customers/",
        json=customer_data,
        headers=admin_headers
    )

    customer_id = create_response.json()["id"]

    updated_data = {
        "name": "Updated Name",
        "email": "updated@gmail.com",
        "phone": "9123456780",
        "address": "Indore"
    }

    response = client.put(
        f"/customers/{customer_id}",
        json=updated_data,
        headers=admin_headers
    )

    assert response.status_code == 200
    assert response.json()["name"] == "Updated Name"
    assert response.json()["email"] == "updated@gmail.com"


def test_update_customer_duplicate_email(client, admin_headers):
    customer1 = {
        "name": "Customer One",
        "email": "one@gmail.com",
        "phone": "9876543210",
        "address": "Bhopal"
    }

    customer2 = {
        "name": "Customer Two",
        "email": "two@gmail.com",
        "phone": "9876543211",
        "address": "Indore"
    }

    client.post(
        "/customers/",
        json=customer1,
        headers=admin_headers
    )

    create_response = client.post(
        "/customers/",
        json=customer2,
        headers=admin_headers
    )

    customer2_id = create_response.json()["id"]

    customer2["email"] = "one@gmail.com"

    response = client.put(
        f"/customers/{customer2_id}",
        json=customer2,
        headers=admin_headers
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Email already registered with another customer"


def test_delete_customer(client, admin_headers):
    customer_data = {
        "name": "Delete Customer",
        "email": "delete@gmail.com",
        "phone": "9876543210",
        "address": "Bhopal"
    }

    create_response = client.post(
        "/customers/",
        json=customer_data,
        headers=admin_headers
    )

    customer_id = create_response.json()["id"]

    response = client.delete(
        f"/customers/{customer_id}",
        headers=admin_headers
    )

    assert response.status_code == 200
    assert response.json()["message"] == "Customer deleted successfully"


def test_delete_customer_not_found(client, admin_headers):
    response = client.delete(
        "/customers/999999",
        headers=admin_headers
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Customer not found"
