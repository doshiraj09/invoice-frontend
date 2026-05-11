import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Customers = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [customers, setCustomers] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCustomers();
    }, [search]);

    const fetchCustomers = async () => {
        try {
            const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
            const headers = token ? { Authorization: `Bearer ${token}` } : {};
            const { data } = await axios.get(`https://invoice-backend-20wq.onrender.com/api/customers?search=${search}`, { headers });
            setCustomers(data.customers || data || []);
        } catch (error) {
            console.error('Error fetching customers', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Delete customer "${name}"? This cannot be undone.`)) return;
        try {
            const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
            const headers = token ? { Authorization: `Bearer ${token}` } : {};
            await axios.delete(`https://invoice-backend-20wq.onrender.com/api/customers/${id}`, { headers });
            setCustomers(customers.filter(c => c.id !== id));
        } catch (error) {
            console.error('Error deleting customer:', error);
            alert('Error deleting customer: ' + (error.response?.data?.message || error.message));
        }
    };

    if (loading) {
        return (
            <Layout page_title="Customer Management" page_subtitle="Manage your business clients and contacts">
                <div className="text-center" style={{ padding: '40px' }}>
                    <i className="fas fa-spinner fa-spin" style={{ fontSize: '2rem', color: '#3a7d44' }}></i>
                    <p style={{ marginTop: '10px' }}>Loading customers...</p>
                </div>
            </Layout>
        );
    }

    return (
        <Layout page_title="Customer Management" page_subtitle="Manage your business clients and contacts">
            {/* Page Toolbar */}
            <div className="page-toolbar">
                <div className="toolbar-left">
                    <div className="toolbar-search">
                        <i className="fas fa-search"></i>
                        <input
                            type="text"
                            placeholder="Search customers..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>
                <div className="toolbar-right">
                    {(user?.role === 'admin' || user?.role === 'sales') && (
                        <Link to="/customers/create" className="btn btn-primary" id="addCustomerBtn">
                            <i className="fas fa-plus"></i> Add Customer
                        </Link>
                    )}
                </div>
            </div>

            {/* Customers Table */}
            <div className="card">
                <div className="card-body card-body--table">
                    {customers.length > 0 ? (
                        <table className="data-table" id="customersTable">
                            <thead>
                                <tr>
                                    <th>Code</th>
                                    <th>Company</th>
                                    <th>Contact Person</th>
                                    <th>Phone</th>
                                    <th>GSTIN</th>
                                    <th>City</th>
                                    <th>Type</th>
                                    <th className="text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {customers.map(c => (
                                    <tr key={c.id}>
                                        <td>
                                            <Link to={`/customers/${c.id}`} className="invoice-link">{c.customer_code}</Link>
                                        </td>
                                        <td>
                                            <div className="cell-with-sub">
                                                <span className="cell-main">{c.company_name}</span>
                                                <span className="cell-sub">{c.email || ''}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="cell-with-sub">
                                                <span className="cell-main">{c.contact_person}</span>
                                                <span className="cell-sub">{c.designation || ''}</span>
                                            </div>
                                        </td>
                                        <td>{c.phone_primary}</td>
                                        <td><code className="gstin-code">{c.gstin || '—'}</code></td>
                                        <td>{c.billing_city || '—'}</td>
                                        <td>
                                            <span className={`badge badge-${c.customer_type || 'regular'}`}>
                                                {(c.customer_type || 'regular').charAt(0).toUpperCase() + (c.customer_type || 'regular').slice(1)}
                                            </span>
                                        </td>
                                        <td className="text-center">
                                            <div className="table-actions">
                                                <Link to={`/customers/${c.id}`} className="tbl-btn" title="View">
                                                    <i className="fas fa-eye"></i>
                                                </Link>
                                                {(user?.role === 'admin' || user?.role === 'sales') && (
                                                    <>
                                                        <Link to={`/customers/${c.id}/edit`} className="tbl-btn" title="Edit">
                                                            <i className="fas fa-pen"></i>
                                                        </Link>
                                                        <button className="tbl-btn tbl-btn--danger" title="Delete" onClick={() => handleDelete(c.id, c.company_name)}>
                                                            <i className="fas fa-trash"></i>
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="empty-state" style={{ padding: '60px 20px', textAlign: 'center' }}>
                            <div className="empty-state-icon">
                                <i className="fas fa-users" style={{ fontSize: '3rem', opacity: 0.3 }}></i>
                            </div>
                            <h3 style={{ margin: '15px 0 8px', color: 'var(--text-dark)' }}>No customers yet</h3>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>Add your first customer to start managing your client base.</p>
                            {(user?.role === 'admin' || user?.role === 'sales') && (
                                <Link to="/customers/create" className="btn btn-primary">
                                    <i className="fas fa-plus"></i> Add Customer
                                </Link>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default Customers;
