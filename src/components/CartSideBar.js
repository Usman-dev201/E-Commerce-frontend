import React, { useEffect, useState } from "react";
import { FaTimes, FaTrash , FaLock} from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { useOrder } from "../context/OrderContext";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";
import "./CartSidebar.css";

export default function CartSidebar({ isOpen, onClose }) {
  const [cart, setCart] = useState({ cartItems: [], subTotal: 0 });
  const { isAuthenticated } = useAuth();
  const { fetchOrders } = useOrder();
  const handleCheckout = async () => {
  try {
    await fetchOrders(); // ⬅️ Update context first!
    navigate("/order");
    onClose();
  } catch (error) {
    console.error("Checkout failed:", error);
  }
};
  const navigate = useNavigate();
  // Fetch cart when sidebar opens or user changes
  useEffect(() => {
    const fetchCart = async () => {
      try {
        if (isAuthenticated) {
          const response = await api.get("/Cart/user-cart");
          setCart(response.data);
        } else {
          setCart({ cartItems: [], subTotal: 0 });
        }
      } catch (err) {
        console.error(err);
      }
    };

    if (isOpen) fetchCart();
  }, [isOpen, isAuthenticated]);

  // Update quantity of a cart item
  const updateQuantity = async (cartItemId, newQuantity) => {
    if (newQuantity < 1) return;

    try {
      const itemToUpdate = cart.cartItems.find(item => item.cartItemId === cartItemId);
      if (!itemToUpdate) return;

      const updatePayload = [
        {
          cartItemId: itemToUpdate.cartItemId,
          cartId: cart.cartId,
          productId: itemToUpdate.productId,
          quantity: newQuantity
        }
      ];

      await api.put(`/CartItem/${cart.cartId}`, updatePayload);

      // Update local state
      const updatedItems = cart.cartItems.map(item =>
        item.cartItemId === cartItemId
          ? { 
              ...item, 
              quantity: newQuantity, 
              subTotal: (item.subTotal / item.quantity) * newQuantity 
            }
          : item
      );

      const updatedSubTotal = updatedItems.reduce((sum, item) => sum + item.subTotal, 0);
      setCart({ ...cart, cartItems: updatedItems, subTotal: updatedSubTotal });

    } catch (error) {
      console.error("Error updating cart item quantity:", error);
      console.error("Error response:", error.response?.data);
      alert("Failed to update cart item");
    }
  };

  // Delete cart item
  const deleteCartItem = async (cartItemId) => {
    try {
      await api.delete(`/CartItem/${cartItemId}`);

      const updatedItems = cart.cartItems.filter(item => item.cartItemId !== cartItemId);
      const updatedSubTotal = updatedItems.reduce((sum, item) => sum + item.subTotal, 0);

      setCart({ ...cart, cartItems: updatedItems, subTotal: updatedSubTotal });

    } catch (error) {
      console.error("Error deleting cart item:", error);
      alert("Failed to delete cart item");
    }
  };

  return (
    <div className={`cart-sidebar ${isOpen ? "open" : ""}`}>
      <div className="cart-sidebar-header">
        <h3>Shopping Cart</h3>
        <button className="close-btn" onClick={onClose}>
          <FaTimes />
        </button>
      </div>

      <div className="cart-sidebar-content">
        {!isAuthenticated ? (
          <button className="shop-now-btn" onClick={() => window.location.href = "/home"}>
            Shop Now
          </button>
        ) : cart.cartItems.length === 0 ? (
          <p>Your cart is empty.</p>
        ) : (
          <ul className="cart-items">
            {cart.cartItems.map((item) => {
              const sellingPrice = item.quantity > 0 ? item.subTotal / item.quantity : 0;

              return (
                <li key={item.cartItemId} className="cart-item">
                  {item.imageUrl && item.imageUrl !== "N/A" ? (
                    <img
                      src={`https://9v75jts3-7020.asse.devtunnels.ms/${item.imageUrl}`}
                      alt={item.productName}
                      className="cart-item-img"
                    />
                  ) : (
                    <div className="no-image">No Image</div>
                  )}

                  <div className="cart-item-details">
                    <div className="cart-item-name-price">
                      <p className="cart-item-name">{item.productName}</p>
                      <p className="cart-item-price">Rs.{sellingPrice.toFixed(2)}</p>
                    </div>

                    <div className="cart-item-qty">
                      <button onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}>-</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}>+</button>
                      <button className="delete-btn" onClick={() => deleteCartItem(item.cartItemId)}>
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {isAuthenticated && cart.cartItems.length > 0 && (
          <div className="cart-sidebar-footer">
            <p className="cart-total">Subtotal Rs.{cart.subTotal.toFixed(2)}</p>
            <div className="cart-buttons">
               <button 
            className="view-cart-btn"
            onClick={() => {
              navigate("/view-cart");
              onClose(); // optional: close sidebar when navigating
            }}
          >
            View Cart
          </button>
         <button className="checkout-btn" onClick={handleCheckout}>
  <FaLock className="checkout-lock-icon" /> Check Out
</button>


            </div>
          </div>
        )}
      </div>
    </div>
  );
}
