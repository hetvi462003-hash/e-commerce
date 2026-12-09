import React, { useState } from "react";
import { useMarketplace } from "../context/MarketplaceContext";
import { ShoppingCart, Heart, Store } from "lucide-react";

export default function ProductCard({ product, onSelectProduct }) {
  const { formatPrice, addToCart, currency } = useMarketplace();
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [addedAnimation, setAddedAnimation] = useState(false);

  const isLowStock = product.stock_count > 0 && product.stock_count <= 5;
  const isOutOfStock = product.stock_count <= 0;

  // Approximate USD display if KYD is primary
  const priceUSD = (product.price * 1.2).toFixed(2);

  const handleAddToCart = (e) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart(product, {}, 1);
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 1200);
  };

  const badgeLabel = product.is_special_offer
    ? "Special Offer"
    : product.featured
    ? "Featured"
    : "New";

  const badgeStyle = product.is_special_offer
    ? { background: "rgba(255, 247, 237, 0.92)", color: "#C2410C" }
    : product.featured
    ? { background: "rgba(240, 253, 250, 0.92)", color: "#0F766E" }
    : { background: "rgba(255, 255, 255, 0.9)", color: "#475569" };

  return (
    <div
      onClick={() => onSelectProduct && onSelectProduct(product)}
      style={{
        background: "#FFFFFF",
        borderRadius: "18px",
        border: "1px solid rgba(15, 23, 42, 0.06)",
        boxShadow: "0 2px 10px rgba(15, 23, 42, 0.03)",
        padding: "0.75rem",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        cursor: "pointer",
        transition: "transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s cubic-bezier(0.22, 1, 0.36, 1)",
        height: "100%",
        boxSizing: "border-box"
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-4px)";
        e.currentTarget.style.boxShadow = "0 14px 30px rgba(15, 23, 42, 0.07)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "0 2px 10px rgba(15, 23, 42, 0.03)";
      }}
    >
      {/* Soft Edge-to-Edge Rounded Product Image */}
      <div
        style={{
          position: "relative",
          aspectRatio: "4 / 3",
          width: "100%",
          background: "#F8FAFC",
          overflow: "hidden",
          borderRadius: "14px"
        }}
      >
        <img
          src={product.images?.[0] || product.image || product.image_url}
          alt={product.title}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
            transition: "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)"
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.04)")}
          onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
        />

        {/* Subtle Floating Badge */}
        <span
          style={{
            position: "absolute",
            top: "10px",
            left: "10px",
            ...badgeStyle,
            backdropFilter: "blur(6px)",
            WebkitBackdropFilter: "blur(6px)",
            fontSize: "0.7rem",
            fontWeight: 700,
            padding: "0.24rem 0.6rem",
            borderRadius: "999px",
            boxShadow: "0 2px 8px rgba(15, 23, 42, 0.06)"
          }}
        >
          {badgeLabel}
        </span>

        {/* Subtle Floating Wishlist Heart */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsWishlisted(!isWishlisted);
          }}
          style={{
            position: "absolute",
            top: "10px",
            right: "10px",
            width: "32px",
            height: "32px",
            borderRadius: "50%",
            background: "rgba(255, 255, 255, 0.9)",
            backdropFilter: "blur(6px)",
            WebkitBackdropFilter: "blur(6px)",
            border: "none",
            cursor: "pointer",
            color: isWishlisted ? "#EF4444" : "#64748B",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 2px 8px rgba(15, 23, 42, 0.08)",
            transition: "transform 0.15s ease"
          }}
          title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart size={15} fill={isWishlisted ? "#EF4444" : "none"} strokeWidth={1.9} />
        </button>
      </div>

      {/* Clean Content Area */}
      <div style={{ padding: "0.8rem 0.3rem 0.2rem", display: "flex", flexDirection: "column", flex: 1 }}>
        {/* Price & Low-stock Indicator */}
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "0.4rem", marginBottom: "0.35rem" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: "0.35rem" }}>
            <span style={{ fontSize: "1.12rem", fontWeight: 800, color: "#0F172A", letterSpacing: "-0.01em" }}>
              {currency === "KYD" ? `CI$${Number(product.price).toFixed(2)}` : formatPrice(product.price)}
            </span>
            {currency === "KYD" && (
              <span style={{ fontSize: "0.74rem", color: "#94A3B8", fontWeight: 500 }}>
                (~${priceUSD})
              </span>
            )}
          </div>
          {isOutOfStock ? (
            <span style={{ fontSize: "0.7rem", color: "#DC2626", fontWeight: 700 }}>Sold Out</span>
          ) : isLowStock ? (
            <span style={{ fontSize: "0.7rem", color: "#D97706", fontWeight: 700 }}>{product.stock_count} left</span>
          ) : null}
        </div>

        {/* Product Title */}
        <h4
          style={{
            fontSize: "0.92rem",
            fontWeight: 600,
            color: "#1E293B",
            lineHeight: 1.4,
            marginBottom: "0.45rem",
            minHeight: "2.8em",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden"
          }}
        >
          {product.title}
        </h4>

        {/* Subtle Store Attribution */}
        {product.vendor_name && (
          <div style={{ fontSize: "0.74rem", color: "#64748B", fontWeight: 500, marginBottom: "0.85rem", display: "flex", alignItems: "center", gap: "0.3rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            <Store size={12} color="#00A896" style={{ flexShrink: 0 }} />
            <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>Sold by {product.vendor_name}</span>
          </div>
        )}

        {/* Soft Add to Cart Pill */}
        <button
          type="button"
          disabled={isOutOfStock}
          onClick={handleAddToCart}
          style={{
            marginTop: "auto",
            width: "100%",
            background: addedAnimation ? "#10B981" : "#ECFDF5",
            color: addedAnimation ? "#FFFFFF" : "#047857",
            border: addedAnimation ? "1px solid #10B981" : "1px solid #D1FAE5",
            borderRadius: "10px",
            padding: "0.58rem 0.85rem",
            fontSize: "0.84rem",
            fontWeight: 700,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.4rem",
            cursor: isOutOfStock ? "not-allowed" : "pointer",
            opacity: isOutOfStock ? 0.45 : 1,
            transition: "all 0.2s ease"
          }}
        >
          <ShoppingCart size={15} />
          <span>{addedAnimation ? "Added to Bag" : "Add to Cart"}</span>
        </button>
      </div>
    </div>
  );
}
