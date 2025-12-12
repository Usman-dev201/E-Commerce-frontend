import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { FaShoppingCart, FaUser, FaSignOutAlt, FaSearch } from "react-icons/fa";
import { useAuth } from "../context/AuthContext"; 
import CartSidebar from "./CartSideBar";
import "../components/TopBar.css";
import api from "../api/axios";

export default function TopBar({ cartOpen, setCartOpen, setSearchQuery }) { 
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation(); 

  const [cartItems, setCartItems] = useState([]);
  const [cartTotalQuantity, setCartTotalQuantity] = useState(0);
  const [searchInput, setSearchInput] = useState("");

  const handleUserClick = () => {
    if (isAuthenticated && user) {
      if (window.confirm("Do you want to logout?")) {
        logout();
        navigate("/login");
      }
    } else {
      navigate("/login");
    }
  };

  const handleCartClick = () => {
    if (location.pathname !== "/view-cart") {
      setCartOpen(true);
    }
  };

  const handleCloseCart = () => setCartOpen(false);

  // ✅ Handle search submit
const handleSearchSubmit = (e) => {
  e.preventDefault();

  const trimmedSearch = searchInput.trim();
  if (!trimmedSearch) return;

  // Navigate to home with search query
  navigate(`/?search=${encodeURIComponent(trimmedSearch)}`);

  // Clear the search input
  setSearchInput("");
};

  useEffect(() => {
    const fetchUserCart = async () => {
      if (!user) {
        setCartItems([]);
        setCartTotalQuantity(0);
        return;
      }

      try {
        const response = await api.get("/Cart/user-cart");
        const cartData = response.data;

        if (cartData && cartData.cartItems) {
          setCartItems(cartData.cartItems);
          const totalQty = cartData.cartItems.reduce(
            (sum, item) => sum + item.quantity,
            0
          );
          setCartTotalQuantity(totalQty);
        } else {
          setCartItems([]);
          setCartTotalQuantity(0);
        }
      } catch (error) {
        console.error("Error fetching user cart:", error);
        setCartItems([]);
        setCartTotalQuantity(0);
      }
    };

    if (!cartOpen) fetchUserCart();
  }, [user, cartOpen]);

  const isCartButtonDisabled =
    location.pathname === "/view-cart" || location.pathname === "/order";

  return (
    <>
      <header className="topbar">
        {/* Logo */}
        <div className="topbar-left">
          <Link to="/" className="logo">
            <span className="logo-text">MyShop</span>
          </Link>
        </div>

        {/* Search */}
        <div className="topbar-center">
          <form className="search-container" onSubmit={handleSearchSubmit}>
            <FaSearch className="search-icon" size={16} />
            <input
              type="text"
              placeholder="Search for products..."
              className="search-input"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)} // just update state
            />
          </form>
        </div>

        {/* Actions */}
        <div className="topbar-right">
          {/* Cart Icon */}
          <div
            className={`topbar-action ${isCartButtonDisabled ? "disabled" : ""}`}
            onClick={handleCartClick}
          >
            <div className="action-icon">
              <FaShoppingCart size={20} />
              <span className="cart-badge">{cartTotalQuantity}</span>
            </div>
            <span className="action-label">Cart</span>
          </div>

          {/* User/Auth Icon */}
          <div
            className="topbar-action"
            onClick={handleUserClick}
            role="button"
            tabIndex={0}
            onKeyPress={(e) => e.key === "Enter" && handleUserClick()}
          >
            <div className="action-icon">
              {user && isAuthenticated ? <FaSignOutAlt size={20} /> : <FaUser size={20} />}
            </div>
            <span className="action-label">
              {user && isAuthenticated ? "Logout" : "Login"}
            </span>
          </div>
        </div>
      </header>

      {/* Cart Sidebar */}
      <CartSidebar isOpen={cartOpen} onClose={handleCloseCart} cartItems={cartItems} />
    </>
  );
}
