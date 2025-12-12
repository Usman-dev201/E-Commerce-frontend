import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import "../components/SideBar.css";

export default function Sidebar() {
  const [showMenu, setShowMenu] = useState(false);
  const [showCategories, setShowCategories] = useState(false);
  const [showBrands, setShowBrands] = useState(false);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [adminContact, setAdminContact] = useState({ email: "", phone: "" });

  const toggleMenu = () => setShowMenu(!showMenu);

  const toggleCategoriesList = () => {
    setShowCategories(!showCategories);
    if (!showCategories && showBrands) setShowBrands(false);
  };

  const toggleBrandsList = () => {
    setShowBrands(!showBrands);
    if (!showBrands && showCategories) setShowCategories(false);
  };

  useEffect(() => {
    const fetchAdminContact = async () => {
      try {
        const response = await api.get("/Cart/admin-contact");
        setAdminContact(response.data);
      } catch (error) {
        console.error("Error fetching admin contact:", error);
      }
    };
    fetchAdminContact();
  }, []);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/Cart/categories");
        setCategories(response.data);
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const response = await api.get("/Cart/brands");
        setBrands(response.data);
      } catch (error) {
        console.error("Error fetching brands:", error);
      }
    };
    fetchBrands();
  }, []);

  return (
    <div className="sidebar">
      {/* Header Section */}
      <div className="sidebar-header">
        <span className="home-text">Home</span>
        <div className="hamburger" onClick={toggleMenu} aria-label="Toggle menu">
          <div></div>
          <div></div>
          <div></div>
        </div>
      </div>

      {/* Navigation Menu */}
      {showMenu && (
        <nav className="sidebar-nav">
          {/* All Products Link */}
        {/* All Products Link */}
<section className="nav-section">
  <ul className="nav-list">
    <li className="nav-item">
      <Link to="/?all-products=true" className="nav-link">
        All Products
      </Link>
    </li>
  </ul>
</section>


          {/* Categories Section */}
          <section className="nav-section">
            <h3
              className="nav-section-title"
              onClick={toggleCategoriesList}
            >
              Shop by Categories
            </h3>
            {showCategories && (
              <ul className="nav-list">
                {categories.map((cat) => (
                  <li key={cat.categoryId} className="nav-item">
                    <Link
                      to={`/?category=${cat.categoryName.toLowerCase()}`}
                      className="nav-link"
                    >
                      {cat.categoryName}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Brands Section */}
          <section className="nav-section">
            <h3
              className="nav-section-title"
              onClick={toggleBrandsList}
            >
              Shop by Brands
            </h3>
            {showBrands && (
              <ul className="nav-list">
                {brands.map((brand) => (
                  <li key={brand.brandId} className="nav-item">
                    <Link
                      to={`/?brand=${brand.brandName.toLowerCase()}`}
                      className="nav-link"
                    >
                      {brand.brandName}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </nav>
      )}

      {/* Contact Information */}
      <section className="contact-section">
        <h3 className="section-title">Contact Information</h3>
        <div className="contact-details">
          <p className="contact-email">{adminContact.email || "Loading..."}</p>
          <p className="contact-phone">{adminContact.phone || "Loading..."}</p>
        </div>
      </section>

      {/* Authentication Section */}
      <div className="auth-section">
        <Link to="/login" className="auth-link">
          Sign In
        </Link>
      </div>
    </div>
  );
}
