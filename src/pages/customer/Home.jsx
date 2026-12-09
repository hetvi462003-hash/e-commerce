import React, { useState, useEffect } from "react";
import { useMarketplace } from "../../context/MarketplaceContext";
import ProductCard from "../../components/ProductCard";
import StoreCard from "../../components/StoreCard";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  X,
  ShoppingCart,
  Store,
  HelpCircle,
  CheckCircle2,
  MessageSquare,
  Gem,
  Watch,
  Laptop
} from "lucide-react";

const HERO_SLIDES = [
  {
    src: "/cayman_promo_hero_banner.jpg",
    alt: "Grand Cayman Online Shopping Marketplace"
  },
  {
    src: "/cayman_market_promenade.jpg",
    alt: "Explore Authentic Local Grand Cayman Stores"
  },
  {
    src: "/cayman_luxury_hero.jpg",
    alt: "Island Crafts, Rum Treats & Duty-Free Finds"
  }
];

export default function Home({ setActiveTab, setSelectedProduct, setSelectedCategory, setSelectedVendor }) {
  const {
    products,
    categories,
    vendors,
    formatPrice,
    addToCart,
    currency,
    showSpecialOffers
  } = useMarketplace();

  const [currentSlide, setCurrentSlide] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  // Auto-advance hero banner slider every 5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // Exclude blocked/rejected stores and their listings
  const blockedVendorIds = new Set(
    vendors.filter((v) => v.status === "blocked" || v.status === "rejected").map((v) => v.id)
  );
  const activeVendors = vendors.filter((v) => v.status === "active");
  const activeProducts = products.filter((p) => !blockedVendorIds.has(p.vendor_id));

  // New Arrivals (Compact default list of 4 recent items)
  const newArrivals = activeProducts.slice(0, 4);

  // Special Offers (Only shown when Admin showSpecialOffers switch is ON)
  const specialOffers = activeProducts.filter((p) => p.price >= 20).slice(0, 4);

  // Featured Category Highlights (Clean 3-card row matching reference site)
  const browseHighlightCategories = [
    {
      cat: categories.find((c) => c.id === "cat-1") || categories[0],
      subtitle: "Authentic Caymanite jewelry, palm art & local goods.",
      icon: <Gem size={22} color="#EA580C" />,
      bg: "#FFF7ED"
    },
    {
      cat: categories.find((c) => c.id === "cat-4") || categories[3],
      subtitle: "Blue Larimar necklaces, timepieces & island luxury.",
      icon: <Watch size={22} color="#00A896" />,
      bg: "#F0FDFA"
    },
    {
      cat: categories.find((c) => c.id === "cat-7") || categories[6],
      subtitle: "Travel power banks, audio gear & island essentials.",
      icon: <Laptop size={22} color="#2563EB" />,
      bg: "#EFF6FF"
    }
  ].filter((item) => item.cat);

  return (
    <div style={{ background: "#FFFFFF", minHeight: "100vh", paddingBottom: "2.5rem" }}>

      {/* 1. MULTI-BANNER HERO SLIDER (Recommended Banner Size: 1440 x 460 px) */}
      <section style={{ paddingTop: "1.25rem", marginBottom: "2.25rem" }}>
        <div className="container">
          <div
            style={{
              position: "relative",
              borderRadius: "20px",
              overflow: "hidden",
              boxShadow: "0 4px 20px rgba(0, 0, 0, 0.06)",
              border: "1px solid #F1F5F9",
              background: "#0F172A"
            }}
          >
            <img
              src={HERO_SLIDES[currentSlide].src}
              alt={HERO_SLIDES[currentSlide].alt}
              style={{
                width: "100%",
                height: "clamp(210px, 34vw, 440px)",
                objectFit: "cover",
                display: "block",
                transition: "opacity 0.4s ease"
              }}
            />

            {/* Slider Left/Right Arrows */}
            <button
              type="button"
              onClick={() => setCurrentSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
              style={{
                position: "absolute",
                left: "14px",
                top: "50%",
                transform: "translateY(-50%)",
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                background: "rgba(255, 255, 255, 0.88)",
                color: "#0F172A",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                cursor: "pointer"
              }}
              aria-label="Previous banner"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
              style={{
                position: "absolute",
                right: "14px",
                top: "50%",
                transform: "translateY(-50%)",
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                background: "rgba(255, 255, 255, 0.88)",
                color: "#0F172A",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                cursor: "pointer"
              }}
              aria-label="Next banner"
            >
              <ChevronRight size={18} />
            </button>

            {/* Interactive Slider Dots */}
            <div
              style={{
                position: "absolute",
                bottom: "14px",
                left: "50%",
                transform: "translateX(-50%)",
                display: "flex",
                alignItems: "center",
                gap: "0.45rem",
                background: "rgba(255, 255, 255, 0.85)",
                padding: "0.3rem 0.75rem",
                borderRadius: "999px",
                backdropFilter: "blur(4px)"
              }}
            >
              {HERO_SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentSlide(idx)}
                  style={{
                    width: currentSlide === idx ? "18px" : "7px",
                    height: "7px",
                    borderRadius: "999px",
                    background: currentSlide === idx ? "#0F172A" : "#CBD5E1",
                    border: "none",
                    padding: 0,
                    cursor: "pointer",
                    transition: "all 0.25s ease"
                  }}
                  aria-label={`Slide ${idx + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. SHOP BY CATEGORY (Larger, well-proportioned Category Cards; "All Products" removed) */}
      <section id="categories-section" className="container" style={{ marginBottom: "2.75rem" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem" }}>
          <h2 style={{ fontSize: "1.55rem", color: "#111827", fontWeight: 800, margin: 0 }}>
            Shop by Category
          </h2>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 175px), 1fr))", gap: "1.25rem" }}>
          {categories.map((cat) => (
            <div
              key={cat.id}
              onClick={() => {
                if (setSelectedCategory) setSelectedCategory(cat.id);
                setActiveTab("categories");
              }}
              style={{
                background: "#FFFFFF",
                borderRadius: "18px",
                border: "1px solid #E5E7EB",
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
                padding: "1rem",
                textAlign: "center",
                cursor: "pointer",
                transition: "transform 0.2s ease, box-shadow 0.2s ease"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.boxShadow = "0 10px 22px rgba(0, 0, 0, 0.08)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 2px 8px rgba(0, 0, 0, 0.04)";
              }}
            >
              <div
                style={{
                  height: "145px",
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "0.85rem",
                  overflow: "hidden",
                  borderRadius: "12px",
                  background: "#F8FAFC"
                }}
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block"
                  }}
                />
              </div>
              <div style={{ fontWeight: 700, fontSize: "0.94rem", color: "#111827" }}>
                {cat.name}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. NEW ARRIVALS (Compact recent additions; "Cayman's Choice" removed) */}
      <section id="new-arrivals-section" className="container" style={{ marginBottom: "2.75rem" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem" }}>
          <h2 style={{ fontSize: "1.55rem", color: "#111827", fontWeight: 800, margin: 0 }}>
            New Arrivals
          </h2>

          <button
            onClick={() => {
              if (setSelectedCategory) setSelectedCategory(categories[0]?.id || "cat-1");
              setActiveTab("categories");
            }}
            style={{
              background: "none",
              border: "none",
              color: "#0284C7",
              fontSize: "0.9rem",
              fontWeight: 700,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "0.25rem"
            }}
          >
            Browse categories <ArrowRight size={14} />
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 260px), 1fr))", gap: "1.35rem" }}>
          {newArrivals.map((prod) => (
            <ProductCard
              key={prod.id}
              product={prod}
              onSelectProduct={(p) => setQuickViewProduct(p)}
            />
          ))}
        </div>
      </section>

      {/* 4. SPECIAL OFFERS (Controlled by SuperAdmin ON/OFF Switch) */}
      {showSpecialOffers && (
        <section id="special-offers-section" className="container" style={{ marginBottom: "3rem" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem" }}>
            <h2 style={{ fontSize: "1.55rem", color: "#111827", fontWeight: 800, margin: 0 }}>
              Special Offers & Deals
            </h2>

            <button
              onClick={() => {
                if (setSelectedCategory) setSelectedCategory(categories[0]?.id || "cat-1");
                setActiveTab("categories");
              }}
              style={{
                background: "none",
                border: "none",
                color: "#EA580C",
                fontSize: "0.9rem",
                fontWeight: 700,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "0.25rem"
              }}
            >
              Explore deals <ArrowRight size={14} />
            </button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 260px), 1fr))", gap: "1.35rem" }}>
            {specialOffers.map((prod) => (
              <ProductCard
                key={prod.id}
                product={prod}
                onSelectProduct={(p) => setQuickViewProduct(p)}
              />
            ))}
          </div>
        </section>
      )}

      {/* 5. TRUSTED LOCAL STORES (Matching Reference Store Section) */}
      <section className="container" style={{ marginBottom: "3rem" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem" }}>
          <div>
            <div style={{ fontSize: "0.75rem", fontWeight: 800, color: "#00A896", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Verified Merchants
            </div>
            <h2 style={{ fontSize: "1.55rem", color: "#111827", fontWeight: 800, margin: 0 }}>
              Trusted Local Stores
            </h2>
          </div>

          <button
            onClick={() => setActiveTab("stores")}
            style={{
              background: "none",
              border: "none",
              color: "#0284C7",
              fontSize: "0.9rem",
              fontWeight: 700,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "0.25rem"
            }}
          >
            All stores <ArrowRight size={14} />
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 290px), 1fr))", gap: "1.5rem" }}>
          {activeVendors.slice(0, 3).map((v) => (
            <StoreCard
              key={v.id}
              vendor={v}
              onVisitStore={(selected) => {
                if (setSelectedVendor) setSelectedVendor(selected);
                setActiveTab("store-detail");
              }}
            />
          ))}
        </div>
      </section>

      {/* 6. BROWSE BY CATEGORY HIGHLIGHTS (Clean Cards matching Reference Site) */}
      <section className="container" style={{ marginBottom: "3rem" }}>
        <div style={{ marginBottom: "1.25rem" }}>
          <div style={{ fontSize: "0.75rem", fontWeight: 800, color: "#EA580C", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Explore
          </div>
          <h2 style={{ fontSize: "1.55rem", color: "#111827", fontWeight: 800, margin: 0 }}>
            Browse by Category
          </h2>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: "1.25rem" }}>
          {browseHighlightCategories.map(({ cat, subtitle, icon, bg }) => (
            <div
              key={cat.id}
              style={{
                background: "#FFFFFF",
                borderRadius: "18px",
                border: "1.5px solid #E2E8F0",
                padding: "1.5rem",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "1rem",
                boxShadow: "0 2px 10px rgba(0,0,0,0.03)"
              }}
            >
              <div>
                <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: bg, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "0.85rem" }}>
                  {icon}
                </div>
                <h3 style={{ fontSize: "1.18rem", fontWeight: 800, color: "#0F172A", marginBottom: "0.35rem" }}>
                  {cat.name}
                </h3>
                <p style={{ fontSize: "0.86rem", color: "#64748B", margin: 0 }}>
                  {subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (setSelectedCategory) setSelectedCategory(cat.id);
                  setActiveTab("categories");
                }}
                style={{
                  background: "#EA580C",
                  color: "#FFFFFF",
                  padding: "0.55rem 1rem",
                  borderRadius: "10px",
                  fontWeight: 700,
                  fontSize: "0.84rem",
                  border: "none",
                  cursor: "pointer",
                  alignSelf: "flex-start"
                }}
              >
                Explore {cat.name}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 7. WHY SHOP WITH US (Short Bullet Pointers Only; Pickup/Delivery, 1-Tap Reserve, WhatsApp Live & Dark Banner Removed) */}
      <section style={{ padding: "2.75rem 0", background: "#F8FAFC", borderTop: "1px solid #E2E8F0", borderBottom: "1px solid #E2E8F0", marginBottom: "3rem" }}>
        <div className="container">
          <div style={{ marginBottom: "1.5rem" }}>
            <h2 style={{ fontSize: "1.65rem", color: "#0F172A", fontWeight: 900, margin: 0 }}>
              Why Shop With Us
            </h2>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))", gap: "1rem" }}>
            {[
              {
                icon: <Store size={20} color="#0D9488" />,
                bg: "#CCFBF1",
                title: "Shop Local Stores",
                point: "Verified Grand Cayman boutiques & businesses"
              },
              {
                icon: <ShieldCheck size={20} color="#16A34A" />,
                bg: "#DCFCE7",
                title: "Quality Products",
                point: "100% genuine local goods & luxury items"
              },
              {
                icon: <MessageSquare size={20} color="#EA580C" />,
                bg: "#FFEDD5",
                title: "Message Seller Directly",
                point: "Ask questions or make offers before ordering"
              },
              {
                icon: <HelpCircle size={20} color="#2563EB" />,
                bg: "#DBEAFE",
                title: "Dedicated Support",
                point: "Local customer assistance & vendor oversight"
              }
            ].map((item, idx) => (
              <div
                key={idx}
                style={{
                  background: "#FFFFFF",
                  borderRadius: "14px",
                  border: "1px solid #E2E8F0",
                  padding: "1.15rem",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "0.85rem"
                }}
              >
                <div style={{ width: "40px", height: "40px", borderRadius: "10px", background: item.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  {item.icon}
                </div>
                <div>
                  <div style={{ fontSize: "0.98rem", fontWeight: 800, color: "#0F172A", marginBottom: "0.2rem" }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: "0.82rem", color: "#64748B", lineHeight: 1.4, display: "flex", alignItems: "center", gap: "0.3rem" }}>
                    <CheckCircle2 size={13} color="#00A896" style={{ flexShrink: 0 }} />
                    <span>{item.point}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. KEEP UP WITH CAYMAN MARKETPLACE (Email Newsletter Only; Follow WhatsApp Button Removed) */}
      <section className="container" style={{ marginBottom: "2.5rem" }}>
        <div style={{ maxWidth: "580px", margin: "0 auto", textAlign: "center" }}>
          <h2 style={{ fontSize: "1.55rem", fontWeight: 800, color: "#111827", marginBottom: "0.45rem" }}>
            Keep up with Cayman Marketplace
          </h2>
          <p style={{ color: "#6B7280", fontSize: "0.92rem", marginBottom: "1.5rem" }}>
            Get new store openings and exclusive island offers in your inbox.
          </p>

          {newsletterSubscribed ? (
            <div style={{ background: "#D1FAE5", color: "#065F46", padding: "0.85rem", borderRadius: "8px", fontWeight: 700 }}>
              ✓ Thank you for subscribing to Cayman Marketplace updates!
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (newsletterEmail) setNewsletterSubscribed(true);
              }}
              style={{ display: "flex", gap: "0.5rem", justifyContent: "center" }}
            >
              <input
                type="email"
                required
                placeholder="Enter your email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                style={{
                  flex: 1,
                  maxWidth: "360px",
                  padding: "0.65rem 1rem",
                  borderRadius: "8px",
                  border: "1px solid #D1D5DB",
                  fontSize: "0.9rem",
                  outline: "none"
                }}
              />
              <button
                type="submit"
                style={{
                  background: "#0F172A",
                  color: "#FFFFFF",
                  border: "none",
                  borderRadius: "8px",
                  padding: "0.65rem 1.25rem",
                  fontSize: "0.9rem",
                  fontWeight: 700,
                  cursor: "pointer"
                }}
              >
                Subscribe
              </button>
            </form>
          )}
        </div>
      </section>

      {/* PRODUCT QUICK-VIEW MODAL */}
      {quickViewProduct && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 10000,
            background: "rgba(0, 0, 0, 0.6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1.5rem"
          }}
          onClick={() => setQuickViewProduct(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#FFFFFF",
              borderRadius: "20px",
              maxWidth: "680px",
              width: "100%",
              overflow: "hidden",
              boxShadow: "0 20px 50px rgba(0, 0, 0, 0.2)",
              border: "1px solid #E5E7EB",
              position: "relative"
            }}
          >
            <button
              onClick={() => setQuickViewProduct(null)}
              style={{
                position: "absolute",
                top: "14px",
                right: "14px",
                background: "#F3F4F6",
                border: "none",
                borderRadius: "50%",
                width: "32px",
                height: "32px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#4B5563",
                cursor: "pointer",
                zIndex: 10
              }}
            >
              <X size={16} />
            </button>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))" }}>
              <div style={{ height: "320px", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}>
                <img
                  src={quickViewProduct.images[0]}
                  alt={quickViewProduct.title}
                  style={{ maxHeight: "100%", maxWidth: "100%", objectFit: "contain" }}
                />
              </div>

              <div style={{ padding: "1.75rem", display: "flex", flexDirection: "column" }}>
                <div style={{ fontSize: "0.78rem", color: "#0284C7", fontWeight: 700, textTransform: "uppercase", marginBottom: "0.3rem" }}>
                  {quickViewProduct.category_name || "Marketplace Item"}
                </div>
                <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "#111827", marginBottom: "0.35rem" }}>
                  {quickViewProduct.title}
                </h3>
                {quickViewProduct.vendor_name && (
                  <div style={{ fontSize: "0.82rem", color: "#00A896", fontWeight: 700, marginBottom: "0.55rem" }}>
                    Sold by: {quickViewProduct.vendor_name}
                  </div>
                )}
                <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "#111827", marginBottom: "0.75rem" }}>
                  {currency === "KYD" ? `CI$${Number(quickViewProduct.price).toFixed(2)}` : formatPrice(quickViewProduct.price)}
                </div>
                <p style={{ color: "#4B5563", fontSize: "0.85rem", lineHeight: 1.5, marginBottom: "1.5rem" }}>
                  {quickViewProduct.description}
                </p>

                <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "0.55rem" }}>
                  <button
                    onClick={() => {
                      addToCart(quickViewProduct, {}, 1);
                      setQuickViewProduct(null);
                    }}
                    style={{
                      width: "100%",
                      background: "#D1FAE5",
                      color: "#065F46",
                      border: "none",
                      borderRadius: "8px",
                      padding: "0.75rem 1rem",
                      fontSize: "0.9rem",
                      fontWeight: 700,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "0.5rem",
                      cursor: "pointer"
                    }}
                  >
                    <ShoppingCart size={18} /> Add to Cart
                  </button>
                  <button
                    onClick={() => {
                      setSelectedProduct(quickViewProduct);
                      setQuickViewProduct(null);
                      setActiveTab("product-detail");
                    }}
                    style={{
                      width: "100%",
                      background: "#F8FAFC",
                      color: "#0F172A",
                      border: "1px solid #CBD5E1",
                      borderRadius: "8px",
                      padding: "0.65rem 1rem",
                      fontSize: "0.84rem",
                      fontWeight: 700,
                      cursor: "pointer"
                    }}
                  >
                    View Full Details & Message Seller
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
