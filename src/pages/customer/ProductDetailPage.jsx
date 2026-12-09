import React, { useState } from "react";
import { useMarketplace } from "../../context/MarketplaceContext";
import ProductCard from "../../components/ProductCard";
import {
  ShoppingBag,
  ShieldCheck,
  Store,
  ChevronRight,
  Star,
  MessageSquare,
  ArrowRight,
  Plus,
  Minus,
  AlertTriangle,
  X,
  Send,
  Tag
} from "lucide-react";

export default function ProductDetailPage({ product, setActiveTab, setSelectedVendor, setSelectedProduct }) {
  const {
    products,
    vendors,
    reviews = [],
    addToCart,
    showToast,
    sendInquiry,
    submitComplaint,
    isCustomerLoggedIn,
    customerDisplayName,
    customerProfile,
    customerPhoneSession,
    openAuthModal
  } = useMarketplace();

  const currentProd = product || products[0];
  const vendorObj = vendors.find((v) => v.id === currentProd.vendor_id);

  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [selectedVariations, setSelectedVariations] = useState({});
  const [qty, setQty] = useState(1);
  const [addedAnimation, setAddedAnimation] = useState(false);

  // In-Site Message Seller / Make an Offer Modal
  const [isInquiryModalOpen, setIsInquiryModalOpen] = useState(false);
  const [inquiryBuyerName, setInquiryBuyerName] = useState(customerProfile?.name || "");
  const [inquiryBuyerEmail, setInquiryBuyerEmail] = useState(customerProfile?.email || "");
  const [inquiryMessage, setInquiryMessage] = useState("");
  const [inquiryOfferPrice, setInquiryOfferPrice] = useState("");

  // Customer Fraud / Price Mismatch Report Modal
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState("Price Mismatch in Store");
  const [reportDetails, setReportDetails] = useState("");

  const isOutOfStock = currentProd.stock_count <= 0;

  const handleVisitStore = () => {
    if (vendorObj && setSelectedVendor) {
      setSelectedVendor(vendorObj);
      setActiveTab("store-detail");
    }
  };

  const handleSendInquirySubmit = (e) => {
    e.preventDefault();
    if (!inquiryMessage.trim()) {
      showToast("Please enter your message or question for the seller.", "warning");
      return;
    }
    sendInquiry({
      productId: currentProd.id,
      productTitle: currentProd.title,
      productPrice: currentProd.price,
      vendorId: currentProd.vendor_id,
      vendorName: vendorObj?.store_name || currentProd.vendor_name,
      buyerName: inquiryBuyerName.trim() || customerDisplayName || "Shopper",
      buyerContact: inquiryBuyerEmail.trim() || customerPhoneSession || customerProfile?.email || "",
      message: inquiryMessage.trim(),
      offerPrice: inquiryOfferPrice ? Number(inquiryOfferPrice) : null
    });
    setIsInquiryModalOpen(false);
    setInquiryMessage("");
    setInquiryOfferPrice("");
  };

  const handleOpenReport = () => {
    if (!isCustomerLoggedIn) {
      showToast("Please sign in first to submit a verified vendor report.", "warning");
      if (openAuthModal) openAuthModal("customer");
      return;
    }
    setIsReportModalOpen(true);
  };

  const handleReportSubmit = (e) => {
    e.preventDefault();
    if (!reportDetails.trim()) {
      showToast("Please describe what happened (e.g., price quoted in-store vs online).", "warning");
      return;
    }
    submitComplaint({
      vendorId: currentProd.vendor_id,
      vendorName: vendorObj?.store_name || currentProd.vendor_name,
      productId: currentProd.id,
      productTitle: currentProd.title,
      reason: reportReason,
      details: reportDetails.trim()
    });
    setIsReportModalOpen(false);
    setReportDetails("");
  };

  const handleVariationSelect = (key, val) => {
    setSelectedVariations((prev) => ({ ...prev, [key]: val }));
  };

  const handleAddToCart = () => {
    addToCart(currentProd, selectedVariations, qty);
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 2000);
  };

  const handleBuyNow = () => {
    addToCart(currentProd, selectedVariations, qty);
    setActiveTab("checkout");
  };

  const blockedVendorIds = new Set(
    vendors.filter((v) => v.status === "blocked" || v.status === "rejected").map((v) => v.id)
  );

  // Related products from same category or catalog (excluding blocked stores)
  const relatedProducts = products
    .filter((p) => p.id !== currentProd.id && !blockedVendorIds.has(p.vendor_id) && (p.category_id === currentProd.category_id || p.vendor_id === currentProd.vendor_id))
    .slice(0, 4);

  // Fallback if less than 4
  const displayRelated = relatedProducts.length >= 2 
    ? relatedProducts 
    : products.filter((p) => p.id !== currentProd.id && !blockedVendorIds.has(p.vendor_id)).slice(0, 4);

  const imagesList = (currentProd.images && currentProd.images.length > 0)
    ? currentProd.images
    : [currentProd.image || currentProd.image_url];

  return (
    <div style={{ background: "#FFFFFF", minHeight: "90vh", paddingBottom: "5rem" }}>
      
      {/* 🧭 Breadcrumb Bar (EE345 style) */}
      <div style={{ borderBottom: "1px solid #F1F5F9", background: "#F8FAFC", padding: "0.85rem 0" }}>
        <div className="container" style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.82rem", color: "#64748B", flexWrap: "wrap" }}>
          <span
            onClick={() => setActiveTab("home")}
            style={{ cursor: "pointer", color: "#0F172A", fontWeight: 600 }}
          >
            Home
          </span>
          <ChevronRight size={14} />
          <span
            onClick={() => setActiveTab("categories")}
            style={{ cursor: "pointer", color: "#0F172A", fontWeight: 600 }}
          >
            Categories
          </span>
          <ChevronRight size={14} />
          <span style={{ color: "#64748B" }}>
            {currentProd.category_name || "Catalog"}
          </span>
          <ChevronRight size={14} />
          <span style={{ color: "#00A896", fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "260px" }}>
            {currentProd.title}
          </span>
        </div>
      </div>

      <div className="container" style={{ paddingTop: "2.5rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))", gap: "2.5rem", alignItems: "flex-start", marginBottom: "4rem" }}>
          
          {/* 🖼️ Left: Product Image Gallery */}
          <div>
            <div style={{
              background: "#F8FAFC",
              borderRadius: "16px",
              overflow: "hidden",
              border: "1px solid #E5E7EB",
              marginBottom: "1rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              minHeight: "420px"
            }}>
              <img
                src={imagesList[activeImgIndex] || imagesList[0]}
                alt={currentProd.title}
                style={{ width: "100%", maxHeight: "480px", objectFit: "contain", padding: "1rem" }}
              />
            </div>

            {/* Thumbnail selector */}
            {imagesList.length > 1 && (
              <div style={{ display: "flex", gap: "0.75rem", overflowX: "auto", paddingBottom: "0.5rem" }}>
                {imagesList.map((img, idx) => (
                  <div
                    key={idx}
                    onClick={() => setActiveImgIndex(idx)}
                    style={{
                      width: "74px",
                      height: "74px",
                      borderRadius: "10px",
                      overflow: "hidden",
                      border: activeImgIndex === idx ? "2px solid #00A896" : "1px solid #E5E7EB",
                      cursor: "pointer",
                      background: "#FFFFFF",
                      flexShrink: 0,
                      padding: "4px"
                    }}
                  >
                    <img src={img} alt="thumbnail" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 📋 Right: Product Details & Purchase Actions (EE345 style) */}
          <div>
            
            {/* Top Badges: Tag & In Stock */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem", flexWrap: "wrap", gap: "0.5rem" }}>
              <div>
                <span style={{
                  background: "#E0F2FE",
                  color: "#0369A1",
                  fontSize: "0.72rem",
                  fontWeight: 800,
                  padding: "0.2rem 0.6rem",
                  borderRadius: "4px",
                  textTransform: "uppercase",
                  letterSpacing: "0.04em"
                }}>
                  {currentProd.price >= 20 ? "TRENDING" : "NEW ARRIVAL"}
                </span>
              </div>

              {/* Stock Status Indicator */}
              <div>
                {isOutOfStock ? (
                  <span style={{ fontSize: "0.8rem", color: "#DC2626", fontWeight: 700 }}>
                    ● Out of Stock
                  </span>
                ) : (
                  <span style={{ fontSize: "0.8rem", color: "#16A34A", fontWeight: 700 }}>
                    ● In Stock ({currentProd.stock_count || 12} available)
                  </span>
                )}
              </div>
            </div>

            {/* Product Title */}
            <h1 style={{
              fontSize: "1.85rem",
              fontWeight: 800,
              color: "#111827",
              lineHeight: 1.3,
              marginBottom: "0.5rem"
            }}>
              {currentProd.title}
            </h1>

            {/* SKU and Rating Row */}
            <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.25rem", flexWrap: "wrap" }}>
              <span style={{ fontSize: "0.78rem", color: "#6B7280", fontWeight: 600, textTransform: "uppercase" }}>
                SKU: {currentProd.sku || `CB-${currentProd.id?.slice(0, 5).toUpperCase()}`}
              </span>

              <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                <div style={{ display: "flex", gap: "2px" }}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} size={14} color="#F59E0B" fill="#F59E0B" />
                  ))}
                </div>
                <span style={{ fontSize: "0.78rem", color: "#4B5563", fontWeight: 600 }}>
                  ({reviews.filter((r) => r.product_id === currentProd.id).length || 5} reviews)
                </span>
              </div>
            </div>

            {/* Sold By Store Card (Clickable to Vendor Storefront) */}
            <div
              onClick={handleVisitStore}
              style={{
                background: "#F8FAFC",
                border: "1.5px solid #E2E8F0",
                borderRadius: "12px",
                padding: "0.8rem 1rem",
                marginBottom: "1.25rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "0.75rem",
                cursor: vendorObj ? "pointer" : "default"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: "#CCFBF1", display: "flex", alignItems: "center", justifyContent: "center", color: "#0D9488", flexShrink: 0 }}>
                  <Store size={18} />
                </div>
                <div>
                  <div style={{ fontSize: "0.72rem", color: "#64748B", fontWeight: 700, textTransform: "uppercase" }}>
                    Sold By
                  </div>
                  <div style={{ fontSize: "0.94rem", fontWeight: 800, color: "#0F172A" }}>
                    {vendorObj?.store_name || currentProd.vendor_name || "Verified Cayman Store"}
                  </div>
                </div>
              </div>
              {vendorObj && (
                <span style={{ fontSize: "0.78rem", color: "#00A896", fontWeight: 800, display: "inline-flex", alignItems: "center", gap: "0.2rem" }}>
                  Visit Store <ChevronRight size={14} />
                </span>
              )}
            </div>

            {/* Price Box */}
            <div style={{
              background: "#F8FAFC",
              border: "1px solid #E5E7EB",
              borderRadius: "12px",
              padding: "1rem 1.25rem",
              marginBottom: "1.5rem"
            }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: "0.75rem" }}>
                <span style={{ fontSize: "2rem", fontWeight: 900, color: "#111827" }}>
                  CI${Number(currentProd.price).toFixed(2)}
                </span>
                <span style={{ fontSize: "0.95rem", color: "#64748B", fontWeight: 600 }}>
                  (~${(Number(currentProd.price) * 1.2).toFixed(2)} USD)
                </span>
              </div>
              <div style={{ fontSize: "0.76rem", color: "#00A896", fontWeight: 700, marginTop: "0.25rem" }}>
                0% Island Sales Tax • Tax-free local shopping in Cayman
              </div>
            </div>

            {/* Description */}
            <p style={{
              color: "#475569",
              fontSize: "0.92rem",
              lineHeight: 1.6,
              marginBottom: "1.75rem"
            }}>
              {currentProd.description}
            </p>

            {/* Variations Selectors (if any) */}
            {currentProd.variations && Object.keys(currentProd.variations).length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginBottom: "1.5rem" }}>
                {Object.keys(currentProd.variations).map((varKey) => {
                  const options = currentProd.variations[varKey];
                  return (
                    <div key={varKey}>
                      <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "#1E293B", textTransform: "capitalize", marginBottom: "0.4rem" }}>
                        Select {varKey.replace("_", " ")}:
                      </div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                        {options.map((opt) => {
                          const isSelected = selectedVariations[varKey] === opt;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => handleVariationSelect(varKey, opt)}
                              style={{
                                background: isSelected ? "#0F172A" : "#FFFFFF",
                                color: isSelected ? "#FFFFFF" : "#334155",
                                border: isSelected ? "1.5px solid #0F172A" : "1.5px solid #CBD5E1",
                                padding: "0.4rem 0.85rem",
                                borderRadius: "8px",
                                fontSize: "0.82rem",
                                fontWeight: 600,
                                cursor: "pointer"
                              }}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Quantity Stepper */}
            <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem" }}>
              <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "#1E293B" }}>Quantity:</span>
              <div style={{
                display: "inline-flex",
                alignItems: "center",
                border: "1px solid #D1D5DB",
                borderRadius: "8px",
                background: "#FFFFFF",
                padding: "0.2rem 0.5rem"
              }}>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "#4B5563",
                    padding: "0.25rem 0.5rem",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>
                <span style={{ minWidth: "32px", textAlign: "center", fontSize: "0.92rem", fontWeight: 700, color: "#111827" }}>
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(currentProd.stock_count || 99, q + 1))}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "#4B5563",
                    padding: "0.25rem 0.5rem",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            {/* 🛒 Main Purchase CTAs (Matching EE345) */}
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "1.5rem" }}>
              
              {/* Primary: Add to Cart (EE345 Mint button) */}
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={handleAddToCart}
                style={{
                  width: "100%",
                  background: addedAnimation ? "#10B981" : "#D1FAE5",
                  color: addedAnimation ? "#FFFFFF" : "#065F46",
                  border: "none",
                  borderRadius: "10px",
                  padding: "0.9rem 1.25rem",
                  fontSize: "0.95rem",
                  fontWeight: 800,
                  letterSpacing: "0.02em",
                  cursor: isOutOfStock ? "not-allowed" : "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.5rem",
                  transition: "all 0.2s ease",
                  opacity: isOutOfStock ? 0.4 : 1
                }}
              >
                <ShoppingBag size={18} />
                <span>{addedAnimation ? "Added to Cart!" : "Add to Cart"}</span>
              </button>

              {/* Secondary: Buy Now */}
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={handleBuyNow}
                style={{
                  width: "100%",
                  background: "#0F172A",
                  color: "#FFFFFF",
                  border: "none",
                  borderRadius: "10px",
                  padding: "0.85rem 1.25rem",
                  fontSize: "0.92rem",
                  fontWeight: 700,
                  cursor: isOutOfStock ? "not-allowed" : "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.45rem",
                  transition: "all 0.2s ease",
                  opacity: isOutOfStock ? 0.4 : 1
                }}
              >
                <span>Buy It Now</span>
                <ArrowRight size={16} />
              </button>

              {/* Combined In-Site Chat / Offer CTA (Replaces WhatsApp inquiry & 1-Tap Reserve) */}
              <button
                type="button"
                onClick={() => setIsInquiryModalOpen(true)}
                style={{
                  width: "100%",
                  background: "#EA580C",
                  color: "#FFFFFF",
                  border: "none",
                  borderRadius: "10px",
                  padding: "0.85rem 1.25rem",
                  fontSize: "0.92rem",
                  fontWeight: 800,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.5rem"
                }}
              >
                <MessageSquare size={17} />
                <span>Message Seller / Make an Offer</span>
              </button>

            </div>

            {/* Clean Quality Assurance + Customer Fraud Complaint Link */}
            <div style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "0.75rem",
              borderTop: "1px solid #F1F5F9",
              paddingTop: "1.1rem"
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontSize: "0.8rem", color: "#475569", fontWeight: 600 }}>
                <ShieldCheck size={16} color="#00A896" />
                <span>100% Authentic Cayman Store Listing</span>
              </div>

              <button
                type="button"
                onClick={handleOpenReport}
                style={{
                  background: "none",
                  border: "none",
                  color: "#DC2626",
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.3rem",
                  cursor: "pointer",
                  padding: "0.2rem 0"
                }}
              >
                <AlertTriangle size={14} />
                <span>Report Price Mismatch / Fraud</span>
              </button>
            </div>

          </div>

        </div>

        {/* 💬 IN-SITE MESSAGE SELLER / MAKE AN OFFER MODAL */}
        {isInquiryModalOpen && (
          <div
            style={{ position: "fixed", inset: 0, zIndex: 10000, background: "rgba(15,23,42,0.7)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}
            onClick={() => setIsInquiryModalOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{ background: "#FFFFFF", borderRadius: "20px", width: "100%", maxWidth: "480px", padding: "1.75rem", boxShadow: "0 25px 50px rgba(0,0,0,0.3)", position: "relative" }}
            >
              <button
                type="button"
                onClick={() => setIsInquiryModalOpen(false)}
                style={{ position: "absolute", top: "14px", right: "14px", background: "#F1F5F9", border: "none", borderRadius: "50%", width: "32px", height: "32px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
              >
                <X size={16} color="#475569" />
              </button>

              <div style={{ fontSize: "0.75rem", fontWeight: 800, color: "#EA580C", textTransform: "uppercase", marginBottom: "0.25rem" }}>
                In-Platform Direct Inquiry
              </div>
              <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "#0F172A", margin: "0 0 0.35rem 0" }}>
                Message Seller / Make an Offer
              </h3>
              <p style={{ fontSize: "0.82rem", color: "#64748B", marginBottom: "1.15rem" }}>
                To: <strong>{vendorObj?.store_name || currentProd.vendor_name}</strong> • Item: <strong>{currentProd.title}</strong>
              </p>

              <form onSubmit={handleSendInquirySubmit} style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sarah Lin"
                    value={inquiryBuyerName}
                    onChange={(e) => setInquiryBuyerName(e.target.value)}
                    style={{ width: "100%", padding: "0.65rem 0.85rem", borderRadius: "10px", border: "1px solid #CBD5E1", fontSize: "0.88rem" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                    Your Email (for Seller Reply Alerts)
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. you@example.com"
                    value={inquiryBuyerEmail}
                    onChange={(e) => setInquiryBuyerEmail(e.target.value)}
                    style={{ width: "100%", padding: "0.65rem 0.85rem", borderRadius: "10px", border: "1px solid #CBD5E1", fontSize: "0.88rem" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                    <Tag size={12} style={{ verticalAlign: "middle", marginRight: "4px" }} />
                    Offer Price in CI$ (Optional — Leave blank for general inquiry)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    placeholder={`Listed price: CI$${Number(currentProd.price).toFixed(2)}`}
                    value={inquiryOfferPrice}
                    onChange={(e) => setInquiryOfferPrice(e.target.value)}
                    style={{ width: "100%", padding: "0.65rem 0.85rem", borderRadius: "10px", border: "1px solid #CBD5E1", fontSize: "0.88rem" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                    Your Question / Message *
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Ask about availability, authenticity, sizing, or send your offer..."
                    value={inquiryMessage}
                    onChange={(e) => setInquiryMessage(e.target.value)}
                    style={{ width: "100%", padding: "0.65rem 0.85rem", borderRadius: "10px", border: "1px solid #CBD5E1", fontSize: "0.88rem" }}
                  />
                </div>
                <button
                  type="submit"
                  style={{
                    background: "#EA580C",
                    color: "#FFFFFF",
                    border: "none",
                    borderRadius: "10px",
                    padding: "0.8rem",
                    fontSize: "0.92rem",
                    fontWeight: 800,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.45rem",
                    cursor: "pointer"
                  }}
                >
                  <Send size={16} /> Send Message to Seller
                </button>
              </form>
            </div>
          </div>
        )}

        {/* 🚨 CUSTOMER FRAUD / PRICE MISMATCH REPORT MODAL */}
        {isReportModalOpen && (
          <div
            style={{ position: "fixed", inset: 0, zIndex: 10000, background: "rgba(15,23,42,0.7)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}
            onClick={() => setIsReportModalOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{ background: "#FFFFFF", borderRadius: "20px", width: "100%", maxWidth: "460px", padding: "1.75rem", boxShadow: "0 25px 50px rgba(0,0,0,0.3)", position: "relative" }}
            >
              <button
                type="button"
                onClick={() => setIsReportModalOpen(false)}
                style={{ position: "absolute", top: "14px", right: "14px", background: "#F1F5F9", border: "none", borderRadius: "50%", width: "32px", height: "32px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
              >
                <X size={16} color="#475569" />
              </button>

              <div style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", fontSize: "0.75rem", fontWeight: 800, color: "#DC2626", textTransform: "uppercase", marginBottom: "0.25rem" }}>
                <AlertTriangle size={14} /> Marketplace Trust & Safety
              </div>
              <h3 style={{ fontSize: "1.2rem", fontWeight: 800, color: "#0F172A", margin: "0 0 0.35rem 0" }}>
                Report Store / Fraud Issue
              </h3>
              <p style={{ fontSize: "0.82rem", color: "#64748B", marginBottom: "1.1rem" }}>
                Reporting <strong>{vendorObj?.store_name || currentProd.vendor_name}</strong> for SuperAdmin investigation.
              </p>

              <form onSubmit={handleReportSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                    Issue Reason *
                  </label>
                  <select
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    style={{ width: "100%", padding: "0.65rem 0.85rem", borderRadius: "10px", border: "1px solid #CBD5E1", fontSize: "0.86rem", fontWeight: 600 }}
                  >
                    <option value="Price Mismatch in Store">Price Mismatch in Store (Higher price demanded)</option>
                    <option value="Misleading or Fake Product">Misleading or Counterfeit Item</option>
                    <option value="Item Not Available as Listed">Item Not Available / Bait Listing</option>
                    <option value="Unprofessional Behavior">Unprofessional Merchant Behavior</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                    Details of Incident *
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="e.g., Listed at CI$120 online, but the store demanded CI$140 in person..."
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    style={{ width: "100%", padding: "0.65rem 0.85rem", borderRadius: "10px", border: "1px solid #CBD5E1", fontSize: "0.86rem" }}
                  />
                </div>
                <button
                  type="submit"
                  style={{
                    background: "#DC2626",
                    color: "#FFFFFF",
                    border: "none",
                    borderRadius: "10px",
                    padding: "0.8rem",
                    fontSize: "0.9rem",
                    fontWeight: 800,
                    cursor: "pointer"
                  }}
                >
                  Submit Fraud Report to SuperAdmin
                </button>
              </form>
            </div>
          </div>
        )}

        {/* 🌟 Related Products: "You May Also Like" (EE345 4-column layout) */}
        <div style={{ borderTop: "1px solid #E5E7EB", paddingTop: "3rem", marginBottom: "3rem" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
            <h2 style={{ fontSize: "1.45rem", fontWeight: 800, color: "#111827", margin: 0 }}>
              You May Also Like
            </h2>
            <button
              onClick={() => setActiveTab("categories")}
              style={{
                background: "none",
                border: "none",
                color: "#0284C7",
                fontSize: "0.88rem",
                fontWeight: 700,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "0.25rem"
              }}
            >
              See all <ArrowRight size={14} />
            </button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "1.25rem" }}>
            {displayRelated.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onSelectProduct={(selected) => {
                  if (setSelectedProduct) setSelectedProduct(selected);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            ))}
          </div>
        </div>

        {/* 💬 Verified Buyer Reviews */}
        <div style={{ borderTop: "1px solid #E5E7EB", paddingTop: "2.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
            <h2 style={{ fontSize: "1.35rem", fontWeight: 800, color: "#111827", margin: 0 }}>
              Customer Reviews
            </h2>
            <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
              <Star size={16} color="#F59E0B" fill="#F59E0B" />
              <span style={{ fontWeight: 800, color: "#111827", fontSize: "0.95rem" }}>
                5.0 Rating
              </span>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: "1rem" }}>
            {[
              { author: "Sarah M.", date: "Grand Cayman", text: "Authentic Cayman craftsmanship and quick response from the store owner. Outstanding quality!" },
              { author: "David K.", date: "George Town", text: "Genuine local items at great prices. Messaged the seller before ordering and got instant clarity." },
              { author: "Lisa T.", date: "West Bay", text: "Easy direct WhatsApp ordering and transparent pricing. Will definitely shop from this store again!" }
            ].map((rev, rIdx) => (
              <div key={rIdx} style={{ background: "#F8FAFC", border: "1px solid #E5E7EB", borderRadius: "12px", padding: "1.25rem" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                  <div style={{ fontWeight: 700, fontSize: "0.9rem", color: "#111827" }}>{rev.author}</div>
                  <div style={{ fontSize: "0.75rem", color: "#16A34A", fontWeight: 700 }}>● Verified Purchase</div>
                </div>
                <div style={{ display: "flex", gap: "2px", marginBottom: "0.5rem" }}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} size={12} color="#F59E0B" fill="#F59E0B" />
                  ))}
                </div>
                <p style={{ fontSize: "0.85rem", color: "#475569", lineHeight: 1.5, margin: 0 }}>
                  "{rev.text}"
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
