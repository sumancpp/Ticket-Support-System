import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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

function formatStatusLabel(status) {
    if (!status) return "";
    const label = status.replace("_", " ");
    return label.charAt(0).toUpperCase() + label.slice(1);
}

function formatPriorityLabel(priority) {
    if (!priority) return "";
    return priority.charAt(0).toUpperCase() + priority.slice(1);
}

function TicketList() {
    const { user } = useAuth();
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        async function fetchTickets() {
            setLoading(true);
            setError("");
            try {
                const response = await api.get("/tickets");
                if (isMounted) {
                    setTickets(response.data?.data || []);
                }
            } catch (err) {
                if (isMounted) {
                    setError(getApiErrorMessage(err, "Failed to load tickets."));
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        fetchTickets();
        return () => {
            isMounted = false;
        };
    }, []);

    return (
        <div className="content-page">
            <div className="page-heading-row">
                <div>
                    <span className="eyebrow">YOUR SUPPORT HISTORY</span>
                    <h1>{user?.role === "customer" ? "My tickets" : "Support tickets"}</h1>
                    <p className="page-subtitle">Keep track of your questions and support requests.</p>
                </div>
                {user?.role === "customer" && (
                    <Link className="button button-primary" to="/tickets/new">
                        <span aria-hidden="true">＋</span> New ticket
                    </Link>
                )}
            </div>

            {error && <p className="form-error" role="alert">{error}</p>}

            <section className="ticket-list-card" aria-label="Support tickets">
                <div className="ticket-list-heading">
                    <div>
                        <h2>Recent requests</h2>
                        <p>Click any ticket to view details and replies.</p>
                    </div>
                    <span className="ticket-count">
                        {tickets.length} {tickets.length === 1 ? "ticket" : "tickets"}
                    </span>
                </div>

                {loading ? (
                    <div className="ticket-empty-state" style={{ padding: "2rem", textAlign: "center" }}>
                        Loading tickets...
                    </div>
                ) : !error && tickets.length === 0 ? (
                    <div className="ticket-empty-state" style={{ padding: "2rem", textAlign: "center" }}>
                        <p>No tickets found yet.</p>
                        {user?.role === "customer" && (
                            <Link className="button button-primary" to="/tickets/new" style={{ marginTop: "1rem", display: "inline-flex" }}>
                                Create your first ticket
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="ticket-table-wrap">
                        <table className="ticket-table">
                            <thead>
                                <tr>
                                    <th>Ticket</th>
                                    <th>Priority</th>
                                    <th>Status</th>
                                    <th>Last updated</th>
                                    <th><span className="sr-only">Open ticket</span></th>
                                </tr>
                            </thead>
                            <tbody>
                                {tickets.map((ticket) => (
                                    <tr key={ticket._id}>
                                        <td>
                                            <Link className="ticket-title-link" to={`/tickets/${ticket._id}`}>
                                                {ticket.title}
                                            </Link>
                                            <span className="ticket-category">
                                                #HD-{String(ticket._id).slice(-6).toUpperCase()}
                                                {ticket.assignee?.name ? ` · Assigned to ${ticket.assignee.name}` : ""}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`priority-label priority-${ticket.priority}`}>
                                                {formatPriorityLabel(ticket.priority)}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`status-pill status-${ticket.status.replace("_", "-")}`}>
                                                <span />{formatStatusLabel(ticket.status)}
                                            </span>
                                        </td>
                                        <td className="ticket-date">{formatDate(ticket.updatedAt || ticket.createdAt)}</td>
                                        <td>
                                            <Link
                                                className="row-arrow"
                                                to={`/tickets/${ticket._id}`}
                                                aria-label={`Open ${ticket.title}`}
                                            >
                                                →
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
}

export default TicketList;
