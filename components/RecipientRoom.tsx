"use client";
import { useEffect, useState } from "react";
import { CakeScene } from "@/components/CakeScene";
type Gift = { id: string; sender_name: string; letter_content: string; box_color: string; envelope_color: string; created_at: string; opened_at: string | null };
export function RecipientRoom() {
  const [code, setCode] = useState("");
  const [authed, setAuthed] = useState(false);
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [selected, setSelected] = useState<Gift | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function load() {
    const r = await fetch("/api/recipient/gifts", { credentials: "include" });
    if (r.ok) {
      const d = await r.json();
      setGifts(d.gifts);
      setAuthed(true);
    }
  }
  useEffect(() => { load(); }, []);
  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const r = await fetch("/api/recipient/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
      credentials: "include",
    });
    const d = await r.json();
    if (r.ok) {
      setCode("");
      await load();
    } else {
      setError(d.error || "That code didn't work.");
    }
    setBusy(false);
  }
  async function openGift(g: Gift) {
    setSelected(g);
    if (!g.opened_at) {
      await fetch("/api/recipient/open", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: g.id }),
        credentials: "include",
      });
      setGifts(v => v.map(x => x.id === g.id ? { ...x, opened_at: new Date().toISOString() } : x));
    }
  }
  if (!authed) {
    return (
      <section className="access-card">
        <div className="section-kicker">A PRIVATE LITTLE PLACE</div>
        <h1>Ratil's gift room</h1>
        <p>This room is just for Ratil. Enter the secret access code to see your presents.</p>
        <form onSubmit={verify}>
          <input
            aria-label="Secret access code"
            type="text"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck="false"
            maxLength={128}
            value={code}
            onChange={e => setCode(e.target.value)}
            placeholder="Secret access code"
            required
            inputMode="text"
            name="accessCode"
            data-lpignore="true"
            data-form-type="other"
            data-autocomplete="off"
            autoComplete="new-password"
          />
          <button className="primary-btn" disabled={busy}>
            {busy ? "Checking…" : "Open my gift room"}
          </button>
        </form>
        {error && <p className="form-status">{error}</p>}
      </section>
    );
  }
  const unopened = gifts.filter(g => !g.opened_at);
  return (
    <section className="room">
      <div className="section-kicker">JUST FOR YOU</div>
      <h1>Your little collection of wishes.</h1>
      <p>{gifts.length} {gifts.length === 1 ? "gift" : "gifts"} waiting for you. Open them one at a time.</p>
      <div className="recipient-scene">
        <CakeScene gifts={gifts} onGiftClick={(gift) => {
          const full = gifts.find(item => item.id === gift.id);
          if (full) openGift(full);
        }} />
      </div>
      <div className="gift-grid">
        {gifts.map(g => (
          <button className="gift-card" key={g.id} onClick={() => openGift(g)}>
            <span className={`mini-box ${g.box_color}`}>✦</span>
            <b>{g.sender_name}</b>
            <small>{g.opened_at ? "Opened · Read again" : "A gift for you · Tap to open"}</small>
          </button>
        ))}
      </div>
      {unopened.length > 0 && (
        <button className="primary-btn" onClick={() => openGift(unopened[0])}>
          Open presents in order ({unopened.length} left) →
        </button>
      )}
      {selected && (
        <div className="letter-backdrop" onClick={() => setSelected(null)}>
          <article className="letter-modal" onClick={e => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setSelected(null)}>×</button>
            <div className={`envelope ${selected.envelope_color}`}>✉</div>
            <div className="section-kicker">A LETTER FOR YOU</div>
            <h2>From {selected.sender_name}</h2>
            <p className="letter-content">{selected.letter_content}</p>
            <div className="letter-actions">
              <button className="secondary-btn" onClick={() => {
                const next = gifts.find(g => !g.opened_at && g.id !== selected.id);
                if (next) openGift(next);
                else setSelected(null);
              }}>Next present →</button>
              <button className="text-btn" onClick={() => setSelected(null)}>Close letter</button>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}