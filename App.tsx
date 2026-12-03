import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { api, formatWindow, Impact, Listing, NewListing } from './api';

type Tab = 'browse' | 'donate' | 'impact';

const TABS: { id: Tab; label: string }[] = [
  { id: 'browse', label: 'Find food' },
  { id: 'donate', label: 'Donate surplus' },
  { id: 'impact', label: 'Our impact' },
];

export default function App() {
  const [tab, setTab] = useState<Tab>('browse');

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="logo" aria-hidden="true">🍞</span>
          <div>
            <h1>SurplusLink</h1>
            <p className="tagline">Surplus food to people who need it · SDG 2 &amp; 12.3</p>
          </div>
        </div>
        <nav className="tabs" aria-label="Main">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={tab === t.id ? 'tab active' : 'tab'}
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? 'page' : undefined}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="content">
        {tab === 'browse' && <Browse />}
        {tab === 'donate' && <Donate onCreated={() => setTab('browse')} />}
        {tab === 'impact' && <ImpactView />}
      </main>

      <footer className="footer">Built as a capstone project. Estimates are illustrative.</footer>
    </div>
  );
}

function Browse() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [recipient, setRecipient] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      setListings(await api.openListings());
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const reserve = async (listing: Listing) => {
    setError(null);
    setNotice(null);
    try {
      await api.reserve(listing.id, recipient);
      setNotice(`Reserved "${listing.title}" for ${recipient.trim()}. Pick it up in the window shown.`);
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <section>
      <div className="section-head">
        <h2>Available food near pickup time</h2>
        <button className="ghost" onClick={load}>Refresh</button>
      </div>

      <label className="field">
        <span>Your organisation (needed to reserve)</span>
        <input
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
          placeholder="e.g. Community Kitchen"
        />
      </label>

      {notice && <p className="notice success">{notice}</p>}
      {error && <p className="notice error">{error}</p>}
      {loading && <p className="muted">Loading listings…</p>}
      {!loading && listings.length === 0 && (
        <p className="muted">No open listings right now. Check back soon or donate surplus.</p>
      )}

      <div className="grid">
        {listings.map((l) => (
          <article key={l.id} className="card">
            <span className="badge">{l.category}</span>
            <h3>{l.title}</h3>
            <p className="donor">from {l.donor}</p>
            <p><strong>{l.quantityKg} kg</strong> available</p>
            <p className="muted">Pickup: {formatWindow(l.pickupStart, l.pickupEnd)}</p>
            <button disabled={!recipient.trim()} onClick={() => reserve(l)}>
              {recipient.trim() ? 'Reserve' : 'Enter your organisation to reserve'}
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

function Donate({ onCreated }: { onCreated: () => void }) {
  const [form, setForm] = useState({
    donor: '',
    title: '',
    category: 'prepared',
    quantityKg: '',
    pickupStart: '',
    pickupEnd: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const update = (key: keyof typeof form) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [key]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const body: NewListing = {
      donor: form.donor,
      title: form.title,
      category: form.category,
      quantityKg: Number(form.quantityKg),
      pickupStart: form.pickupStart ? new Date(form.pickupStart).toISOString() : '',
      pickupEnd: form.pickupEnd ? new Date(form.pickupEnd).toISOString() : '',
    };
    try {
      await api.createListing(body);
      onCreated();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section>
      <h2>Post surplus food</h2>
      <p className="muted">Share food that would otherwise be thrown away, with a clear pickup window.</p>
      <form className="form" onSubmit={submit}>
        <label className="field"><span>Donor name</span>
          <input required value={form.donor} onChange={update('donor')} />
        </label>
        <label className="field"><span>What is it?</span>
          <input required value={form.title} onChange={update('title')} placeholder="e.g. Day-old bread" />
        </label>
        <label className="field"><span>Category</span>
          <select value={form.category} onChange={update('category')}>
            <option value="prepared">Prepared meals</option>
            <option value="bakery">Bakery</option>
            <option value="produce">Fresh produce</option>
            <option value="dairy">Dairy</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label className="field"><span>Quantity (kg)</span>
          <input required type="number" min="0.1" step="0.1" value={form.quantityKg} onChange={update('quantityKg')} />
        </label>
        <label className="field"><span>Pickup opens</span>
          <input required type="datetime-local" value={form.pickupStart} onChange={update('pickupStart')} />
        </label>
        <label className="field"><span>Pickup closes</span>
          <input required type="datetime-local" value={form.pickupEnd} onChange={update('pickupEnd')} />
        </label>
        {error && <p className="notice error">{error}</p>}
        <button type="submit" disabled={submitting}>{submitting ? 'Posting…' : 'Post listing'}</button>
      </form>
    </section>
  );
}

function ImpactView() {
  const [impact, setImpact] = useState<Impact | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.impact().then(setImpact).catch((err) => setError((err as Error).message));
  }, []);

  if (error) return <p className="notice error">{error}</p>;
  if (!impact) return <p className="muted">Loading impact…</p>;

  const stats = [
    { label: 'Food rescued', value: `${impact.totalKgRescued} kg` },
    { label: 'Listings rescued', value: impact.listingsRescued },
    { label: 'Pickups completed', value: impact.listingsCompleted },
    { label: 'Est. CO₂e avoided', value: `${impact.co2eAvoidedKg} kg` },
  ];

  return (
    <section>
      <h2>Our impact</h2>
      <p className="muted">
        CO₂e is an estimate using an assumed factor of 2.5 kg CO₂e per kg of food not wasted.
      </p>
      <div className="stats">
        {stats.map((s) => (
          <div key={s.label} className="stat">
            <span className="stat-value">{s.value}</span>
            <span className="stat-label">{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
