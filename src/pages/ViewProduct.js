import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import "../style/ViewProduct.css";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";

export default function ViewProduct() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [cartId, setCartId] = useState(null);
  const [addedProducts, setAddedProducts] = useState([]);
  const [subTotal, setSubTotal] = useState(0);
  const [showDescription, setShowDescription] = useState(false);

  const [reviews, setReviews] = useState([]);
  const [reviewSummary, setReviewSummary] = useState(null); // for summary
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [adminName, setAdminName] = useState({ firstName: "", lastName: "" });

useEffect(() => {
  const fetchAdminName = async () => {
    try {
      const response = await api.get("/ReviewReply/admin-name");
      setAdminName(response.data);
    } catch (err) {
      console.error("Error fetching admin name:", err);
    }
  };

  fetchAdminName();
}, []);


  // Fetch Reviews for the specific product
  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const response = await api.get(`/Review/product/${productId}`);
        const sortedReviews = response.data.sort(
          (a, b) => new Date(b.reviewDate) - new Date(a.reviewDate)
        );
        setReviews(sortedReviews);
      } catch (err) {
        console.error("Error fetching reviews:", err);
        toast.error("Failed to fetch reviews!");
      }
    };

    const fetchReviewSummary = async () => {
      try {
        const response = await api.get(`/Review/summary/${productId}`);
        setReviewSummary(response.data);
      } catch (err) {
        console.error("Error fetching review summary:", err);
      }
    };

    fetchReviews();
    fetchReviewSummary();
  }, [productId]);
