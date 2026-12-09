import React from "react";
import { useMarketplace } from "../context/MarketplaceContext";
import { MessageCircle, Phone, Mail, Clock, ShieldCheck, Heart, Store, Shield } from "lucide-react";

export default function Footer({ setActiveTab }) {
  const { userRole, openAuthModal, showSpecialOffers } = useMarketplace();
  return (
    <footer style={{ background: "#0F172A", color: "#F8FAFC", paddingTop: "3.5rem", paddingBottom: "2rem", borderTop: "1px solid #1E293B" }}>
      <div className="container">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "2.5rem", marginBottom: "2.5rem" }}>
          
          {/* 1. Quick Links */}
          <div>
            <h4 style={{ color: "#FFFFFF", fontSize: "1rem", fontWeight: 700, marginBottom: "1.2rem" }}>
              Quick Links
            </h4>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "0.65rem", fontSize: "0.88rem", color: "#94A3B8" }}>
              <li>
                <span style={{ cursor: "pointer" }} onClick={() => setActiveTab("categories")}>
                  Categories
                </span>
              </li>
              <li>
                <span style={{ cursor: "pointer" }} onClick={() => setActiveTab("stores")}>
                  Browse Stores
                </span>
              </li>
              <li>
                <span style={{ cursor: "pointer" }} onClick={() => setActiveTab("cart")}>
                  Shopping Cart
                </span>
              </li>
              <li>
                <span
                  style={{ cursor: "pointer" }}
                  onClick={() => {
                    setActiveTab("home");
                    setTimeout(() => {
                      const el = document.getElementById("new-arrivals-section");
                      if (el) el.scrollIntoView({ behavior: "smooth" });
                    }, 100);
                  }}
                >
                  New Arrivals
                </span>
              </li>
              {showSpecialOffers && (
                <li>
                  <span
                    style={{ cursor: "pointer" }}
                    onClick={() => {
                      setActiveTab("home");
                      setTimeout(() => {
                        const el = document.getElementById("special-offers-section");
                        if (el) el.scrollIntoView({ behavior: "smooth" });
                      }, 100);
                    }}
                  >
                    Special Offers
                  </span>
                </li>
              )}
              <li>
                <span style={{ cursor: "pointer" }} onClick={() => setActiveTab("contact")}>
                  Contact Us
                </span>
              </li>
              <li>
                <span
                  style={{ cursor: "pointer", color: "#F97316", fontWeight: 700 }}
                  onClick={() => {
                    if (userRole === "vendor") {
                      setActiveTab("vendor-dashboard");
                    } else {
                      openAuthModal("vendor");
                    }
                  }}
                >
                  🏪 Sell With Us
                </span>
              </li>
            </ul>
          </div>

          {/* 2. Customer Support */}
          <div>
            <h4 style={{ color: "#FFFFFF", fontSize: "1rem", fontWeight: 700, marginBottom: "1.2rem" }}>
              Customer Support
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", fontSize: "0.88rem", color: "#94A3B8" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                <Phone size={15} color="#94A3B8" /> +1 (345) 949-2299
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                <Mail size={15} color="#94A3B8" /> support@caymanmarketplace.ky
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", color: "#64748B" }}>
                <Clock size={15} /> Mon - Sat: 9:00am - 7:00pm
              </div>
              <div>
                <span
                  onClick={() => setActiveTab("contact")}
                  style={{ cursor: "pointer", color: "#00E5C9", fontWeight: 600 }}
                >
                  Open Support & Inquiry Desk →
                </span>
              </div>
            </div>
          </div>

          {/* 3. Help & Info */}
          <div>
            <h4 style={{ color: "#FFFFFF", fontSize: "1rem", fontWeight: 700, marginBottom: "1.2rem" }}>
              Help & Info
            </h4>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "0.65rem", fontSize: "0.88rem", color: "#94A3B8" }}>
              <li>
                <span style={{ cursor: "pointer" }} onClick={() => setActiveTab("contact")}>
                  About Cayman Marketplace
                </span>
              </li>
              <li>
                <span style={{ cursor: "pointer" }} onClick={() => setActiveTab("faq")}>
                  Marketplace FAQ
                </span>
              </li>
              <li>
                <span style={{ cursor: "pointer" }} onClick={() => setActiveTab("faq")}>
                  Terms & Conditions
                </span>
              </li>
              <li>
                <span style={{ cursor: "pointer" }} onClick={() => setActiveTab("faq")}>
                  Privacy Policy
                </span>
              </li>
              <li>
                <span style={{ cursor: "pointer" }} onClick={() => setActiveTab("contact")}>
                  Report a Store Issue
                </span>
              </li>
            </ul>
          </div>

        </div>

        <div style={{ borderTop: "1px solid #1E293B", paddingTop: "1.5rem", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem", fontSize: "0.82rem", color: "#64748B" }}>
          <div>
            © 2026 Cayman Marketplace. All rights reserved. Grand Cayman, Cayman Islands.
          </div>

          <div>
            Shop local. Support Cayman Islands business.
          </div>
        </div>

      </div>
    </footer>
  );
}
