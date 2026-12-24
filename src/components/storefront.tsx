"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import type { CartItem, Product } from "@/lib/types";

type StorefrontProps = {
  products: Product[];
  isDemo: boolean;
};

const formatPrice = (priceCents: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(priceCents / 100);

function validCart(value: unknown, products: Product[]): CartItem[] {
  if (!Array.isArray(value)) return [];
  const productIds = new Set(products.map((product) => product.id));
  return value.filter((item): item is CartItem => {
    if (typeof item !== "object" || item === null) return false;
    const productId = Reflect.get(item, "productId");
    const quantity = Reflect.get(item, "quantity");
    return (
      typeof productId === "string" &&
      productIds.has(productId) &&
      typeof quantity === "number" &&
      Number.isInteger(quantity) &&
      quantity > 0 &&
      quantity <= 10
    );
  });
}

function ArrowIcon({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={diagonal ? "arrow-icon arrow-icon-diagonal" : "arrow-icon"}
      viewBox="0 0 20 20"
      fill="none"
    >
      <path d="M3.5 10h12m-5-5 5 5-5 5" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path d="M5.5 8.5h13l1 12h-15l1-12Z" />
      <path d="M9 9V6a3 3 0 0 1 6 0v3" />
    </svg>
  );
}

export function Storefront({ products, isDemo }: StorefrontProps) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartReady, setCartReady] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(products.map((product) => product.category)))],
    [products],
  );

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        activeCategory === "All" || product.category === activeCategory;
      const matchesSearch =
        !query ||
        `${product.name} ${product.category} ${product.description}`
          .toLowerCase()
          .includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, products, search]);

  const cartProducts = useMemo(
    () =>
      cart.flatMap((item) => {
        const product = products.find((candidate) => candidate.id === item.productId);
        return product ? [{ ...item, product }] : [];
      }),
    [cart, products],
  );
  const itemCount = cart.reduce((count, item) => count + item.quantity, 0);
  const cartTotal = cartProducts.reduce(
    (total, item) => total + item.product.priceCents * item.quantity,
    0,
  );
  const featuredProduct = products.find((product) => product.featured) ?? products[0];

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const storedCart = window.localStorage.getItem("mvs-cart");
        setCart(storedCart ? validCart(JSON.parse(storedCart), products) : []);
      } catch {
        setNotice("Your saved cart could not be read. You can still start a new cart.");
      } finally {
        setCartReady(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [products]);

  useEffect(() => {
    if (!cartReady) return;
    try {
      window.localStorage.setItem("mvs-cart", JSON.stringify(cart));
    } catch {
      const timer = window.setTimeout(() => {
        setNotice("Your browser could not save this cart. Keep this tab open while shopping.");
      }, 0);
      return () => window.clearTimeout(timer);
    }
  }, [cart, cartReady]);

  useEffect(() => {
    if (!cartOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCartOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [cartOpen]);

  function addToCart(product: Product) {
    setCart((current) => {
      const existing = current.find((item) => item.productId === product.id);
      if (existing) {
        return current.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: Math.min(item.quantity + 1, 10) }
            : item,
        );
      }
      return [...current, { productId: product.id, quantity: 1 }];
    });
    setNotice(`${product.name} added to your bag.`);
    setCartOpen(true);
  }

  function setQuantity(productId: string, quantity: number) {
    setCart((current) =>
      quantity < 1
        ? current.filter((item) => item.productId !== productId)
        : current.map((item) =>
            item.productId === productId ? { ...item, quantity } : item,
          ),
    );
  }

  async function beginCheckout() {
    if (!cart.length || checkoutLoading) return;
    setCheckoutLoading(true);
    setNotice("");
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: cart }),
      });
      const result: { url?: string; error?: string } = await response.json();
      if (!response.ok || !result.url) {
        setNotice(result.error ?? "Checkout could not be started. Please try again.");
        return;
      }
      window.location.assign(result.url);
    } catch {
      setNotice("We could not reach checkout. Check your connection and try again.");
    } finally {
      setCheckoutLoading(false);
    }
  }

  return (
    <main>
      <div className="topline">
        <p>Thoughtful tech. Clear value.</p>
        {isDemo && (
          <span className="preview-label">
            Preview catalog <span aria-hidden="true">·</span> sample products and prices
          </span>
        )}
      </div>

      <header className="site-header">
        <a className="brand" href="#" aria-label="Media Value Stores home">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span className="brand-copy">
            <strong>MEDIA VALUE</strong>
            <small>STORES</small>
          </span>
        </a>

        <nav className="desktop-nav" aria-label="Main navigation">
          <a href="#shop">Shop all</a>
          <a href="#categories">Categories</a>
          <a href="#our-edit">The MVS edit</a>
        </nav>

        <div className="header-actions">
          <label className="search-box">
            <span className="sr-only">Search products</span>
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
              <circle cx="8.75" cy="8.75" r="5.75" />
              <path d="m13 13 4 4" />
            </svg>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Find your next thing"
            />
          </label>
          <button
            className="bag-button"
            type="button"
            aria-label={`Open shopping bag with ${itemCount} items`}
            onClick={() => setCartOpen(true)}
          >
            <BagIcon />
            <span className="bag-label">Bag</span>
            <span className="bag-count">{itemCount}</span>
          </button>
        </div>
      </header>

      {isDemo && (
        <div className="preview-note" role="note">
          You’re browsing a development catalog. Product names and prices are
          sample data, not live offers.
        </div>
      )}

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="hero-overline">
            <span className="overline-dot" />
            THE THOUGHTFUL TECH EDIT
          </p>
          <h1 id="hero-title">
            Good tech.
            <br />
            <span>Great</span> everyday.
          </h1>
          <p className="hero-description">
            Useful things, beautifully considered. Find the piece that makes
            your day work a little better.
          </p>
          <div className="hero-actions">
            <a className="button button-lime" href="#shop">
              Explore the edit <ArrowIcon />
            </a>
            <a className="text-link" href="#categories">
              Find your category <ArrowIcon diagonal />
            </a>
          </div>
          <div className="hero-footnote">
            <span className="orbit-mark" aria-hidden="true">✳</span>
            <span>Small details. Better days.</span>
            <span className="footnote-rule" />
            <span>Media Value Stores</span>
          </div>
        </div>

        {featuredProduct && (
          <a className="hero-stage" href="#shop" aria-label={`Shop ${featuredProduct.name}`}>
            <div className="stage-orbit stage-orbit-one" />
            <div className="stage-orbit stage-orbit-two" />
            <div className="stage-light" />
            <div className="stage-image">
              <Image
                src={featuredProduct.imageUrl}
                alt={featuredProduct.imageAlt}
                fill
                priority
                sizes="(max-width: 800px) 90vw, 52vw"
              />
            </div>
            <div className="stage-plinth" />
            <div className="stage-product-label">
              <span>ON THE MVS EDIT</span>
              <strong>{featuredProduct.name}</strong>
              <span>{formatPrice(featuredProduct.priceCents)}</span>
            </div>
            <span className="stage-index">MVS / 01</span>
          </a>
        )}
        <div className="hero-side-note" aria-hidden="true">
          SOUND <span /> FORM <span /> EVERYDAY
        </div>
      </section>

      <section className="category-section" id="categories" aria-labelledby="category-title">
        <div className="section-heading">
          <div>
            <p className="section-kicker">A good place to begin</p>
            <h2 id="category-title">Find your kind of good.</h2>
          </div>
          <a href="#shop" className="section-link">
            Browse the full edit <ArrowIcon />
          </a>
        </div>
        <div className="category-rail">
          {categories
            .filter((category) => category !== "All")
            .map((category, index) => {
              const representative = products.find(
                (product) => product.category === category,
              );
              if (!representative) return null;
              return (
                <button
                  className={`category-tile category-tone-${index % 5}`}
                  key={category}
                  type="button"
                  onClick={() => {
                    setActiveCategory(category);
                    document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  <span className="category-image">
                    <Image
                      src={representative.imageUrl}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 55vw, 220px"
                    />
                  </span>
                  <span className="category-copy">
                    <strong>{category}</strong>
                    <span>Explore <ArrowIcon /></span>
                  </span>
                  <span className="category-glyph" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </button>
              );
            })}
        </div>
      </section>

      <section className="shop-section" id="shop" aria-labelledby="shop-title">
        <div className="shop-heading">
          <div>
            <p className="section-kicker">Good things, chosen with care</p>
            <h2 id="shop-title">
              {activeCategory === "All" ? "The everyday edit." : `${activeCategory}, considered.`}
            </h2>
          </div>
          <span className="product-count">
            {visibleProducts.length} {visibleProducts.length === 1 ? "piece" : "pieces"}
          </span>
        </div>
        <div className="category-filters" role="group" aria-label="Filter by category">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={activeCategory === category ? "filter-chip is-active" : "filter-chip"}
              aria-pressed={activeCategory === category}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {visibleProducts.length > 0 ? (
          <div className="product-grid">
            {visibleProducts.map((product, index) => (
              <article className="product-card" key={product.id}>
                <div className={`product-art product-art-${index % 4}`}>
                  <Image
                    src={product.imageUrl}
                    alt={product.imageAlt}
                    fill
                    sizes="(max-width: 640px) 88vw, (max-width: 1024px) 45vw, 25vw"
                  />
                  {product.featured && <span className="product-tag">MVS EDIT</span>}
                  <button
                    className="quick-add"
                    type="button"
                    aria-label={`Add ${product.name} to bag`}
                    onClick={() => addToCart(product)}
                  >
                    <span aria-hidden="true">+</span>
                    <span>Add to bag</span>
                  </button>
                </div>
                <div className="product-info">
                  <div>
                    <span className="product-category">{product.category}</span>
                    <h3>{product.name}</h3>
                    <p>{product.description}</p>
                  </div>
                  <span className="product-price">{formatPrice(product.priceCents)}</span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-search">
            <span className="orbit-mark" aria-hidden="true">✳</span>
            <h3>No matches just yet.</h3>
            <p>Try another search or explore a different category.</p>
            <button
              className="text-link"
              type="button"
              onClick={() => {
                setSearch("");
                setActiveCategory("All");
              }}
            >
              Clear filters <ArrowIcon />
            </button>
          </div>
        )}
      </section>

      <section className="edit-banner" id="our-edit">
        <div className="banner-art">
          <div className="banner-ring" />
          <span className="banner-spark banner-spark-a" aria-hidden="true">✳</span>
          <span className="banner-spark banner-spark-b" aria-hidden="true">✳</span>
          {products[1] && (
            <Image
              src={products[1].imageUrl}
              alt={products[1].imageAlt}
              fill
              sizes="(max-width: 760px) 90vw, 42vw"
            />
          )}
        </div>
        <div className="banner-copy">
          <p className="section-kicker">A little more considered</p>
          <h2>Good things don’t need to shout.</h2>
          <p>
            A thoughtful edit of useful tech, with the details up front and
            room to find what feels right.
          </p>
          <a className="button button-outline" href="#shop">
            See what’s in the edit <ArrowIcon />
          </a>
        </div>
        <div className="banner-signature" aria-hidden="true">MVS</div>
      </section>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#" aria-label="Media Value Stores home">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span className="brand-copy">
            <strong>MEDIA VALUE</strong>
            <small>STORES</small>
          </span>
        </a>
        <p>Thoughtfully chosen tech for everyday life.</p>
        <span className="footer-note">A good find is a feeling.</span>
      </footer>

      {notice && (
        <div className="notice" role="status">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice("")} aria-label="Dismiss message">
            ×
          </button>
        </div>
      )}

      {cartOpen && (
        <div className="cart-layer">
          <button
            className="cart-backdrop"
            aria-label="Close shopping bag"
            onClick={() => setCartOpen(false)}
          />
          <aside className="cart-drawer" aria-labelledby="cart-title" role="dialog" aria-modal="true">
            <div className="cart-heading">
              <div>
                <p className="section-kicker">Your good finds</p>
                <h2 id="cart-title">Shopping bag <span>({itemCount})</span></h2>
              </div>
              <button
                className="close-button"
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close shopping bag"
              >
                ×
              </button>
            </div>
            {cartProducts.length ? (
              <>
                <div className="cart-items">
                  {cartProducts.map(({ product, quantity }) => (
                    <div className="cart-item" key={product.id}>
                      <div className="cart-item-image">
                        <Image src={product.imageUrl} alt="" fill sizes="88px" />
                      </div>
                      <div className="cart-item-copy">
                        <span className="product-category">{product.category}</span>
                        <strong>{product.name}</strong>
                        <span>{formatPrice(product.priceCents)}</span>
                        <div className="quantity-control" aria-label={`Quantity for ${product.name}`}>
                          <button
                            type="button"
                            onClick={() => setQuantity(product.id, quantity - 1)}
                            aria-label={`Remove one ${product.name}`}
                          >
                            −
                          </button>
                          <span>{quantity}</span>
                          <button
                            type="button"
                            onClick={() => setQuantity(product.id, Math.min(quantity + 1, 10))}
                            aria-label={`Add one ${product.name}`}
                            disabled={quantity >= 10}
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <button
                        className="remove-item"
                        type="button"
                        onClick={() => setQuantity(product.id, 0)}
                        aria-label={`Remove ${product.name} from bag`}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
                <div className="cart-summary">
                  <div><span>Subtotal</span><strong>{formatPrice(cartTotal)}</strong></div>
                  <p>Shipping and any applicable taxes are shown at checkout.</p>
                  {isDemo && (
                    <p className="demo-checkout-note">
                      Preview catalog only. Connect Neon and Stripe to enable checkout.
                    </p>
                  )}
                  <button
                    className="button button-lime checkout-button"
                    type="button"
                    onClick={beginCheckout}
                    disabled={checkoutLoading}
                  >
                    {checkoutLoading ? "Opening secure checkout…" : "Continue to checkout"}
                    {!checkoutLoading && <ArrowIcon />}
                  </button>
                  <button
                    className="continue-link"
                    type="button"
                    onClick={() => setCartOpen(false)}
                  >
                    Continue browsing
                  </button>
                </div>
              </>
            ) : (
              <div className="empty-cart">
                <span className="empty-bag-icon"><BagIcon /></span>
                <h3>Your bag is taking a breather.</h3>
                <p>Find something useful, beautiful, or both.</p>
                <button
                  className="button button-lime"
                  type="button"
                  onClick={() => setCartOpen(false)}
                >
                  Explore the edit <ArrowIcon />
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
    </main>
  );
}
