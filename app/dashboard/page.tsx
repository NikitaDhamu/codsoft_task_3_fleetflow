"use client";
import { useCallback, useEffect, useState } from "react";

type Opt = { id: string; label: string };
type Ship = { id: string; trackingId: string; status: string; pickup: string; destination: string; next: string[]; location: { lat: number; lng: number; at: string } | null };
type Data = { role: string; shipments: Ship[]; stats?: Record<string, string | number>; drivers?: Opt[]; vehicles?: Opt[] };

function pretty(value: string) {
  return value.toLowerCase().replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function Dashboard() {
  const [data, set] = useState<Data>(), [msg, setMsg] = useState(""), [sharing, setSharing] = useState(false);
  const load = useCallback(async () => {
    const r = await fetch("/api/shipments");
    const d = await r.json();
    if (r.ok) {
      set(d);
      setMsg("");
    } else {
      setMsg(d.error);
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, [load]);

  useEffect(() => {
    if (!sharing) return;
    const watchId = navigator.geolocation.watchPosition(
      (position) => fetch("/api/location", { method: "POST", body: JSON.stringify({ lat: position.coords.latitude, lng: position.coords.longitude }) }),
      () => { setMsg("Location unavailable. Allow location access and try again."); setSharing(false); },
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, [sharing]);

  async function send(method: string, body: object) {
    const response = await fetch("/api/shipments", { method, body: JSON.stringify(body) });
    setMsg(response.ok ? "Changes saved." : (await response.json()).error);
    await load();
    return response.ok;
  }

  if (!data) return <section className="page-shell">
    <div className="page-heading"><div className="eyebrow"><span className="eyebrow-dot" /> FLEETFLOW OPERATIONS</div><h1>Your dashboard</h1></div>
    <p className="notice" role="status">{msg || "Loading your shipments…"}</p>
  </section>;

  return <section className="page-shell">
    <div className="page-heading">
      <div className="eyebrow"><span className="eyebrow-dot" /> FLEETFLOW OPERATIONS</div>
      <h1>Your dashboard</h1>
      <p>A live view of your delivery operation. Shipment updates refresh automatically.</p>
    </div>
    <p className="notice" role="status">{msg}</p>

    {data.stats && <div className="stats-grid">{Object.entries(data.stats).map(([label, value]) => <article className="stat-card" key={label}>
      <p>{label}</p><strong>{value}</strong>
    </article>)}</div>}

    <div className="dashboard-layout">
      <section>
        <h2 className="dashboard-section-title">Shipments <span className="tracking-id">{data.shipments.length} TOTAL</span></h2>
        {data.role === "DRIVER" && <button className={`btn ${sharing ? "" : "btn-lime"}`} onClick={() => setSharing(!sharing)}>{sharing ? "Stop sharing location" : "Share my location"} <span aria-hidden="true">{sharing ? "■" : "↗"}</span></button>}
        {data.shipments.length === 0 ? <div className="box empty-state">No shipments to show yet. New deliveries will appear here.</div> :
          <div className="shipment-list">{data.shipments.map((shipment) => <article key={shipment.id} className="box shipment-card">
            <div className="shipment-top">
              <div><span className="tracking-id">{shipment.trackingId}</span><h3>{shipment.pickup} <span aria-hidden="true">→</span> {shipment.destination}</h3></div>
              <span className="status-badge">{pretty(shipment.status)}</span>
            </div>
            {shipment.location && <a className="map-link" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${shipment.location.lat}&mlon=${shipment.location.lng}#map=14/${shipment.location.lat}/${shipment.location.lng}`}>
              View driver’s last position · {new Date(shipment.location.at).toLocaleString()}
            </a>}
            {shipment.next.length > 0 && <div className="shipment-actions">{shipment.next.map((status) => <button key={status} className="btn" onClick={() => send("PATCH", { id: shipment.id, status })}>Mark {pretty(status)} <span aria-hidden="true">→</span></button>)}</div>}
            {data.role === "ADMIN" && shipment.status === "CREATED" && <form className="shipment-actions" onSubmit={(event) => {
              event.preventDefault();
              send("PATCH", { id: shipment.id, ...Object.fromEntries(new FormData(event.currentTarget)) });
            }}>
              <select name="driverId" required aria-label="Driver" className="field !w-auto">{data.drivers?.map((driver) => <option key={driver.id} value={driver.id}>{driver.label}</option>)}</select>
              <select name="vehicleId" required aria-label="Vehicle" className="field !w-auto">{data.vehicles?.map((vehicle) => <option key={vehicle.id} value={vehicle.id}>{vehicle.label}</option>)}</select>
              <button className="btn" type="submit">Assign shipment</button>
            </form>}
          </article>)}</div>}
      </section>

      {data.role === "ADMIN" && <aside>
        <h2 className="dashboard-section-title">Create a shipment</h2>
        <form className="box shipment-form" onSubmit={async (event) => {
          event.preventDefault();
          const form = event.currentTarget;
          if (await send("POST", Object.fromEntries(new FormData(form)))) form.reset();
        }}>
          <label><span className="field-label">Customer email</span><input name="email" type="email" placeholder="customer@example.com" required className="field" /></label>
          <div className="shipment-form-grid">
            <label><span className="field-label">Pickup</span><input name="pickup" placeholder="Pickup address" required className="field" /></label>
            <label><span className="field-label">Destination</span><input name="destination" placeholder="Delivery address" required className="field" /></label>
          </div>
          <div className="shipment-form-grid">
            <label><span className="field-label">Recipient</span><input name="recipient" placeholder="Recipient name" required className="field" /></label>
            <label><span className="field-label">Weight (kg)</span><input name="weightKg" type="number" step="any" min="0.01" placeholder="0.0" required className="field" /></label>
          </div>
          <button className="btn btn-lime" type="submit">Create shipment <span aria-hidden="true">↗</span></button>
          <span className="form-note">The customer must already have a FleetFlow account.</span>
        </form>
      </aside>}
    </div>
  </section>;
}
