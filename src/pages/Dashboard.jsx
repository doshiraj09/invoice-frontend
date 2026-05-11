import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import Layout from '../components/Layout';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Dashboard = () => {
    const { user } = useContext(AuthContext);
    const [stats, setStats] = useState({
        total_revenue: 0,
        total_invoices: 0,
        total_customers: 0,
        active_users: 0,
        invoice_draft: 0,
        invoice_sent: 0,
        invoice_paid: 0,
        invoice_cancelled: 0,
        pending_amount: 0,
        total_unpaid_count: 0,
        my_drafts_count: 0
    });
    const [recentInvoices, setRecentInvoices] = useState([]);
    const [draftInvoices, setDraftInvoices] = useState([]);
    const [unpaidInvoices, setUnpaidInvoices] = useState([]);
    const [topProducts, setTopProducts] = useState([]);
    const [pendingUsers, setPendingUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
            const headers = token ? { Authorization: `Bearer ${token}` } : {};
            const response = await axios.get('https://invoice-backend-20wq.onrender.com/api/dashboard', { headers });
            const data = response.data;
            setStats(data.stats || {});
            setRecentInvoices(data.recent_invoices || []);
            setDraftInvoices(data.draft_invoices || []);
            setUnpaidInvoices(data.unpaid_invoices || []);
            setTopProducts(data.top_products || []);
            setPendingUsers(data.pending_users || []);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR'
        }).format(amount || 0);
    };

    const formatDate = (dateString) => {
        if (!dateString) return '—';
        return new Date(dateString).toLocaleDateString('en-IN', { 
            day: 'numeric', 
            month: 'short', 
            year: 'numeric' 
        });
    };

    const getStatusBadgeClass = (status) => {
        switch (status) {
            case 'draft': return 'badge badge-warning';
            case 'sent': return 'badge badge-info';
            case 'paid': return 'badge badge-success';
            case 'cancelled': return 'badge badge-danger';
            default: return 'badge badge-secondary';
        }
    };

    if (loading) {
        return (
            <Layout>
                <div className="text-center" style={{ padding: '40px' }}>Loading dashboard...</div>
            </Layout>
        );
    }

    // Helper for status colors
    const getStatusColor = (status) => {
        switch(status) {
            case 'draft': return 'var(--warning)';
            case 'sent': return 'var(--info)';
            case 'paid': return 'var(--success)';
            case 'cancelled': return 'var(--danger)';
            default: return '#999';
        }
    };

    // Admin Dashboard
    if (user?.role === 'admin') {
        return (
            <Layout>
                {/* KPI STRIP */}
                <div className="kpi-strip">
                    <div className="kpi-item">
                        <div className="kpi-icon kpi-icon--sales"><i className="fas fa-arrow-up"></i></div>
                        <div className="kpi-data">
                            <span className="kpi-value">{formatCurrency(stats.total_revenue)}</span>
                            <span className="kpi-label">Total Company Sales</span>
                        </div>
                    </div>
                    <div className="kpi-divider"></div>
                    <div className="kpi-item">
                        <div className="kpi-icon kpi-icon--invoices"><i className="fas fa-file-invoice"></i></div>
                        <div className="kpi-data">
                            <span className="kpi-value">{stats.total_invoices}</span>
                            <span className="kpi-label">Total Invoices</span>
                        </div>
                    </div>
                    <div className="kpi-divider"></div>
                    <div className="kpi-item">
                        <div className="kpi-icon kpi-icon--customers"><i className="fas fa-building"></i></div>
                        <div className="kpi-data">
                            <span className="kpi-value">{stats.total_customers}</span>
                            <span className="kpi-label">Active Customers</span>
                        </div>
                    </div>
                    <div className="kpi-divider"></div>
                    <div className="kpi-item">
                        <div className="kpi-icon" style={{ background: 'rgba(0, 123, 255, 0.2)', color: '#007bff' }}><i className="fas fa-users"></i></div>
                        <div className="kpi-data">
                            <span className="kpi-value">{stats.active_users}</span>
                            <span className="kpi-label">Active Staff</span>
                        </div>
                    </div>
                </div>

                <div className="dash-row">
                    {/* Invoice Status Breakdown */}
                    <div className="card dash-card--status">
                        <div className="card-header">
                            <h2 className="card-title"><i className="fas fa-chart-pie"></i> Invoice Pipeline</h2>
                        </div>
                        <div className="card-body">
                            <div className="status-grid">
                                <div className="status-item status-item--draft">
                                    <div className="status-count">{stats.invoice_draft}</div>
                                    <div className="status-label">Draft</div>
                                    <div className="status-bar"><div className="status-bar-fill" style={{ width: `${stats.total_invoices ? (stats.invoice_draft/stats.total_invoices*100) : 0}%` }}></div></div>
                                </div>
                                <div className="status-item status-item--sent">
                                    <div className="status-count">{stats.invoice_sent}</div>
                                    <div className="status-label">Sent</div>
                                    <div className="status-bar"><div className="status-bar-fill" style={{ width: `${stats.total_invoices ? (stats.invoice_sent/stats.total_invoices*100) : 0}%` }}></div></div>
                                </div>
                                <div className="status-item status-item--paid">
                                    <div className="status-count">{stats.invoice_paid}</div>
                                    <div className="status-label">Paid</div>
                                    <div className="status-bar"><div className="status-bar-fill" style={{ width: `${stats.total_invoices ? (stats.invoice_paid/stats.total_invoices*100) : 0}%` }}></div></div>
                                </div>
                                <div className="status-item status-item--cancelled">
                                    <div className="status-count">{stats.invoice_cancelled}</div>
                                    <div className="status-label">Cancelled</div>
                                    <div className="status-bar"><div className="status-bar-fill" style={{ width: `${stats.total_invoices ? (stats.invoice_cancelled/stats.total_invoices*100) : 0}%` }}></div></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="card dash-card--actions">
                        <div className="card-header">
                            <h2 className="card-title"><i className="fas fa-bolt"></i> Admin Actions</h2>
                        </div>
                        <div className="card-body">
                            <div className="qa-list">
                                <Link to="/users" className="qa-item">
                                    <div className="qa-icon qa-icon--info"><i className="fas fa-user-shield"></i></div>
                                    <div className="qa-text">
                                        <span className="qa-name">User Management</span>
                                        <span className="qa-desc">Approve & manage employee roles</span>
                                    </div>
                                    <i className="fas fa-chevron-right qa-arrow"></i>
                                </Link>
                                <Link to="/customers/create" className="qa-item">
                                    <div className="qa-icon qa-icon--success"><i className="fas fa-user-plus"></i></div>
                                    <div className="qa-text">
                                        <span className="qa-name">Add Customer</span>
                                        <span className="qa-desc">Register new client</span>
                                    </div>
                                    <i className="fas fa-chevron-right qa-arrow"></i>
                                </Link>
                                <Link to="/products/create" className="qa-item">
                                    <div className="qa-icon qa-icon--warning"><i className="fas fa-box"></i></div>
                                    <div className="qa-text">
                                        <span className="qa-name">Add Product</span>
                                        <span className="qa-desc">Add to master catalog</span>
                                    </div>
                                    <i className="fas fa-chevron-right qa-arrow"></i>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="dash-row">
                    {/* Recent Invoices */}
                    <div className="card dash-card--table" style={{ flex: 2 }}>
                        <div className="card-header">
                            <h2 className="card-title"><i className="fas fa-history"></i> Recent Invoices</h2>
                            <Link to="/invoices" className="btn btn-secondary btn-sm">View All</Link>
                        </div>
                        <div className="card-body card-body--table">
                            <table className="data-table">
                                <thead>
                                    <tr><th>Invoice #</th><th>Date</th><th>Customer</th><th className="text-right">Amount</th><th>Status</th></tr>
                                </thead>
                                <tbody>
                                    {recentInvoices.length > 0 ? (
                                        recentInvoices.map((inv) => (
                                            <tr key={inv.id}>
                                                <td><Link to={`/invoices/${inv.id}`} className="invoice-link">{inv.invoice_number}</Link></td>
                                                <td>{formatDate(inv.invoice_date)}</td>
                                                <td>{inv.customer_name}</td>
                                                <td className="text-right td-amount">{formatCurrency(inv.grand_total)}</td>
                                                <td><span className={`badge badge-${inv.status}`}>{inv.status?.charAt(0).toUpperCase() + inv.status?.slice(1)}</span></td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr><td colSpan="5" className="text-center text-muted">No invoices generated yet.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* System Alerts */}
                    <div className="card" style={{ flex: 1 }}>
                        <div className="card-header">
                            <h2 className="card-title"><i className="fas fa-bell"></i> System Alerts</h2>
                        </div>
                        <div className="card-body">
                            {pendingUsers.length > 0 ? (
                                <div className="alert alert-warning" style={{ marginBottom: 0 }}>
                                    <strong><i className="fas fa-user-clock"></i> Action Required!</strong><br />
                                    {pendingUsers.length} new employee(s) are waiting for role approval.<br />
                                    <ul style={{ marginTop: '10px', paddingLeft: '20px' }}>
                                        {pendingUsers.map((pu, index) => (
                                            <li key={index}>{pu.full_name}</li>
                                        ))}
                                    </ul>
                                    <Link to="/users" className="btn btn-primary btn-sm" style={{ marginTop: '15px', display: 'block', textAlign: 'center' }}>Manage Users</Link>
                                </div>
                            ) : (
                                <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px 0' }}>
                                    <i className="fas fa-check-circle" style={{ fontSize: '3rem', color: '#4ade80', marginBottom: '15px', opacity: 0.5 }}></i>
                                    <p>All systems go! No pending alerts.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </Layout>
        );
    }

    // Sales Dashboard
    if (user?.role === 'sales') {
        return (
            <Layout>
                {/* KPI STRIP */}
                <div className="kpi-strip">
                    <div className="kpi-item">
                        <div className="kpi-icon kpi-icon--invoices"><i className="fas fa-file-invoice"></i></div>
                        <div className="kpi-data">
                            <span className="kpi-value">{stats.my_drafts_count}</span>
                            <span className="kpi-label">Active Draft Invoices</span>
                        </div>
                    </div>
                    <div className="kpi-divider"></div>
                    <div className="kpi-item">
                        <div className="kpi-icon kpi-icon--customers"><i className="fas fa-building"></i></div>
                        <div className="kpi-data">
                            <span className="kpi-value">{stats.total_customers}</span>
                            <span className="kpi-label">Company Customers</span>
                        </div>
                    </div>
                    <div className="kpi-divider"></div>
                    <div className="kpi-item" style={{ opacity: 0 }}></div>
                </div>

                <div className="dash-row">
                    {/* Huge Quick Action for Sales */}
                    <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '40px', background: 'linear-gradient(135deg, rgba(76,175,80,0.1) 0%, rgba(58,125,68,0.1) 100%)', border: '1px solid rgba(76,175,80,0.3)' }}>
                        <i className="fas fa-file-circle-plus" style={{ fontSize: '4rem', color: '#4caf50', marginBottom: '20px' }}></i>
                        <h2 style={{ marginBottom: '10px' }}>Ready to quote?</h2>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '25px', textAlign: 'center' }}>Generate a new proforma invoice for a client instantly.</p>
                        <Link to="/invoices/create" className="btn btn-primary" style={{ fontSize: '1.2rem', padding: '15px 30px', width: '100%' }}><i className="fas fa-bolt"></i> Create New Invoice</Link>
                    </div>

                    {/* Quick Actions List & Product Reference */}
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '24px' }}>
                        <div className="card dash-card--actions">
                            <div className="card-header">
                                <h2 className="card-title"><i className="fas fa-rocket"></i> Shortcuts</h2>
                            </div>
                            <div className="card-body">
                                <div className="qa-list">
                                    <Link to="/customers/create" className="qa-item">
                                        <div className="qa-icon qa-icon--primary"><i className="fas fa-user-plus"></i></div>
                                        <div className="qa-text">
                                            <span className="qa-name">Add New Customer</span>
                                            <span className="qa-desc">Register a new lead or client</span>
                                        </div>
                                        <i className="fas fa-chevron-right qa-arrow"></i>
                                    </Link>
                                </div>
                            </div>
                        </div>

                        <div className="card dash-card--table">
                            <div className="card-header">
                                <h2 className="card-title"><i className="fas fa-tags"></i> Top Product Prices</h2>
                            </div>
                            <div className="card-body card-body--table">
                                <table className="data-table">
                                    <thead><tr><th>Product</th><th className="text-right">Price</th></tr></thead>
                                    <tbody>
                                        {topProducts.length > 0 ? (
                                            topProducts.map((prod) => (
                                                <tr key={prod.id}>
                                                    <td>{prod.product_name}</td>
                                                    <td className="text-right" style={{ fontWeight: 'bold', color: '#4ade80' }}>{formatCurrency(prod.selling_price)}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr><td colSpan="2" className="text-center text-muted">No active products</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Recent Invoices for Sales */}
                <div className="dash-row">
                    <div className="card dash-card--table" style={{ width: '100%' }}>
                        <div className="card-header">
                            <h2 className="card-title"><i className="fas fa-history"></i> Recent Invoices Generated</h2>
                        </div>
                        <div className="card-body card-body--table">
                            <table className="data-table">
                                <thead><tr><th>Invoice #</th><th>Customer</th><th className="text-right">Amount</th><th>Status</th></tr></thead>
                                <tbody>
                                    {recentInvoices.length > 0 ? (
                                        recentInvoices.map((inv) => (
                                            <tr key={inv.id}>
                                                <td><Link to={`/invoices/${inv.id}`} className="invoice-link">{inv.invoice_number}</Link></td>
                                                <td>{inv.customer_name}</td>
                                                <td className="text-right">{formatCurrency(inv.grand_total)}</td>
                                                <td><span className={`badge badge-${inv.status}`}>{inv.status?.charAt(0).toUpperCase() + inv.status?.slice(1)}</span></td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr><td colSpan="4" className="text-center text-muted" style={{ padding: '20px' }}>No recent invoices</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </Layout>
        );
    }

    // Accountant Dashboard
    if (user?.role === 'accountant') {
        return (
            <Layout>
                {/* KPI STRIP */}
                <div className="kpi-strip">
                    <div className="kpi-item">
                        <div className="kpi-icon kpi-icon--sales"><i className="fas fa-money-check-alt"></i></div>
                        <div className="kpi-data">
                            <span className="kpi-value">{formatCurrency(stats.total_revenue)}</span>
                            <span className="kpi-label">Paid Revenue</span>
                        </div>
                    </div>
                    <div className="kpi-divider"></div>
                    <div className="kpi-item">
                        <div className="kpi-icon kpi-icon--receivable"><i className="fas fa-hand-holding-dollar"></i></div>
                        <div className="kpi-data">
                            <span className="kpi-value">{formatCurrency(stats.pending_amount)}</span>
                            <span className="kpi-label">Pending Receivables</span>
                        </div>
                    </div>
                    <div className="kpi-divider"></div>
                    <div className="kpi-item">
                        <div className="kpi-icon" style={{ background: 'rgba(220,53,69,0.2)', color: '#dc3545' }}><i className="fas fa-exclamation-circle"></i></div>
                        <div className="kpi-data">
                            <span className="kpi-value">{stats.total_unpaid_count}</span>
                            <span className="kpi-label">Unpaid Sent Invoices</span>
                        </div>
                    </div>
                </div>

                <div className="dash-row">
                    {/* Receivables Summary */}
                    <div className="card dash-card--receivables" style={{ flex: 1 }}>
                        <div className="card-header">
                            <h2 className="card-title"><i className="fas fa-chart-line"></i> Receivables Overview</h2>
                        </div>
                        <div className="card-body">
                            <div className="receivable-total">
                                <span className="receivable-amount">{formatCurrency(stats.pending_amount)}</span>
                                <span className="receivable-sublabel">Total Outstanding</span>
                            </div>
                            <div className="receivable-breakdown">
                                <div className="recv-row">
                                    <span className="recv-dot recv-dot--current"></span>
                                    <span className="recv-label">Sent (Current)</span>
                                    <span className="recv-value">{formatCurrency(stats.pending_amount)}</span>
                                </div>
                                <div className="recv-row">
                                    <span className="recv-dot recv-dot--overdue"></span>
                                    <span className="recv-label">Overdue</span>
                                    <span className="recv-value" style={{ color: '#dc3545' }}>₹0.00</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Drafts Needing Finalization */}
                    <div className="card dash-card--table" style={{ flex: 1.5 }}>
                        <div className="card-header">
                            <h2 className="card-title" style={{ color: '#007bff' }}><i className="fas fa-file-signature"></i> Drafts Needing Review</h2>
                        </div>
                        <div className="card-body card-body--table">
                            <table className="data-table">
                                <thead><tr><th>Invoice #</th><th>Customer</th><th>Date</th><th className="text-right">Amount</th></tr></thead>
                                <tbody>
                                    {draftInvoices.length > 0 ? (
                                        draftInvoices.map((inv) => (
                                            <tr key={inv.id}>
                                                <td><Link to={`/invoices/${inv.id}`}>{inv.invoice_number}</Link></td>
                                                <td>{inv.customer_name}</td>
                                                <td>{formatDate(inv.invoice_date)}</td>
                                                <td className="text-right" style={{ fontWeight: 600 }}>{formatCurrency(inv.grand_total)}</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr><td colSpan="4" className="text-center text-muted" style={{ padding: '30px' }}>
                                            <i className="fas fa-check-double" style={{ fontSize: '2rem', color: '#ccc', marginBottom: '10px' }}></i><br />
                                            No drafts pending review! You're all caught up.
                                        </td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className="dash-row">
                    {/* Unpaid Invoices */}
                    <div className="card dash-card--table" style={{ width: '100%' }}>
                        <div className="card-header">
                            <h2 className="card-title" style={{ color: '#dc3545' }}><i className="fas fa-clock"></i> Action Required: Unpaid Invoices</h2>
                            <Link to="/invoices?status=sent" className="btn btn-secondary btn-sm">View All</Link>
                        </div>
                        <div className="card-body card-body--table">
                            <table className="data-table">
                                <thead><tr><th>Invoice #</th><th>Customer</th><th>Issue Date</th><th className="text-right">Amount</th><th>Status</th></tr></thead>
                                <tbody>
                                    {unpaidInvoices.length > 0 ? (
                                        unpaidInvoices.map((inv) => (
                                            <tr key={inv.id}>
                                                <td><Link to={`/invoices/${inv.id}`}>{inv.invoice_number}</Link></td>
                                                <td>{inv.customer_name}</td>
                                                <td>{formatDate(inv.invoice_date)}</td>
                                                <td className="text-right">{formatCurrency(inv.grand_total)}</td>
                                                <td><span className="badge badge-warning">Awaiting Payment</span></td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr><td colSpan="5" className="text-center text-muted" style={{ padding: '20px' }}>No unpaid finalized invoices!</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </Layout>
        );
    }

    // Pending User - show waiting message
    if (user?.role === 'pending') {
        return (
            <Layout>
                <div className="card" style={{ textAlign: 'center', padding: '60px 20px' }}>
                    <i className="fas fa-clock" style={{ fontSize: '4rem', color: '#ffc107', marginBottom: '20px' }}></i>
                    <h2>Account Pending Approval</h2>
                    <p style={{ color: 'var(--text-muted)', maxWidth: '500px', margin: '10px auto' }}>
                        Your account has been created successfully, but an administrator needs to assign your employee ID and role before you can access the system.
                    </p>
                </div>
            </Layout>
        );
    }

    // Default/Staff Dashboard
    return (
        <Layout>
            {/* KPI STRIP */}
            <div className="kpi-strip">
                <div className="kpi-item">
                    <div className="kpi-icon kpi-icon--sales"><i className="fas fa-arrow-up"></i></div>
                    <div className="kpi-data">
                        <span className="kpi-value">{formatCurrency(stats.total_revenue)}</span>
                        <span className="kpi-label">Total Revenue</span>
                    </div>
                </div>
                <div className="kpi-divider"></div>
                <div className="kpi-item">
                    <div className="kpi-icon kpi-icon--invoices"><i className="fas fa-file-invoice"></i></div>
                    <div className="kpi-data">
                        <span className="kpi-value">{stats.total_invoices}</span>
                        <span className="kpi-label">Invoices Sent</span>
                    </div>
                </div>
                <div className="kpi-divider"></div>
                <div className="kpi-item">
                    <div className="kpi-icon kpi-icon--customers"><i className="fas fa-building"></i></div>
                    <div className="kpi-data">
                        <span className="kpi-value">{stats.total_customers}</span>
                        <span className="kpi-label">Total Customers</span>
                    </div>
                </div>
                <div className="kpi-divider"></div>
                <div className="kpi-item">
                    <div className="kpi-icon kpi-icon--products"><i className="fas fa-boxes-stacked"></i></div>
                    <div className="kpi-data">
                        <span className="kpi-value">{topProducts.length}</span>
                        <span className="kpi-label">Total Products</span>
                    </div>
                </div>
            </div>

            {/* Recent Invoices */}
            <div className="card dash-card--table">
                <div className="card-header">
                    <h2 className="card-title"><i className="fas fa-history"></i> Recent Invoices</h2>
                </div>
                <div className="card-body card-body--table">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Invoice #</th>
                                <th>Customer</th>
                                <th>Date</th>
                                <th className="text-right">Amount</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentInvoices.length > 0 ? (
                                recentInvoices.map((inv) => (
                                    <tr key={inv.id}>
                                        <td><Link to={`/invoices/${inv.id}`} className="invoice-link">{inv.invoice_number}</Link></td>
                                        <td>{inv.customer_name}</td>
                                        <td>{formatDate(inv.invoice_date)}</td>
                                        <td className="text-right td-amount">{formatCurrency(inv.grand_total)}</td>
                                        <td><span className={`badge badge-${inv.status}`}>{inv.status?.charAt(0).toUpperCase() + inv.status?.slice(1)}</span></td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="text-center text-muted">
                                        No recent invoices found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </Layout>
    );
};

export default Dashboard;
