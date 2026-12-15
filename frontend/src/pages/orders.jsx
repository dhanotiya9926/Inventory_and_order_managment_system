import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import API from "../services/api";
import "./Orders.css";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);

  const [customerId, setCustomerId] = useState("");
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderItems, setOrderItems] = useState([]);

  const [loading, setLoading] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [filterStatus, setFilterStatus] = useState("");

  // Read role directly from JWT token
  const getUserRole = () => {
    const token = localStorage.getItem("token");

    if (!token) return null;

    try {
      const decodedToken = jwtDecode(token);
      return decodedToken.role?.toLowerCase();
    } catch (error) {
      console.error("Unable to decode JWT:", error);
      return null;
    }
  };

  const userRole = getUserRole();
  const isAdmin = userRole === "admin";

  useEffect(() => {
    fetchOrders();
    fetchCustomers();
    fetchProducts();
  }, []);

  // Fetch all orders
  const fetchOrders = async () => {
    try {
      const response = await API.get("/orders/");
      setOrders(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load orders");
    }
  };

  // Fetch customers
  const fetchCustomers = async () => {
    try {
      const response = await API.get("/customers/?limit=100");
      setCustomers(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch products
  const fetchProducts = async () => {
    try {
      const response = await API.get("/products/?limit=100");
      setProducts(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  // Place new order
  const placeOrder = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setLoading(true);

    try {
      const response = await API.post("/orders/", {
        customer_id: Number(customerId),
        items: [
          {
            product_id: Number(productId),
            quantity: Number(quantity),
          },
        ],
      });

      setMessage(
        `Order placed successfully! Order ID: ${response.data.order_id}`
      );

      setCustomerId("");
      setProductId("");
      setQuantity(1);

      await fetchOrders();
      await fetchProducts();
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to place order");
    } finally {
      setLoading(false);
    }
  };

  // View order details
  const viewDetails = async (orderId) => {
    setError("");
    setMessage("");

    try {
      const response = await API.get(`/orders/${orderId}/details`);

      setSelectedOrder(response.data);
      setOrderItems(response.data.items || []);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load order details");
    }
  };

  // Cancel order
  const cancelOrder = async (orderId) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmCancel) return;

    setError("");
    setMessage("");

    try {
      const response = await API.put(`/orders/${orderId}/cancel`);

      setMessage(response.data.message);

      await fetchOrders();
      await fetchProducts();

      if (selectedOrder?.order_id === orderId) {
        setSelectedOrder(null);
      }
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to cancel order");
    }
  };

  // Admin updates order status
  const updateOrderStatus = async (orderId, newStatus) => {
    const confirmUpdate = window.confirm(
      `Are you sure you want to change order #${orderId} to ${newStatus}?`
    );

    if (!confirmUpdate) return;

    setError("");
    setMessage("");
    setUpdatingOrderId(orderId);

    try {
      const response = await API.put(`/orders/${orderId}/status`, {
        status: newStatus,
      });

      setMessage(response.data.message);

      await fetchOrders();

      if (selectedOrder?.order_id === orderId) {
        await viewDetails(orderId);
      }
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to update order status"
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Allowed next status transitions
  const getNextStatus = (status) => {
    const transitions = {
      PENDING: "CONFIRMED",
      CONFIRMED: "SHIPPED",
      SHIPPED: "DELIVERED",
    };

    return transitions[status] || null;
  };

  // Filter orders by status
  const filteredOrders = filterStatus
    ? orders.filter((order) => order.status === filterStatus)
    : orders;

  // Status badge CSS class
  const getStatusClass = (status) => {
    return status?.toLowerCase();
  };

  return (
    <div className="orders-page">
      <div className="orders-header">
        <div>
          <h2>Orders Management</h2>
          <p>Place orders, track order status and manage sales.</p>
        </div>

        <div className="orders-count">
          Total Orders
          <strong>{orders.length}</strong>
        </div>
      </div>

      {message && <div className="orders-success">{message}</div>}
      {error && <div className="orders-error">{error}</div>}

      <div className="orders-grid">
        {/* Place Order Form */}
        <div className="order-form-card">
          <h3>Place New Order</h3>

          <form onSubmit={placeOrder}>
            <label>Select Customer</label>

            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              required
            >
              <option value="">Choose Customer</option>

              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name} (ID: {customer.id})
                </option>
              ))}
            </select>

            <label>Select Product</label>

            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              required
            >
              <option value="">Choose Product</option>

              {products.map((product) => (
                <option
                  key={product.id}
                  value={product.id}
                  disabled={product.quantity <= 0}
                >
                  {product.name} - ₹{product.price} (Stock: {product.quantity})
                </option>
              ))}
            </select>

            <label>Quantity</label>

            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? "Placing Order..." : "Place Order"}
            </button>
          </form>
        </div>

        {/* Orders List */}
        <div className="orders-list-card">
          <div className="orders-list-header">
            <h3>All Orders</h3>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="SHIPPED">Shipped</option>
              <option value="DELIVERED">Delivered</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          <div className="orders-table-wrapper">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer ID</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => {
                  const nextStatus = getNextStatus(order.status);

                  return (
                    <tr key={order.id}>
                      <td>#{order.id}</td>
                      <td>{order.customer_id}</td>

                      <td>
                        ₹{Number(order.total_amount).toFixed(2)}
                      </td>

                      <td>
                        <span
                          className={`order-status ${getStatusClass(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </td>

                      <td className="order-actions">
                        <button
                          className="details-btn"
                          onClick={() => viewDetails(order.id)}
                        >
                          Details
                        </button>

                        {["PENDING", "CONFIRMED"].includes(order.status) && (
                          <button
                            className="cancel-btn"
                            onClick={() => cancelOrder(order.id)}
                          >
                            Cancel
                          </button>
                        )}

                        {/* Admin-only status update */}
                        {isAdmin && nextStatus && (
                          <button
                            className="update-status-btn"
                            disabled={updatingOrderId === order.id}
                            onClick={() =>
                              updateOrderStatus(order.id, nextStatus)
                            }
                          >
                            {updatingOrderId === order.id
                              ? "Updating..."
                              : nextStatus}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}

                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan="5" className="no-orders">
                      No orders found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Order Details */}
      {selectedOrder && (
        <div className="order-details-card">
          <div className="order-details-header">
            <h3>Order Details - #{selectedOrder.order_id}</h3>

            <button onClick={() => setSelectedOrder(null)}>Close</button>
          </div>

          <p>
            <strong>Customer ID:</strong> {selectedOrder.customer_id}
          </p>

          <p>
            <strong>Status:</strong> {selectedOrder.status}
          </p>

          <p>
            <strong>Total Amount:</strong> ₹
            {Number(selectedOrder.total_amount).toFixed(2)}
          </p>

          <h4>Ordered Products</h4>

          <table className="orders-table">
            <thead>
              <tr>
                <th>Product ID</th>
                <th>Quantity</th>
                <th>Unit Price</th>
                <th>Subtotal</th>
              </tr>
            </thead>

            <tbody>
              {orderItems.map((item) => (
                <tr key={item.id}>
                  <td>{item.product_id}</td>
                  <td>{item.quantity}</td>
                  <td>₹{Number(item.unit_price).toFixed(2)}</td>
                  <td>₹{Number(item.subtotal).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Orders;