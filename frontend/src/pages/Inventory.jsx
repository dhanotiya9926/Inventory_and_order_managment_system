
import { useEffect, useState } from "react";
import API from "../services/api";
import "./Inventory.css";

function Inventory() {
  const [products, setProducts] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [history, setHistory] = useState([]);

  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [action, setAction] = useState("add");

  const [loading, setLoading] = useState(false);

  // Fetch Products
  const fetchProducts = async () => {
    try {
      const response = await API.get("/products/", {
        params: { limit: 100 },
      });

      setProducts(response.data);
    } catch (error) {
      console.error("Products fetch error:", error);
    }
  };

  // Fetch Low Stock
  const fetchLowStock = async () => {
    try {
      const response = await API.get("/inventory/low-stock");
      setLowStock(response.data);
    } catch (error) {
      console.error("Low stock fetch error:", error);
    }
  };

  // Fetch Inventory History
  const fetchHistory = async () => {
    try {
      const response = await API.get("/inventory/history");
      setHistory(response.data);
    } catch (error) {
      console.error("History fetch error:", error);
    }
  };

  // Load Data
  const loadData = async () => {
    setLoading(true);

    await Promise.all([
      fetchProducts(),
      fetchLowStock(),
      fetchHistory(),
    ]);

    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Stock Update
  const handleStockUpdate = async (e) => {
    e.preventDefault();

    if (!productId || !quantity || Number(quantity) <= 0) {
      alert("Please select product and enter valid quantity");
      return;
    }

    try {
      const endpoint =
        action === "add"
          ? `/inventory/${productId}/add-stock`
          : `/inventory/${productId}/remove-stock`;

      await API.post(endpoint, {
        quantity: Number(quantity),
      });

      alert(
        action === "add"
          ? "Stock added successfully!"
          : "Stock removed successfully!"
      );

      setProductId("");
      setQuantity("");

      loadData();
    } catch (error) {
      console.error("Stock update error:", error);

      if (error.response?.status === 403) {
        alert("Admin permission required to add stock.");
      } else {
        alert(
          error.response?.data?.detail || "Stock update failed"
        );
      }
    }
  };

  return (
    <div className="inventory-page">
      {/* Stock Update Form */}
      <div className="inventory-form-card">
        <h2>Stock Management</h2>

        <form onSubmit={handleStockUpdate}>
          <label>Select Product</label>

          <select
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            required
          >
            <option value="">Choose Product</option>

            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name} (Stock: {product.quantity})
              </option>
            ))}
          </select>

          <label>Stock Action</label>

          <select
            value={action}
            onChange={(e) => setAction(e.target.value)}
          >
            <option value="add">Add Stock</option>
            <option value="remove">Remove Stock</option>
          </select>

          <label>Quantity</label>

          <input
            type="number"
            min="1"
            placeholder="Enter quantity"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            required
          />

          <button type="submit">
            {action === "add" ? "Add Stock" : "Remove Stock"}
          </button>
        </form>
      </div>

      {/* Current Stock */}
      <div className="inventory-table-card">
        <h2>Current Inventory</h2>

        {loading ? (
          <p>Loading inventory...</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Available Stock</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>{product.id}</td>
                    <td>{product.name}</td>
                    <td>{product.category || "-"}</td>
                    <td>₹{Number(product.price).toFixed(2)}</td>
                    <td>{product.quantity}</td>
                    <td>
                      {product.quantity <= 10 ? (
                        <span className="stock-low">Low Stock</span>
                      ) : (
                        <span className="stock-good">In Stock</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Low Stock Products */}
      <div className="inventory-table-card">
        <h2>Low Stock Alerts</h2>

        {lowStock.length === 0 ? (
          <p>All products have sufficient stock.</p>
        ) : (
          <div className="table-container">
            <table>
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
                    <td>
                      <span className="stock-low">
                        {product.quantity}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Inventory History */}
      <div className="inventory-table-card">
        <h2>Inventory Transaction History</h2>

        {history.length === 0 ? (
          <p>No inventory transactions found.</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Product ID</th>
                  <th>Type</th>
                  <th>Quantity</th>
                  <th>Reason</th>
                </tr>
              </thead>

              <tbody>
                {history.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>{item.product_id}</td>
                    <td>
                      {item.transaction_type === "ADD" ? (
                        <span className="stock-good">ADD</span>
                      ) : (
                        <span className="stock-low">REMOVE</span>
                      )}
                    </td>
                    <td>{item.quantity}</td>
                    <td>{item.reason || "-"}</td>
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

export default Inventory;
