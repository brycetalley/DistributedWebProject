import { useMemo, useState } from "react";
import EagleMarketTitle from "./assets/EagleMarketTitle.png";
import GusCircLogo from "./assets/GusCircLogo.png";
import "./assets/Sellpage.css";

const categories = [
  "All items",
  "Textbooks",
  "Electronics",
  "Tickets",
  "Apparel",
  "Home & living",
  "Outdoors",
];

const listings = [
  {
    id: 1,
    title: "Calculus: Early Transcendentals",
    category: "Textbooks",
    price: 45,
    condition: "Like new",
    location: "Statesboro Campus",
    art: "📚",
    artClass: "book-art",
  },
  {
    id: 2,
    title: "Compact Mini Fridge",
    category: "Home & living",
    price: 60,
    condition: "Good",
    location: "The Pointe",
    art: "🧊",
    artClass: "fridge-art",
  },
  {
    id: 3,
    title: "MacBook Air M2",
    category: "Electronics",
    price: 720,
    condition: "Excellent",
    location: "Statesboro Campus",
    art: "💻",
    artClass: "laptop-art",
  },
  {
    id: 4,
    title: "Eagles Football Tickets",
    category: "Tickets",
    price: 25,
    condition: "This season",
    location: "Allen E. Paulson Stadium",
    art: "🎟️",
    artClass: "ticket-art",
  },
  {
    id: 5,
    title: "Georgia Southern Hoodie",
    category: "Apparel",
    price: 18,
    condition: "Gently used",
    location: "Statesboro Campus",
    art: "🧥",
    artClass: "hoodie-art",
  },
  {
    id: 6,
    title: "Classic Cruiser Bike",
    category: "Outdoors",
    price: 90,
    condition: "Good",
    location: "The Grove",
    art: "🚲",
    artClass: "bike-art",
  },
];

function SellPage({ onLogin, onNavigate }) {
  const [activeCategory, setActiveCategory] = useState("All items");
  const [search, setSearch] = useState("");

  const visibleListings = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return listings.filter((listing) => {
      const matchesCategory =
        activeCategory === "All items" || listing.category === activeCategory;
      const matchesSearch =
        !normalizedSearch ||
        `${listing.title} ${listing.category} ${listing.location}`
          .toLowerCase()
          .includes(normalizedSearch);

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

  return (
    <main className="marketplace">
      <header className="market-header">
        <a className="market-brand" href="#top" aria-label="EagleMarket home">
          <img src={EagleMarketTitle} alt="EagleMarket" />
        </a>
        <nav className="market-nav" aria-label="Main navigation">
          <a className="nav-link nav-link-active" href="#listings">
            Marketplace
          </a>
          <button
            className="nav-link"
            type="button"
            onClick={() => onNavigate("chats")}
          >
            Chats &amp; reviews
          </button>
          <a className="nav-link" href="#about">
            About
          </a>
        </nav>
        <a className="sell-button" href="#listings">
          <span aria-hidden="true">＋</span> Sell an item
        </a>
        <button className="login-link" type="button" onClick={onLogin}>
          Log in
        </button>
      </header>

      <section className="market-hero" id="top">
        <div className="hero-copy">
          <p className="hero-eyebrow">YOUR CAMPUS. YOUR COMMUNITY.</p>
          <h1>
            Good finds.
            <br />
            <span>Great Eagles.</span>
          </h1>
          <p className="hero-description">
            Buy, sell, and find what you need from fellow Georgia Southern
            students.
          </p>
          <a className="hero-cta" href="#listings">
            Explore the marketplace <span aria-hidden="true">→</span>
          </a>
        </div>
        <div className="hero-mascot" aria-hidden="true">
          <div className="mascot-halo" />
          <img src={GusCircLogo} alt="" />
          <span className="hero-sparkle sparkle-one">✦</span>
          <span className="hero-sparkle sparkle-two">✦</span>
        </div>
        <div className="hero-bottom-note">
          <span className="hero-dot" />
          Made for Eagles, by Eagles
        </div>
      </section>

      <section className="listing-section" id="listings">
        <div className="listing-heading">
          <div>
            <p className="section-eyebrow">THE CAMPUS FINDS</p>
            <h2>Explore the marketplace</h2>
            <p className="listing-subtitle">
              Great deals are just around the corner.
            </p>
          </div>
          <label className="search-box">
            <span className="search-icon" aria-hidden="true">
              ⌕
            </span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search items..."
              aria-label="Search marketplace listings"
            />
          </label>
        </div>

        <div className="category-row" aria-label="Filter by category">
          {categories.map((category) => (
            <button
              className={`category-chip${activeCategory === category ? " selected" : ""}`}
              key={category}
              type="button"
              aria-pressed={activeCategory === category}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="results-caption" aria-live="polite">
          <span>
            {activeCategory === "All items" ? "Recently listed" : activeCategory}
          </span>
          <span>{visibleListings.length} items</span>
        </div>

        {visibleListings.length > 0 ? (
          <div className="listing-grid">
            {visibleListings.map((listing) => (
              <article className="listing-card" key={listing.id}>
                <div className={`listing-art ${listing.artClass}`}>
                  <span className="listing-condition">{listing.condition}</span>
                  <span className="listing-emoji" aria-hidden="true">
                    {listing.art}
                  </span>
                  <button
                    className="favorite-button"
                    type="button"
                    aria-label={`Save ${listing.title} to favorites`}
                  >
                    ♡
                  </button>
                </div>
                <div className="listing-details">
                  <p className="listing-category">{listing.category}</p>
                  <h3>{listing.title}</h3>
                  <p className="listing-location">
                    <span aria-hidden="true">⌖</span> {listing.location}
                  </p>
                  <div className="listing-footer">
                    <p className="listing-price">
                      ${listing.price}
                      <span> USD</span>
                    </p>
                    <button className="message-button" type="button">
                      View item <span aria-hidden="true">↗</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-results">
            <span aria-hidden="true">⌕</span>
            <h3>No listings found</h3>
            <p>Try a different search or choose another category.</p>
          </div>
        )}
      </section>

      <footer className="market-footer" id="about">
        <span>© 2025 EagleMarket</span>
        <span>Hail Southern! <span className="footer-star">✦</span></span>
        <span>Built for the Georgia Southern community</span>
      </footer>
    </main>
  );
}

export default SellPage;
