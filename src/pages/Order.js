import React, { useState ,useEffect} from "react";
import { useOrder } from "../context/OrderContext";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCreditCard } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from "react-router-dom";  
import "../style/Order.css";

export default function Order() {
  const { orders,
    subTotal,
    createOrder,
    cartId,
    fetchShippingAddress,
availableDiscounts,
    appliedDiscounts,
    applyDiscount,
    removeDiscount,
    calculateTotal
} = useOrder();

  const [useDifferentBilling, setUseDifferentBilling] = useState(false);
const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");

  const [shippingCost, setShippingCost] = useState(0);
   const [discountError, setDiscountError] = useState(false);
const [errors, setErrors] = useState({}); // object to store errors

const validateForm = () => {
  const newErrors = {};

  // Contact info
  if (!form.email) newErrors.email = "Email is required";
  
  // Delivery info
  if (!form.country) newErrors.country = "Country is required";
  if (!form.firstName) newErrors.firstName = "First Name is required";
  if (!form.lastName) newErrors.lastName = "Last Name is required";
  if (!form.address) newErrors.address = "Address is required";
  if (!form.state) newErrors.state = "State is required";
  if (!form.city) newErrors.city = "City is required";
  if (!form.postalCode) newErrors.postalCode = "Postal Code is required";
  if (!form.phoneNumber) newErrors.phoneNumber = "Phone Number is required";

  // Payment
  if (!paymentMethod) newErrors.paymentMethod = "Select a payment method";

  // Billing info if different
  if (useDifferentBilling) {
    if (!form.billingFirstName) newErrors.billingFirstName = "Billing First Name is required";
    if (!form.billingLastName) newErrors.billingLastName = "Billing Last Name is required";
    if (!form.billingAddress) newErrors.billingAddress = "Billing Address is required";
    if (!form.billingCity) newErrors.billingCity = "Billing City is required";
    if (!form.billingState) newErrors.billingState = "Billing State is required";
    if (!form.billingPostalCode) newErrors.billingPostalCode = "Billing Postal Code is required";
    if (!form.billingPhoneNumber) newErrors.billingPhoneNumber = "Billing Phone Number is required";
  }

  setErrors(newErrors);
  return Object.keys(newErrors).length === 0; // return true if no errors
};

const navigate = useNavigate();  
 const total = calculateTotal(subTotal, shippingCost);

  // Form state
  const [form, setForm] = useState({
  email: "",
  firstName: "",
  lastName: "",
  address: "",
  phoneNumber: "",
  city: "",
  state: "",
  country: "",
  postalCode: "",
  billingFirstName: "",
  billingLastName: "",
  billingAddress: "",
  billingPhoneNumber: "",
  billingCity: "",
  billingState: "",
  billingPostalCode: "",
});


const handleInputChange = (e) => {
  const { name, value } = e.target;

  // Update form state
  setForm(prev => ({ ...prev, [name]: value }));

  // Clear error for this field if it exists
  setErrors(prevErrors => {
    if (prevErrors[name]) {
      const newErrors = { ...prevErrors };
      delete newErrors[name];
      return newErrors;
    }
    return prevErrors;
  });

  // Clear discount error if typing discount code
  if (name === "discountCode") {
    setDiscountError(false);
  }
};

useEffect(() => {
  const fetchCost = async () => {
    if (form.city && form.state && form.country) {
      const shipping = await fetchShippingAddress(form.city, form.state, form.country);
      setShippingCost(shipping?.shippingCost || 0);
    }
  };
  fetchCost();
}, [form.city, form.state, form.country, fetchShippingAddress]);

 const handleApplyDiscount = () => {
  if (!form.discountCode) return alert("Please enter a coupon code");

  // Find discount object from availableDiscounts
  const discount = availableDiscounts.find(
    d => d.discountCode.toLowerCase() === form.discountCode.toLowerCase() && d.status === "Active"
  );

 if (!discount) {
    setDiscountError("Enter a valid discount code"); // 👈 Set inline error
    return;
  }
  applyDiscount(discount);
  alert("Discount applied successfully!");
};


  const handleSubmit = async () => {
     if (!validateForm()) return; 
  if (orders.length === 0) return alert("Cart is empty");

  const shippingAddress = await fetchShippingAddress(form.city, form.state, form.country);
  // Set shipping cost from backend
setShippingCost(shippingAddress.shippingCost || 0);
  if (!shippingAddress) {
    return alert("Shipping address not found for the selected location");
  }

  const orderPayload = {
    cartId: cartId,
    email: form.email,
    firstName: form.firstName,
    lastName: form.lastName,
    address: form.address,
    phoneNumber: form.phoneNumber,
    city: form.city,
    state: form.state,
    country: form.country,
    postalCode: form.postalCode,
    isBillingSameAsShipping: !useDifferentBilling,
    shippingAddressId: shippingAddress.shippingAddressId,
    paymentMethod: paymentMethod,
  };

  // If billing is different → include correct fields
  if (useDifferentBilling) {
    orderPayload.billingFirstName = form.billingFirstName;
    orderPayload.billingLastName = form.billingLastName;
    orderPayload.billingAddress = form.billingAddress;
    orderPayload.billingPhoneNumber = form.billingPhoneNumber;
    orderPayload.billingState = form.billingState;
    orderPayload.billingCity = form.billingCity;
    orderPayload.billingPostalCode = form.billingPostalCode;
  }

 const result = await createOrder(orderPayload);
  console.log("Full response:", result); // Debug: See what you're getting
  console.log("PayfastUrl property:", result.payfastUrl || result.PayfastUrl);
  
if (result.success) {
  const orderId = result.OrderId || result.orderId || (result.data && result.data.orderId);
  if (!orderId) return alert("Order ID not found");

  if (result.PayfastUrl) {
    window.location.href = result.PayfastUrl;
  } else {
    navigate(`/order-summary/${orderId}`);
  }
}


};


  return (
    <div className="order-page">
      {/* Left Box: Form */}
      <div className="order-form">
        <div className="section">
          <h3>Contact</h3>
          <div className="single-line">
            <input type="email" name="email" placeholder="Email" value={form.email} onChange={handleInputChange} />
           
          </div>
             {errors.email && <span className="error-text">{errors.email}</span>}
        </div>

      
       <div className="section">
  <h3>Delivery</h3>

  {/* Country */}
  <div className="single-line">
    <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
      <input
        type="text"
        name="country"
        placeholder="Country"
        value={form.country}
        onChange={handleInputChange}
      />
      {errors.country && <span className="error-text">{errors.country}</span>}
    </div>
  </div>

  {/* First Name + Last Name */}
  <div className="double-line">
    <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
      <input
        type="text"
        name="firstName"
        placeholder="First Name"
        value={form.firstName}
        onChange={handleInputChange}
      />
      {errors.firstName && <span className="error-text">{errors.firstName}</span>}
    </div>

    <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
      <input
        type="text"
        name="lastName"
        placeholder="Last Name"
        value={form.lastName}
        onChange={handleInputChange}
      />
      {errors.lastName && <span className="error-text">{errors.lastName}</span>}
    </div>
  </div>

  {/* Address */}
  <div className="single-line">
    <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
      <input
        type="text"
        name="address"
        placeholder="Address"
        value={form.address}
        onChange={handleInputChange}
      />
      {errors.address && <span className="error-text">{errors.address}</span>}
    </div>
  </div>

  {/* State + City */}
  <div className="double-line">
    <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
      <input
        type="text"
        name="state"
        placeholder="State"
        value={form.state}
        onChange={handleInputChange}
      />
      {errors.state && <span className="error-text">{errors.state}</span>}
    </div>

    <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
      <input
        type="text"
        name="city"
        placeholder="City"
        value={form.city}
        onChange={handleInputChange}
      />
      {errors.city && <span className="error-text">{errors.city}</span>}
    </div>
  </div>

  {/* Postal Code + Phone Number */}
  <div className="double-line">
    <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
      <input
        type="text"
        name="postalCode"
        placeholder="Postal Code"
        value={form.postalCode}
        onChange={handleInputChange}
      />
      {errors.postalCode && <span className="error-text">{errors.postalCode}</span>}
    </div>

    <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
      <input
        type="text"
        name="phoneNumber"
        placeholder="Phone Number"
        value={form.phoneNumber}
        onChange={handleInputChange}
      />
      {errors.phoneNumber && <span className="error-text">{errors.phoneNumber}</span>}
    </div>
  </div>
</div>
      

        <div className="section shipping-cost">
          <h3>Shipping Cost</h3>
          <p>Rs. {shippingCost}</p>
        </div>

        <div className="section">
          <h3>Payment</h3>
         <label style={{ color: "black" }}>
  <input
    type="radio"
    name="payment"
    value="Cash on Delivery"
    checked={paymentMethod === "Cash on Delivery"}
    onChange={() => setPaymentMethod("Cash on Delivery")}
  />{" "}
  Cash on Delivery
</label>
<label style={{ color: "black" }}>
  <input
    type="radio"
    name="payment"
    value="PayFast"
    checked={paymentMethod === "PayFast"}
    onChange={() => setPaymentMethod("PayFast")}
  />{" "}
  PayFast (Debit/Credit)
</label>
{paymentMethod === "PayFast" && (
  <div
    className="payfast-info"
    style={{
      display: "flex",
      alignItems: "center",
      gap: "8px",
      maxWidth: "600px", // set the desired width
      padding: "10px",
      backgroundColor: "#f0f4f8",
      borderRadius: "6px",
      fontSize: "14px",
      lineHeight: "1.5",
    }}
  >
    <FontAwesomeIcon icon={faCreditCard} style={{ fontSize: "18px" }} />
    After clicking “Pay Now”, you will be redirected to PAYFAST (Pay via Debit/Credit/Wallet/Bank Account) to complete your purchase securely.
    {errors.paymentMethod && <span className="error-text">{errors.paymentMethod}</span>}
  </div>
)}


        </div>

        <div className="section">
          <h3>Billing Address</h3>
          <label style={{ color: "black" }}>
            <input type="radio" checked={!useDifferentBilling} onChange={() => setUseDifferentBilling(false)} /> Same as shipping address
          </label>
         <label style={{ color: "black" }}>
            <input type="radio" checked={useDifferentBilling} onChange={() => setUseDifferentBilling(true)} /> Use a different billing address
          </label>
      {useDifferentBilling && (
  <div className="billing-address">

    {/* First Name + Last Name */}
    <div className="double-line">
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <input
          type="text"
          name="billingFirstName"
          placeholder="First Name"
          value={form.billingFirstName || ""}
          onChange={handleInputChange}
        />
        {errors.billingFirstName && <span className="error-text">{errors.billingFirstName}</span>}
      </div>

      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <input
          type="text"
          name="billingLastName"
          placeholder="Last Name"
          value={form.billingLastName || ""}
          onChange={handleInputChange}
        />
        {errors.billingLastName && <span className="error-text">{errors.billingLastName}</span>}
      </div>
    </div>

    {/* Billing Address */}
    <div className="single-line">
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <input
          type="text"
          name="billingAddress"
          placeholder="Billing Address"
          value={form.billingAddress || ""}
          onChange={handleInputChange}
        />
        {errors.billingAddress && <span className="error-text">{errors.billingAddress}</span>}
      </div>
    </div>

    {/* State + City */}
    <div className="double-line">
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <input
          type="text"
          name="billingState"
          placeholder="State"
          value={form.billingState || ""}
          onChange={handleInputChange}
        />
        {errors.billingState && <span className="error-text">{errors.billingState}</span>}
      </div>

      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <input
          type="text"
          name="billingCity"
          placeholder="City"
          value={form.billingCity || ""}
          onChange={handleInputChange}
        />
        {errors.billingCity && <span className="error-text">{errors.billingCity}</span>}
      </div>
    </div>

    {/* Postal Code + Phone Number */}
    <div className="double-line">
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <input
          type="text"
          name="billingPostalCode"
          placeholder="Postal Code"
          value={form.billingPostalCode || ""}
          onChange={handleInputChange}
        />
        {errors.billingPostalCode && <span className="error-text">{errors.billingPostalCode}</span>}
      </div>

      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <input
          type="text"
          name="billingPhoneNumber"
          placeholder="Phone Number"
          value={form.billingPhoneNumber || ""}
          onChange={handleInputChange}
        />
        {errors.billingPhoneNumber && <span className="error-text">{errors.billingPhoneNumber}</span>}
      </div>
    </div>

  </div>
)}

        </div>

     <button className="complete-order-btn" onClick={handleSubmit}>
  {paymentMethod === "PayFast" ? "Pay Now" : "Complete Order"}
</button>

      </div>

      {/* Right Box: Order Summary */}
      <div className="order-summary">
        <h3>Order Summary</h3>
        {orders.length > 0 ? (
          orders.map((order) => (
            <div className="order-item" key={order.cartItemId}>
              <div className="image-wrapper">
                {order.imageUrl && order.imageUrl !== "N/A" ? (
                  <img src={`https://8r0kh9ck-7020.asse.devtunnels.ms${order.imageUrl}`} alt={order.productName} className="product-image" />
                ) : (
                  <div className="no-image">No Image</div>
                )}
                <div className="quantity-badge">{order.quantity}</div>
              </div>
              <div className="item-details">
                <div className="name-price-line">
                  <p className="item-name">{order.productName}</p>
                  <p className="item-price">Rs. {order.subTotal}</p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p>No products in order.</p>
        )}
        
       <div className="summary-totals">
<div className="discount-section" style={{ flexDirection: "column" }}>
  {/* Input + button wrapper */}
 <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
  <div style={{ display: "flex", gap: "12px" }}>
    <input
      type="text"
      placeholder="Discount Code"
      value={form.discountCode || ""}
      onChange={(e) => setForm({ ...form, discountCode: e.target.value })}
    />
    <button onClick={handleApplyDiscount}>Apply</button>
  </div>
  {discountError && (
    <span style={{ color: "red", fontSize: "13px" }}>{discountError}</span>
  )}
</div>


  {/* Applied discounts now below the input field */}
  {appliedDiscounts && appliedDiscounts.length > 0 && (
    <div
      className="applied-discounts"
      style={{
        marginTop: "8px",
        display: "flex",
        gap: "8px",
        flexWrap: "wrap",
      }}
    >
      {appliedDiscounts.map((d) => (
        <div
          key={d.discountId}
          style={{
            display: "inline-flex",
            alignItems: "center",
            padding: "4px 10px",
            backgroundColor: "#ffeb3b",
            color: "#000",
            borderRadius: "12px",
            fontSize: "13px",
            fontWeight: "500",
            boxShadow: "0 1px 2px rgba(0,0,0,0.2)",
          }}
        >
          <span style={{ marginRight: "6px", fontWeight: "bold" }}>{d.discountCode}</span>
          <span>
            {d.discountType === "Fixed" ? `Rs.${d.discountAmount}` : `${d.discountPercentage}%`}
          </span>
          <span
            onClick={() => removeDiscount(d.discountId)}
            style={{ marginLeft: "6px", cursor: "pointer", fontWeight: "bold" }}
          >
            ×
          </span>
        </div>
      ))}
    </div>
  )}
</div>




  <div className="total-line"><span>Subtotal:</span><span>Rs. {subTotal}</span></div>
  <div className="total-line"><span>Shipping:</span><span>Rs. {shippingCost}</span></div>
  <div className="total-line total"><span>Total:</span><span>Rs. {total}</span></div>
</div>
      </div>
    </div>
  );
}
