import React from "react";
import { useCart } from "../context/CartContext";
import "../style/Cart.css";

export default function Cart() {
  const { isCartOpen, closeCart } = useCart();

  return (
    <div className={`cart-slide ${isCartOpen ? "open" : ""}`}>
      <div className="cart-header">
        <h3>Your Cart</h3>
        <button onClick={closeCart}>X</button>
      </div>

      {/* your cart content */}
    </div>
  );
}
