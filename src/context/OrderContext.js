import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useAuth } from "./AuthContext";

const OrderContext = createContext();

export const useOrder = () => useContext(OrderContext);

export const OrderProvider = ({ children }) => {
  const { api, isAuthenticated } = useAuth(); 
  const [orders, setOrders] = useState([]);
  const [subTotal, setSubTotal] = useState(0);
const [cartId, setCartId] = useState(0);
const [availableDiscounts, setAvailableDiscounts] = useState([]);
  const [appliedDiscounts, setAppliedDiscounts] = useState([]); // OrderDiscountCoupon list
const fetchDiscounts = useCallback(async () => {
  if (!isAuthenticated) return; // ✅ Only fetch if authenticated
  try {
    const response = await api.get("/Discount");
    const activeDiscounts = response.data.filter(d => d.status === "Active");
    setAvailableDiscounts(activeDiscounts);
  } catch (error) {
    console.error("Failed to fetch discounts:", error);
  }
}, [api, isAuthenticated]); // ✅ Added isAuthenticated dependency

  // Apply discount locally
const applyDiscount = (discount) => {
  if (!appliedDiscounts.find(d => d.discountId === discount.discountId)) {
    setAppliedDiscounts([...appliedDiscounts, discount]);
  }
};
const removeDiscount = (discountId) => {
  setAppliedDiscounts((prev) => prev.filter(d => d.discountId !== discountId));
};
const [currentOrder, setCurrentOrder] = useState(null); // store a single order

// Fetch single order by ID
const fetchOrderById = useCallback(async (orderId) => {
  if (!isAuthenticated) return null;
  try {
    const response = await api.get(`/Order/${orderId}`);
    setCurrentOrder(response.data);
    return response.data; // ✅ return fetched order
  } catch (error) {
    console.error("Failed to fetch order:", error);
    return null;
  }
}, [api, isAuthenticated]);

    // Calculate total with applied discounts
const calculateTotal = (baseTotal, shippingCost) => {
  let total = baseTotal + shippingCost;

  appliedDiscounts.forEach(discount => {
    if (!discount || !discount.discountType) return; // skip invalid discount

    const type = discount.discountType.toLowerCase();
    if (type === "fixed") {
      total -= discount.discountAmount || 0;
    } else if (type === "percentage") {
      total -= total * ((discount.discountPercentage || 0) / 100);
    }
  });

  return total < 0 ? 0 : total;
};

  // Fetch user cart
  const fetchOrders = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      const response = await api.get("/Cart/user-cart");
      const cartItems = response.data.cartItems || [];
      setOrders(cartItems);
      setSubTotal(response.data.subTotal || 0);
         setCartId(response.data.cartId || 0); // ✅ store cartId
    } catch (error) {
      console.error("Failed to fetch cart:", error);
    }
  }, [api, isAuthenticated]);

  // Clear orders locally
  const clearOrders = () => {
    setOrders([]);
    setSubTotal(0);
    setAppliedDiscounts([]);

  };

  // Create order API call
  const createOrder = async (orderData) => {
    if (!isAuthenticated) return { success: false, message: "Not authenticated" };
    try {
      const response = await api.post("/Order", orderData);
        if (appliedDiscounts.length > 0) {
        const orderDiscountPayload = appliedDiscounts.map(d => ({
          orderId: response.data.orderId,
          discountId: d.discountId
        }));
        await api.post("/OrderDiscountCoupon", orderDiscountPayload);
      }

      await fetchOrders(); // refresh cart after order
      setAppliedDiscounts([]);
      return { success: true, data: response.data };
    } catch (error) {
      console.error("Failed to create order:", error);
      return { success: false, message: error.response?.data || error.message };
    }
  };
// Get shipping address by city/state/country
const fetchShippingAddress = async (city, state, country) => {
  try {
    const response = await api.get("/ShippingAddress/GetShippingAddress", {
      params: { city, state, country }
    });
    return response.data || null; // should return { shippingAddressId, shippingCost, ... }
  } catch (error) {
    console.error("Failed to fetch shipping address:", error);
    return null;
  }
};

  useEffect(() => {
    fetchOrders();
    fetchDiscounts();
  }, [fetchOrders, fetchDiscounts]);

  return (
    <OrderContext.Provider value={{ 
         orders,
      subTotal,
      cartId,
      availableDiscounts,
      appliedDiscounts,
applyDiscount,
      fetchOrders,
      clearOrders,
      createOrder,
  removeDiscount,
      calculateTotal,
      fetchShippingAddress,
        fetchOrderById, 
          currentOrder 

           }}>
      {children}
    </OrderContext.Provider>
  );
};
