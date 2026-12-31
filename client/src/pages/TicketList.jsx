import { Link } from "react-router-dom";

const tickets = [
    { id: 1, title: "Unable to log in to my account", category: "Account access", priority: "High", status: "Open", date: "Dec 31, 2026" },
    { id: 2, title: "Question about my recent payment", category: "Billing", priority: "Medium", status: "In progress", date: "Dec 30, 2026" },
    { id: 3, title: "Help updating my profile", category: "My account", priority: "Low", status: "Resolved", date: "Dec 29, 2026" },
];

function TicketList() {
    return (
        <div className="content-page">
            <div className="page-heading-row">
                <div>
                    <span className="eyebrow">YOUR SUPPORT HISTORY</span>
                    <h1>My tickets</h1>
                    <p className="page-subtitle">Keep track of your questions and support requests.</p>
                </div>
                <Link className="button button-primary" to="/tickets/new">
                    <span aria-hidden="true">＋</span> New ticket
                </Link>
            </div>

            <div className="preview-note">
                <span className="note-icon" aria-hidden="true">i</span>
                <span>These are sample tickets for preview. Your real requests will appear here once connected to the support server.</span>
            </div>

            <section className="ticket-list-card" aria-label="Sample tickets">
                <div className="ticket-list-heading">
                    <div><h2>Recent requests</h2><p>Here’s what your ticket list looks like.</p></div>
                    <span className="ticket-count">{tickets.length} examples</span>
                </div>
                <div className="ticket-table-wrap">
                    <table className="ticket-table">
                        <thead>
                            <tr><th>Ticket</th><th>Priority</th><th>Status</th><th>Last updated</th><th><span className="sr-only">Open ticket</span></th></tr>
                        </thead>
                        <tbody>
                            {tickets.map((ticket) => (
                                <tr key={ticket.id}>
                                    <td>
                                        <Link className="ticket-title-link" to={`/tickets/${ticket.id}`}>{ticket.title}</Link>
                                        <span className="ticket-category">{ticket.category} · #HD-{String(ticket.id).padStart(4, "0")}</span>
                                    </td>
                                    <td><span className={`priority-label priority-${ticket.priority.toLowerCase()}`}>{ticket.priority}</span></td>
                                    <td><span className={`status-pill status-${ticket.status.toLowerCase().replace(" ", "-")}`}><span />{ticket.status}</span></td>
                                    <td className="ticket-date">{ticket.date}</td>
                                    <td><Link className="row-arrow" to={`/tickets/${ticket.id}`} aria-label={`Open ${ticket.title}`}>→</Link></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}

export default TicketList;
