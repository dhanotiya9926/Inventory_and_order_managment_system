
import { useEffect, useState } from "react";
import API from "../services/api";
import "./Customers.css";

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  // Fetch Customers
  const fetchCustomers = async () => {
    try {
      setLoading(true);

      const response = await API.get("/customers/", {
        params: {
          search: search || undefined,
          limit: 100,
        },
      });

      setCustomers(response.data);
    } catch (error) {
      console.error("Customer fetch error:", error);
      alert(
        error.response?.data?.detail || "Failed to load customers"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [search]);

  // Handle Input
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Reset Form
  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      address: "",
    });

    setEditId(null);
  };

  // Add / Update Customer
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editId) {
        await API.put(`/customers/${editId}`, formData);
        alert("Customer updated successfully!");
      } else {
        await API.post("/customers/", formData);
        alert("Customer added successfully!");
      }

      resetForm();
      fetchCustomers();
    } catch (error) {
      console.error("Customer save error:", error);

      if (error.response?.status === 403) {
        alert("Admin permission required for this operation.");
      } else {
        alert(
          error.response?.data?.detail || "Failed to save customer"
        );
      }
    }
  };

  // Edit Customer
  const handleEdit = (customer) => {
    setEditId(customer.id);

    setFormData({
      name: customer.name || "",
      email: customer.email || "",
      phone: customer.phone || "",
      address: customer.address || "",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Delete Customer
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this customer?"
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/customers/${id}`);

      alert("Customer deleted successfully!");
      fetchCustomers();
    } catch (error) {
      console.error("Customer delete error:", error);

      if (error.response?.status === 403) {
        alert("Admin permission required to delete customers.");
      } else {
        alert(
          error.response?.data?.detail || "Failed to delete customer"
        );
      }
    }
  };

  return (
    <div className="customers-page">
      {/* Customer Form */}
      <div className="customer-form-card">
        <h2>{editId ? "Update Customer" : "Add New Customer"}</h2>

        <form onSubmit={handleSubmit} className="customer-form">
          <input
            type="text"
            name="name"
            placeholder="Customer Name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <input
            type="tel"
            name="phone"
            placeholder="Phone Number"
            value={formData.phone}
            onChange={handleChange}
            required
          />

          <textarea
            name="address"
            placeholder="Customer Address"
            value={formData.address}
            onChange={handleChange}
            rows="3"
            required
          />

          <div className="customer-form-buttons">
            <button type="submit" className="customer-btn-primary">
              {editId ? "Update Customer" : "Add Customer"}
            </button>

            {editId && (
              <button
                type="button"
                className="customer-btn-secondary"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Customer List */}
      <div className="customer-list-card">
        <div className="customer-list-header">
          <h2>Customers List</h2>

          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="customer-search"
          />
        </div>

        {loading ? (
          <p>Loading customers...</p>
        ) : customers.length === 0 ? (
          <p>No customers found.</p>
        ) : (
          <div className="customer-table-container">
            <table className="customer-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id}>
                    <td>{customer.id}</td>
                    <td>{customer.name}</td>
                    <td>{customer.email}</td>
                    <td>{customer.phone}</td>
                    <td>{customer.address}</td>

                    <td>
                      <div className="customer-action-buttons">
                        <button
                          className="customer-btn-edit"
                          onClick={() => handleEdit(customer)}
                        >
                          Edit
                        </button>

                        <button
                          className="customer-btn-delete"
                          onClick={() => handleDelete(customer.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Customers;
