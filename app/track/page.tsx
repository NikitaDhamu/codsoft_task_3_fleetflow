"use client";
import { useState } from "react";

type Tracking = { error?: string; status?: string; events?: { status: string; createdAt: string }[] };

function pretty(value: string) {
  return value.toLowerCase().replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function Track() {
  const [id, setId] = useState("");
  const [data, setData] = useState<Tracking>({});
  const [loading, setLoading] = useState(false);

  async function track(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await fetch(`/api/track?id=${encodeURIComponent(id)}`);
      setData(await response.json());
    } finally {
      setLoading(false);
    }
  }

  return <section className="page-shell">
    <div className="page-heading" style={{ textAlign: "center" }}>
      <div className="eyebrow" style={{ justifyContent: "center" }}><span className="eyebrow-dot" /> DELIVERY, MADE VISIBLE</div>
      <h1>Track your delivery.</h1>
      <p style={{ marginInline: "auto" }}>Enter your tracking number to see the latest shipment status and delivery progress.</p>
    </div>
    <div className="box tracking-card">
      <form onSubmit={track}>
        <label htmlFor="tracking-id"><span className="field-label">Tracking number</span></label>
        <input id="tracking-id" className="field" placeholder="For example, FF-DEMO0001" value={id} onChange={(event) => setId(event.target.value)} required />
        <button className="btn btn-lime" type="submit" disabled={loading}>{loading ? "Looking up shipment…" : "Track shipment"} <span aria-hidden="true">↗</span></button>
      </form>
      {data.error && <p className="notice" role="status" style={{ marginTop: 16 }}>{data.error}</p>}
      {data.status && <div className="tracking-result">
        <h2>Shipment is {pretty(data.status)}</h2>
        <ol className="timeline">{data.events?.map((event, index) => <li key={`${event.status}-${event.createdAt}-${index}`}>
          <span className="timeline-dot" aria-hidden="true" />
          <span>{pretty(event.status)}<time>{new Date(event.createdAt).toLocaleString()}</time></span>
        </li>)}</ol>
      </div>}
    </div>
  </section>;
}
