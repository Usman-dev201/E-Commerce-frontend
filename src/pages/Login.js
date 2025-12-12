import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext"; // ✅ import AuthContext
import "../style/Login.css";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth(); // ✅ use login function from context
  const [formData, setFormData] = useState({
    userEmail: "",
    password: ""
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

 const handleChange = (e) => {
  const { name, value } = e.target;

  setFormData({ ...formData, [name]: value });

  // remove specific error
  setErrors((prev) => ({
    ...prev,
    [name]: ""
  }));
};


  const validate = () => {
    const newErrors = {};
    if (!formData.userEmail) newErrors.userEmail = "Email is required";
    if (!formData.password) newErrors.password = "Password is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoginError("");
    if (!validate()) return;

    setLoading(true);
    const success = await login(formData.userEmail, formData.password);

    if (success) {
      // ✅ Navigate to Home page after login
      navigate("/home");
    } else {
      setLoginError("Invalid email or password");
    }
    setLoading(false);
  };

  return (
    <div className="login-container">
      <h2>Signin or Create Account</h2>
      <form onSubmit={handleSubmit}>
    <div className="mb-3">
  <label className="form-label">Email</label>
  <input
    type="email"
    className={`form-control ${errors.userEmail ? "is-invalid" : ""}`}
    name="userEmail"
    value={formData.userEmail}
    onChange={handleChange}
  />

  {errors.userEmail && (
    <div className="invalid-feedback">{errors.userEmail}</div>
  )}
</div>


       <div className="mb-3">
  <label className="form-label">Password</label>
  <input
    type="password"
    className={`form-control ${errors.password ? "is-invalid" : ""}`}
    name="password"
    value={formData.password}
    onChange={handleChange}
  />

  {errors.password && (
    <div className="invalid-feedback">{errors.password}</div>
  )}
</div>


        {loginError && <div className="text-danger mb-3">{loginError}</div>}

        <button type="submit" className="btn btn-primary mb-3" disabled={loading}>
          {loading ? "Signing in..." : "Signin"}
        </button>

        <div className="text-center">
          Don't have an account? <Link to="/register">Register</Link>
        </div>
      </form>
    </div>
  );
}
