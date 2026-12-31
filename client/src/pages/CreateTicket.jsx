import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { getApiErrorMessage } from "../api/getApiErrorMessage";

function CreateTicket() {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [priority, setPriority] = useState("medium");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSubmitting(true);

        try {
            const response = await api.post("/tickets", { title, description, priority });
            const createdTicket = response.data?.data;
            navigate(createdTicket?._id ? `/tickets/${createdTicket._id}` : "/tickets");
        } catch (err) {
            setError(getApiErrorMessage(err, "Failed to create ticket. Please try again."));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="content-page form-page">
            <Link to="/tickets" className="back-link"><span aria-hidden="true">←</span> Back to my tickets</Link>
            <div className="page-heading-row form-heading">
                <div>
                    <span className="eyebrow">WE’RE HERE TO HELP</span>
                    <h1>Create a ticket</h1>
                    <p className="page-subtitle">A few details will help us understand what you need.</p>
                </div>
                <div className="form-step"><span>1</span> Tell us about it</div>
            </div>

            <div className="form-layout">
                <form className="form-card" onSubmit={handleSubmit}>
                    {error && <p className="form-error" role="alert">{error}</p>}
                    <div className="form-field">
                        <label htmlFor="ticket-title">What do you need help with?</label>
                        <span className="field-hint">Keep it short, like “I can’t log in”.</span>
                        <input
                            id="ticket-title"
                            type="text"
                            placeholder="Give your ticket a title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            minLength={5}
                            maxLength={120}
                            required
                        />
                    </div>
                    <div className="form-field">
                        <label htmlFor="ticket-description">Tell us a little more</label>
                        <span className="field-hint">What happened? What were you trying to do?</span>
                        <textarea
                            id="ticket-description"
                            placeholder="Write a few details here..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={6}
                            required
                        />
                    </div>
                    <div className="form-field">
                        <label htmlFor="ticket-priority">How urgent is it?</label>
                        <span className="field-hint">Choose “High” only if you’re unable to continue.</span>
                        <select id="ticket-priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
                            <option value="low">Low - I can wait</option>
                            <option value="medium">Medium - I need help soon</option>
                            <option value="high">High - I’m blocked</option>
                        </select>
                    </div>
                    <div className="form-actions">
                        <button className="button button-primary" type="submit" disabled={submitting}>
                            {submitting ? "Submitting..." : "Submit ticket"}
                            {!submitting && <span aria-hidden="true">→</span>}
                        </button>
                        <span className="form-footnote">It’s okay if you’re not sure. Just tell us what you can.</span>
                    </div>
                </form>

                <aside className="form-help-card">
                    <span className="help-card-icon" aria-hidden="true">✦</span>
                    <h2>Tips for a helpful ticket</h2>
                    <ul>
                        <li><span>1</span><span>Use a clear title so it’s easy to find later.</span></li>
                        <li><span>2</span><span>Tell us what you already tried.</span></li>
                        <li><span>3</span><span>Please don’t include your password.</span></li>
                    </ul>
                </aside>
            </div>
        </div>
    );
}

export default CreateTicket;
