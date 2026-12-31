import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ticket = {
    title: "Unable to log in to my account",
    description: "I am unable to log in even after entering the correct password.",
    priority: "High",
    date: "Dec 31, 2026",
};

function TicketDetails() {
    const { id = "1" } = useParams();
    const { user } = useAuth();
    const [message, setMessage] = useState("");
    const [status, setStatus] = useState("open");
    const [assignee, setAssignee] = useState("");
    const [replies, setReplies] = useState([
        { id: 1, author: "You", message: "I have been having trouble logging in since this morning.", date: "Dec 31, 2026" },
        { id: 2, author: "Support team", message: "Thanks for letting us know. We’re looking into it and will get back to you soon.", date: "Dec 31, 2026" },
    ]);

    const agents = [
        { id: 1, name: "Rahul" },
        { id: 2, name: "Amit" },
        { id: 3, name: "Suman" },
    ];

    const canChangeStatus = user?.role === "agent" || user?.role === "admin";

    const handleReply = (e) => {
        e.preventDefault();
        setReplies((currentReplies) => [
            ...currentReplies,
            { id: Date.now(), author: user?.name || "You", message, date: "Just now" },
        ]);
        setMessage("");
    };

    return (
        <div className="content-page">
            <Link to="/tickets" className="back-link"><span aria-hidden="true">←</span> Back to my tickets</Link>
            <div className="ticket-detail-heading">
                <div>
                    <span className="eyebrow">TICKET #HD-{String(id).padStart(4, "0")} · SAMPLE</span>
                    <h1>{ticket.title}</h1>
                    <p className="page-subtitle">Created {ticket.date} <span className="detail-separator">·</span> Account access</p>
                </div>
                <span className={`status-pill status-${status.replace("_", "-")}`}><span />{status.replace("_", " ")}</span>
            </div>

            <div className="preview-note">
                <span className="note-icon" aria-hidden="true">i</span>
                <span>This is a sample conversation. Changes here are only kept in this browser session.</span>
            </div>

            <div className="ticket-detail-grid">
                <section className="conversation-card">
                    <div className="conversation-heading">
                        <div><h2>Conversation</h2><p>Updates about your request appear here.</p></div>
                        <span className="conversation-count">{replies.length} messages</span>
                    </div>
                    <div className="ticket-description">
                        <span className="message-avatar avatar-you">Y</span>
                        <div className="message-content">
                            <div className="message-meta"><strong>Ticket details</strong><span>{ticket.date}</span></div>
                            <p>{ticket.description}</p>
                        </div>
                    </div>
                    <div className="reply-list">
                        {replies.map((reply, index) => (
                            <article className={`reply-item ${index % 2 ? "reply-support" : ""}`} key={reply.id}>
                                <span className={`message-avatar ${index % 2 ? "avatar-support" : "avatar-you"}`}>
                                    {reply.author.charAt(0).toUpperCase()}
                                </span>
                                <div className="message-content">
                                    <div className="message-meta"><strong>{reply.author}</strong><span>{reply.date}</span></div>
                                    <p>{reply.message}</p>
                                </div>
                            </article>
                        ))}
                    </div>
                    {status !== "closed" && (
                        <form className="reply-form" onSubmit={handleReply}>
                            <label htmlFor="ticket-reply">Add a reply</label>
                            <textarea
                                id="ticket-reply"
                                placeholder="Write a message..."
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                maxLength={2000}
                                rows={3}
                                required
                            />
                            <div className="reply-form-actions">
                                <span>Be kind and don’t share your password.</span>
                                <button className="button button-primary" type="submit">Send reply <span aria-hidden="true">→</span></button>
                            </div>
                        </form>
                    )}
                </section>

                <aside className="ticket-info-card">
                    <h2>Ticket details</h2>
                    <div className="info-row"><span>Ticket number</span><strong>#HD-{String(id).padStart(4, "0")}</strong></div>
                    <div className="info-row"><span>Priority</span><strong className="priority-label priority-high">{ticket.priority}</strong></div>
                    <div className="info-row"><span>Created</span><strong>{ticket.date}</strong></div>
                    {canChangeStatus && (
                        <div className="info-control">
                            <label htmlFor="ticket-status">Change status</label>
                            <select id="ticket-status" value={status} onChange={(e) => setStatus(e.target.value)}>
                                <option value="open">Open</option>
                                <option value="in_progress">In progress</option>
                                <option value="resolved">Resolved</option>
                                <option value="closed">Closed</option>
                            </select>
                        </div>
                    )}
                    {user?.role === "admin" && (
                        <div className="info-control">
                            <label htmlFor="ticket-assignee">Assign to</label>
                            <select id="ticket-assignee" value={assignee} onChange={(e) => setAssignee(e.target.value)}>
                                <option value="">Choose a support teammate</option>
                                {agents.map((agent) => <option key={agent.id} value={agent.id}>{agent.name}</option>)}
                            </select>
                        </div>
                    )}
                </aside>
            </div>
        </div>
    );
}

export default TicketDetails;
