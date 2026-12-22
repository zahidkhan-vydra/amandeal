
import React, { useEffect, useMemo, useRef, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
} from "firebase/firestore";
import { auth, db, isFirebaseReady } from "./firebase";
import {
  adminLogin,
  adminLogout,
  changeAdminPassword,
  changePin,
  checkPin,
  hasPin,
  isPinUnlocked,
  lockPin,
  setPin,
} from "./adminAuth";

const seedProducts = [
  { id:"massage-gun", title:"Deep Tissue Massage Gun with 6 Heads", source:"Amazon", category:"Health", price:39.99, oldPrice:79.99, rating:4.8, reviews:12480, image:"images/product1.webp", affiliateUrl:"https://www.amazon.com/s?k=massage+gun", description:"Quiet motor, strong hits, and heads for back, legs, and shoulders.", condition:"New" },
  { id:"sunset-lamp", title:"Sunset Projection Lamp for Bedroom Photos", source:"Alibaba", category:"Home", price:9.99, oldPrice:24.99, rating:4.6, reviews:3210, image:"images/product2.webp", affiliateUrl:"https://www.alibaba.com/trade/search?SearchText=sunset+projection+lamp", description:"Warm sunset light for room photos, videos, and a calm corner.", condition:"New" },
  { id:"veg-slicer", title:"Electric Vegetable Slicer for Fast Kitchen Prep", source:"Alibaba", category:"Kitchen", price:18.49, oldPrice:39.99, rating:4.5, reviews:1980, image:"images/product3.webp", affiliateUrl:"https://www.alibaba.com/trade/search?SearchText=electric+vegetable+slicer", description:"Slice potato, carrot, and cucumber in seconds with less hand work.", condition:"New" },
  { id:"mini-projector", title:"Mini Home Projector for Movie Nights", source:"Amazon", category:"Electronics", price:69.99, oldPrice:129.99, rating:4.7, reviews:8640, image:"images/product4.webp", affiliateUrl:"https://www.amazon.com/s?k=mini+projector", description:"Small projector for bedroom movies, matches, and family nights.", condition:"New" },
  { id:"air-fryer", title:"Digital Air Fryer for Crispy Fries at Home", source:"Amazon", category:"Kitchen", price:79.99, oldPrice:139.99, rating:4.8, reviews:22150, image:"images/product5.webp", affiliateUrl:"https://www.amazon.com/s?k=digital+air+fryer", description:"Crispy food with less oil and easy touch controls.", condition:"New" },
  { id:"earbuds-ebay", title:"Wireless Earbuds with Charging Case, Refurbished", source:"eBay", category:"Electronics", price:24.99, oldPrice:59.99, rating:4.6, reviews:5420, image:"images/product6.webp", affiliateUrl:"https://www.ebay.com/sch/i.html?_nkw=wireless+earbuds+refurbished", description:"Clean sound and pocket case. Check seller rating and condition before buying.", condition:"Refurbished" },
  { id:"robot-vacuum", title:"Robot Vacuum for Daily Floor Cleaning", source:"Alibaba", category:"Home", price:129.99, oldPrice:249.99, rating:4.5, reviews:2760, image:"images/product7.webp", affiliateUrl:"https://www.alibaba.com/trade/search?SearchText=robot+vacuum", description:"Let the robot clean daily dust while you rest.", condition:"New" },
  { id:"smart-watch-ebay", title:"Smart Watch with Fitness Tracking, Open Box", source:"eBay", category:"Electronics", price:34.99, oldPrice:79.99, rating:4.7, reviews:6890, image:"images/product8.webp", affiliateUrl:"https://www.ebay.com/sch/i.html?_nkw=smart+watch+open+box", description:"Steps, heart rate, calls, and bright screen. Open box deal, check photos first.", condition:"Open Box" },
  { id:"backpack", title:"Anti Theft Laptop Backpack for Daily Travel", source:"Amazon", category:"Travel", price:29.99, oldPrice:54.99, rating:4.8, reviews:15320, image:"images/product9.webp", affiliateUrl:"https://www.amazon.com/s?k=anti+theft+laptop+backpack", description:"Safe zip, laptop space, and strong daily carry design.", condition:"New" },
  { id:"portable-blender", title:"Portable Blender Bottle for Fresh Juice Anywhere", source:"Alibaba", category:"Kitchen", price:14.99, oldPrice:34.99, rating:4.6, reviews:4310, image:"images/product10.webp", affiliateUrl:"https://www.alibaba.com/trade/search?SearchText=portable+blender+bottle", description:"Fresh juice at home, office, or gym in one small bottle.", condition:"New" },
];

const socialPlatforms = [
  ["facebook", "Facebook", "FB"],
  ["instagram", "Instagram", "IG"],
  ["tiktok", "TikTok", "TT"],
  ["youtube", "YouTube", "YT"],
  ["x", "X", "X"],
  ["whatsapp", "WhatsApp", "WA"],
  ["telegram", "Telegram", "TG"],
];

function money(value) {
  return "$" + Number(value || 0).toFixed(2);
}
function discount(product) {
  if (!product.oldPrice || product.oldPrice <= product.price) return 0;
  return Math.round((1 - product.price / product.oldPrice) * 100);
}
function sourceClass(source) {
  return "source-" + String(source || "amazon").toLowerCase();
}
function normalizeWhatsapp(value) {
  const text = String(value || "").trim();
  if (!text) return "";
  if (text.startsWith("http")) return text;
  const digits = text.replace(/\D/g, "");
  return digits ? "https://wa.me/" + digits : text;
}

function Logo({ onClick }) {
  return (
    <button className="logo" onClick={onClick} aria-label="AmandeAl home">
      <span className="logo-icon">✓</span>
      <span><b className="orange">Am</b><b className="navy">and</b><b className="blue">e</b><b className="green">Al</b></span>
    </button>
  );
}

