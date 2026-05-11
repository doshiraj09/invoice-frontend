import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import axios from 'axios';

const CreateCustomer = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditMode = !!id;
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [sameAsBilling, setSameAsBilling] = useState(true);
    
    const [customer, setCustomer] = useState({
        customer_code: '',
        company_name: '',
        contact_person: '',
        email: '',
        phone_primary: '',
        phone_secondary: '',
        gstin: '',
        pan: '',
        state_code: '',
        customer_type: 'regular',
        payment_terms: 30,
        credit_limit: 0,
        is_active: true,
        // Billing Address
        billing_street: '',
        billing_city: '',
        billing_state: '',
        billing_pincode: '',
        // Shipping Address
        shipping_street: '',
        shipping_city: '',
        shipping_state: '',
        shipping_pincode: '',
        shipping_same_as_billing: true
    });

    useEffect(() => {
        if (isEditMode) {
            fetchCustomer();
        } else {
            generateCustomerCode();
        }
    }, [id]);

    const getAuthHeaders = () => {
        const info = JSON.parse(localStorage.getItem('userInfo'));
        return info?.token ? { Authorization: `Bearer ${info.token}` } : {};
    };

    const generateCustomerCode = async () => {
        try {
            const response = await axios.get('https://invoice-backend-20wq.onrender.com/api/customers', { headers: getAuthHeaders() });
            const customers = response.data.customers || [];
            const nextNum = customers.length + 1;
            setCustomer(prev => ({
                ...prev,
                customer_code: `CUST${String(nextNum).padStart(4, '0')}`
            }));
        } catch (error) {
            console.error('Error generating customer code:', error);
        }
    };

    const fetchCustomer = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`https://invoice-backend-20wq.onrender.com/api/customers/${id}`, { headers: getAuthHeaders() });
            const data = response.data;
            setCustomer(data);
            setSameAsBilling(data.shipping_same_as_billing);
        } catch (error) {
            console.error('Error fetching customer:', error);
            alert('Customer not found');
            navigate('/customers');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setCustomer(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSameAsBillingChange = (e) => {
        setSameAsBilling(e.target.checked);
        setCustomer(prev => ({
            ...prev,
            shipping_same_as_billing: e.target.checked
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        
        try {
            const submitData = {
                ...customer,
                shipping_same_as_billing: sameAsBilling
            };
            
            if (isEditMode) {
                await axios.put(`https://invoice-backend-20wq.onrender.com/api/customers/${id}`, submitData, { headers: getAuthHeaders() });
                alert('Customer updated successfully!');
            } else {
                await axios.post('https://invoice-backend-20wq.onrender.com/api/customers', submitData, { headers: getAuthHeaders() });
                alert('Customer created successfully!');
            }
            navigate('/customers');
        } catch (error) {
            console.error('Error saving customer:', error);
            alert('Error saving customer: ' + (error.response?.data?.message || error.message));
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <Layout page_title={isEditMode ? 'Edit Customer' : 'Add Customer'}>
                <div className="text-center" style={{ padding: '40px' }}>Loading...</div>
            </Layout>
        );
    }

    return (
        <Layout page_title={isEditMode ? 'Edit Customer' : 'Add Customer'}>
            <form onSubmit={handleSubmit} className="entity-form">
                {/* Basic Information */}
                <div className="card form-card">
                    <div className="card-header">
                        <h2 className="card-title"><i className="fas fa-info-circle"></i> Basic Information</h2>
                    </div>
                    <div className="card-body">
                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Customer Code <span className="required">*</span></label>
                                <input 
                                    type="text" 
                                    name="customer_code" 
                                    value={customer.customer_code}
                                    onChange={handleChange}
                                    required
                                    readOnly={isEditMode}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Company Name <span className="required">*</span></label>
                                <input 
                                    type="text" 
                                    name="company_name" 
                                    value={customer.company_name}
                                    onChange={handleChange}
                                    required
                                    placeholder="Company name"
                                />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Contact Person <span className="required">*</span></label>
                                <input 
                                    type="text" 
                                    name="contact_person" 
                                    value={customer.contact_person}
                                    onChange={handleChange}
                                    required
                                    placeholder="Contact person name"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Customer Type</label>
                                <select name="customer_type" value={customer.customer_type} onChange={handleChange}>
                                    <option value="regular">Regular</option>
                                    <option value="dealer">Dealer</option>
                                    <option value="walk_in">Walk-in</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Contact Information */}
                <div className="card form-card">
                    <div className="card-header">
                        <h2 className="card-title"><i className="fas fa-address-card"></i> Contact Information</h2>
                    </div>
                    <div className="card-body">
                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Email</label>
                                <input 
                                    type="email" 
                                    name="email" 
                                    value={customer.email}
                                    onChange={handleChange}
                                    placeholder="email@example.com"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Primary Phone <span className="required">*</span></label>
                                <input 
                                    type="tel" 
                                    name="phone_primary" 
                                    value={customer.phone_primary}
                                    onChange={handleChange}
                                    required
                                    placeholder="Phone number"
                                />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Secondary Phone</label>
                                <input 
                                    type="tel" 
                                    name="phone_secondary" 
                                    value={customer.phone_secondary}
                                    onChange={handleChange}
                                    placeholder="Alternate phone"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Payment Terms (Days)</label>
                                <input 
                                    type="number" 
                                    name="payment_terms" 
                                    value={customer.payment_terms}
                                    onChange={handleChange}
                                    min="0"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tax Information */}
                <div className="card form-card">
                    <div className="card-header">
                        <h2 className="card-title"><i className="fas fa-file-invoice"></i> Tax Information</h2>
                    </div>
                    <div className="card-body">
                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">GSTIN</label>
                                <input 
                                    type="text" 
                                    name="gstin" 
                                    value={customer.gstin}
                                    onChange={handleChange}
                                    placeholder="15 digit GSTIN"
                                    maxLength="15"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">PAN</label>
                                <input 
                                    type="text" 
                                    name="pan" 
                                    value={customer.pan}
                                    onChange={handleChange}
                                    placeholder="ABCDE1234F"
                                    maxLength="10"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">State Code</label>
                                <input 
                                    type="text" 
                                    name="state_code" 
                                    value={customer.state_code}
                                    onChange={handleChange}
                                    placeholder="e.g., 24"
                                    maxLength="2"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Billing Address */}
                <div className="card form-card">
                    <div className="card-header">
                        <h2 className="card-title"><i className="fas fa-map-marker-alt"></i> Billing Address</h2>
                    </div>
                    <div className="card-body">
                        <div className="form-group">
                            <label className="form-label">Street Address</label>
                            <input 
                                type="text" 
                                name="billing_street" 
                                value={customer.billing_street}
                                onChange={handleChange}
                                placeholder="Street address"
                            />
                        </div>
                        <div className="form-row-3">
                            <div className="form-group">
                                <label className="form-label">City</label>
                                <input 
                                    type="text" 
                                    name="billing_city" 
                                    value={customer.billing_city}
                                    onChange={handleChange}
                                    placeholder="City"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">State</label>
                                <input 
                                    type="text" 
                                    name="billing_state" 
                                    value={customer.billing_state}
                                    onChange={handleChange}
                                    placeholder="State"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Pincode</label>
                                <input 
                                    type="text" 
                                    name="billing_pincode" 
                                    value={customer.billing_pincode}
                                    onChange={handleChange}
                                    placeholder="Pincode"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Shipping Address */}
                <div className="card form-card">
                    <div className="card-header">
                        <h2 className="card-title"><i className="fas fa-shipping-fast"></i> Shipping Address</h2>
                    </div>
                    <div className="card-body">
                        <div className="form-group" style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                                <input 
                                    type="checkbox" 
                                    checked={sameAsBilling}
                                    onChange={handleSameAsBillingChange}
                                />
                                <span>Same as billing address</span>
                            </label>
                        </div>
                        
                        {!sameAsBilling && (
                            <>
                                <div className="form-group">
                                    <label className="form-label">Street Address</label>
                                    <input 
                                        type="text" 
                                        name="shipping_street" 
                                        value={customer.shipping_street}
                                        onChange={handleChange}
                                        placeholder="Shipping street address"
                                    />
                                </div>
                                <div className="form-row-3">
                                    <div className="form-group">
                                        <label className="form-label">City</label>
                                        <input 
                                            type="text" 
                                            name="shipping_city" 
                                            value={customer.shipping_city}
                                            onChange={handleChange}
                                            placeholder="City"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">State</label>
                                        <input 
                                            type="text" 
                                            name="shipping_state" 
                                            value={customer.shipping_state}
                                            onChange={handleChange}
                                            placeholder="State"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Pincode</label>
                                        <input 
                                            type="text" 
                                            name="shipping_pincode" 
                                            value={customer.shipping_pincode}
                                            onChange={handleChange}
                                            placeholder="Pincode"
                                        />
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>

                {/* Form Actions */}
                <div className="form-actions">
                    <button type="button" className="btn btn-secondary" onClick={() => navigate('/customers')}>
                        <i className="fas fa-times"></i> Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                        <i className="fas fa-save"></i> {saving ? 'Saving...' : (isEditMode ? 'Update Customer' : 'Create Customer')}
                    </button>
                </div>
            </form>
        </Layout>
    );
};

export default CreateCustomer;
