import { useState } from "react";
import API from "../services/api";
import "./Login.css";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const formData = new URLSearchParams();

      formData.append("username", username);
      formData.append("password", password);

      const response = await API.post("/auth/login", formData);

      const loginData = response.data;

      console.log("Login API Response:", loginData);
      console.log("Role received from backend:", loginData.role);

      if (!loginData.access_token) {
        throw new Error("Access token not received from server");
      }

      if (!loginData.role) {
        throw new Error("User role not received from server");
      }

      // Clear previous session data
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      localStorage.removeItem("username");

      // Save new login information
      localStorage.setItem("token", loginData.access_token);
      localStorage.setItem("role", loginData.role);
      localStorage.setItem("username", loginData.username);

      console.log("Saved Token:", localStorage.getItem("token"));
      console.log("Saved Role:", localStorage.getItem("role"));
      console.log("Saved Username:", localStorage.getItem("username"));

      setMessage("Login successful!");

      window.location.href = "/dashboard";
    } catch (error) {
      console.error("Login Error:", error);

      setMessage(
        error.response?.data?.detail ||
          error.message ||
          "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <form className="login-form" onSubmit={handleLogin}>
        <h2>Inventory Management</h2>
        <p>Login to your account</p>

        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>

        {message && <p>{message}</p>}
      </form>
    </div>
  );
}

export default Login;