import React, { useEffect, useState } from "react";
import { useOrder } from "../context/OrderContext";
import { useParams ,useNavigate} from "react-router-dom";
import "../style/OrderSummary.css";

export default function OrderSummary() {
  const { orderId } = useParams();
  const { fetchOrderById } = useOrder(); 
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
 const navigate = useNavigate(); 
  // Fetch order
  useEffect(() => {
    const loadOrder = async () => {
      setLoading(true);
      const data = await fetchOrderById(orderId);
      setOrder(data); 
      setLoading(false);
    };

    if (orderId) loadOrder();
  }, [orderId, fetchOrderById]);

  if (loading) return <p>Loading order details...</p>;
  if (!order) return <p>Order not found.</p>;

  const {
    email,
    firstName,
    lastName,
    address,
    phoneNumber,
    postalCode,
    city,
    state,
    orderItems,
    orderDiscountCoupons,
    subTotal,
    total,
    shippingCost,
    paymentMethod,
    billingAddress
  } = order;
 const handleContinueShopping = () => {
    navigate("/home"); // navigate to home page
  };

  return (
    <div className="order-summary-page">
      <h2  style={{ color: "black" }}>Order Summary</h2>
      <p className="order-id">Order ID: #{orderId}</p>

      <div className="summary-section">
        <h3>Customer Info</h3>
        <p  style={{ color: "black" }}>Email: {email}</p>
        <p style={{ color: "black" }}>Name: {firstName} {lastName}</p>
        <p style={{ color: "black" }}>Shipping Address: {address}</p>
        <p style={{ color: "black" }}>City: {city}</p>         {/* ✅ ADDED */}
        <p style={{ color: "black" }}>State: {state}</p>       {/* ✅ ADDED */}
        <p style={{ color: "black" }}>Phone: {phoneNumber}</p>
        <p style={{ color: "black" }}>Postal Code: {postalCode}</p>
      </div>

      <div className="summary-section">
        <h3>Billing Info</h3>
        <p style={{ color: "black" }}>Billing Address: {billingAddress?.address}</p>
        <p style={{ color: "black" }}>City: {billingAddress?.city}</p>
        <p style={{ color: "black" }}>State: {billingAddress?.state}</p>
        <p style={{ color: "black" }}>Postal Code: {billingAddress?.postalCode}</p>
        <p style={{ color: "black" }}>Phone: {billingAddress?.phoneNumber}</p>
        <p style={{ color: "black" }}>Payment Method: {paymentMethod}</p>
      </div>

      <div className="summary-section">
        <h3>Items</h3>
        {orderItems && orderItems.length > 0 ? (
          orderItems.map(item => (
            <div key={item.orderItemId} className="summary-item">
              <div className="item-info">
                <p className="item-name">{item.productName}</p>
                <p className="item-qty">Qty: {item.quantity}</p>
              </div>
              <p className="item-price">Rs. {item.subTotal}</p>
            </div>
          ))
        ) : (
          <p>No items found in this order.</p>
        )}
      </div>

      {orderDiscountCoupons && orderDiscountCoupons.length > 0 && (
        <div className="summary-section">
          <h3>Applied Discounts</h3>
          {orderDiscountCoupons.map(d => (
            <p key={d.orderDiscountCouponId} className="discount-text">
              {d.discountCode}: {d.discountType === "Fixed" ? `Rs.${d.discountAmount}` : `${d.discountPercentage}%`}
            </p>
          ))}
        </div>
      )}

      <div className="summary-section totals">
        <div className="total-line">
          <span>Subtotal:</span> <span>Rs. {subTotal}</span>
        </div>
        <div className="total-line">
          <span>Shipping:</span> <span>Rs. {shippingCost}</span>
        </div>
        <div className="total-line total">
          <span>Total:</span> <span>Rs. {total}</span>
        </div>
      </div>

        <div className="order-actions">
        <button className="action-btn" onClick={handleContinueShopping}>
          Continue Shopping
        </button>
      </div>
    </div>
  );
}
