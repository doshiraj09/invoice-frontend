import React, { useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import Layout from '../components/Layout';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

const CreateInvoice = () => {
    const { id } = useParams();
    const isEditMode = !!id;
    const navigate = useNavigate();
    const { user } = React.useContext(AuthContext);
    const [customers, setCustomers] = useState([]);
    const [products, setProducts] = useState([]);
    const [settings, setSettings] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [savingDraft, setSavingDraft] = useState(false);
    const [error, setError] = useState(null);
    
    const [invoice, setInvoice] = useState({
        customer_id: '',
        invoice_type: 'proforma',
        notes: '',
        terms_and_conditions: '',
        transporter_name: '',
        transport_branch: ''
    });
    
    const [items, setItems] = useState([{
        product_id: '',
        quantity: 1,
        rate: 0,
        discount_percent: 0
    }]);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
            const headers = token ? { Authorization: `Bearer ${token}` } : {};
            
            const [customersRes, productsRes, settingsRes] = await Promise.all([
                axios.get('https://invoice-backend-20wq.onrender.com/api/customers', { headers }),
                axios.get('https://invoice-backend-20wq.onrender.com/api/products', { headers }),
                axios.get('https://invoice-backend-20wq.onrender.com/api/settings', { headers })
            ]);
            
            setCustomers(customersRes.data.customers || customersRes.data || []);
            const prodData = productsRes.data;
            setProducts(Array.isArray(prodData) ? prodData : (prodData.products || []));
            setSettings(settingsRes.data);
            
            if (isEditMode) {
                const invoiceRes = await axios.get(`https://invoice-backend-20wq.onrender.com/api/invoices/${id}`, { headers });
                const invData = invoiceRes.data;
                setInvoice({
                    customer_id: invData.customer_id,
                    invoice_type: invData.invoice_type || 'proforma',
                    notes: invData.notes || '',
                    terms_and_conditions: invData.terms_and_conditions || ''
                });
                if (invData.items && invData.items.length > 0) {
                    setItems(invData.items.map(item => ({
                        product_id: item.product_id,
                        quantity: item.quantity,
                        rate: item.rate,
                        discount_percent: item.discount_percent || 0
                    })));
                }
            } else if (settingsRes.data) {
                setInvoice(prev => ({
                    ...prev,
                    notes: settingsRes.data.default_notes || '',
                    terms_and_conditions: settingsRes.data.default_terms || ''
                }));
            }
        } catch (error) {
            console.error('Error fetching data:', error);
            setError('Failed to load data. Please try refreshing the page.');
        } finally {
            setLoading(false);
        }
    };

    const handleCustomerChange = (customerId) => {
        const customer = customers.find(c => c.id === parseInt(customerId));
        setInvoice(prev => ({ ...prev, customer_id: customerId }));
    };

    const handleItemChange = (index, field, value) => {
        const newItems = [...items];
        newItems[index][field] = value;
        
        if (field === 'product_id') {
            const product = products.find(p => p.id === parseInt(value));
            if (product) {
                newItems[index].rate = product.selling_price;
                newItems[index].quantity = 1;
                newItems[index].discount_percent = product.default_discount || 0;
            }
        }
        
        setItems(newItems);
    };

    const addItem = () => {
        setItems([...items, {
            product_id: '',
            quantity: 1,
            rate: 0,
            discount_percent: 0
        }]);
    };

    const removeItem = (index) => {
        if (items.length > 1) {
            const newItems = items.filter((_, i) => i !== index);
            setItems(newItems);
        }
    };

    const calculateTotals = () => {
        return items.reduce((acc, item) => {
            const product = products.find(p => p.id === parseInt(item.product_id));
            if (!product) return acc;
            
            const quantity = parseFloat(item.quantity) || 0;
            const rate = parseFloat(item.rate) || 0;
            const discountPercent = parseFloat(item.discount_percent) || 0;
            
            const amount = quantity * rate;
            const discountAmount = amount * (discountPercent / 100);
            const taxableAmount = amount - discountAmount;
            const gstRate = parseFloat(product.gst_rate) || 18;
            const taxAmount = taxableAmount * (gstRate / 100);
            const totalAmount = taxableAmount + taxAmount;
            
            acc.subtotal += taxableAmount;
            acc.totalTax += taxAmount;
            acc.grandTotal += totalAmount;
            
            return acc;
        }, { subtotal: 0, totalTax: 0, grandTotal: 0 });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        
        try {
            const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
            const headers = token ? { Authorization: `Bearer ${token}` } : {};
            
            const totals = calculateTotals();
            const invoiceData = {
                ...invoice,
                items: items.map(item => {
                    const product = products.find(p => p.id === parseInt(item.product_id));
                    return {
                        product_id: item.product_id,
                        quantity: item.quantity,
                        rate: item.rate,
                        discount_percent: item.discount_percent
                    };
                })
            };
            
            if (isEditMode) {
                await axios.put(`https://invoice-backend-20wq.onrender.com/api/invoices/${id}`, invoiceData, { headers });
                alert('Invoice updated successfully!');
            } else {
                await axios.post('https://invoice-backend-20wq.onrender.com/api/invoices', invoiceData, { headers });
                alert('Invoice created successfully!');
            }
            navigate('/invoices');
        } catch (error) {
            console.error('Error saving invoice:', error);
            alert('Error saving invoice: ' + (error.response?.data?.message || error.message));
        } finally {
            setSaving(false);
        }
    };

    const handleSaveDraft = async () => {
        setSavingDraft(true);
        try {
            const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
            const headers = token ? { Authorization: `Bearer ${token}` } : {};
            
            const invoiceData = {
                ...invoice,
                status: 'draft',
                items: items.filter(item => item.product_id).map(item => ({
                    product_id: item.product_id,
                    quantity: item.quantity,
                    rate: item.rate,
                    discount_percent: item.discount_percent
                }))
            };

            if (isEditMode) {
                await axios.put(`https://invoice-backend-20wq.onrender.com/api/invoices/${id}`, invoiceData, { headers });
                alert('Draft saved!');
            } else {
                if (!invoice.customer_id) {
                    alert('Please select a customer before saving draft');
                    setSavingDraft(false);
                    return;
                }
                if (items.filter(i => i.product_id).length === 0) {
                    alert('Please add at least one product before saving draft');
                    setSavingDraft(false);
                    return;
                }
                const res = await axios.post('https://invoice-backend-20wq.onrender.com/api/invoices', invoiceData, { headers });
                alert('Draft saved! You can continue editing from Invoice History.');
                navigate(`/invoices/${res.data.id}/edit`);
            }
        } catch (error) {
            console.error('Error saving draft:', error);
            alert('Error saving draft: ' + (error.response?.data?.message || error.message));
        } finally {
            setSavingDraft(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR'
        }).format(amount || 0);
    };

    if (loading) {
        return (
            <Layout page_title={isEditMode ? 'Edit Invoice' : 'Create New Invoice'} page_subtitle="Fill in customer and product details">
                <div className="text-center" style={{ padding: '40px' }}>
                    <i className="fas fa-spinner fa-spin" style={{ fontSize: '2rem', color: '#3a7d44', marginBottom: '10px', display: 'block' }}></i>
                    Loading...
                </div>
            </Layout>
        );
    }

    const totals = calculateTotals();

    return (
        <Layout page_title={isEditMode ? 'Edit Invoice' : 'Create New Invoice'} page_subtitle="Fill in customer and product details">
            {/* Page Toolbar */}
            <div className="page-toolbar">
                <div className="toolbar-left">
                    <button className="btn btn-secondary" onClick={() => navigate('/invoices')}>
                        <i className="fas fa-arrow-left"></i> Back to Invoices
                    </button>
                </div>
            </div>

            <form onSubmit={handleSubmit}>
                {/* Bank Details - Read Only */}
                {settings && (
                    <div className="card" style={{ marginBottom: '20px' }}>
                        <div className="card-header">
                            <h2 className="card-title"><i className="fas fa-university"></i> Bank Details</h2>
                            <span style={{ fontSize: '0.75rem', color: '#888' }}>Only admin can change from Settings → Bank</span>
                        </div>
                        <div className="card-body">
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                                <div>
                                    <label className="form-label" style={{ fontSize: '0.8rem', color: '#888' }}>Bank Name</label>
                                    <input type="text" value={settings.bank_name || ''} readOnly className="form-control" style={{ background: '#f8f9fa', fontWeight: 500 }} />
                                </div>
                                <div>
                                    <label className="form-label" style={{ fontSize: '0.8rem', color: '#888' }}>A/c Name</label>
                                    <input type="text" value={settings.bank_account_name || settings.company_name || ''} readOnly className="form-control" style={{ background: '#f8f9fa', fontWeight: 500 }} />
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                                <div>
                                    <label className="form-label" style={{ fontSize: '0.8rem', color: '#888' }}>A/c. No.</label>
                                    <input type="text" value={settings.bank_account_no || ''} readOnly className="form-control" style={{ background: '#f8f9fa', fontWeight: 500 }} />
                                </div>
                                <div>
                                    <label className="form-label" style={{ fontSize: '0.8rem', color: '#888' }}>IFSC Code</label>
                                    <input type="text" value={settings.bank_ifsc || ''} readOnly className="form-control" style={{ background: '#f8f9fa', fontWeight: 500 }} />
                                </div>
                                <div>
                                    <label className="form-label" style={{ fontSize: '0.8rem', color: '#888' }}>Branch</label>
                                    <input type="text" value={settings.bank_branch || ''} readOnly className="form-control" style={{ background: '#f8f9fa', fontWeight: 500 }} />
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                <div>
                                    <label className="form-label" style={{ fontSize: '0.8rem', color: '#888' }}>SWIFT Code</label>
                                    <input type="text" value={settings.bank_swift || ''} readOnly className="form-control" style={{ background: '#f8f9fa', fontWeight: 500 }} />
                                </div>
                                <div>
                                    <label className="form-label" style={{ fontSize: '0.8rem', color: '#888' }}>UPI ID</label>
                                    <input type="text" value={settings.bank_upi_id || ''} readOnly className="form-control" style={{ background: '#f8f9fa', fontWeight: 500 }} />
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Invoice Created By */}
                <div className="card" style={{ marginBottom: '20px' }}>
                    <div className="card-header">
                        <h2 className="card-title"><i className="fas fa-user-edit"></i> Invoice Created By</h2>
                    </div>
                    <div className="card-body">
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                            <div>
                                <label className="form-label" style={{ fontSize: '0.8rem', color: '#888' }}>Full Name</label>
                                <input type="text" value={user?.full_name || ''} readOnly className="form-control" style={{ background: '#f8f9fa' }} />
                            </div>
                            <div>
                                <label className="form-label" style={{ fontSize: '0.8rem', color: '#888' }}>Designation</label>
                                <input type="text" value={user?.designation || ''} readOnly className="form-control" style={{ background: '#f8f9fa' }} />
                            </div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                            <div>
                                <label className="form-label" style={{ fontSize: '0.8rem', color: '#888' }}>Email</label>
                                <input type="text" value={user?.email || ''} readOnly className="form-control" style={{ background: '#f8f9fa' }} />
                            </div>
                            <div>
                                <label className="form-label" style={{ fontSize: '0.8rem', color: '#888' }}>Employee ID</label>
                                <input type="text" value={user?.emp_id || ''} readOnly className="form-control" style={{ background: '#f8f9fa' }} />
                            </div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <div>
                                <label className="form-label" style={{ fontSize: '0.8rem', color: '#888' }}>Transporter Name</label>
                                <input type="text" value={invoice.transporter_name || ''} onChange={(e) => setInvoice(prev => ({ ...prev, transporter_name: e.target.value }))} className="form-control" placeholder="Enter transporter name" />
                            </div>
                            <div>
                                <label className="form-label" style={{ fontSize: '0.8rem', color: '#888' }}>Transport Shipping Branch</label>
                                <input type="text" value={invoice.transport_branch || ''} onChange={(e) => setInvoice(prev => ({ ...prev, transport_branch: e.target.value }))} className="form-control" placeholder="Enter shipping branch" />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="form-row">
                    {/* Customer Selection */}
                    <div className="card form-card">
                        <div className="card-header">
                            <h2 className="card-title"><i className="fas fa-user"></i> Customer Information</h2>
                        </div>
                        <div className="card-body">
                            <div className="form-group">
                                <label className="form-label">Customer <span className="required">*</span></label>
                                <select
                                    value={invoice.customer_id}
                                    onChange={(e) => handleCustomerChange(e.target.value)}
                                    required
                                >
                                    <option value="">Select Customer</option>
                                    {customers.map(customer => (
                                        <option key={customer.id} value={customer.id}>
                                            {customer.company_name} ({customer.customer_code})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Invoice Type</label>
                                <select
                                    value={invoice.invoice_type}
                                    onChange={(e) => setInvoice(prev => ({ ...prev, invoice_type: e.target.value }))}
                                >
                                    <option value="proforma">Proforma Invoice</option>
                                    <option value="tax_invoice">Tax Invoice</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Invoice Totals */}
                    <div className="card form-card">
                        <div className="card-header">
                            <h2 className="card-title"><i className="fas fa-calculator"></i> Invoice Summary</h2>
                        </div>
                        <div className="card-body">
                            <div style={{ marginBottom: '10px', display: 'flex', justifyContent: 'space-between' }}>
                                <span>Subtotal:</span>
                                <strong>{formatCurrency(totals.subtotal)}</strong>
                            </div>
                            <div style={{ marginBottom: '10px', display: 'flex', justifyContent: 'space-between' }}>
                                <span>Tax:</span>
                                <strong>{formatCurrency(totals.totalTax)}</strong>
                            </div>
                            <div className="receivable-total" style={{ marginTop: '15px', padding: '15px 0' }}>
                                <span className="receivable-amount">{formatCurrency(totals.grandTotal)}</span>
                                <span className="receivable-sublabel">Grand Total</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Invoice Items */}
                <div className="card form-card">
                    <div className="card-header">
                        <h2 className="card-title"><i className="fas fa-list"></i> Invoice Items</h2>
                        <button 
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={addItem}
                        >
                            <i className="fas fa-plus"></i> Add Item
                        </button>
                    </div>
                    <div className="card-body card-body--table">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th className="text-center">Qty</th>
                                    <th className="text-right">Rate</th>
                                    <th className="text-right">Disc%</th>
                                    <th className="text-right">Total</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.map((item, index) => {
                                    const product = products.find(p => p.id === parseInt(item.product_id));
                                    const quantity = parseFloat(item.quantity) || 0;
                                    const rate = parseFloat(item.rate) || 0;
                                    const discountPercent = parseFloat(item.discount_percent) || 0;
                                    const amount = quantity * rate;
                                    const discountAmount = amount * (discountPercent / 100);
                                    const taxableAmount = amount - discountAmount;
                                    const gstRate = product ? parseFloat(product.gst_rate) || 18 : 18;
                                    const taxAmount = taxableAmount * (gstRate / 100);
                                    const totalAmount = taxableAmount + taxAmount;

                                    return (
                                        <tr key={index}>
                                            <td>
                                                <select
                                                    value={item.product_id}
                                                    onChange={(e) => handleItemChange(index, 'product_id', e.target.value)}
                                                    required
                                                    style={{ width: '100%' }}
                                                >
                                                    <option value="">Select Product</option>
                                                    {products.map(product => (
                                                        <option key={product.id} value={product.id}>
                                                            {product.product_name}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td className="text-center">
                                                <input
                                                    type="number"
                                                    value={item.quantity}
                                                    onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                                                    min="0.01"
                                                    step="0.01"
                                                    required
                                                    style={{ width: '70px' }}
                                                />
                                            </td>
                                            <td className="text-right">
                                                <input
                                                    type="number"
                                                    value={item.rate}
                                                    onChange={(e) => handleItemChange(index, 'rate', e.target.value)}
                                                    min="0"
                                                    step="0.01"
                                                    required
                                                    style={{ width: '90px' }}
                                                />
                                            </td>
                                            <td className="text-right">
                                                <input
                                                    type="number"
                                                    value={item.discount_percent}
                                                    onChange={(e) => handleItemChange(index, 'discount_percent', e.target.value)}
                                                    min="0"
                                                    max="100"
                                                    step="0.01"
                                                    style={{ width: '70px' }}
                                                />
                                            </td>
                                            <td className="text-right td-amount">
                                                {formatCurrency(totalAmount)}
                                            </td>
                                            <td>
                                                <div className="table-actions">
                                                    <button
                                                        type="button"
                                                        className="tbl-btn tbl-btn--danger"
                                                        onClick={() => removeItem(index)}
                                                        disabled={items.length === 1}
                                                        title="Remove"
                                                    >
                                                        <i className="fas fa-trash"></i>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Notes and Terms */}
                <div className="form-row">
                    <div className="card form-card">
                        <div className="card-header">
                            <h2 className="card-title"><i className="fas fa-sticky-note"></i> Notes</h2>
                        </div>
                        <div className="card-body">
                            <textarea
                                value={invoice.notes}
                                onChange={(e) => setInvoice(prev => ({ ...prev, notes: e.target.value }))}
                                rows={4}
                                style={{ width: '100%', resize: 'vertical' }}
                                placeholder="Additional notes for the invoice..."
                            />
                        </div>
                    </div>
                    <div className="card form-card">
                        <div className="card-header">
                            <h2 className="card-title"><i className="fas fa-file-contract"></i> Terms & Conditions</h2>
                        </div>
                        <div className="card-body">
                            <textarea
                                value={invoice.terms_and_conditions}
                                onChange={(e) => setInvoice(prev => ({ ...prev, terms_and_conditions: e.target.value }))}
                                rows={4}
                                style={{ width: '100%', resize: 'vertical' }}
                                placeholder="Payment terms and conditions..."
                            />
                        </div>
                    </div>
                </div>

                {/* Form Actions */}
                <div className="form-actions">
                    <button 
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => navigate('/invoices')}
                    >
                        <i className="fas fa-times"></i> Cancel
                    </button>
                    <button 
                        type="button"
                        className="btn btn-secondary"
                        onClick={handleSaveDraft}
                        disabled={savingDraft}
                        style={{ background: '#fff3e0', color: '#e65100', border: '1px solid #ffcc80' }}
                    >
                        <i className="fas fa-file-alt"></i> {savingDraft ? 'Saving...' : 'Save as Draft'}
                    </button>
                    <button 
                        type="submit"
                        className="btn btn-primary"
                        disabled={saving || !invoice.customer_id}
                    >
                        <i className="fas fa-save"></i> {saving ? 'Saving...' : (isEditMode ? 'Update Invoice' : 'Create Invoice')}
                    </button>
                </div>
            </form>
        </Layout>
    );
};

export default CreateInvoice;
