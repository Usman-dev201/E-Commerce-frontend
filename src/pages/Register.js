import React, { useState, } from "react";
import "../style/Register.css";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    userEmail: "",
    password: "",
    confirmPassword: "",
    userPhone: ""
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Validation rules
  const validateField = (name, value) => {
    switch (name) {
      case "firstName":
        return value ? "" : "First name is required";
      case "lastName":
        return value ? "" : "Last name is required";
      case "userEmail":
        const emailRegex = /^[a-z0-9._%+-]+@gmail\.com$/;
        if (!value) return "Email is required";
        if (!emailRegex.test(value)) return "Only lowercase @gmail.com emails allowed";
        return "";
      case "password":
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\da-zA-Z]).{8,100}$/;
        if (!value) return "Password is required";
        if (!passwordRegex.test(value)) return "Password must include uppercase, lowercase, digit, and special character";
        return "";
      case "confirmPassword":
        if (!value) return "Confirm your password";
        if (value !== formData.password) return "Passwords do not match";
        return "";
      default:
        return "";
    }
  };

  // Handle typing and live validation
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Validate live
    const errorMessage = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: errorMessage }));

    // Also validate confirmPassword if password changes
    if (name === "password" && formData.confirmPassword) {
      setErrors((prev) => ({
        ...prev,
        confirmPassword: validateField("confirmPassword", formData.confirmPassword)
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate all fields on submit
    const newErrors = {};
    Object.keys(formData).forEach((key) => {
      const error = validateField(key, formData[key]);
      if (error) newErrors[key] = error;
    });

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    setLoading(true);
    const response = await register(formData);
    setLoading(false);

    if (response.success) {
      toast.success(response.message);
      navigate("/login");
    } else {
      // Backend error
      const msg = String(response.message || "");
      const backendErrors = {};
      if (msg.includes("already exists") || msg.includes("lowercase") || msg.includes("Invalid email")) {
        backendErrors.userEmail = msg;
      } else if (msg.includes("Password")) {
        backendErrors.password = msg;
      } else {
        backendErrors.general = msg;
      }
      setErrors(backendErrors);
    }
  };

  return (
    <div className="register-container">
      <h2>Register</h2>
      <form onSubmit={handleSubmit}>
        {errors.general && <div className="text-danger mb-2">{errors.general}</div>}
        <div className="row mb-3">
          <div className="col">
            <label className="form-label">First Name</label>
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              className={`form-control ${errors.firstName ? "is-invalid" : ""}`}
            />
            {errors.firstName && <div className="invalid-feedback">{errors.firstName}</div>}
          </div>
          <div className="col">
            <label className="form-label">Last Name</label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              className={`form-control ${errors.lastName ? "is-invalid" : ""}`}
            />
            {errors.lastName && <div className="invalid-feedback">{errors.lastName}</div>}
          </div>
        </div>

        <div className="mb-3">
          <label className="form-label">Email</label>
          <input
            type="email"
            name="userEmail"
            value={formData.userEmail}
            onChange={handleChange}
            className={`form-control ${errors.userEmail ? "is-invalid" : ""}`}
          />
          {errors.userEmail && <div className="invalid-feedback">{errors.userEmail}</div>}
        </div>

        <div className="mb-3">
          <label className="form-label">Phone</label>
          <input
            type="text"
            name="userPhone"
            value={formData.userPhone}
            onChange={handleChange}
            className="form-control"
          />
        </div>

        <div className="row mb-3">
          <div className="col">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={`form-control ${errors.password ? "is-invalid" : ""}`}
            />
            {errors.password && <div className="invalid-feedback">{errors.password}</div>}
          </div>
          <div className="col">
            <label className="form-label">Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              className={`form-control ${errors.confirmPassword ? "is-invalid" : ""}`}
            />
            {errors.confirmPassword && <div className="invalid-feedback">{errors.confirmPassword}</div>}
          </div>
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Registering..." : "Register"}
        </button>
      </form>
    </div>
  );
}
