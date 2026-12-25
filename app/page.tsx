import Link from "next/link";

const steps = [
  { number: "01", title: "Create a shipment", text: "Add the customer, pickup, destination and parcel details in seconds." },
  { number: "02", title: "Assign your team", text: "Match each delivery with an available driver and a vehicle that fits." },
  { number: "03", title: "Keep everyone updated", text: "Follow status changes and share a live location with customers." },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> DELIVERY OPERATIONS, IN SYNC</div>
          <h1>Every delivery.<br /><span>Right on track.</span></h1>
          <p className="hero-description">
            One clear view of your shipments, drivers and deliveries. FleetFlow keeps your whole operation moving together.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-lime" href="/register">Get started <span aria-hidden="true">↗</span></Link>
            <Link className="text-link" href="/track">Track a delivery <span aria-hidden="true">→</span></Link>
          </div>
          <div className="hero-proof"><span className="proof-check">✓</span> Shipments to doorstep, all in one place</div>
        </div>

        <div className="preview-wrap" aria-label="FleetFlow shipment dashboard preview">
          <div className="preview-glow" />
          <div className="preview-card">
            <div className="preview-top">
              <div><span className="preview-kicker">OPERATIONS OVERVIEW</span><h2>Today at a glance</h2></div>
              <span className="live-pill"><i /> Live</span>
            </div>
            <div className="preview-stats">
              <div className="preview-stat"><span>Active shipments</span><strong>24</strong><small>Across your network</small></div>
              <div className="preview-stat"><span>On-time delivery</span><strong>96<span className="percent">%</span></strong><small className="positive">↑ On the right route</small></div>
            </div>
            <div className="route-panel">
              <div className="route-head"><span>IN TRANSIT</span><span>FF-20481</span></div>
              <div className="route-line">
                <div className="route-point"><i className="point-origin" /><div><small>PICKUP</small><b>Brooklyn, NY</b></div></div>
                <div className="route-dash" aria-hidden="true" />
                <div className="route-point"><i className="point-destination" /><div><small>DESTINATION</small><b>Jersey City, NJ</b></div></div>
              </div>
              <div className="route-foot"><span><i className="avatar-dot">JM</i> Jordan M. <span className="route-separator">·</span> Van 08</span><span className="eta">Arriving soon</span></div>
            </div>
            <div className="preview-bottom"><span className="activity-bars"><i /><i /><i /><i /><i /><i /><i /></span><span>All your deliveries, one view.</span><span className="preview-arrow">↗</span></div>
          </div>
          <div className="floating-note"><span className="note-icon">✓</span><span><b>Delivery updated</b><small>Your customer is in the loop</small></span></div>
        </div>
      </section>

      <section className="trust-strip" aria-label="FleetFlow benefits">
        <span>BUILT FOR THE WHOLE DELIVERY TEAM</span>
        <div><b>01</b> Operations</div><div><b>02</b> Drivers</div><div><b>03</b> Customers</div>
      </section>

      <section className="workflow-section">
        <div className="section-heading">
          <div><div className="eyebrow"><span className="eyebrow-dot" /> A SIMPLER WAY TO DELIVER</div><h2>From dispatch to doorstep.</h2></div>
          <p>Less chasing updates. More confidence in every handoff.</p>
        </div>
        <div className="steps-grid">
          {steps.map((step) => <article className="step-card" key={step.number}>
            <span className="step-number">{step.number}</span><span className="step-mark" aria-hidden="true">↗</span>
            <h3>{step.title}</h3><p>{step.text}</p>
          </article>)}
        </div>
      </section>

      <section className="bottom-cta">
        <div><div className="eyebrow"><span className="eyebrow-dot" /> READY WHEN YOU ARE</div><h2>Make every mile count.</h2></div>
        <Link className="btn btn-lime" href="/register">Start with FleetFlow <span aria-hidden="true">↗</span></Link>
      </section>
    </>
  );
}
