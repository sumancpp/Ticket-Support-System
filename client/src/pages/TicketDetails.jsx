import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios";
import { getApiErrorMessage } from "../api/getApiErrorMessage";
import { useAuth } from "../context/AuthContext";

function formatDate(isoString) {
    if (!isoString) return "";
    return new Date(isoString).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

function formatPriorityLabel(priority) {
    if (!priority) return "";
    return priority.charAt(0).toUpperCase() + priority.slice(1);
}

function TicketDetails() {
    const { id } = useParams();
    const { user } = useAuth();

    const [ticket, setTicket] = useState(null);
    const [replies, setReplies] = useState([]);
    const [agents, setAgents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [message, setMessage] = useState("");
    const [replying, setReplying] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [assigning, setAssigning] = useState(false);

    const canChangeStatus = user?.role === "agent" || user?.role === "admin";
    const isAdmin = user?.role === "admin";

    useEffect(() => {
        let isMounted = true;

        async function loadTicketData() {
            setLoading(true);
            setError("");
            setActionError("");

            try {
                const requests = [
                    api.get(`/tickets/${id}`),
                    api.get(`/tickets/${id}/replies`),
                ];

                if (isAdmin) {
                    requests.push(api.get("/users?role=agent"));
                }

                const [ticketRes, repliesRes, agentsRes] = await Promise.all(requests);

                if (isMounted) {
                    setTicket(ticketRes.data?.data || null);
                    setReplies(repliesRes.data?.data || []);
                    if (agentsRes) {
                        setAgents(agentsRes.data?.data || []);
                    }
                }
            } catch (err) {
                if (isMounted) {
                    setError(getApiErrorMessage(err, "Failed to load ticket details."));
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        loadTicketData();
        return () => {
            isMounted = false;
        };
    }, [id, isAdmin]);

    const handleReply = async (e) => {
        e.preventDefault();
        setActionError("");
        setReplying(true);

        try {
            const response = await api.post(`/tickets/${id}/replies`, { message });
            const createdReply = response.data?.data;
            if (createdReply) {
                setReplies((currentReplies) => [...currentReplies, createdReply]);
            }
            setMessage("");
        } catch (err) {
            setActionError(getApiErrorMessage(err, "Failed to send reply."));
        } finally {
            setReplying(false);
        }
    };

    const handleStatusChange = async (e) => {
        const nextStatus = e.target.value;
        setActionError("");
        setUpdatingStatus(true);

        try {
            const response = await api.patch(`/tickets/${id}/status`, { status: nextStatus });
            if (response.data?.data) {
                setTicket(response.data.data);
            }
        } catch (err) {
            setActionError(getApiErrorMessage(err, "Failed to update ticket status."));
        } finally {
            setUpdatingStatus(false);
        }
    };

    const handleAssigneeChange = async (e) => {
        const agentId = e.target.value;
        if (!agentId) return;

        setActionError("");
        setAssigning(true);

        try {
            const response = await api.patch(`/tickets/${id}/assign`, { agentId });
            if (response.data?.data) {
                setTicket(response.data.data);
            }
        } catch (err) {
            setActionError(getApiErrorMessage(err, "Failed to assign agent."));
        } finally {
            setAssigning(false);
        }
    };

    if (loading) {
        return (
            <div className="content-page">
                <Link to="/tickets" className="back-link"><span aria-hidden="true">←</span> Back to my tickets</Link>
                <p style={{ marginTop: "1.5rem" }}>Loading ticket...</p>
            </div>
        );
    }

    if (error || !ticket) {
        return (
            <div className="content-page">
                <Link to="/tickets" className="back-link"><span aria-hidden="true">←</span> Back to my tickets</Link>
                <p className="form-error" role="alert" style={{ marginTop: "1.5rem" }}>
                    {error || "Ticket not found."}
                </p>
            </div>
        );
    }

    const shortId = String(ticket._id).slice(-6).toUpperCase();
    const customerName = ticket.customer?.name || "Customer";

    return (
        <div className="content-page">
            <Link to="/tickets" className="back-link"><span aria-hidden="true">←</span> Back to my tickets</Link>
            <div className="ticket-detail-heading">
                <div>
                    <span className="eyebrow">TICKET #HD-{shortId}</span>
                    <h1>{ticket.title}</h1>
                    <p className="page-subtitle">
                        Created {formatDate(ticket.createdAt)}
                        {ticket.assignee?.name ? (
                            <> <span className="detail-separator">·</span> Assigned to {ticket.assignee.name}</>
                        ) : null}
                    </p>
                </div>
                <span className={`status-pill status-${ticket.status.replace("_", "-")}`}>
                    <span />{ticket.status.replace("_", " ")}
                </span>
            </div>

            {actionError && <p className="form-error" role="alert">{actionError}</p>}

            <div className="ticket-detail-grid">
                <section className="conversation-card">
                    <div className="conversation-heading">
                        <div><h2>Conversation</h2><p>Updates about your request appear here.</p></div>
                        <span className="conversation-count">
                            {replies.length} {replies.length === 1 ? "message" : "messages"}
                        </span>
                    </div>
                    <div className="ticket-description">
                        <span className="message-avatar avatar-you">
                            {customerName.charAt(0).toUpperCase()}
                        </span>
                        <div className="message-content">
                            <div className="message-meta">
                                <strong>{customerName}</strong>
                                <span>{formatDate(ticket.createdAt)}</span>
                            </div>
                            <p>{ticket.description}</p>
                        </div>
                    </div>
                    <div className="reply-list">
                        {replies.map((reply) => {
                            const authorName = reply.author?.name || "User";
                            const isSupport = reply.author?.role === "agent" || reply.author?.role === "admin";
                            return (
                                <article className={`reply-item ${isSupport ? "reply-support" : ""}`} key={reply._id}>
                                    <span className={`message-avatar ${isSupport ? "avatar-support" : "avatar-you"}`}>
                                        {authorName.charAt(0).toUpperCase()}
                                    </span>
                                    <div className="message-content">
                                        <div className="message-meta">
                                            <strong>{authorName}</strong>
                                            <span>{formatDate(reply.createdAt)}</span>
                                        </div>
                                        <p>{reply.message}</p>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                    {ticket.status !== "closed" && (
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
                                <button className="button button-primary" type="submit" disabled={replying}>
                                    {replying ? "Sending..." : "Send reply"}
                                    {!replying && <span aria-hidden="true">→</span>}
                                </button>
                            </div>
                        </form>
                    )}
                </section>

                <aside className="ticket-info-card">
                    <h2>Ticket details</h2>
                    <div className="info-row"><span>Ticket number</span><strong>#HD-{shortId}</strong></div>
                    <div className="info-row">
                        <span>Priority</span>
                        <strong className={`priority-label priority-${ticket.priority}`}>
                            {formatPriorityLabel(ticket.priority)}
                        </strong>
                    </div>
                    <div className="info-row"><span>Created</span><strong>{formatDate(ticket.createdAt)}</strong></div>
                    {canChangeStatus && (
                        <div className="info-control">
                            <label htmlFor="ticket-status">Change status</label>
                            <select
                                id="ticket-status"
                                value={ticket.status}
                                onChange={handleStatusChange}
                                disabled={updatingStatus || ticket.status === "closed"}
                            >
                                <option value="open">Open</option>
                                <option value="in_progress">In progress</option>
                                <option value="resolved">Resolved</option>
                                <option value="closed">Closed</option>
                            </select>
                        </div>
                    )}
                    {isAdmin && (
                        <div className="info-control">
                            <label htmlFor="ticket-assignee">Assign to</label>
                            <select
                                id="ticket-assignee"
                                value={ticket.assignee?._id || ""}
                                onChange={handleAssigneeChange}
                                disabled={assigning}
                            >
                                <option value="">Choose a support teammate</option>
                                {agents.map((agent) => (
                                    <option key={agent._id} value={agent._id}>{agent.name}</option>
                                ))}
                            </select>
                        </div>
                    )}
                </aside>
            </div>
        </div>
    );
}

export default TicketDetails;
