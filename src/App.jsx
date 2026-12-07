import { useEffect, useMemo, useState } from "react";
import {
  Search, Plus, MapPin, CalendarDays, Tag, Package,
  CheckCircle2, X, ImagePlus, ArrowRight, ShieldCheck
} from "lucide-react";
import "./App.css";

const starterItems = [
  {
    id: 1, type: "lost", name: "Black Wallet", category: "Accessories",
    color: "Black", location: "College Canteen", date: "2026-12-06",
    description: "A black wallet with cards inside. Lost near the canteen.",
    image: "", status: "open", createdAt: Date.now()
  },
  {
    id: 2, type: "found", name: "Black wallet", category: "Accessories",
    color: "Black", location: "College Canteen", date: "2026-12-06",
    description: "Found a black wallet near the canteen counter.",
    image: "", status: "open", createdAt: Date.now() - 1000
  },
  {
    id: 3, type: "found", name: "Water Bottle", category: "Bottles",
    color: "Blue", location: "Library", date: "2026-12-05",
    description: "Blue steel bottle left on a library desk.",
    image: "", status: "open", createdAt: Date.now() - 2000
  }
];

function loadItems() {
  try {
    const saved = localStorage.getItem("campusfind-items");
    return saved ? JSON.parse(saved) : starterItems;
  } catch {
    return starterItems;
  }
}

