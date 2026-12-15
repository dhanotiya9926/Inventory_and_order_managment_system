import { useEffect, useState } from "react";
import api from "../services/api";
import "./ManageUsers.css";

function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    role: "staff",
  });

  const fetchUsers = async () => {
    try {
      const response = await api.get("/users/");
      setUsers(response.data);
      setError("");
    } catch (err) {
      setError("Unable to fetch users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();

    try {
      await api.post("/auth/register", formData);

      setMessage("User created successfully!");
      setError("");

      setFormData({
        username: "",
        email: "",
        password: "",
        role: "staff",
      });

      fetchUsers();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to create user."
      );
      setMessage("");
    }
  };

  const handleToggleStatus = async (user) => {
    try {
      await api.patch(
        `/users/${user.id}/status`,
        null,
        {
          params: {
            is_active: !user.is_active,
          },
        }
      );

      setMessage("User status updated successfully!");
      setError("");

      fetchUsers();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to update user status."
      );
      setMessage("");
    }
  };

  if (loading) {
    return <h2>Loading users...</h2>;
  }

  return (
    <div className="manage-users-container">
      <h1>Manage Users</h1>

      <p className="page-description">
        Create and manage Admin and Staff accounts.
      </p>

      {message && (
        <div className="success-message">
          {message}
        </div>
      )}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <div className="user-form-card">
        <h2>Create New User</h2>

        <form onSubmit={handleCreateUser}>
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              minLength="3"
              maxLength="50"
              required
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              minLength="8"
              maxLength="128"
              required
            />
          </div>

          <div className="form-group">
            <label>User Role</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
            >
              <option value="staff">Staff</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <button type="submit" className="create-user-btn">
            Create User
          </button>
        </form>
      </div>

      <div className="users-table-card">
        <h2>All Users</h2>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.id}</td>
                  <td>{user.username}</td>
                  <td>{user.email}</td>

                  <td>
                    <span className={`role-badge ${user.role}`}>
                      {user.role}
                    </span>
                  </td>

                  <td>
                    <span
                      className={
                        user.is_active
                          ? "active-badge"
                          : "inactive-badge"
                      }
                    >
                      {user.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td>
                    <button
                      className={
                        user.is_active
                          ? "deactivate-btn"
                          : "activate-btn"
                      }
                      onClick={() => handleToggleStatus(user)}
                    >
                      {user.is_active ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default ManageUsers;