import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
    const { user } = useAuth();
    const firstName = user?.name?.trim().split(/\s+/)[0] || "there";

    return (
        <div className="dashboard-page">
            <section className="welcome-panel">
                <div className="welcome-copy">
                    <span className="eyebrow">YOUR SUPPORT SPACE</span>
                    <h1>Hi {firstName},<br />how can we help?</h1>
                    <p>Tell us what you need and we’ll help you find a solution.</p>
                    <div className="welcome-actions">
                        <Link className="button button-light" to="/tickets/new">
                            <span aria-hidden="true">＋</span> Create a ticket
                        </Link>
                        <Link className="welcome-link" to="/tickets">View my tickets <span aria-hidden="true">→</span></Link>
                    </div>
                </div>
                <div className="welcome-art" aria-hidden="true">
                    <div className="art-orbit orbit-one" />
                    <div className="art-orbit orbit-two" />
                    <div className="support-bubble">
                        <span className="bubble-dot" />
                        <span className="bubble-line bubble-line-long" />
                        <span className="bubble-line" />
                    </div>
                    <div className="art-sparkle sparkle-one">✦</div>
                    <div className="art-sparkle sparkle-two">✦</div>
                    <div className="art-caption">A little help<br />goes a long way</div>
                </div>
            </section>

            <section className="section-block">
                <div className="section-heading">
                    <div>
                        <span className="eyebrow">LET’S GET YOU STARTED</span>
                        <h2>What would you like to do?</h2>
                    </div>
                    <p>Pick a starting point. You can always change your mind.</p>
                </div>

                <div className="action-grid">
                    <Link to="/tickets/new" className="action-card">
                        <span className="action-icon icon-purple" aria-hidden="true">＋</span>
                        <span className="action-card-title">Ask for help</span>
                        <span className="action-card-copy">Describe what’s going on and send us a ticket.</span>
                        <span className="action-arrow" aria-hidden="true">↗</span>
                    </Link>
                    <Link to="/tickets" className="action-card">
                        <span className="action-icon icon-mint" aria-hidden="true">≡</span>
                        <span className="action-card-title">Check a ticket</span>
                        <span className="action-card-copy">See your requests and follow their progress.</span>
                        <span className="action-arrow" aria-hidden="true">↗</span>
                    </Link>
                    <div className="action-card action-card-tip">
                        <span className="action-icon icon-peach" aria-hidden="true">?</span>
                        <span className="action-card-title">Not sure what to write?</span>
                        <span className="action-card-copy">A short title and a few details are a great start.</span>
                    </div>
                </div>
            </section>

            <section className="steps-panel">
                <div className="steps-intro">
                    <span className="eyebrow">NO TECHNICAL SKILLS NEEDED</span>
                    <h2>Getting support is simple.</h2>
                    <p>We’ll keep you updated along the way.</p>
                </div>
                <div className="steps-list">
                    <div className="step-item">
                        <span className="step-number">01</span>
                        <div><strong>Tell us what happened</strong><span>Share the details in your own words.</span></div>
                    </div>
                    <div className="step-item">
                        <span className="step-number">02</span>
                        <div><strong>We’ll take a look</strong><span>Our support team will review your request.</span></div>
                    </div>
                    <div className="step-item">
                        <span className="step-number">03</span>
                        <div><strong>Follow along</strong><span>Check your tickets for updates and replies.</span></div>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default Dashboard;
