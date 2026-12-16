import { useEffect, useState } from "react";
import API from "../services/api";
import "./products.css";

function Products() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [stockFilter, setStockFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    quantity: "",
    category: "",
  });

  const [editId, setEditId] = useState(null);

  // Fetch Products
  const fetchProducts = async () => {
    try {
      setLoading(true);

      const response = await API.get("/products/", {
        params: {
          search: search || undefined,
          limit: 100,
        },
      });

      setProducts(response.data);
    } catch (error) {
      console.error("Error fetching products:", error);
      alert("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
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
      description: "",
      price: "",
      quantity: "",
      category: "",
    });

    setEditId(null);
  };

  // Add / Update Product
  const handleSubmit = async (e) => {
    e.preventDefault();

    const productData = {
      name: formData.name,
      description: formData.description,
      price: Number(formData.price),
      quantity: Number(formData.quantity),
      category: formData.category,
    };

    try {
      if (editId) {
        await API.put(`/products/${editId}`, productData);
        alert("Product updated successfully!");
      } else {
        await API.post("/products/", productData);
        alert("Product added successfully!");
      }

      resetForm();
      fetchProducts();
    } catch (error) {
      console.error("Error saving product:", error);

      if (error.response?.status === 403) {
        alert("Access denied! Admin permission required.");
      } else {
        alert(
          error.response?.data?.detail || "Failed to save product"
        );
      }
    }
  };

  // Edit Product
  const handleEdit = (product) => {
    setEditId(product.id);

    setFormData({
      name: product.name || "",
      description: product.description || "",
      price: product.price || "",
      quantity: product.quantity || "",
      category: product.category || "",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Delete Product
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/products/${id}`);

      alert("Product deleted successfully!");
      fetchProducts();
    } catch (error) {
      console.error("Error deleting product:", error);

      if (error.response?.status === 403) {
        alert("Access denied! Admin permission required.");
      } else {
        alert(
          error.response?.data?.detail || "Failed to delete product"
        );
      }
    }
  };

  // Get Unique Categories
  const categories = [
    ...new Set(
      products
        .map((product) => product.category)
        .filter(Boolean)
    ),
  ];

  // Filter Products
  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      categoryFilter === "ALL" ||
      product.category === categoryFilter;

    const quantity = Number(product.quantity || 0);

    const matchesStock =
      stockFilter === "ALL" ||
      (stockFilter === "IN_STOCK" && quantity > 10) ||
      (stockFilter === "LOW_STOCK" &&
        quantity > 0 &&
        quantity <= 10) ||
      (stockFilter === "OUT_OF_STOCK" && quantity === 0);

    return matchesCategory && matchesStock;
  });

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / pageSize)
  );

  const startIndex = (currentPage - 1) * pageSize;

  const paginatedProducts = filteredProducts.slice(
    startIndex,
    startIndex + pageSize
  );

  // Reset Filters
  const resetFilters = () => {
    setSearch("");
    setCategoryFilter("ALL");
    setStockFilter("ALL");
    setCurrentPage(1);
  };

  return (
    <div className="products-page">
      {/* Product Form */}

      <div className="product-form-card">
        <h2>{editId ? "Update Product" : "Add New Product"}</h2>

        <form onSubmit={handleSubmit} className="product-form">
          <input
            type="text"
            name="name"
            placeholder="Product Name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="category"
            placeholder="Category"
            value={formData.category}
            onChange={handleChange}
            required
          />

          <input
            type="number"
            name="price"
            placeholder="Price"
            value={formData.price}
            onChange={handleChange}
            min="0"
            step="0.01"
            required
          />

          <input
            type="number"
            name="quantity"
            placeholder="Quantity"
            value={formData.quantity}
            onChange={handleChange}
            min="0"
            required
          />

          <textarea
            name="description"
            placeholder="Product Description"
            value={formData.description}
            onChange={handleChange}
            rows="3"
          />

          <div className="form-buttons">
            <button type="submit" className="btn-primary">
              {editId ? "Update Product" : "Add Product"}
            </button>

            {editId && (
              <button
                type="button"
                className="btn-secondary"
                onClick={resetForm}
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Product List */}

      <div className="product-list-card">
        <div className="product-list-header">
          <h2>Products List</h2>

          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="product-search"
          />
        </div>

        {/* Filters */}

        <div className="product-filters">
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="ALL">All Categories</option>

            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            value={stockFilter}
            onChange={(e) => {
              setStockFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="ALL">All Stock Status</option>
            <option value="IN_STOCK">In Stock (&gt;10)</option>
            <option value="LOW_STOCK">Low Stock (1-10)</option>
            <option value="OUT_OF_STOCK">Out of Stock (0)</option>
          </select>

          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
          >
            <option value={5}>5 Per Page</option>
            <option value={10}>10 Per Page</option>
            <option value={20}>20 Per Page</option>
          </select>

          <button
            className="btn-secondary"
            onClick={resetFilters}
          >
            Reset Filters
          </button>
        </div>

        <div className="product-count">
          Showing {filteredProducts.length} matching products
        </div>

        {loading ? (
          <p className="loading-text">Loading products...</p>
        ) : filteredProducts.length === 0 ? (
          <p className="empty-text">No products found.</p>
        ) : (
          <>
            <div className="table-container">
              <table className="products-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Quantity</th>
                    <th>Stock Status</th>
                    <th>Description</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedProducts.map((product) => {
                    const quantity = Number(product.quantity || 0);

                    let stockStatus = "In Stock";
                    let stockClass = "in-stock";

                    if (quantity === 0) {
                      stockStatus = "Out of Stock";
                      stockClass = "out-of-stock";
                    } else if (quantity <= 10) {
                      stockStatus = "Low Stock";
                      stockClass = "low-stock";
                    }

                    return (
                      <tr key={product.id}>
                        <td>{product.id}</td>
                        <td>{product.name}</td>
                        <td>{product.category || "-"}</td>
                        <td>
                          ₹{Number(product.price).toFixed(2)}
                        </td>
                        <td>{quantity}</td>

                        <td>
                          <span className={`stock-badge ${stockClass}`}>
                            {stockStatus}
                          </span>
                        </td>

                        <td>{product.description || "-"}</td>

                        <td>
                          <div className="action-buttons">
                            <button
                              className="btn-edit"
                              onClick={() => handleEdit(product)}
                            >
                              Edit
                            </button>

                            <button
                              className="btn-delete"
                              onClick={() => handleDelete(product.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}

            <div className="product-pagination">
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
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Products;