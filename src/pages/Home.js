import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import api from "../api/axios";
import TopBar from "../components/TopBar";
import Sidebar from "../components/SideBar";
import "../style/Home.css";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";

export default function Home() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [cartId, setCartId] = useState(null);
  const [addedProducts, setAddedProducts] = useState([]);
  const [subTotal, setSubTotal] = useState(0);
  const [cartOpen, setCartOpen] = useState(false);

  // ✅ Read all filters/search from URL
  const params = new URLSearchParams(location.search);
  const category = params.get("category");
  const brand = params.get("brand");
  const allProducts = params.get("all-products") === "true";
  const searchQuery = params.get("search") || "";

  // Render stars for average rating
  const renderStars = (rating) => {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 !== 0;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);

    return (
      <span className="rating-stars">
        {"★".repeat(fullStars)}
        {halfStar && "☆"}
        {"☆".repeat(emptyStars)}
      </span>
    );
  };

  // Fetch products based on URL filters/search
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);

        let url = "";
        if (searchQuery) {
          url = `/Cart/search-products?search=${encodeURIComponent(searchQuery)}`;
        } else if (category || brand) {
          url = "/Cart/products";
          if (category) url += `?category=${category}`;
          else if (brand) url += `?brand=${brand}`;
        } else if (allProducts) {
          url = "/Cart/all-products";
        } else {
          url = "/Cart/most-sold-product";
        }

        const response = await api.get(url);
        setProducts(response.data);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [category, brand, allProducts, searchQuery, location.search]);

  // Get or create cart
  const getOrCreateCart = async () => {
    if (!user) return null;
    try {
      const response = await api.get("/Cart/user-cart");
      if (response.data && response.data.CartId) {
        setCartId(response.data.CartId);
        return response.data.CartId;
      }

      const createResponse = await api.post("/Cart", [{ subTotal: 0 }]);
      const newCartId = createResponse.data[0].cartId;
      setCartId(newCartId);
      return newCartId;
    } catch (error) {
      console.error("Error getting or creating cart:", error);
      return null;
    }
  };

  // Add product to cart
  const addToCart = async (product) => {
    try {
      if (!user) {
        toast.warning("Please login first to add products to cart!");
        setTimeout(() => navigate("/login"), 1500);
        return;
      }

      const currentCartId = cartId || (await getOrCreateCart());
      if (!currentCartId) return;

      await api.post("/CartItem", [
        {
          cartID: currentCartId,
          productID: product.productId,
          quantity: 1,
          price: product.sellingPrice,
          total: product.sellingPrice,
        },
      ]);

      setAddedProducts((prev) => [...prev, product.productId]);
      setSubTotal((prev) => prev + product.sellingPrice);
      toast.success(`${product.productName} added to cart!`);
      setCartOpen(true);
    } catch (error) {
      console.error("Error adding to cart:", error);
      toast.error("Error adding product to cart!");
    }
  };

  const isAdded = (productId) => addedProducts.includes(productId);

  return (
    <div>
     <TopBar
  cartOpen={cartOpen}
  setCartOpen={setCartOpen}
  subTotal={subTotal}
/>

      <Sidebar />

      <div className="home-container">
        <h2 className="section-heading">
          {searchQuery
            ? `Search Results for "${searchQuery}"`
            : category
            ? `Products in "${category}"`
            : brand
            ? `Products by "${brand}"`
            : allProducts
            ? "All Products"
            : "🔥 Best Sellers"}
        </h2>

        {loading ? (
          <p className="loading-text">Loading products...</p>
        ) : products.length === 0 ? (
          <p className="loading-text">No products found.</p>
        ) : (
          <div className="products-line">
            {products.map((product) => (
              <div key={product.productId} className="product-card">
                {product.imageUrl && product.imageUrl !== "N/A" ? (
                  <img
                    src={`https://9v75jts3-7020.asse.devtunnels.ms/${product.imageUrl}`}
                    alt={product.productName}
                    className="product-image"
                    onClick={() => navigate(`/product/${product.productId}`)}
                    style={{ cursor: "pointer" }}
                  />
                ) : (
                  <div className="no-image">No Image</div>
                )}

                <button
                  className={`add-to-cart-btn ${product.currentStock === 0 ? "sold-out" : ""}`}
                  onClick={() => product.currentStock > 0 && addToCart(product)}
                  disabled={product.currentStock === 0 || isAdded(product.productId)}
                >
                  {product.currentStock === 0
                    ? "Sold Out"
                    : isAdded(product.productId)
                    ? "✔ Added"
                    : "Add to Cart"}
                </button>

                <h4
                  className="product-name"
                  onClick={() => navigate(`/product/${product.productId}`)}
                  style={{ cursor: "pointer" }}
                >
                  {product.productName}
                </h4>

<p className="product-price">
  {product.sellingPrice < product.markedPrice ? (
    <>
      <span
        className="marked-price"
        style={{ textDecoration: "line-through", color: "red", marginRight: "5px" }}
      >
        Rs.{product.markedPrice}
      </span>
      <span className="selling-price"      style={{ color: "black"}}
      >Rs.{product.sellingPrice}</span>

      {/* Show discount badge */}
      {product.discountAmount > 0 || product.discountPercentage > 0 ? (
        <span className="discount-badge">
          {product.discountPercentage > 0
            ? `${product.discountPercentage}% OFF`
            : `Rs.${product.discountAmount} OFF`}
        </span>
      ) : null}
    </>
  ) : (
    <>Rs.{product.sellingPrice}</>
  )}
</p>



                <div
                  className="product-rating"
                  onClick={() => navigate(`/product/${product.productId}`)}
                  style={{ cursor: "pointer", marginTop: "5px" }}
                >
                  {renderStars(product.averageRating)}
                  <span className="rating-value"> {product.averageRating.toFixed(1)}</span>
                  <span className="review-count"> ({product.totalReviews})</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
