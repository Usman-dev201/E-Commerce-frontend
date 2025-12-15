import React, { useEffect, useState } from "react";
import { FaTrash, FaLock, FaArrowLeft } from "react-icons/fa";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

import "../style/ViewCart.css";
import { useNavigate } from "react-router-dom";

export default function ViewCart() {
  const { isAuthenticated, loading } = useAuth();
  const [cart, setCart] = useState({ cartItems: [], subTotal: 0 });
  const navigate = useNavigate();

  // Redirect if not logged in
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate("/login", { replace: true });
    }
  }, [loading, isAuthenticated, navigate]);

  // Fetch cart
  useEffect(() => {
    if (!loading && isAuthenticated) {
      const fetchCart = async () => {
        try {
          const response = await api.get("/Cart/user-cart");
          setCart(response.data);
        } catch (err) {
          console.error(err);
        }
      };
      fetchCart();
    }
  }, [loading, isAuthenticated]);

  const updateQuantity = async (cartItemId, newQuantity) => {
    if (!isAuthenticated) return; // Block if not logged in
    if (newQuantity < 1) return;
    try {
      const itemToUpdate = cart.cartItems.find(item => item.cartItemId === cartItemId);
      if (!itemToUpdate) return;

      await api.put(`/CartItem/${cart.cartId}`, [{
        cartItemId: itemToUpdate.cartItemId,
        cartId: cart.cartId,
        productId: itemToUpdate.productId,
        quantity: newQuantity
      }]);

      const updatedItems = cart.cartItems.map(item =>
        item.cartItemId === cartItemId
          ? { ...item, quantity: newQuantity, subTotal: (item.subTotal / item.quantity) * newQuantity }
          : item
      );
      const updatedSubTotal = updatedItems.reduce((sum, item) => sum + item.subTotal, 0);
      setCart({ ...cart, cartItems: updatedItems, subTotal: updatedSubTotal });
    } catch (err) {
      console.error(err);
      alert("Failed to update cart item");
    }
  };

  const deleteCartItem = async (cartItemId) => {
    if (!isAuthenticated) return; // Block if not logged in
    try {
      await api.delete(`/CartItem/${cartItemId}`);
      const updatedItems = cart.cartItems.filter(item => item.cartItemId !== cartItemId);
      const updatedSubTotal = updatedItems.reduce((sum, item) => sum + item.subTotal, 0);
      setCart({ ...cart, cartItems: updatedItems, subTotal: updatedSubTotal });
    } catch (err) {
      console.error(err);
      alert("Failed to delete cart item");
    }
  };

  // Block rendering until auth state is ready
  if (loading) return <p>Loading...</p>;
  if (!isAuthenticated) return null;

  return (
    <div className="view-cart-page">
      
      <div className="view-cart-content">
        <div className="view-cart-items-wrapper">
          <h2>
            Shopping Cart ({cart.cartItems.reduce((sum, item) => sum + item.quantity, 0)} items)
          </h2>
          {cart.cartItems.length === 0 ? (
            <p className="view-cart-empty">Your cart is empty.</p>
          ) : (
            <ul className="view-cart-items">
              {cart.cartItems.map(item => {
                const sellingPrice = item.quantity > 0 ? item.subTotal / item.quantity : 0;
                return (
                  <li key={item.cartItemId} className="view-cart-item">
                    {item.imageUrl && item.imageUrl !== "N/A" ? (
                      <img src={`https://9v75jts3-7020.asse.devtunnels.ms${item.imageUrl}`} alt={item.productName} className="view-cart-item-img" />
                    ) : (
                      <div className="view-cart-no-image">No Image</div>
                    )}
                    <div className="view-cart-item-details">
                      <div className="view-cart-item-name-price">
                        <span className="product-name">{item.productName}</span>
                        <span className="product-price">Rs.{sellingPrice.toFixed(2)}</span>
                      </div>
                      <div className="view-cart-item-qty">
                        <button 
                          onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                          disabled={!isAuthenticated}
                        >-</button>
                        <span>{item.quantity}</span>
                        <button 
                          onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                          disabled={!isAuthenticated}
                        >+</button>
                        <button 
                          onClick={() => deleteCartItem(item.cartItemId)}
                          className="view-cart-delete-btn"
                          disabled={!isAuthenticated}
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {cart.cartItems.length > 0 && (
          <div className="view-cart-summary">
            <h3>Order Summary</h3>
            <div className="summary-subtotal">
              <span>Subtotal:</span>
              <span>Rs.{cart.subTotal.toFixed(2)}</span>
            </div>
          <button 
  disabled={!isAuthenticated}
  onClick={() => navigate("/order")}   // ⭐ Navigate to Order Page
>
  <FaLock /> Check Out
</button>
          </div>
        )}

        <div className="continue-shopping" onClick={() => navigate("/")}>
          <FaArrowLeft /> Continue Shopping
        </div>
      </div>
    </div>
  );
}
