import { useState, useEffect } from "react";
import "./App.css";

const CATALOG = [
  { id: 1, name: "Aesop Toner",       category: "Skincare",   price: 58,  emoji: "🧴" },
  { id: 2, name: "Linen Throw",       category: "Home",       price: 129, emoji: "🛋️" },
  { id: 3, name: "Ceramic Mug",       category: "Kitchen",    price: 34,  emoji: "☕" },
  { id: 4, name: "Merino Scarf",      category: "Apparel",    price: 89,  emoji: "🧣" },
  { id: 5, name: "Beeswax Candle",    category: "Home",       price: 42,  emoji: "🕯️" },
  { id: 6, name: "Leather Journal",   category: "Stationery", price: 67,  emoji: "📓" },
  { id: 7, name: "Bamboo Brush Set",  category: "Skincare",   price: 28,  emoji: "🪥" },
  { id: 8, name: "Wool Blanket",      category: "Home",       price: 215, emoji: "🧶" },
];

// ── helper: read cart from localStorage safely ──
function loadCart() {
  try {
    const raw = localStorage.getItem("elvie_cart");
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export default function App() {
  const [cart, setCart]           = useState(loadCart);   // ← lazy initialiser reads localStorage once
  const [cartOpen, setCartOpen]   = useState(false);
  const [justAdded, setJustAdded] = useState(null);

  const totalItems = Object.values(cart).reduce((s, q) => s + q, 0);
  const totalPrice = Object.entries(cart).reduce((s, [id, qty]) => {
    const item = CATALOG.find(p => p.id === +id);
    return s + item.price * qty;
  }, 0);

  // ── useEffect 1: live page-title badge ──
  useEffect(() => {
    document.title = totalItems > 0 ? `(${totalItems}) élvie` : "élvie";
  }, [totalItems]);

  // ── useEffect 2: keyboard shortcut — press B to toggle bag ──
  useEffect(() => {
    function handleKey(e) {
      if (e.key === "b" || e.key === "B") {
        // ignore if user is typing in an input
        if (["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
        setCartOpen(o => !o);
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey); // cleanup
  }, []); // empty deps → runs once on mount, cleans up on unmount

  // ── useEffect 3: lock body scroll when drawer is open ──
  useEffect(() => {
    document.body.style.overflow = cartOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; }; // cleanup on unmount
  }, [cartOpen]);

  // ── useEffect 4: persist cart to localStorage on every change ──
  useEffect(() => {
    try {
      localStorage.setItem("elvie_cart", JSON.stringify(cart));
    } catch {
      // storage quota exceeded or private mode — fail silently
    }
  }, [cart]);

  // ── handlers ──
  function addItem(id) {
    setCart(c => ({ ...c, [id]: (c[id] || 0) + 1 }));
    setJustAdded(id);
    setTimeout(() => setJustAdded(null), 700);
  }

  function removeItem(id) {
    setCart(c => { const n = { ...c }; delete n[id]; return n; });
  }

  function updateQty(id, delta) {
    setCart(c => {
      const n = { ...c, [id]: (c[id] || 0) + delta };
      if (n[id] <= 0) delete n[id];
      return n;
    });
  }

  const cartItems = Object.entries(cart).map(([id, qty]) => ({
    ...CATALOG.find(p => p.id === +id), qty,
  }));

  return (
    <div className="app">

      {/* ── ambient blobs ── */}
      <div className="bg-blob blob-1" />
      <div className="bg-blob blob-2" />
      <div className="bg-blob blob-3" />

      {/* ── Nav ── */}
      <nav className="nav">
        <div className="nav-brand">
          <span className="nav-gem">✦</span>
          <span className="nav-logo">élvie</span>
        </div>
        <button className="cart-btn" onClick={() => setCartOpen(o => !o)}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <path d="M16 10a4 4 0 01-8 0"/>
          </svg>
          <span>Bag</span>
          {totalItems > 0 && <span className="badge">{totalItems}</span>}
        </button>
      </nav>

      {/* ── Hero ── */}
      <header className="hero">
        <div className="hero-eyebrow">
          <span className="eyebrow-pip" />
          new collection — ss'26
        </div>
        <h1 className="hero-title">
          Curated<br /><em>Essentials</em>
        </h1>
        <p className="hero-sub">Objects worth keeping. Things worth buying once.</p>
        <div className="hero-pills">
          <span className="pill">✦ {CATALOG.length} items</span>
          <span className="pill">✦ Free shipping</span>
          <span className="pill">✦ 30-day returns</span>
        </div>
      </header>

      {/* ── Catalog grid ── */}
      <main className="catalog">
        {CATALOG.map((item, i) => (
          <article
            key={item.id}
            className={`product-card ${justAdded === item.id ? "pulse" : ""}`}
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className="card-shine" />
            <div className="product-top">
              <span className="product-category">{item.category}</span>
              <span className="product-emoji">{item.emoji}</span>
            </div>
            <div className="product-body">
              <h2 className="product-name">{item.name}</h2>
              <span className="product-price">${item.price}</span>
            </div>
            <button
              className={`add-btn ${cart[item.id] ? "in-cart" : ""}`}
              onClick={() => addItem(item.id)}
            >
              {cart[item.id]
                ? <><span className="btn-icon">✦</span>{cart[item.id]} in bag</>
                : <><span className="btn-icon">+</span>Add to bag</>}
            </button>
          </article>
        ))}
      </main>

      {/* ── Overlay ── */}
      <div className={`overlay ${cartOpen ? "open" : ""}`} onClick={() => setCartOpen(false)} />

      {/* ── Drawer ── */}
      <aside className={`drawer ${cartOpen ? "open" : ""}`}>
        <div className="drawer-header">
          <div>
            <p className="drawer-eyebrow">your selection</p>
            <h2 className="drawer-title">Shopping Bag</h2>
          </div>
          <button className="close-btn" onClick={() => setCartOpen(false)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {cartItems.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon-wrap">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
                <line x1="3" y1="6" x2="21" y2="6"/>
                <path d="M16 10a4 4 0 01-8 0"/>
              </svg>
            </div>
            <p className="empty-title">Your bag is empty</p>
            <span className="empty-sub">Add something beautiful to start.</span>
          </div>
        ) : (
          <>
            <ul className="cart-list">
              {cartItems.map(item => (
                <li key={item.id} className="cart-item">
                  <div className="item-emoji-wrap">{item.emoji}</div>
                  <div className="item-info">
                    <p className="cart-name">{item.name}</p>
                    <p className="cart-unit">${item.price} each</p>
                  </div>
                  <div className="item-controls">
                    <div className="qty-control">
                      <button onClick={() => updateQty(item.id, -1)}>−</button>
                      <span>{item.qty}</span>
                      <button onClick={() => updateQty(item.id, +1)}>+</button>
                    </div>
                    <span className="cart-subtotal">${item.price * item.qty}</span>
                    <button className="remove-btn" onClick={() => removeItem(item.id)}>
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <line x1="18" y1="6" x2="6" y2="18"/>
                        <line x1="6" y1="6" x2="18" y2="18"/>
                      </svg>
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="drawer-footer">
              <div className="total-row">
                <span>Total <em>({totalItems} item{totalItems !== 1 ? "s" : ""})</em></span>
                <span className="total-price">${totalPrice}</span>
              </div>
              <button className="checkout-btn">
                Checkout
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="5" y1="12" x2="19" y2="12"/>
                  <polyline points="12 5 19 12 12 19"/>
                </svg>
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}