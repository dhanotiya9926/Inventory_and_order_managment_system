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
  const [refreshing, setRefreshing] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Advanced filters
  const [filterStatus, setFilterStatus] = useState("");
  const [searchOrder, setSearchOrder] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [pageSize, setPageSize] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);

  // Read role from JWT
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

  // Fetch Orders
  const fetchOrders = async () => {
    try {
      setError("");

      const response = await API.get("/orders/");

      setOrders(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load orders");
    }
  };

  // Refresh Orders
  const refreshOrders = async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
  };

  // Fetch Customers
  const fetchCustomers = async () => {
    try {
      const response = await API.get("/customers/?limit=100");
      setCustomers(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch Products
  const fetchProducts = async () => {
    try {
      const response = await API.get("/products/?limit=100");
      setProducts(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  // Place New Order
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

      setCurrentPage(1);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to place order");
    } finally {
      setLoading(false);
    }
  };

  // View Order Details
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

  // Cancel Order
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

  // Admin Update Order Status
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

  // Search + Status + Date Filter
  const filteredOrders = orders.filter((order) => {
    const searchValue = searchOrder.toLowerCase().trim();

    const orderId = String(order.id || order.order_id || "").toLowerCase();
    const customerIdValue = String(order.customer_id || "").toLowerCase();

    const matchesSearch =
      !searchValue ||
      orderId.includes(searchValue) ||
      customerIdValue.includes(searchValue);

    const matchesStatus =
      !filterStatus || order.status === filterStatus;

    const orderDate =
      order.created_at || order.order_date || order.date || "";

    const matchesDate =
      !filterDate ||
      (orderDate && String(orderDate).substring(0, 10) === filterDate);

    return matchesSearch && matchesStatus && matchesDate;
  });

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredOrders.length / pageSize)
  );

  const startIndex = (currentPage - 1) * pageSize;

  const paginatedOrders = filteredOrders.slice(
    startIndex,
    startIndex + pageSize
  );

  // Reset page when filters change
  const handleSearchChange = (value) => {
    setSearchOrder(value);
    setCurrentPage(1);
  };

  const handleStatusChange = (value) => {
    setFilterStatus(value);
    setCurrentPage(1);
  };

  const handleDateChange = (value) => {
    setFilterDate(value);
    setCurrentPage(1);
  };

  const handlePageSizeChange = (value) => {
    setPageSize(Number(value));
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setSearchOrder("");
    setFilterStatus("");
    setFilterDate("");
    setCurrentPage(1);
  };

  // Status Badge CSS
  const getStatusClass = (status) => {
    return status?.toLowerCase();
  };

  // Total Revenue (excluding cancelled orders)
  const totalRevenue = orders
    .filter((order) => order.status !== "CANCELLED")
    .reduce(
      (total, order) => total + Number(order.total_amount || 0),
      0
    );

  return (
    <div className="orders-page">

      {/* Header */}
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

      {/* Summary Cards */}
      <div className="orders-summary">

        <div className="orders-summary-card">
          <span>Total Orders</span>
          <h3>{orders.length}</h3>
        </div>

        <div className="orders-summary-card">
          <span>Active Orders</span>
          <h3>
            {
              orders.filter((order) =>
                ["PENDING", "CONFIRMED", "SHIPPED"].includes(order.status)
              ).length
            }
          </h3>
        </div>

        <div className="orders-summary-card">
          <span>Delivered Orders</span>
          <h3>
            {orders.filter((order) => order.status === "DELIVERED").length}
          </h3>
        </div>

        <div className="orders-summary-card">
          <span>Total Revenue</span>
          <h3>₹{totalRevenue.toFixed(2)}</h3>
        </div>

      </div>

      {/* Messages */}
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

            <button
              className="refresh-orders-btn"
              onClick={refreshOrders}
              disabled={refreshing}
            >
              {refreshing ? "Refreshing..." : "↻ Refresh Orders"}
            </button>
          </div>

          {/* Filters */}
          <div className="orders-filters">

            <input
              type="text"
              placeholder="Search Order ID or Customer ID"
              value={searchOrder}
              onChange={(e) => handleSearchChange(e.target.value)}
            />

            <select
              value={filterStatus}
              onChange={(e) => handleStatusChange(e.target.value)}
            >
              <option value="">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="SHIPPED">Shipped</option>
              <option value="DELIVERED">Delivered</option>
              <option value="CANCELLED">Cancelled</option>
            </select>

            <input
              type="date"
              value={filterDate}
              onChange={(e) => handleDateChange(e.target.value)}
            />

            <button className="reset-orders-filter" onClick={resetFilters}>
              Reset Filters
            </button>

          </div>

          <div className="orders-results-info">
            Showing {filteredOrders.length > 0 ? startIndex + 1 : 0}-
            {Math.min(startIndex + pageSize, filteredOrders.length)} of{" "}
            {filteredOrders.length} orders
          </div>

          {/* Table */}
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

                {paginatedOrders.map((order) => {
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

                        {/* Admin-only Status Update */}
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

                {paginatedOrders.length === 0 && (
                  <tr>
                    <td colSpan="5" className="no-orders">
                      No orders found
                    </td>
                  </tr>
                )}

              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="orders-pagination">

            <div>
              <label>Rows per page: </label>

              <select
                value={pageSize}
                onChange={(e) => handlePageSizeChange(e.target.value)}
              >
                <option value="5">5</option>
                <option value="10">10</option>
                <option value="20">20</option>
              </select>
            </div>

            <div className="orders-pagination-buttons">

              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
              >
                Previous
              </button>

              <span>
                Page {currentPage} of {totalPages}
              </span>

              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
              >
                Next
              </button>

            </div>

          </div>

        </div>
      </div>

      {/* Order Details */}
      {selectedOrder && (
        <div className="order-details-card">

          <div className="order-details-header">
            <h3>Order Details - #{selectedOrder.order_id}</h3>

            <button onClick={() => setSelectedOrder(null)}>
              Close
            </button>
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