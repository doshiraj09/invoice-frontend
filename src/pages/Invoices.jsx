import React, { useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import Layout from '../components/Layout';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const Invoices = () => {
    const navigate = useNavigate();
    const { user } = React.useContext(AuthContext);
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    useEffect(() => {
        fetchInvoices();
    }, [search, statusFilter]);

    const fetchInvoices = async () => {
        try {
            const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
            const headers = token ? { Authorization: `Bearer ${token}` } : {};
            const params = new URLSearchParams();
            if (search) params.append('search', search);
            if (statusFilter) params.append('status', statusFilter);
            
            const response = await axios.get(`https://invoice-backend-20wq.onrender.com/api/invoices?${params}`, { headers });
            setInvoices(response.data);
        } catch (error) {
            console.error('Error fetching invoices:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this invoice?')) return;
        try {
            const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
            const headers = token ? { Authorization: `Bearer ${token}` } : {};
            await axios.delete(`https://invoice-backend-20wq.onrender.com/api/invoices/${id}`, { headers });
            setInvoices(invoices.filter(inv => inv.id !== id));
        } catch (error) {
            console.error('Error deleting invoice:', error);
            alert(error.response?.data?.message || 'Failed to delete invoice');
        }
    };

    const handleStatusChange = async (id, newStatus) => {
        try {
            const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
            const headers = token ? { Authorization: `Bearer ${token}` } : {};
            await axios.put(`https://invoice-backend-20wq.onrender.com/api/invoices/${id}/status`, { status: newStatus }, { headers });
            fetchInvoices();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to update status');
        }
    };

    const canEdit = (inv) => {
        if (inv.status !== 'draft') return false;
        return user?.role === 'admin' || inv.created_by_id === user?.id;
    };

    const getStatusBadgeClass = (status) => {
        switch (status) {
            case 'draft': return 'badge badge-warning';
            case 'confirmed': return 'badge badge-success';
            case 'rejected': return 'badge badge-danger';
            default: return 'badge badge-secondary';
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '—';
        return new Date(dateString).toLocaleDateString('en-IN', { 
            day: 'numeric', 
            month: 'short', 
            year: 'numeric' 
        });
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR'
        }).format(amount || 0);
    };

    if (loading) {
        return (
            <Layout page_title="Invoice Management" page_subtitle="Track and manage all your invoices">
                <div className="text-center" style={{ padding: '40px' }}>Loading invoices...</div>
            </Layout>
        );
    }

    return (
        <Layout page_title="Invoice Management" page_subtitle="Track and manage all your invoices">
            {/* Page Toolbar */}
            <div className="page-toolbar">
                <div className="toolbar-left">
                    <div className="toolbar-search">
                        <i className="fas fa-search"></i>
                        <input
                            type="text"
                            placeholder="Search invoices..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: '6px' }}
                    >
                        <option value="">All Status</option>
                        <option value="draft">Draft</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="rejected">Rejected</option>
                    </select>
                </div>
                <div className="toolbar-right">
                    <Link to="/invoices/create" className="btn btn-primary">
                        <i className="fas fa-plus"></i> Create Invoice
                    </Link>
                </div>
            </div>

            {/* Invoices Table */}
            <div className="card">
                <div className="card-body card-body--table">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Invoice #</th>
                                <th>Date</th>
                                <th>Customer</th>
                                <th>Created By</th>
                                <th className="text-right">Amount</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {invoices.length > 0 ? (
                                invoices.map((invoice) => (
                                    <tr key={invoice.id}>
                                        <td>
                                            <Link to={`/invoices/${invoice.id}`} className="invoice-link">
                                                {invoice.invoice_number}
                                            </Link>
                                        </td>
                                        <td>{formatDate(invoice.created_at)}</td>
                                        <td>{invoice.customer_name}</td>
                                        <td style={{ fontSize: '0.85rem', color: '#666' }}>{invoice.created_by_name || '—'}</td>
                                        <td className="text-right td-amount">{formatCurrency(invoice.grand_total)}</td>
                                        <td>
                                            <span className={getStatusBadgeClass(invoice.status)}>
                                                {invoice.status?.charAt(0).toUpperCase() + invoice.status?.slice(1)}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="table-actions">
                                                <Link to={`/invoices/${invoice.id}`} className="tbl-btn" title="View">
                                                    <i className="fas fa-eye"></i>
                                                </Link>
                                                {canEdit(invoice) && (
                                                    <Link to={`/invoices/${invoice.id}/edit`} className="tbl-btn" title="Edit">
                                                        <i className="fas fa-edit"></i>
                                                    </Link>
                                                )}
                                                {user?.role === 'admin' && invoice.status === 'draft' && (
                                                    <>
                                                        <button className="tbl-btn" title="Confirm" onClick={() => handleStatusChange(invoice.id, 'confirmed')} style={{ color: '#27ae60' }}>
                                                            <i className="fas fa-check-circle"></i>
                                                        </button>
                                                        <button className="tbl-btn" title="Reject" onClick={() => handleStatusChange(invoice.id, 'rejected')} style={{ color: '#e74c3c' }}>
                                                            <i className="fas fa-times-circle"></i>
                                                        </button>
                                                    </>
                                                )}
                                                {(user?.role === 'admin' || canEdit(invoice)) && (
                                                    <button className="tbl-btn tbl-btn--danger" onClick={() => handleDelete(invoice.id)} title="Delete">
                                                        <i className="fas fa-trash"></i>
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="7" className="text-center text-muted" style={{ padding: '40px' }}>
                                        <i className="fas fa-file-invoice" style={{ fontSize: '3rem', opacity: 0.3, display: 'block', marginBottom: '10px' }}></i>
                                        No invoices found. Create your first invoice to get started!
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

export default Invoices;