const starCounts = React.useMemo(() => {
  const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  reviews.forEach(r => {
    const rating = Math.round(r.rating); // ensure integer 1-5
    if (rating >= 1 && rating <= 5) counts[rating]++;
  });
  return counts;
}, [reviews]);

  // Add Review
 const addReview = async () => {
  if (!user) {
    toast.warning("Please login to submit a review!");
    setTimeout(() => navigate("/login"), 1500);
    return;
  }
  if (!reviewComment.trim()) {
    toast.warning("Please enter a comment!");
    return;
  }

  try {
    const today = new Date().toISOString().split("T")[0];
    const newReview = {
      Date: today,
      ProductId: parseInt(productId),
      UserId: user.userId,
      Rating: reviewRating,
      Comments: reviewComment
    };

    const response = await api.post("/Review", [newReview]);
    const addedReview = response.data[0];

    // ✅ Normalize for frontend display
    const normalizedReview = {
      userFullName: `${user.firstName} ${user.lastName}`, // use current logged-in user
      reviewDate: addedReview.ReviewDate || addedReview.reviewDate || today,
      rating: addedReview.Rating ?? reviewRating,
      comments: addedReview.Comments ?? reviewComment,
      replies: addedReview.Replies ?? []
    };

    // Add to top of reviews list
    setReviews(prev => [normalizedReview, ...prev]);

    setReviewComment("");
    setReviewRating(5);
    toast.success("Review added!");

    // Update summary after adding new review
    const summaryResponse = await api.get(`/Review/summary/${productId}`);
    setReviewSummary(summaryResponse.data);

  } catch (err) {
    console.error("Error adding review:", err);
    toast.error("Failed to add review!");
  }
};

  // Fetch Product
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await api.get(`/Cart/product/${productId}`);
        const p = response.data;

        setProduct({
          ...p,
          currentStock: p.currentStock ?? 0,
          sellingPrice: p.sellingPrice ?? 0,
        });

        setQuantity(1);
      } catch (err) {
        console.error("Error fetching product:", err);
        toast.error("Failed to fetch product!");
      }
    };

    fetchProduct();
  }, [productId]);

  const increaseQty = () => setQuantity(q => q + 1);
  const decreaseQty = () => setQuantity(q => (q > 1 ? q - 1 : 1));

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

  // Add to cart
  const addToCart = async () => {
    if (!product) return;
    if (!user) {
      toast.warning("Please login first to add products to cart!");
      setTimeout(() => navigate("/login"), 1500);
      return;
    }

    try {
      const currentCartId = cartId || (await getOrCreateCart());
      if (!currentCartId) return;

      await api.post("/CartItem", [
        {
          cartID: currentCartId,
          productID: product.productId,
          quantity: quantity,
          price: product.sellingPrice,
          total: product.sellingPrice * quantity,
        },
      ]);

      setAddedProducts(prev => [...prev, product.productId]);
      setSubTotal(prev => prev + product.sellingPrice * quantity);
      toast.success(`${product.productName} added to cart!`);
    } catch (error) {
      console.error("Error adding to cart:", error);
      toast.error("Error adding product to cart!");
    }
  };

  const isAdded = (productId) => addedProducts.includes(productId);

  if (!product) return <p className="vp-loading">Loading product...</p>;

  return (
<div className="vp-page-wrapper">
  <div className="vp-card">
    <div className="vp-image-box">
      {product.imageUrl ? (
        <img src={`https://9v75jts3-7020.asse.devtunnels.ms${product.imageUrl}`} alt={product.productName} />
      ) : (
        <div className="vp-no-image">No Image</div>
      )}
    </div>

 <div className="vp-details-box">
  <h2>{product.productName}</h2>

  <div className="vp-price-box">
    {product.discountPercentage > 0 || product.discountAmount > 0 ? (
      <>
        <span className="vp-marked-price">Rs.{product.markedPrice}</span>
        <span className="vp-selling-price">Rs.{product.sellingPrice}</span>
        <span className="vp-discount">
          {product.discountPercentage > 0
            ? `${product.discountPercentage}% OFF`
            : `Rs.${product.discountAmount} OFF`}
        </span>
      </>
    ) : (
      <span className="vp-selling-price">Rs.{product.sellingPrice}</span>
    )}
  </div>

  <div className="vp-quantity-section">
    <p className="vp-quantity-heading">Quantity</p>
    <div className="vp-quantity-box">
      <button onClick={decreaseQty}>-</button>
      <span>{quantity}</span>
      <button onClick={increaseQty}>+</button>
    </div> 
  </div>


<button
  className={`vp-add-btn ${product.currentStock === 0 ? "sold-out" : ""}`}
  onClick={addToCart}
  disabled={product.currentStock === 0 || isAdded(product.productId)}
>
  {product.currentStock === 0
    ? "Sold Out"
    : isAdded(product.productId)
    ? "✔ Added"
    : "Add to Cart"}
</button>

{/* Show running subtotal */}
<div className="vp-subtotal">
  <p>Subtotal: Rs.{subTotal}</p>
</div>


      <p className="vp-back" onClick={() => navigate(-1)}>← Back</p>
    </div>
  </div>

  {/* Description */}
  <div className="vp-description-box">
    <div className="vp-description-header" onClick={() => setShowDescription(!showDescription)}>
      <span>Description</span>
      <span className="vp-toggle-sign">{showDescription ? "−" : "+"}</span>
    </div>
    {showDescription && (
      <div className="vp-description-content">
        {product.productDescription || "No description available."}
      </div>
    )}
  </div>
{/* Customer Reviews Summary */}
{reviewSummary && (
  <div className="cstm-review-summary-box">
    <h3 className="cstm-review-summary-heading">Customer Reviews</h3>
    <div className="cstm-review-summary-content">
      <div className="cstm-review-summary-left">
        <p className="cstm-average-rating">
          {reviewSummary.averageRating} out of 5
        </p>
        <p className="cstm-total-reviews">
          Based on {reviewSummary.totalReviews} review{reviewSummary.totalReviews !== 1 ? "s" : ""}
        </p>
      </div>

    <div className="cstm-review-summary-right">
  {[5, 4, 3, 2, 1].map(star => (
    <div key={star} className="cstm-rating-row">
      <span className="cstm-star-label">{star}</span>
      <span className="cstm-star">{'★'.repeat(star)}</span>
      <span className="cstm-rating-number">{starCounts[star]}</span>
    </div>
  ))}
</div>

    </div>
  </div>
)}



  {/* Reviews */}
  <div className="vp-reviews-box">
    <h3>All Reviews ({reviews.length})</h3>

    {/* Add Review Form */}
    <div className="vp-add-review">
      <div className="vp-rating-stars">
        {[1,2,3,4,5].map(star => (
          <span
            key={star}
            className={`vp-star ${reviewRating >= star ? "filled" : ""}`}
            onClick={() => setReviewRating(star)}
          >★</span>
        ))}
      </div>
      <textarea
        placeholder="Write your review..."
        value={reviewComment}
        onChange={e => setReviewComment(e.target.value)}
      ></textarea>
      <button onClick={addReview}>Submit Review</button>
    </div>

   {/* Existing Reviews */}
{reviews.length === 0 ? (
  <p>No reviews yet. Be the first to review this product!</p>
) : (
  reviews.map((r, idx) => (
    <div key={idx} className="vp-review-item">
      <div className="vp-review-header">
        <strong>{r.userFullName || "User"}</strong>
        <span className="vp-review-date">{r.reviewDate}</span>
      </div>
      <div className="vp-review-stars">
        {[1,2,3,4,5].map(star => (
          <span key={star} className={`vp-star ${r.rating >= star ? "filled" : ""}`}>★</span>
        ))}
      </div>
      <p className="vp-review-comments">{r.comments}</p>

{/* Review Replies */}
{r.replies && r.replies.length > 0 && (
  <div className="vp-review-replies">
    {r.replies.map((rep, ridx) => (
      <div key={ridx} className="vp-review-reply">
        <div className="vp-review-reply-header">
          <span className="vp-admin-with-status">
            <span className="vp-admin-name">{adminName.firstName} {adminName.lastName}</span>
            <span className="vp-reply-status">
              {`(${rep.status} ✔)`} {/* Add tick here */}
            </span>
          </span>
          <span className="vp-review-reply-date">{rep.replyDate}</span>
        </div>
        <p className="vp-review-reply-comment">{rep.replyComment}</p>
      </div>
    ))}
  </div>
)}


    </div>
  ))
)}

  </div>
</div>
  );
}
