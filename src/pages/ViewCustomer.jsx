import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';

const ViewCustomer = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const [customer, setCustomer] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCustomer();
    }, [id]);

    const fetchCustomer = async () => {
        try {
            const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
            const headers = token ? { Authorization: `Bearer ${token}` } : {};
            const { data } = await axios.get(`https://invoice-backend-20wq.onrender.com/api/customers/${id}`, { headers });
            setCustomer(data);
        } catch (error) {
            console.error('Error fetching customer:', error);
            alert('Customer not found');
            navigate('/customers');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <Layout page_title="Customer Details">
                <div className="text-center" style={{ padding: '40px' }}>
                    <i className="fas fa-spinner fa-spin" style={{ fontSize: '2rem', color: '#3a7d44' }}></i>
                    <p style={{ marginTop: '10px' }}>Loading customer...</p>
                </div>
            </Layout>
        );
    }

    if (!customer) return null;

    const billingAddr = [customer.billing_street, customer.billing_city, customer.billing_state, customer.billing_pincode].filter(Boolean).join(', ') || '—';
    const shippingAddr = customer.shipping_same_as_billing
        ? billingAddr
        : [customer.shipping_street, customer.shipping_city, customer.shipping_state, customer.shipping_pincode].filter(Boolean).join(', ') || '—';

    return (
        <Layout
            page_title={customer.company_name}
            page_subtitle={`${customer.customer_code} · ${(customer.customer_type || 'regular').charAt(0).toUpperCase() + (customer.customer_type || 'regular').slice(1)}`}
        >
            {/* Toolbar */}
            <div className="page-toolbar">
                <div className="toolbar-left">
                    <button className="btn btn-secondary btn-sm" onClick={() => navigate('/customers')}>
                        <i className="fas fa-arrow-left"></i> Back
                    </button>
                </div>
                <div className="toolbar-right">
                    {(user?.role === 'admin' || user?.role === 'sales') && (
                        <Link to={`/customers/${id}/edit`} className="btn btn-primary btn-sm">
                            <i className="fas fa-pen"></i> Edit
                        </Link>
                    )}
                </div>
            </div>

            {/* Detail Grid */}
            <div className="detail-grid">
                {/* Company Info */}
                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title"><i className="fas fa-building"></i> Company Info</h2>
                    </div>
                    <div className="card-body">
                        <div className="detail-list">
                            <div className="detail-row">
                                <span className="detail-label">Company</span>
                                <span className="detail-value">{customer.company_name}</span>
                            </div>
                            <div className="detail-row">
                                <span className="detail-label">Contact Person</span>
                                <span className="detail-value">{customer.contact_person}</span>
                            </div>
                            <div className="detail-row">
                                <span className="detail-label">Designation</span>
                                <span className="detail-value">{customer.designation || '—'}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Communication */}
                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title"><i className="fas fa-phone"></i> Communication</h2>
                    </div>
                    <div className="card-body">
                        <div className="detail-list">
                            <div className="detail-row">
                                <span className="detail-label">Phone</span>
                                <span className="detail-value">{customer.phone_primary}</span>
                            </div>
                            <div className="detail-row">
                                <span className="detail-label">Alternate</span>
                                <span className="detail-value">{customer.phone_alternate || customer.phone_secondary || '—'}</span>
                            </div>
                            <div className="detail-row">
                                <span className="detail-label">WhatsApp</span>
                                <span className="detail-value">{customer.whatsapp_number || '—'}</span>
                            </div>
                            <div className="detail-row">
                                <span className="detail-label">Email</span>
                                <span className="detail-value">{customer.email || '—'}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tax Info */}
                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title"><i className="fas fa-file-contract"></i> Tax Info</h2>
                    </div>
                    <div className="card-body">
                        <div className="detail-list">
                            <div className="detail-row">
                                <span className="detail-label">GSTIN</span>
                                <span className="detail-value"><code>{customer.gstin || '—'}</code></span>
                            </div>
                            <div className="detail-row">
                                <span className="detail-label">PAN</span>
                                <span className="detail-value">{customer.pan_number || customer.pan || '—'}</span>
                            </div>
                            <div className="detail-row">
                                <span className="detail-label">State Code</span>
                                <span className="detail-value">{customer.state_code || '—'}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Address */}
                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title"><i className="fas fa-map-marker-alt"></i> Address</h2>
                    </div>
                    <div className="card-body">
                        <div className="detail-list">
                            <div className="detail-row">
                                <span className="detail-label">Billing</span>
                                <span className="detail-value">{billingAddr}</span>
                            </div>
                            <div className="detail-row">
                                <span className="detail-label">Shipping</span>
                                <span className="detail-value">{shippingAddr}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default ViewCustomer;