function ProductCard({ product, saved, onSave, onOpen, onDeal }) {
  return (
    <article className="card">
      <div className="card-image" onClick={() => onOpen(product)}>
        <img src={product.image} alt={product.title} loading="lazy" />
        <span className={"badge " + sourceClass(product.source)}>{product.source}</span>
        {discount(product) > 0 && <span className="off-badge">{discount(product)}% OFF</span>}
        <button className={saved ? "heart saved" : "heart"} onClick={(e) => { e.stopPropagation(); onSave(product.id); }} aria-label="Save deal">{saved ? "♥" : "♡"}</button>
      </div>
      <div className="card-body">
        <p className="category">{product.category} {product.condition && product.condition !== "New" ? "· " + product.condition : ""}</p>
        <h3 onClick={() => onOpen(product)}>{product.title}</h3>
        <p className="rating">★★★★★ <b>{product.rating}</b> <span>({Number(product.reviews || 0).toLocaleString()})</span></p>
        <p className="price-row"><strong>{money(product.price)}</strong>{product.oldPrice > product.price && <del>{money(product.oldPrice)}</del>}</p>
        <button className={"deal-btn " + sourceClass(product.source)} onClick={() => onDeal(product)}>View on {product.source}</button>
      </div>
    </article>
  );
}

function Chatbot({ products, onOpen, onDeal }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { from:"bot", text:"Hi, I am here to help you find a good deal. Ask me anything, or tap a question below." }
  ]);
  const quick = ["Show deals under $20", "Biggest discount today?", "Is eBay safe?", "Delivery to Pakistan?", "Cash on delivery available?", "Does AmandeAl charge extra?"];

  function answer(question) {
    const q = question.toLowerCase();
    let picks = [];
    let text = "I can help with deals, price, delivery, returns, payment, Amazon, eBay, and Alibaba. Try asking for kitchen deals or deals under $20.";
    if (q.includes("under")) {
      const amount = Number((q.match(/\d+/) || [20])[0]);
      picks = products.filter(p => p.price <= amount).slice(0,3);
      text = picks.length ? "Here are good deals under $" + amount + ". Always check final price and shipping on the store page." : "I do not see a deal under that price right now.";
    } else if (q.includes("biggest") || q.includes("discount")) {
      picks = [...products].sort((a,b) => discount(b)-discount(a)).slice(0,3);
      text = "These have the biggest price cuts right now. Prices can change, so check today if you like one.";
    } else if (q.includes("kitchen")) {
      picks = products.filter(p => p.category === "Kitchen").slice(0,3);
      text = "Kitchen deals for you. Small tools, big time saving.";
    } else if (q.includes("ebay")) {
      picks = products.filter(p => p.source === "eBay").slice(0,3);
      text = "eBay can be safe if you check seller rating, item condition, photos, and return policy. Buy It Now is simple. Auction means bidding, highest bid wins.";
    } else if (q.includes("pakistan") || q.includes("delivery") || q.includes("shipping")) {
      text = "Delivery to Pakistan depends on the seller and product. Some Amazon and many Alibaba sellers ship to Pakistan. Shipping fee and time show on the product page before you pay.";
    } else if (q.includes("cash on delivery") || q.includes("cod") || q.includes("pay")) {
      text = "AmandeAl does not take orders or payments. Cash on delivery depends on Amazon, eBay, Alibaba, and the seller. Many international orders need card payment at checkout.";
    } else if (q.includes("extra") || q.includes("charge") || q.includes("free")) {
      text = "AmandeAl is free for you. You pay the price on Amazon, eBay, or Alibaba. If you buy through our link, the store may pay us a small commission at no extra cost to you.";
    } else if (q.includes("return") || q.includes("refund")) {
      text = "Returns and refunds are handled by Amazon, eBay, Alibaba, and the seller under their policy. Keep your order ID and contact the seller or platform support.";
    } else if (q.includes("alibaba") || q.includes("bulk") || q.includes("minimum")) {
      picks = products.filter(p => p.source === "Alibaba").slice(0,3);
      text = "Alibaba is best for bulk and factory prices. Check minimum order quantity and shipping before you decide. Total cost matters, not only product price.";
    } else if (q.includes("amazon")) {
      picks = products.filter(p => p.source === "Amazon").slice(0,3);
      text = "Amazon is good for single items and easier returns. Here are some Amazon finds.";
    }
    return { from:"bot", text, picks };
  }

  function send(textValue) {
    const question = (textValue || input).trim();
    if (!question) return;
    setMessages(prev => [...prev, { from:"user", text:question }, answer(question)]);
    setInput("");
  }

  return (
    <>
      <button className="chat-fab" onClick={() => setOpen(!open)}>{open ? "Close" : "Ask AmandeAl"}</button>
      {open && (
        <section className="chat-panel">
          <header><Logo /><span>Deal help</span></header>
          <div className="chat-messages">
            {messages.map((m, i) => (
              <div key={i} className={"chat-msg " + m.from}>
                <p>{m.text}</p>
                {m.picks && m.picks.map(p => (
                  <div className="chat-product" key={p.id}>
                    <img src={p.image} alt={p.title} />
                    <div><b>{p.title}</b><span>{money(p.price)} · {p.source}</span>
                    <div><button onClick={() => onOpen(p)}>Details</button><button onClick={() => onDeal(p)}>View Deal</button></div></div>
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="quick-row">{quick.map(q => <button key={q} onClick={() => send(q)}>{q}</button>)}</div>
          <form className="chat-form" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <input value={input} onChange={e => setInput(e.target.value)} placeholder="Ask about a deal..." />
            <button>Send</button>
          </form>
        </section>
      )}
    </>
  );
}

function AdminPanel({ products, setProducts, socialLinks, setSocialLinks, showToast, goHome }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState("zahidkhan.vydra@gmail.com");
  const [password, setPassword] = useState("");
  const [pin, setPinValue] = useState("");
  const [pinExists, setPinExists] = useState(null);
  const [unlocked, setUnlocked] = useState(isPinUnlocked());
  const [error, setError] = useState("");
  const [form, setForm] = useState({ title:"", source:"Amazon", category:"Home", price:"", oldPrice:"", rating:"4.5", reviews:"0", image:"images/product1.webp", affiliateUrl:"", description:"", condition:"New" });
  const [editingId, setEditingId] = useState(null);
  const [socialForm, setSocialForm] = useState(socialLinks || {});
  const [newsletter, setNewsletter] = useState([]);
  const [support, setSupport] = useState([]);
  const [clickCount, setClickCount] = useState(0);
  const [security, setSecurity] = useState({ currentPassword:"", newPassword:"", newPin:"" });
  const [zapierForm, setZapierForm] = useState({ webhookUrl:"", enabled:true });

  useEffect(() => { setSocialForm(socialLinks || {}); }, [socialLinks]);

  useEffect(() => {
    if (!isFirebaseReady) { setAuthLoading(false); return; }
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
      if (currentUser) {
        try { setPinExists(await hasPin(currentUser)); } catch { setPinExists(false); }
        setUnlocked(isPinUnlocked());
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!user || !unlocked || !isFirebaseReady) return;
    (async () => {
      try {
        const [newsSnap, supportSnap, clickSnap] = await Promise.all([
          getDocs(collection(db, "newsletter")),
          getDocs(collection(db, "supportMessages")),
          getDocs(collection(db, "clickEvents")),
        ]);
        setNewsletter(newsSnap.docs.map(d => ({ id:d.id, ...d.data() })));
        setSupport(supportSnap.docs.map(d => ({ id:d.id, ...d.data() })));
        setClickCount(clickSnap.size);
      } catch (e) { setError(e.message); }
    })();
  }, [user, unlocked]);

  useEffect(() => {
    if (!user || !unlocked || !isFirebaseReady) return;
    (async () => {
      try {
        const snap = await getDoc(doc(db, "adminPrivate", user.uid));
        if (snap.exists()) {
          const data = snap.data();
          setZapierForm({
            webhookUrl: data.zapierWebhookUrl || "",
            enabled: data.zapierEnabled !== false,
          });
        }
      } catch (e) { console.warn(e); }
    })();
  }, [user, unlocked]);

  async function login(e) {
    e.preventDefault(); setError("");
    try { await adminLogin(email.trim(), password); setPassword(""); showToast("Welcome back"); }
    catch (err) { setError("Login failed. Check email and password."); }
  }

  async function submitPin(e) {
    e.preventDefault(); setError("");
    try {
      if (!pinExists) { await setPin(user, pin); setPinExists(true); setUnlocked(true); showToast("PIN set. Admin unlocked."); }
      else {
        const ok = await checkPin(user, pin);
        if (!ok) { setError("Wrong PIN. Try again."); return; }
        setUnlocked(true); showToast("Admin unlocked");
      }
      setPinValue("");
    } catch (err) { setError(err.message); }
  }

  function absoluteUrl(value) {
    const text = String(value || "").trim();
    if (!text) return "";
    if (text.startsWith("http")) return text;
    const basePath = window.location.pathname.endsWith("/") ? window.location.pathname : window.location.pathname + "/";
    return window.location.origin + basePath + text.replace(/^\//, "");
  }

  function productPayload(product) {
    const productUrl = window.location.origin + window.location.pathname + "?product=" + encodeURIComponent(product.id);
    const off = discount(product);
    const categoryTag = String(product.category || "Shopping").replace(/[^a-z0-9]/gi, "");
    const caption = [
      product.title,
      "",
      "Price: " + money(product.price) + (product.oldPrice > product.price ? " (was " + money(product.oldPrice) + ")" : ""),
      off ? off + "% OFF" : "",
      "Store: " + product.source,
      product.rating ? "Rating: " + product.rating + " (" + Number(product.reviews || 0).toLocaleString() + " reviews)" : "",
      "",
      "See deal: " + productUrl,
      "",
      "#AmandeAl #Deals" + (categoryTag ? " #" + categoryTag : ""),
    ].filter(Boolean).join("\n");
    return {
      event: "new_product",
      id: product.id,
      title: product.title,
      source: product.source,
      category: product.category,
      condition: product.condition || "New",
      price: Number(product.price || 0),
      oldPrice: Number(product.oldPrice || 0),
      discount: off,
      rating: Number(product.rating || 0),
      reviews: Number(product.reviews || 0),
      image: absoluteUrl(product.image),
      affiliateUrl: product.affiliateUrl,
      productUrl,
      description: product.description || "",
      caption,
      createdAt: Date.now(),
    };
  }

  async function sendToZapier(product, options = {}) {
    const webhookUrl = String(zapierForm.webhookUrl || "").trim();
    if (!webhookUrl) {
      if (!options.silent) setError("First paste and save your Zapier webhook URL.");
      return false;
    }
    if (!zapierForm.enabled && !options.force) {
      if (!options.silent) setError("Zapier auto send is off. Turn it on and save.");
      return false;
    }
    try {
      await fetch(webhookUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(productPayload(product)),
      });
      if (!options.silent) showToast("Sent to Zapier");
      return true;
    } catch {
      if (!options.silent) setError("Could not send to Zapier. Check webhook URL.");
      return false;
    }
  }

  async function saveZapier(e) {
    e.preventDefault(); setError("");
    const webhookUrl = String(zapierForm.webhookUrl || "").trim();
    if (webhookUrl && !webhookUrl.startsWith("https://")) {
      setError("Zapier webhook URL must start with https://");
      return;
    }
    try {
      await setDoc(doc(db, "adminPrivate", user.uid), {
        zapierWebhookUrl: webhookUrl,
        zapierEnabled: Boolean(zapierForm.enabled),
        zapierUpdatedAt: Date.now(),
      }, { merge:true });
      setZapierForm({ webhookUrl, enabled:Boolean(zapierForm.enabled) });
      showToast("Zapier setting saved");
    } catch (err) { setError(err.message); }
  }

  async function testZapier() {
    const sample = products[0] || {
      id:"test-product", title:"AmandeAl Test Deal", source:"Amazon", category:"Home",
      price:19.99, oldPrice:39.99, rating:4.8, reviews:1200,
      image:"images/product1.webp", affiliateUrl:window.location.origin,
      description:"Test product from AmandeAl Admin.", condition:"New",
    };
    await sendToZapier(sample, { force:true });
  }

  async function saveProduct(e) {
    e.preventDefault(); setError("");
    const data = {
      title:form.title.trim(), source:form.source, category:form.category.trim() || "General",
      price:Number(form.price), oldPrice:Number(form.oldPrice || form.price), rating:Number(form.rating || 0),
      reviews:Number(form.reviews || 0), image:form.image.trim(), affiliateUrl:form.affiliateUrl.trim(),
      description:form.description.trim(), condition:form.condition || "New", updatedAt:Date.now()
    };
    if (!data.title || !data.price || !data.affiliateUrl) { setError("Title, price, and affiliate link are required."); return; }
    try {
      if (editingId) {
        await setDoc(doc(db, "products", editingId), data, { merge:true });
        setProducts(prev => prev.map(p => p.id === editingId ? { ...p, ...data } : p));
        showToast("Product updated");
      } else {
        const ref = await addDoc(collection(db, "products"), data);
        const newProduct = { id:ref.id, ...data };
        setProducts(prev => [newProduct, ...prev]);
        const sentToZapier = await sendToZapier(newProduct, { silent:true });
        showToast(sentToZapier ? "Product added and sent to Zapier" : "Product added");
      }
      setEditingId(null);
      setForm({ title:"", source:"Amazon", category:"Home", price:"", oldPrice:"", rating:"4.5", reviews:"0", image:"images/product1.webp", affiliateUrl:"", description:"", condition:"New" });
    } catch (err) { setError(err.message); }
  }

  async function removeProduct(product) {
    if (!window.confirm("Delete this product?")) return;
    try { await deleteDoc(doc(db, "products", product.id)); setProducts(prev => prev.filter(p => p.id !== product.id)); showToast("Product deleted"); }
    catch (err) { setError(err.message); }
  }

  async function importSeed() {
    try {
      await Promise.all(seedProducts.map(p => {
        const { id, ...data } = p;
        return setDoc(doc(db, "products", id), data, { merge:true });
      }));
      setProducts(seedProducts);
      showToast("Demo products saved to Firebase");
    } catch (err) { setError(err.message); }
  }

  async function saveSocial(e) {
    e.preventDefault(); setError("");
    const clean = {};
    for (const [key] of socialPlatforms) {
      let value = String(socialForm[key] || "").trim();
      if (key === "whatsapp") value = normalizeWhatsapp(value);
      if (value && !value.startsWith("http")) { setError(key + " link must start with https://"); return; }
      clean[key] = value;
    }
    try {
      await setDoc(doc(db, "settings", "socialLinks"), clean, { merge:true });
      setSocialLinks(clean);
      showToast("Social links saved");
    } catch (err) { setError(err.message); }
  }

  async function submitSecurity(e) {
    e.preventDefault(); setError("");
    try {
      if (security.newPassword) {
        await changeAdminPassword(user, security.currentPassword, security.newPassword);
        showToast("Password changed");
      }
      if (security.newPin) {
        await changePin(user, security.currentPassword, security.newPin);
        showToast("PIN changed");
      }
      setSecurity({ currentPassword:"", newPassword:"", newPin:"" });
    } catch (err) { setError("Security change failed. Check current password."); }
  }

  if (!isFirebaseReady) {
    return <main className="page narrow"><section className="panel">
      <h1>Admin setup needed</h1>
      <p>Firebase config is not added yet. Add your Firebase values in .env file or GitHub Secrets, then deploy again.</p>
      <p>After that, Admin will ask for password first, then PIN. Only you can change products and social links.</p>
      <button className="primary" onClick={goHome}>Back to website</button>
    </section></main>;
  }

  if (authLoading) return <main className="page narrow"><section className="panel"><h1>Loading Admin...</h1></section></main>;

  if (!user) {
    return <main className="page narrow"><section className="panel auth-panel">
      <Logo />
      <h1>Admin Login</h1>
      <p>Only the owner can enter here.</p>
      {error && <p className="error">{error}</p>}
      <form onSubmit={login}>
        <label>Email<input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
        <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
        <button className="primary full">Login</button>
      </form>
      <button className="ghost" onClick={goHome}>Back to website</button>
    </section></main>;
  }

  if (!unlocked) {
    return <main className="page narrow"><section className="panel auth-panel">
      <Logo />
      <h1>{pinExists ? "Enter PIN" : "Set Your PIN"}</h1>
      <p>{pinExists ? "Password done. Now enter your PIN." : "First time setup. Choose a 4 to 6 digit PIN."}</p>
      {error && <p className="error">{error}</p>}
      <form onSubmit={submitPin}>
        <label>PIN<input inputMode="numeric" type="password" maxLength="6" value={pin} onChange={e => setPinValue(e.target.value.replace(/\D/g, ""))} required /></label>
        <button className="primary full">{pinExists ? "Unlock Admin" : "Set PIN and Open Admin"}</button>
      </form>
      <button className="ghost" onClick={async () => { await adminLogout(); setUnlocked(false); }}>Logout</button>
    </section></main>;
  }

  return (
    <main className="page admin-page">
      <div className="admin-head">
        <div><p className="eyebrow">Owner only</p><h1>AmandeAl Admin</h1><p>{user.email}</p></div>
        <div className="row-actions">
          <button onClick={() => { lockPin(); setUnlocked(false); }}>Lock PIN</button>
          <button onClick={async () => { await adminLogout(); setUnlocked(false); }}>Logout</button>
          <button className="primary" onClick={goHome}>Website</button>
        </div>
      </div>
      {error && <p className="error">{error}</p>}
      <section className="stats">
        <div><b>{products.length}</b><span>Products</span></div>
        <div><b>{clickCount}</b><span>Deal clicks</span></div>
        <div><b>{newsletter.length}</b><span>Newsletter emails</span></div>
        <div><b>{support.length}</b><span>Support messages</span></div>
      </section>

      <section className="panel">
        <h2>{editingId ? "Edit Product" : "Add Product"}</h2>
        <form className="form-grid" onSubmit={saveProduct}>
          <label>Title<input value={form.title} onChange={e => setForm({...form, title:e.target.value})} required /></label>
          <label>Store<select value={form.source} onChange={e => setForm({...form, source:e.target.value})}><option>Amazon</option><option>eBay</option><option>Alibaba</option></select></label>
          <label>Category<input value={form.category} onChange={e => setForm({...form, category:e.target.value})} /></label>
          <label>Condition<select value={form.condition} onChange={e => setForm({...form, condition:e.target.value})}><option>New</option><option>Refurbished</option><option>Open Box</option><option>Used</option></select></label>
          <label>Price<input type="number" step="0.01" value={form.price} onChange={e => setForm({...form, price:e.target.value})} required /></label>
          <label>Old price<input type="number" step="0.01" value={form.oldPrice} onChange={e => setForm({...form, oldPrice:e.target.value})} /></label>
          <label>Rating<input type="number" step="0.1" min="0" max="5" value={form.rating} onChange={e => setForm({...form, rating:e.target.value})} /></label>
          <label>Reviews<input type="number" value={form.reviews} onChange={e => setForm({...form, reviews:e.target.value})} /></label>
          <label>Image path or link<input value={form.image} onChange={e => setForm({...form, image:e.target.value})} /></label>
          <label>Affiliate link<input value={form.affiliateUrl} onChange={e => setForm({...form, affiliateUrl:e.target.value})} required /></label>
          <label className="wide">Description<textarea value={form.description} onChange={e => setForm({...form, description:e.target.value})} /></label>
          <div className="row-actions wide"><button className="primary">{editingId ? "Save Changes" : "Add Product"}</button>{editingId && <button type="button" onClick={() => setEditingId(null)}>Cancel edit</button>}<button type="button" onClick={importSeed}>Save demo products to Firebase</button></div>
        </form>
      </section>

      <section className="panel">
        <h2>Products</h2>
        <div className="admin-list">
          {products.map(p => <div key={p.id} className="admin-row">
            <img src={p.image} alt={p.title} /><div><b>{p.title}</b><span>{p.source} · {money(p.price)} · {p.category}</span></div>
            <button onClick={() => { setEditingId(p.id); setForm({ ...p, price:String(p.price), oldPrice:String(p.oldPrice || ""), rating:String(p.rating || ""), reviews:String(p.reviews || 0) }); window.scrollTo({top:0, behavior:"smooth"}); }}>Edit</button>
            <button type="button" onClick={() => sendToZapier(p)}>Send to Zapier</button>
            <button className="danger" onClick={() => removeProduct(p)}>Delete</button>
          </div>)}
        </div>
      </section>

      <section className="panel">
        <h2>Social Media Links</h2>
        <form className="form-grid" onSubmit={saveSocial}>
          {socialPlatforms.map(([key,label]) => <label key={key}>{label}<input value={socialForm[key] || ""} onChange={e => setSocialForm({...socialForm, [key]:e.target.value})} placeholder={key === "whatsapp" ? "92300xxxxxxx or wa.me link" : "Paste your " + label + " link"} /></label>)}
          <div className="wide"><button className="primary">Save Social Links</button></div>
        </form>
      </section>

      <section className="panel">
        <h2>Zapier Social Media Automation</h2>
        <p>New product add karte hi website Zapier ko product bhej degi. Phir Zapier tumhare social media par post karega.</p>
        <form className="form-grid" onSubmit={saveZapier}>
          <label className="wide">Zapier webhook URL<input value={zapierForm.webhookUrl} onChange={e => setZapierForm({...zapierForm, webhookUrl:e.target.value})} placeholder="https://hooks.zapier.com/hooks/catch/..." /></label>
          <label><span><input type="checkbox" style={{width:"auto"}} checked={zapierForm.enabled} onChange={e => setZapierForm({...zapierForm, enabled:e.target.checked})} /> Auto send new products</span></label>
          <div className="row-actions wide">
            <button className="primary">Save Zapier</button>
            <button type="button" onClick={testZapier}>Send Test Product</button>
          </div>
          <p className="muted wide">Webhook URL kisi ko mat bhejo. Purane product ko bhejne ke liye upar Products list me Send to Zapier button hai.</p>
        </form>
      </section>

      <section className="panel">
        <h2>Password and PIN</h2>
        <form className="form-grid" onSubmit={submitSecurity}>
          <label>Current password<input type="password" value={security.currentPassword} onChange={e => setSecurity({...security, currentPassword:e.target.value})} required /></label>
          <label>New password<input type="password" value={security.newPassword} onChange={e => setSecurity({...security, newPassword:e.target.value})} placeholder="Leave empty if not changing" /></label>
          <label>New PIN<input inputMode="numeric" type="password" maxLength="6" value={security.newPin} onChange={e => setSecurity({...security, newPin:e.target.value.replace(/\D/g, "")})} placeholder="4 to 6 digits" /></label>
          <div className="wide"><button className="primary">Save Security Changes</button></div>
        </form>
      </section>

      <section className="two-col">
        <div className="panel"><h2>Newsletter</h2>{newsletter.length ? newsletter.map(n => <p key={n.id}>{n.email}</p>) : <p>No emails yet.</p>}</div>
        <div className="panel"><h2>Support Messages</h2>{support.length ? support.map(s => <div key={s.id} className="message"><b>{s.name || "Visitor"}</b><span>{s.email}</span><p>{s.message}</p></div>) : <p>No messages yet.</p>}</div>
      </section>
    </main>
  );
}

export default function App() {
  const [page, setPage] = useState(window.location.hash === "#admin" ? "admin" : "home");
  const [products, setProducts] = useState(seedProducts);
  const [socialLinks, setSocialLinks] = useState({});
  const [selected, setSelected] = useState(null);
  const [wishlist, setWishlist] = useState(() => JSON.parse(localStorage.getItem("amandeal_wishlist") || "[]"));
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [source, setSource] = useState("All");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("best");
  const [toast, setToast] = useState("");
  const [highlightIndex, setHighlightIndex] = useState(0);
  const [highlightPaused, setHighlightPaused] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const logoClicks = useRef([]);

  function showToast(text) {
    setToast(text);
    window.setTimeout(() => setToast(""), 2600);
  }

  useEffect(() => { localStorage.setItem("amandeal_wishlist", JSON.stringify(wishlist)); }, [wishlist]);

  useEffect(() => {
    if (!isFirebaseReady) return;
    (async () => {
      try {
        const productSnap = await getDocs(collection(db, "products"));
        if (!productSnap.empty) setProducts(productSnap.docs.map(d => ({ id:d.id, ...d.data() })));
        const socialSnap = await getDoc(doc(db, "settings", "socialLinks"));
        if (socialSnap.exists()) setSocialLinks(socialSnap.data());
      } catch (e) { console.warn(e); }
    })();
  }, []);

  useEffect(() => {
    const productId = new URLSearchParams(window.location.search).get("product");
    if (!productId) return;
    const found = products.find(p => p.id === productId);
    if (found) setSelected(found);
  }, [products]);

  const highlightProducts = useMemo(() => [...products].sort((a,b) => (b.rating-a.rating) || (discount(b)-discount(a))).slice(0,5), [products]);
  useEffect(() => {
    if (highlightPaused || highlightProducts.length < 2) return;
    const timer = window.setInterval(() => setHighlightIndex(i => (i+1) % highlightProducts.length), 2000);
    return () => window.clearInterval(timer);
  }, [highlightPaused, highlightProducts.length]);

  const categories = useMemo(() => ["All", ...new Set(products.map(p => p.category))], [products]);
  const filtered = useMemo(() => {
    let list = products.filter(p =>
      (source === "All" || p.source === source) &&
      (category === "All" || p.category === category) &&
      (p.title + " " + p.category + " " + p.source).toLowerCase().includes(search.toLowerCase())
    );
    if (sort === "price-low") list.sort((a,b) => a.price-b.price);
    if (sort === "price-high") list.sort((a,b) => b.price-a.price);
    if (sort === "discount") list.sort((a,b) => discount(b)-discount(a));
    if (sort === "rating") list.sort((a,b) => b.rating-a.rating);
    return list;
  }, [products, search, source, category, sort]);

  const bestDeals = useMemo(() => [...products].sort((a,b) => b.rating-a.rating).slice(0,4), [products]);
  const trending = useMemo(() => [...products].sort((a,b) => discount(b)-discount(a)).slice(0,8), [products]);
  const highlight = highlightProducts[highlightIndex % Math.max(highlightProducts.length,1)] || products[0];
  const maxDiscount = Math.max(...products.map(discount), 0);

  function go(nextPage) {
    setPage(nextPage);
    window.location.hash = nextPage === "admin" ? "admin" : "";
    window.scrollTo({ top:0, behavior:"smooth" });
  }

  function logoClick() {
    const now = Date.now();
    logoClicks.current = [...logoClicks.current.filter(t => now-t < 3000), now];
    if (logoClicks.current.length >= 5) { logoClicks.current = []; go("admin"); }
    else go("home");
  }

  function toggleSave(id) {
    setWishlist(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    showToast(wishlist.includes(id) ? "Removed from saved deals" : "Saved. Find it in Saved Deals.");
  }

  async function openDeal(product) {
    if (isFirebaseReady) {
      try { await addDoc(collection(db, "clickEvents"), { productId:product.id, source:product.source, createdAt:Date.now() }); } catch {}
    }
    window.open(product.affiliateUrl, "_blank", "noopener,noreferrer");
  }

  async function saveNewsletter(e) {
    e.preventDefault();
    const email = new FormData(e.target).get("email");
    if (isFirebaseReady) {
      try { await addDoc(collection(db, "newsletter"), { email, createdAt:Date.now() }); showToast("Done. Deal alerts will come to your inbox."); }
      catch { showToast("Could not save email. Try again."); }
    } else showToast("Demo mode. Connect Firebase to save emails.");
    e.target.reset();
  }

  async function saveSupport(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target).entries());
    if (isFirebaseReady) {
      try { await addDoc(collection(db, "supportMessages"), { ...data, createdAt:Date.now() }); showToast("Message sent. We will reply soon."); }
      catch { showToast("Could not send message. Try again."); }
    } else showToast("Demo mode. Connect Firebase to save messages.");
    e.target.reset(); setSupportOpen(false);
  }

  const cardProps = { onSave:toggleSave, onOpen:setSelected, onDeal:openDeal };

  return (
    <div>
      <div className="marquee-wrap"><div className="marquee">
        {[...products, ...products].map((p,i) => <button key={p.id+i} onClick={() => setSelected(p)}><img src={p.image} alt="" /><span>{p.title}</span><b>{money(p.price)}</b></button>)}
      </div></div>

      <header className="header">
        <Logo onClick={logoClick} />
        <nav>
          <button onClick={() => go("home")}>Home</button>
          <button onClick={() => go("shop")}>Shop</button>
          <button onClick={() => go("deals")}>Deals</button>
        </nav>
        <div className="header-actions">
          <input value={search} onChange={e => { setSearch(e.target.value); if (page !== "shop") setPage("shop"); }} placeholder="Search deals..." />
          <button className="saved-btn" onClick={() => setWishlistOpen(true)}>♥ Saved ({wishlist.length})</button>
        </div>
      </header>

      {page === "admin" ? (
        <AdminPanel products={products} setProducts={setProducts} socialLinks={socialLinks} setSocialLinks={setSocialLinks} showToast={showToast} goHome={() => go("home")} />
      ) : page === "shop" || page === "deals" ? (
        <main className="page">
          <p className="eyebrow">{page === "deals" ? "Price cuts" : "All stores"}</p>
          <h1>{page === "deals" ? "Today's Deals" : "Shop Amazon, eBay and Alibaba Deals"}</h1>
          <section className="filters">
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search product..." />
            <select value={source} onChange={e => setSource(e.target.value)}><option>All</option><option>Amazon</option><option>eBay</option><option>Alibaba</option></select>
            <select value={category} onChange={e => setCategory(e.target.value)}>{categories.map(c => <option key={c}>{c}</option>)}</select>
            <select value={sort} onChange={e => setSort(e.target.value)}>
              <option value="best">Best match</option><option value="discount">Biggest discount</option>
              <option value="rating">Highest rating</option><option value="price-low">Price low to high</option><option value="price-high">Price high to low</option>
            </select>
          </section>
          <section className="grid">
            {(page === "deals" ? filtered.filter(p => discount(p) >= 25) : filtered).map(p => <ProductCard key={p.id} product={p} saved={wishlist.includes(p.id)} {...cardProps} />)}
          </section>
          {filtered.length === 0 && <p className="empty">No deal found. Try another word.</p>}
        </main>
      ) : (
        <main>
          <section className="hero page">
            <div>
              <p className="eyebrow">Aman ke saath, sahi deal ke saath</p>
              <h1>Tired of fake discounts and hours of searching?</h1>
              <p className="hero-text">You find honest Amazon, eBay, and Alibaba deals in one place. You compare price and rating. You check out safely on the store. No extra cost to you.</p>
              <div className="row-actions">
                <button className="primary big" onClick={() => go("deals")}>See today's best deals</button>
                <button className="big" onClick={() => go("shop")}>Browse all deals</button>
              </div>
              <p className="trust-line">No extra cost to you · Checkout on Amazon, eBay, or Alibaba · Always check final price there</p>
              <p className="legend"><b className="orange">Am</b> = Amazon · <b className="blue">e</b> = eBay · <b className="green">Al</b> = Alibaba</p>
            </div>
            {highlight && <article className="highlight" onMouseEnter={() => setHighlightPaused(true)} onMouseLeave={() => setHighlightPaused(false)} onTouchStart={() => setHighlightPaused(true)} onTouchEnd={() => setHighlightPaused(false)}>
              <img src={highlight.image} alt={highlight.title} />
              <span className={"badge " + sourceClass(highlight.source)}>{highlight.source}</span>
              {discount(highlight) > 0 && <span className="off-badge">{discount(highlight)}% OFF</span>}
              <div className="highlight-body">
                <p className="category">Highlight deal · {highlight.category}</p>
                <h2>{highlight.title}</h2>
                <p className="rating">★★★★★ <b>{highlight.rating}</b> <span>({Number(highlight.reviews).toLocaleString()} reviews)</span></p>
                <p className="price-row large"><strong>{money(highlight.price)}</strong><del>{money(highlight.oldPrice)}</del></p>
                <div className="row-actions">
                  <button className={"deal-btn grow " + sourceClass(highlight.source)} onClick={() => openDeal(highlight)}>View on {highlight.source}</button>
                  <button onClick={() => toggleSave(highlight.id)}>{wishlist.includes(highlight.id) ? "♥ Saved" : "♡ Save"}</button>
                </div>
              </div>
            </article>}
          </section>

          <section className="page section">
            <div className="section-head"><div><p className="eyebrow">Handpicked for you</p><h2>Best Deals Today</h2></div><button onClick={() => go("deals")}>View all deals</button></div>
            <div className="grid">{bestDeals.map(p => <ProductCard key={p.id} product={p} saved={wishlist.includes(p.id)} {...cardProps} />)}</div>
          </section>

          <section className="page section">
            <div className="section-head"><div><p className="eyebrow">Prices dropped</p><h2>Trending Price Cuts</h2></div><button onClick={() => go("shop")}>Shop all</button></div>
            <div className="grid">{trending.map(p => <ProductCard key={p.id} product={p} saved={wishlist.includes(p.id)} {...cardProps} />)}</div>
          </section>

          <section className="page section two-col">
            <div className="panel"><h2>How it works</h2><ol className="steps"><li><b>You find a deal here.</b><span>Compare price, rating, and store.</span></li><li><b>You tap View Deal.</b><span>Check price, shipping, condition, and reviews on the store.</span></li><li><b>You pay there, safely.</b><span>AmandeAl never takes your card details.</span></li></ol></div>
            <div className="panel"><h2>Our promise to you</h2><ul className="check-list"><li>No extra cost to you</li><li>Honest discount math</li><li>Clear Amazon, eBay, and Alibaba badges</li><li>Prices can change, final price is on the store page</li><li>Returns and refunds are handled by the store and seller</li></ul></div>
          </section>

          <section className="page section two-col">
            <div className="panel"><div className="avatar">AA</div><h2>A quick note from behind AmandeAl</h2><p>I started AmandeAl because finding a real deal took too long. Prices looked big, but discounts were fake. Aman means peace and safety. Am is Amazon, e is eBay, Al is Alibaba. One honest place, three big stores, and a deal that feels safe.</p><p><b>Founder, AmandeAl</b></p></div>
            <div className="panel"><h2>How we pick deals</h2><ul className="check-list"><li>Rating 4.5 or higher focus</li><li>Real price cut, not fake crossed price</li><li>Amazon for single items and easier returns</li><li>eBay for refurbished, open box, and rare finds</li><li>Alibaba for bulk and factory prices</li><li>Always check shipping and minimum order</li></ul></div>
          </section>

          <section className="page stats">
            <div><b>{products.length}</b><span>Deals listed</span></div>
            <div><b>{maxDiscount}%</b><span>Biggest price cut</span></div>
            <div><b>4.5+</b><span>Rating focus</span></div>
            <div><b>3</b><span>Trusted stores</span></div>
          </section>

          <section className="page section narrow">
            <h2>Questions people ask us</h2>
            {[
              ["Does AmandeAl charge me anything extra?", "No. You pay the price on Amazon, eBay, or Alibaba. If you buy through our link, the store may pay us a small commission at no extra cost to you."],
              ["Where do I actually check out?", "On the Amazon, eBay, or Alibaba product page after you tap View Deal. AmandeAl does not take payment or card details."],
              ["How often are deals updated?", "Deals are checked and refreshed regularly. Prices and stock can change on the store, so final price is always on their page."],
              ["Can I return a product?", "Returns and refunds are handled by Amazon, eBay, Alibaba, and the seller under their policy. Keep your order ID."],
              ["Amazon, eBay, or Alibaba, which should I choose?", "Amazon for single items, eBay for refurbished and rare finds, Alibaba for bulk. Compare total price with shipping."],
            ].map(([q,a]) => <details key={q} className="faq"><summary>{q}</summary><p>{a}</p></details>)}
          </section>

          <section className="page newsletter">
            <div><h2>Want good deals in your inbox?</h2><p>One short email when we find a deal worth your money. No spam.</p></div>
            <form onSubmit={saveNewsletter}><input name="email" type="email" placeholder="Your email" required /><button className="primary">Get Deal Alerts</button></form>
          </section>
        </main>
      )}

      <footer>
        <div className="page footer-grid">
          <div>
            <Logo onClick={() => go("home")} />
            <p>AmandeAl helps you find honest Amazon, eBay, and Alibaba deals in one place, compare quickly, and buy safely on the store.</p>
            <p className="legend"><b className="orange">Am</b> = Amazon · <b className="blue">e</b> = eBay · <b className="green">Al</b> = Alibaba</p>
            <h3>Follow AmandeAl</h3>
            <div className="social-row">
              {socialPlatforms.filter(([key]) => socialLinks[key]).map(([key,label,short]) => <a key={key} href={key === "whatsapp" ? normalizeWhatsapp(socialLinks[key]) : socialLinks[key]} target="_blank" rel="noopener noreferrer" aria-label={label}>{short}</a>)}
              {!socialPlatforms.some(([key]) => socialLinks[key]) && <span>Social links coming soon</span>}
            </div>
          </div>
          <div><h3>Shop</h3><button onClick={() => go("shop")}>All Deals</button><button onClick={() => go("deals")}>Today's Deals</button><button onClick={() => setWishlistOpen(true)}>Saved Deals</button></div>
          <div><h3>Help</h3><button onClick={() => setSupportOpen(true)}>Contact Us</button><button onClick={() => go("admin")}>Admin Login</button><p>Returns and refunds are handled by the store and seller.</p></div>
          <div><h3>Affiliate Disclosure</h3><p>If you buy through links on AmandeAl, Amazon, eBay, or Alibaba may pay us a small commission. Your price stays the same.</p></div>
        </div>
        <p className="copyright">© {new Date().getFullYear()} AmandeAl. Aman ke saath, sahi deal ke saath.</p>
      </footer>

      {selected && <div className="modal-backdrop" onClick={() => setSelected(null)}><article className="modal product-modal" onClick={e => e.stopPropagation()}>
        <button className="close" onClick={() => setSelected(null)}>×</button>
        <img src={selected.image} alt={selected.title} />
        <div><span className={"badge static " + sourceClass(selected.source)}>{selected.source}</span>
        <h2>{selected.title}</h2><p>{selected.description}</p>
        <p className="rating">★★★★★ <b>{selected.rating}</b> <span>({Number(selected.reviews).toLocaleString()} reviews)</span></p>
        <p className="price-row large"><strong>{money(selected.price)}</strong><del>{money(selected.oldPrice)}</del><span>{discount(selected)}% off</span></p>
        <p className="muted">Condition: {selected.condition || "New"}. Always check final price, shipping, and seller rating on {selected.source} before paying.</p>
        <div className="row-actions"><button className={"deal-btn grow " + sourceClass(selected.source)} onClick={() => openDeal(selected)}>View on {selected.source}</button><button onClick={() => toggleSave(selected.id)}>{wishlist.includes(selected.id) ? "♥ Saved" : "♡ Save"}</button></div></div>
      </article></div>}

      {wishlistOpen && <div className="modal-backdrop" onClick={() => setWishlistOpen(false)}><section className="modal" onClick={e => e.stopPropagation()}>
        <button className="close" onClick={() => setWishlistOpen(false)}>×</button><h2>Saved Deals</h2>
        {products.filter(p => wishlist.includes(p.id)).map(p => <div className="admin-row" key={p.id}><img src={p.image} alt={p.title} /><div><b>{p.title}</b><span>{money(p.price)} · {p.source}</span></div><button onClick={() => openDeal(p)}>View Deal</button><button onClick={() => toggleSave(p.id)}>Remove</button></div>)}
        {wishlist.length === 0 && <p>No saved deals yet. Tap the heart on any product.</p>}
      </section></div>}

      {supportOpen && <div className="modal-backdrop" onClick={() => setSupportOpen(false)}><section className="modal" onClick={e => e.stopPropagation()}>
        <button className="close" onClick={() => setSupportOpen(false)}>×</button><h2>Contact AmandeAl</h2>
        <form className="form-grid" onSubmit={saveSupport}>
          <label>Name<input name="name" required /></label>
          <label>Email<input name="email" type="email" required /></label>
          <label className="wide">Message<textarea name="message" required /></label>
          <button className="primary">Send Message</button>
        </form>
      </section></div>}

      <Chatbot products={products} onOpen={setSelected} onDeal={openDeal} />
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
