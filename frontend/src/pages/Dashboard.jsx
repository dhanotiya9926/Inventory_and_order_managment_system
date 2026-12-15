import { useEffect, useState } from "react";
import API from "../services/api";
import "./Dashboard.css";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Title,
} from "chart.js";

import { Bar, Doughnut, Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Title
);

function Dashboard() {
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [lowStock, setLowStock] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        productsResponse,
        customersResponse,
        ordersResponse,
        lowStockResponse,
      ] = await Promise.all([
        API.get("/products/?limit=100"),
        API.get("/customers/?limit=100"),
        API.get("/orders/?limit=100"),
        API.get("/inventory/low-stock"),
      ]);

      setProducts(productsResponse.data);
      setCustomers(customersResponse.data);
      setOrders(ordersResponse.data);
      setLowStock(lowStockResponse.data);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to load dashboard data"
      );
    } finally {
      setLoading(false);
    }
  };

  const totalRevenue = orders
    .filter((order) => order.status !== "CANCELLED")
    .reduce(
      (total, order) => total + Number(order.total_amount || 0),
      0
    );

  const pendingOrders = orders.filter(
    (order) => order.status === "PENDING"
  ).length;

  const confirmedOrders = orders.filter(
    (order) => order.status === "CONFIRMED"
  ).length;

  const shippedOrders = orders.filter(
    (order) => order.status === "SHIPPED"
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.status === "DELIVERED"
  ).length;

  const cancelledOrders = orders.filter(
    (order) => order.status === "CANCELLED"
  ).length;

  const recentOrders = [...orders]
    .sort((a, b) => b.id - a.id)
    .slice(0, 5);

  // Monthly Revenue Chart
  // Uses order creation date if available.
  const monthlyRevenue = {};

  orders
    .filter((order) => order.status !== "CANCELLED")
    .forEach((order) => {
      const dateValue =
        order.created_at || order.order_date;

      if (!dateValue) return;

      const date = new Date(dateValue);

      if (Number.isNaN(date.getTime())) return;

      const month = date.toLocaleString("en-IN", {
        month: "short",
        year: "numeric",
      });

      monthlyRevenue[month] =
        (monthlyRevenue[month] || 0) +
        Number(order.total_amount || 0);
    });

  const revenueChartData = {
    labels: Object.keys(monthlyRevenue),
    datasets: [
      {
        label: "Monthly Revenue (₹)",
        data: Object.values(monthlyRevenue),
        borderColor: "#2563eb",
        backgroundColor: "rgba(37, 99, 235, 0.15)",
        borderWidth: 3,
        fill: true,
        tension: 0.4,
      },
    ],
  };

  // Order Status Doughnut Chart
  const orderStatusChartData = {
    labels: [
      "Pending",
      "Confirmed",
      "Shipped",
      "Delivered",
      "Cancelled",
    ],
    datasets: [
      {
        data: [
          pendingOrders,
          confirmedOrders,
          shippedOrders,
          deliveredOrders,
          cancelledOrders,
        ],
        backgroundColor: [
          "#f59e0b",
          "#3b82f6",
          "#8b5cf6",
          "#10b981",
          "#ef4444",
        ],
        borderWidth: 2,
        borderColor: "#ffffff",
      },
    ],
  };

  // Inventory Stock Chart
  const stockChartData = {
    labels: products.slice(0, 10).map(
      (product) => product.name
    ),
    datasets: [
      {
        label: "Available Stock",
        data: products.slice(0, 10).map(
          (product) => Number(product.quantity || 0)
        ),
        backgroundColor: "#0ea5e9",
        borderRadius: 6,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
      },
    },
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        Loading Dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-error">
        {error}
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h2>Dashboard Analytics</h2>
          <p>
            Welcome to StockMaster Inventory Management System
          </p>
        </div>

        <button
          className="refresh-btn"
          onClick={fetchDashboardData}
        >
          Refresh Data
        </button>
      </div>

      {/* Analytics Cards */}

      <div className="dashboard-stats">
        <div className="stat-card blue">
          <span>Total Products</span>
          <h2>{products.length}</h2>
          <p>Products in system</p>
        </div>

        <div className="stat-card purple">
          <span>Total Customers</span>
          <h2>{customers.length}</h2>
          <p>Registered customers</p>
        </div>

        <div className="stat-card green">
          <span>Total Orders</span>
          <h2>{orders.length}</h2>
          <p>Orders created</p>
        </div>

        <div className="stat-card orange">
          <span>Total Revenue</span>
          <h2>₹{totalRevenue.toFixed(2)}</h2>
          <p>Non-cancelled order value</p>
        </div>

        <div className="stat-card red">
          <span>Low Stock Items</span>
          <h2>{lowStock.length}</h2>
          <p>Products needing attention</p>
        </div>
      </div>

      {/* Charts Section */}

      <div className="dashboard-section">
        <h3>Business Analytics Charts</h3>

        <div className="dashboard-charts">
          <div className="chart-card">
            <h4>Monthly Revenue</h4>

            <div className="chart-container">
              {Object.keys(monthlyRevenue).length > 0 ? (
                <Line
                  data={revenueChartData}
                  options={chartOptions}
                />
              ) : (
                <p className="no-chart-data">
                  No date-based revenue data available.
                </p>
              )}
            </div>
          </div>

          <div className="chart-card">
            <h4>Order Status Distribution</h4>

            <div className="chart-container doughnut-container">
              <Doughnut
                data={orderStatusChartData}
                options={chartOptions}
              />
            </div>
          </div>

          <div className="chart-card">
            <h4>Product Stock Overview</h4>

            <div className="chart-container">
              {products.length > 0 ? (
                <Bar
                  data={stockChartData}
                  options={chartOptions}
                />
              ) : (
                <p className="no-chart-data">
                  No product stock data available.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Order Status Summary */}

      <div className="dashboard-section">
        <h3>Order Status Summary</h3>

        <div className="status-summary">
          <div className="status-item pending">
            <span>Pending</span>
            <strong>{pendingOrders}</strong>
          </div>

          <div className="status-item confirmed">
            <span>Confirmed</span>
            <strong>{confirmedOrders}</strong>
          </div>

          <div className="status-item shipped">
            <span>Shipped</span>
            <strong>{shippedOrders}</strong>
          </div>

          <div className="status-item delivered">
            <span>Delivered</span>
            <strong>{deliveredOrders}</strong>
          </div>
        </div>
      </div>

      {/* Recent Orders */}

      <div className="dashboard-section">
        <h3>Recent Orders</h3>

        <div className="dashboard-table-wrapper">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer ID</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {recentOrders.map((order) => (
                <tr key={order.id}>
                  <td>#{order.id}</td>
                  <td>{order.customer_id}</td>
                  <td>
                    ₹{Number(order.total_amount || 0).toFixed(2)}
                  </td>
                  <td>
                    <span
                      className={`dashboard-status ${order.status.toLowerCase()}`}
                    >
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}

              {recentOrders.length === 0 && (
                <tr>
                  <td colSpan="4">No orders available</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Low Stock Products */}

      <div className="dashboard-section">
        <h3>Low Stock Products</h3>

        <div className="dashboard-table-wrapper">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Product ID</th>
                <th>Product Name</th>
                <th>Available Stock</th>
              </tr>
            </thead>

            <tbody>
              {lowStock.map((product) => (
                <tr key={product.id}>
                  <td>{product.id}</td>
                  <td>{product.name}</td>
                  <td className="low-stock-value">
                    {product.quantity}
                  </td>
                </tr>
              ))}

              {lowStock.length === 0 && (
                <tr>
                  <td colSpan="3">No low stock products</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;