export default function App() {
  const [items, setItems] = useState(loadItems);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({
    type: "lost", name: "", category: "Accessories", color: "",
    location: "", date: new Date().toISOString().slice(0, 10),
    description: "", image: ""
  });

  useEffect(() => {
    localStorage.setItem("campusfind-items", JSON.stringify(items));
  }, [items]);

  const visibleItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesFilter = filter === "all" || item.type === filter;
      const haystack = [item.name, item.category, item.color, item.location, item.description]
        .join(" ").toLowerCase();
      return matchesFilter && (!q || haystack.includes(q));
    }).sort((a, b) => b.createdAt - a.createdAt);
  }, [items, query, filter]);

  const matches = useMemo(() => {
    const lost = items.filter((item) => item.type === "lost" && item.status === "open");
    const found = items.filter((item) => item.type === "found" && item.status === "open");
    return lost.map((lostItem) => {
      const ranked = found.map((foundItem) => {
        let score = 0;
        if (lostItem.category === foundItem.category) score += 2;
        if (lostItem.color && lostItem.color.toLowerCase() === foundItem.color.toLowerCase()) score += 2;
        if (lostItem.location.toLowerCase() === foundItem.location.toLowerCase()) score += 2;
        const words = lostItem.name.toLowerCase().split(/\W+/).filter((w) => w.length > 2);
        if (words.some((word) => foundItem.name.toLowerCase().includes(word))) score += 2;
        return { item: foundItem, score };
      }).filter((entry) => entry.score >= 4).sort((a, b) => b.score - a.score);
      return { lostItem, ranked };
    }).filter((entry) => entry.ranked.length);
  }, [items]);

  function updateForm(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleImage(file) {
    if (!file) return;
    if (file.size > 1024 * 1024) {
      setNotice("Please choose an image smaller than 1 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => updateForm("image", reader.result);
    reader.readAsDataURL(file);
  }

  function submitReport(event) {
    event.preventDefault();
    if (!form.name.trim() || !form.location.trim() || !form.description.trim()) {
      setNotice("Please fill in the item name, location and description.");
      return;
    }
    const newItem = {
      ...form, id: Date.now(), status: "open", createdAt: Date.now()
    };
    setItems((current) => [newItem, ...current]);
    setForm({
      type: "lost", name: "", category: "Accessories", color: "",
      location: "", date: new Date().toISOString().slice(0, 10),
      description: "", image: ""
    });
    setShowForm(false);
    setNotice("Your report has been added.");
  }

  function markReturned(id) {
    setItems((current) => current.map((item) =>
      item.id === id ? { ...item, status: "returned" } : item
    ));
  }

  function deleteItem(id) {
    setItems((current) => current.filter((item) => item.id !== id));
  }

  const lostCount = items.filter((item) => item.type === "lost" && item.status === "open").length;
  const foundCount = items.filter((item) => item.type === "found" && item.status === "open").length;
  const returnedCount = items.filter((item) => item.status === "returned").length;

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="CampusFind home">
          <span className="brand-mark"><Package size={22} /></span>
          <span>Campus<span>Find</span></span>
        </a>
        <nav>
          <a href="#browse">Browse items</a>
          <a href="#matches">Smart matches</a>
        </nav>
        <button className="button button-primary top-action" onClick={() => setShowForm(true)}>
          <Plus size={17} /> Report an item
        </button>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><ShieldCheck size={15} /> MADE FOR YOUR CAMPUS</div>
            <h1>Lost something?<br /><span>Let's bring it back.</span></h1>
            <p>A simple place for students to report lost items, share found items and help each other reunite with what matters.</p>
            <div className="hero-actions">
              <button className="button button-primary" onClick={() => { setForm((f) => ({ ...f, type: "lost" })); setShowForm(true); }}>
                I lost something <ArrowRight size={17} />
              </button>
              <button className="button button-light" onClick={() => { setForm((f) => ({ ...f, type: "found" })); setShowForm(true); }}>
                I found something
              </button>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="orbit orbit-one"></div><div className="orbit orbit-two"></div>
            <div className="hero-card"><Package size={54} strokeWidth={1.4} /><span>FOUND IT?</span><small>Help it find its owner.</small></div>
            <div className="float-tag tag-one"><CheckCircle2 size={16} /> Returned to owner</div>
            <div className="float-tag tag-two"><MapPin size={16} /> College campus</div>
          </div>
        </section>

        <section className="stats">
          <div><strong>{lostCount}</strong><span>Lost reports</span></div>
          <div><strong>{foundCount}</strong><span>Found items</span></div>
          <div><strong>{returnedCount}</strong><span>Reunited</span></div>
        </section>

        <section className="content-section" id="matches">
          <div className="section-heading">
            <div><div className="eyebrow">A LITTLE HELP FROM CAMPUSFIND</div><h2>Possible matches</h2></div>
            <span className="subtle-count">{matches.length} potential {matches.length === 1 ? "match" : "matches"}</span>
          </div>
          {matches.length ? (
            <div className="match-list">
              {matches.map(({ lostItem, ranked }) => (
                <div className="match-row" key={lostItem.id}>
                  <div className="match-icon"><Search size={21} /></div>
                  <div className="match-text">
                    <strong>{lostItem.name}</strong>
                    <span>Lost at {lostItem.location}</span>
                  </div>
                  <div className="match-result">
                    {ranked.slice(0, 2).map(({ item }) => (
                      <span className="match-chip" key={item.id}>Possible find: {item.name}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-match"><Search size={22} /><span>No possible matches yet. Add lost and found reports with similar details.</span></div>
          )}
          <p className="disclaimer">Matches are suggestions based on item details, colour and location. Always verify ownership before returning an item.</p>
        </section>

        <section className="content-section browse-section" id="browse">
          <div className="section-heading">
            <div><div className="eyebrow">CAMPUS COMMUNITY BOARD</div><h2>Browse reports</h2></div>
            <button className="button button-primary" onClick={() => setShowForm(true)}><Plus size={17} /> Add report</button>
          </div>
          <div className="toolbar">
            <div className="search-box"><Search size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search item, colour or location..." /></div>
            <div className="filter-tabs">
              {[["all", "All items"], ["lost", "Lost"], ["found", "Found"]].map(([value, label]) => (
                <button key={value} className={filter === value ? "active" : ""} onClick={() => setFilter(value)}>{label}</button>
              ))}
            </div>
          </div>

          {visibleItems.length ? (
            <div className="item-grid">
              {visibleItems.map((item) => (
                <article className="item-card" key={item.id}>
                  <div className={`item-image ${item.image ? "has-image" : ""}`}>
                    {item.image ? <img src={item.image} alt={item.name} /> : <Package size={35} />}
                    <span className={`type-pill ${item.type}`}>{item.type === "lost" ? "Lost item" : "Found item"}</span>
                    {item.status === "returned" && <span className="returned-pill">Returned</span>}
                  </div>
                  <div className="item-body">
                    <div className="item-title-line"><h3>{item.name}</h3><span className="category">{item.category}</span></div>
                    <p>{item.description}</p>
                    <div className="item-meta"><span><MapPin size={14} />{item.location}</span><span><CalendarDays size={14} />{item.date}</span></div>
                    <div className="item-meta"><span><Tag size={14} />{item.color || "Colour not specified"}</span></div>
                    <div className="card-actions">
                      {item.status === "open" ? (
                        <button className="text-action" onClick={() => {
                          const ok = window.confirm("Only mark this as returned after verifying the owner. Continue?");
                          if (ok) markReturned(item.id);
                        }}>Mark returned</button>
                      ) : <span className="done-label"><CheckCircle2 size={15} /> Reunited</span>}
                      <button className="delete-action" onClick={() => {
                        if (window.confirm("Delete this report from this browser?")) deleteItem(item.id);
                      }}>Delete</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state"><Package size={30} /><h3>No reports found</h3><p>Try another search or add the first report.</p></div>
          )}
        </section>
      </main>

      <footer><div className="brand"><span className="brand-mark"><Package size={19} /></span><span>Campus<span>Find</span></span></div><p>Small campus moments. Better reunions.</p><small>Demo version · Data is saved only in this browser.</small></footer>

      {showForm && (
        <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowForm(false); }}>
          <form className="report-modal" onSubmit={submitReport}>
            <div className="modal-heading"><div><div className="eyebrow">HELP THE COMMUNITY</div><h2>Report an item</h2></div><button type="button" className="close-button" onClick={() => setShowForm(false)}><X size={20} /></button></div>
            <div className="type-switch">
              <button type="button" className={form.type === "lost" ? "selected" : ""} onClick={() => updateForm("type", "lost")}>I lost it</button>
              <button type="button" className={form.type === "found" ? "selected" : ""} onClick={() => updateForm("type", "found")}>I found it</button>
            </div>
            <label>Item name<input value={form.name} onChange={(e) => updateForm("name", e.target.value)} placeholder="e.g. Black wallet" /></label>
            <div className="form-two">
              <label>Category<select value={form.category} onChange={(e) => updateForm("category", e.target.value)}><option>Accessories</option><option>Electronics</option><option>Books & notes</option><option>Bottles</option><option>Clothing</option><option>Keys</option><option>Other</option></select></label>
              <label>Colour<input value={form.color} onChange={(e) => updateForm("color", e.target.value)} placeholder="e.g. Black" /></label>
            </div>
            <div className="form-two">
              <label>Location<input value={form.location} onChange={(e) => updateForm("location", e.target.value)} placeholder="e.g. Library" /></label>
              <label>Date<input type="date" value={form.date} onChange={(e) => updateForm("date", e.target.value)} /></label>
            </div>
            <label>Description<textarea value={form.description} onChange={(e) => updateForm("description", e.target.value)} placeholder="Add details that can help identify the item. Avoid sharing private information." rows="3" /></label>
            <label className="upload-label"><ImagePlus size={18} /> Add photo (optional, max 1 MB)<input type="file" accept="image/*" onChange={(e) => handleImage(e.target.files?.[0])} /></label>
            {form.image && <img className="preview-image" src={form.image} alt="Selected item preview" />}
            <button className="button button-primary submit-button" type="submit">Publish report <ArrowRight size={17} /></button>
            <p className="privacy-note">Don't post serial numbers, full card details, or other sensitive information publicly.</p>
          </form>
        </div>
      )}

      {notice && <div className="toast" role="status">{notice}<button onClick={() => setNotice("")}><X size={15} /></button></div>}
    </div>
  );
}
