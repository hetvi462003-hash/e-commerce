import React, { useState } from "react";
import { useMarketplace } from "../../context/MarketplaceContext";
import ProductCard from "../../components/ProductCard";
import { Grid, Search } from "lucide-react";

export default function CategoriesPage({
  setActiveTab,
  setSelectedProduct,
  selectedCategory = "cat-1",
  setSelectedCategory,
  selectedSubcategory: propSelectedSubcat,
  setSelectedSubcategory: propSetSelectedSubcat
}) {
  const { products, categories, vendors } = useMarketplace();
  // Default to first category instead of exposing a flat "All Products" catalog
  const activeCatId = !selectedCategory || selectedCategory === "all"
    ? (categories[0]?.id || "cat-1")
    : selectedCategory;

  const setSelectedCat = (val) => {
    if (setSelectedCategory) setSelectedCategory(val);
  };
  const [searchQuery, setSearchQuery] = useState("");
  const [localSubcat, setLocalSubcat] = useState("all");
  const selectedSubcat = propSelectedSubcat !== undefined ? propSelectedSubcat : localSubcat;
  const setSelectedSubcat = propSetSelectedSubcat || setLocalSubcat;
  const [sortBy, setSortBy] = useState("newest");
  const [inStockOnly, setInStockOnly] = useState(false);

  const blockedVendorIds = new Set(
    vendors.filter((v) => v.status === "blocked" || v.status === "rejected").map((v) => v.id)
  );

  const currentCategory = categories.find((c) => c.id === activeCatId) || categories[0];

  // Filter products strictly by chosen category (and optional subcategory/keyword)
  const filteredProducts = products.filter((p) => {
    if (blockedVendorIds.has(p.vendor_id)) return false;
    const matchesCat = searchQuery.trim().length > 0 ? true : p.category_id === activeCatId;
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const subWords = selectedSubcat
      .toLowerCase()
      .split(/[\s&/]+/)
      .filter((w) => w.length > 2);
    const matchesSub =
      selectedSubcat === "all" ||
      (p.subcategory && p.subcategory.toLowerCase() === selectedSubcat.toLowerCase()) ||
      subWords.some(
        (w) =>
          p.title.toLowerCase().includes(w) ||
          (p.description && p.description.toLowerCase().includes(w))
      );
    const matchesStock = inStockOnly ? p.stock_count > 0 : true;
    return matchesCat && matchesSearch && matchesSub && matchesStock;
  });

  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === "price-low") return a.price - b.price;
    if (sortBy === "price-high") return b.price - a.price;
    return b.id.localeCompare(a.id);
  });

  return (
    <div style={{ background: "#FAFBFD", minHeight: "85vh", paddingBottom: "5rem" }}>
      <div className="container" style={{ padding: "2.25rem 1.25rem" }}>

        {/* Header with Breadcrumb */}
        <div style={{ marginBottom: "1.5rem" }}>
          <div style={{ fontSize: "0.82rem", color: "#00A896", fontWeight: 700, marginBottom: "0.4rem" }}>
            <span style={{ cursor: "pointer", color: "#64748B" }} onClick={() => setActiveTab("home")}>Home</span>
            {" › "}
            <span>Categories</span>
            {" › "}
            <span
              style={{ cursor: selectedSubcat !== "all" ? "pointer" : "default", color: selectedSubcat !== "all" ? "#64748B" : "#00A896" }}
              onClick={() => setSelectedSubcat("all")}
            >
              {currentCategory?.name || "Catalog"}
            </span>
            {selectedSubcat !== "all" && (
              <>
                {" › "}
                <span>{selectedSubcat}</span>
              </>
            )}
          </div>
          <h1 style={{ fontSize: "2rem", fontWeight: 800, color: "#111827", marginBottom: "0.35rem" }}>
            {selectedSubcat !== "all" ? selectedSubcat : currentCategory?.name || "Browse Categories"}
          </h1>
          <p style={{ color: "#64748B", fontSize: "0.95rem", margin: 0 }}>
            Explore verified Grand Cayman island stores & products in {currentCategory?.name}.
          </p>
        </div>

        {/* Category Pills (Category-wise browsing only; "All Products" removed per client) */}
        <div style={{ display: "flex", gap: "0.5rem", overflowX: "auto", paddingBottom: "0.75rem", marginBottom: "1rem" }}>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                setSelectedCat(c.id);
                setSelectedSubcat("all");
              }}
              style={{
                background: activeCatId === c.id ? "#FFF7ED" : "#FFFFFF",
                color: activeCatId === c.id ? "#C2410C" : "#475569",
                border: "1px solid",
                borderColor: activeCatId === c.id ? "#FED7AA" : "rgba(15, 23, 42, 0.08)",
                padding: "0.48rem 1.15rem",
                borderRadius: "999px",
                fontSize: "0.84rem",
                fontWeight: activeCatId === c.id ? 700 : 600,
                cursor: "pointer",
                flexShrink: 0
              }}
            >
              {c.name}
            </button>
          ))}
        </div>

        {/* Explore Subcategories Bar (Reference Site Layout) */}
        {currentCategory?.subcategories?.length > 0 && (
          <div style={{ background: "#F8FAFC", border: "1px solid #E2E8F0", borderRadius: "14px", padding: "0.9rem 1.15rem", marginBottom: "1.5rem" }}>
            <div style={{ fontSize: "0.74rem", fontWeight: 800, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "0.6rem" }}>
              Explore {currentCategory.name} Subcategories
            </div>
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              <button
                onClick={() => setSelectedSubcat("all")}
                style={{
                  background: selectedSubcat === "all" ? "#EA580C" : "#FFFFFF",
                  color: selectedSubcat === "all" ? "#FFFFFF" : "#334155",
                  border: "1px solid",
                  borderColor: selectedSubcat === "all" ? "#EA580C" : "#CBD5E1",
                  padding: "0.35rem 0.85rem",
                  borderRadius: "8px",
                  fontSize: "0.8rem",
                  fontWeight: 700,
                  cursor: "pointer"
                }}
              >
                All in {currentCategory.name}
              </button>
              {currentCategory.subcategories.map((sub) => (
                <button
                  key={sub}
                  onClick={() => setSelectedSubcat(sub)}
                  style={{
                    background: selectedSubcat === sub ? "#EA580C" : "#FFFFFF",
                    color: selectedSubcat === sub ? "#FFFFFF" : "#334155",
                    border: "1px solid",
                    borderColor: selectedSubcat === sub ? "#EA580C" : "#CBD5E1",
                    padding: "0.35rem 0.85rem",
                    borderRadius: "8px",
                    fontSize: "0.8rem",
                    fontWeight: 600,
                    cursor: "pointer"
                  }}
                >
                  {sub}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Filter & Sort Controls Bar */}
        <div
          style={{
            background: "#F8FAFC",
            border: "1px solid #E5E7EB",
            borderRadius: "12px",
            padding: "0.85rem 1.25rem",
            marginBottom: "2rem",
            display: "flex",
            flexWrap: "wrap",
            gap: "1rem",
            alignItems: "center",
            justifyContent: "space-between"
          }}
        >
          <div style={{ flex: "1 1 260px", position: "relative" }}>
            <input
              type="text"
              placeholder={`Search inside ${currentCategory?.name || "catalog"}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: "100%",
                padding: "0.6rem 0.85rem 0.6rem 2.35rem",
                borderRadius: "8px",
                border: "1px solid #CBD5E1",
                fontSize: "0.88rem",
                background: "#FFFFFF"
              }}
            />
            <Search size={16} color="#94A3B8" style={{ position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)" }} />
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "1.25rem", flexWrap: "wrap" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontSize: "0.84rem", fontWeight: 600, color: "#374151", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
              />
              <span>In Stock Only</span>
            </label>

            <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
              <span style={{ fontSize: "0.84rem", color: "#6B7280", fontWeight: 600 }}>Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{
                  padding: "0.55rem 0.85rem",
                  borderRadius: "8px",
                  border: "1px solid #CBD5E1",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                  color: "#1E293B",
                  background: "#FFFFFF",
                  cursor: "pointer"
                }}
              >
                <option value="newest">Newest Arrivals</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {sortedProducts.length === 0 ? (
          <div style={{ textAlign: "center", padding: "4rem 1rem", background: "#F8FAFC", borderRadius: "16px", border: "1px solid #E5E7EB" }}>
            <Grid size={44} color="#94A3B8" style={{ marginBottom: "0.75rem" }} />
            <h3 style={{ color: "#1E293B", fontSize: "1.2rem", fontWeight: 700 }}>
              No products found{selectedSubcat !== "all" ? ` in "${selectedSubcat}"` : ""}
            </h3>
            <p style={{ color: "#64748B", fontSize: "0.88rem", marginBottom: selectedSubcat !== "all" ? "1rem" : 0 }}>
              Try selecting another subcategory or viewing all items in {currentCategory?.name}.
            </p>
            {selectedSubcat !== "all" && (
              <button
                type="button"
                onClick={() => setSelectedSubcat("all")}
                style={{
                  background: "#0F172A",
                  color: "#FFFFFF",
                  border: "none",
                  borderRadius: "10px",
                  padding: "0.55rem 1.15rem",
                  fontSize: "0.84rem",
                  fontWeight: 700,
                  cursor: "pointer"
                }}
              >
                View All in {currentCategory?.name}
              </button>
            )}
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 260px), 1fr))", gap: "1.5rem" }}>
            {sortedProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onSelectProduct={(prod) => {
                  setSelectedProduct(prod);
                  setActiveTab("product-detail");
                }}
              />
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
