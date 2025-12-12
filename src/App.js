import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import {OrderProvider} from "./context/OrderContext";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Home from "./pages/Home";
import Cart from "./pages/Cart";
import Order from "./pages/Order";

import ViewCart from "./pages/ViewCart";
import OrderSummary from "./pages/OrderSummary";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ViewProduct from "./pages/ViewProduct";

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <OrderProvider>
          {/* 👇 Toast Popup works everywhere */}
          <ToastContainer position="top-center" autoClose={2500} />

          <Routes>
            {/* Auth pages (no sidebar/topbar) */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected pages (with sidebar/topbar) */}
            <Route
              path="/"
              element={
                <Layout>
                  <Home />
                </Layout>
              }
            />
            <Route
              path="/home"
              element={
                <Layout>
                  <Home />
                </Layout>
              }
            />
            <Route
              path="/cart"
              element={
                <Layout>
                  <Cart />
                </Layout>
              }
            />
             <Route
              path="/order"
              element={
                <Layout>
                  <Order/>
                </Layout>
              }
            />
              <Route
              path="/order-summary/:orderId" 
              element={
                <Layout>
                  <OrderSummary/>
                </Layout>
              }
            />
             <Route path="/view-cart" 
             element={<ViewCart />} />
              <Route path="/product/:productId" element={<ViewProduct />} />
          </Routes>
           
           </OrderProvider>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

// Layout wrapper for authenticated pages
function Layout({ children }) {
  return (
    <div>
   
      <div style={{ display: "flex" }}>
       
        {/* Leave space for sidebar */}
        <div style={{ marginLeft: "240px", padding: "20px", width: "100%" }}>
          {children}
        </div>
      </div>
    </div>
  );
}

export default App;