import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Layout from '../components/Layout';
import axios from 'axios';

const ViewInvoice = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [invoice, setInvoice] = useState(null);
    const [settings, setSettings] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchInvoiceDetails();
    }, [id]);

    const fetchInvoiceDetails = async () => {
        try {
            setError(null);
            const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
            const headers = token ? { Authorization: `Bearer ${token}` } : {};
            
            const [invoiceRes, settingsRes] = await Promise.all([
                axios.get(`https://invoice-backend-20wq.onrender.com/api/invoices/${id}`, { headers }),
                axios.get('https://invoice-backend-20wq.onrender.com/api/settings', { headers })
            ]);
            setInvoice(invoiceRes.data);
            setSettings(settingsRes.data);
        } catch (error) {
            console.error('Error fetching invoice details:', error);
            setError('Invoice not found or server error');
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = () => { window.print(); };

    const updateStatus = async (status) => {
        try {
            const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
            const headers = token ? { Authorization: `Bearer ${token}` } : {};
            await axios.put(`https://invoice-backend-20wq.onrender.com/api/invoices/${id}/status`, { status }, { headers });
            setInvoice(prev => ({ ...prev, status }));
        } catch (error) {
            console.error('Error updating status:', error);
            alert('Failed to update status');
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const d = new Date(dateString);
        return `${String(d.getDate()).padStart(2,'0')}.${String(d.getMonth()+1).padStart(2,'0')}.${d.getFullYear()}`;
    };

    const formatDateLong = (dateString) => {
        if (!dateString) return '';
        return new Date(dateString).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    };

    if (loading) {
        return (
            <Layout page_title="View Invoice">
                <div className="text-center" style={{ padding: '40px' }}>
                    <i className="fas fa-spinner fa-spin" style={{ fontSize: '2rem', color: '#3a7d44', marginBottom: '10px', display: 'block' }}></i>
                    Loading invoice...
                </div>
            </Layout>
        );
    }

    if (error) {
        return (
            <Layout page_title="View Invoice">
                <div className="card" style={{ textAlign: 'center', padding: '60px 20px' }}>
                    <i className="fas fa-exclamation-circle" style={{ fontSize: '4rem', color: '#dc3545', marginBottom: '20px' }}></i>
                    <h2>Error Loading Invoice</h2>
                    <p style={{ color: 'var(--text-muted)', margin: '15px 0' }}>{error}</p>
                    <button className="btn btn-primary" onClick={() => navigate('/invoices')}>
                        <i className="fas fa-arrow-left"></i> Back to Invoices
                    </button>
                </div>
            </Layout>
        );
    }

    if (!invoice) return null;

    const s = settings || {};
    const items = invoice.items || [];
    const customer = invoice.Customer || {};

    return (
        <Layout page_title={invoice.invoice_number} page_subtitle={`${(invoice.invoice_type || 'proforma').replace('_', ' ')} · ${formatDateLong(invoice.invoice_date || invoice.created_at)}`}>
            {/* Toolbar */}
            <div className="no-print page-toolbar">
                <div className="toolbar-left">
                    <a href="#" className="btn btn-secondary btn-sm" onClick={(e) => { e.preventDefault(); navigate('/invoices'); }}>
                        <i className="fas fa-arrow-left"></i> Back
                    </a>
                    <span className={`badge badge-${invoice.status}`} style={{ fontSize:'0.75rem', padding:'5px 12px' }}>
                        {(invoice.status || 'draft').toUpperCase()}
                    </span>
                </div>
                <div className="toolbar-right">
                    <button onClick={handlePrint} className="btn btn-primary btn-sm"><i className="fas fa-print"></i> Print / PDF</button>
                    {invoice.status === 'draft' && (
                        <>
                            <Link to={`/invoices/${id}/edit`} className="btn btn-warning btn-sm"><i className="fas fa-edit"></i> Edit</Link>
                            <button className="btn btn-success btn-sm" onClick={() => updateStatus('sent')}><i className="fas fa-paper-plane"></i> Mark Sent</button>
                        </>
                    )}
                    {invoice.status === 'sent' && (
                        <button className="btn btn-success btn-sm" onClick={() => updateStatus('paid')}><i className="fas fa-check"></i> Mark Paid</button>
                    )}
                </div>
            </div>

            {/* Print Styles */}
            <style>{`
                @media print {
                    body * { visibility: hidden; }
                    .invoice-preview, .invoice-preview * { visibility: visible; }
                    .invoice-preview { position: absolute; left: 0; top: 0; width: 100%; padding: 0; margin: 0; box-shadow: none; }
                    .no-print { display: none !important; }
                    .sidebar { display: none !important; }
                    .main-content { margin-left: 0 !important; }
                    .top-bar { display: none !important; }
                }
                .preview-table { width: 100%; border-collapse: collapse; font-family: 'Helvetica', 'Arial', sans-serif; font-size: 11px; color: #000; line-height: 1.3; }
                .preview-table td, .preview-table th { border: 1px solid black; }
                .bg-green { background-color: #dbead5; }
                .text-red { color: #de3b3b; }
                .text-purple { color: #5a2e8c; }
                .bold { font-weight: bold; }
                .center { text-align: center; }
                .mt-n1 { margin-top: -1px; }
                .watermark-preview { position: absolute; top: 30%; left: 10%; width: 80%; text-align: center; opacity: 0.12; z-index: 0; pointer-events: none; }
                .watermark-preview img { width: 100%; max-width: 500px; }
                .preview-content { position: relative; z-index: 1; }
            `}</style>

            {/* Invoice Preview Card */}
            <div className="card invoice-preview" style={{ maxWidth: '210mm', margin: '0 auto', background: 'white', position: 'relative' }}>
                <div className="card-body" style={{ padding: '10mm', position: 'relative' }}>
                    
                    <div className="watermark-preview">
                        <img src="/static/images/logo.png" alt="" />
                    </div>

                    <div className="preview-content">
                        {/* Header Table */}
                        <table className="preview-table">
                            {/* ROW 1: PROFORMA INVOICE */}
                            <tbody>
                            <tr>
                                <td colSpan="4" className="bg-green bold center" style={{ fontSize: '13px', padding: '6px' }}>
                                    {(invoice.invoice_type || 'PROFORMA').toUpperCase()} INVOICE
                                </td>
                            </tr>
                            
                            {/* ROW 2: Header Info */}
                            <tr>
                                <td style={{ width: '15%', textAlign: 'center', padding: '6px' }}>
                                    <img src="/static/images/logo.png" style={{ maxWidth: '80px' }} alt="Logo" />
                                </td>
                                <td colSpan="2" style={{ width: '55%', textAlign: 'center', padding: '6px' }}>
                                    <div className="text-red bold" style={{ fontFamily: "'Times New Roman', serif", fontSize: '26px', letterSpacing: '0.5px' }}>
                                        {s.company_name || 'SIKKO INDUSTRIES LTD'}
                                    </div>
                                    <div style={{ fontSize: '10px', marginTop: '4px', fontWeight: 'bold' }}>
                                        Reg. Office: {s.address_line1 || ''}<br />
                                        Dispatch Address: {s.address_line2 || ''}
                                    </div>
                                </td>
                                <td style={{ width: '30%', padding: '0', verticalAlign: 'top' }}>
                                    <table style={{ fontSize: '10px', fontWeight: 'bold', height: '100%', border: 'none', width: '100%' }}>
                                        <tbody>
                                        <tr>
                                            <td className="text-purple" style={{ borderTop: 'none', borderLeft: 'none', padding: '4px' }}>PI Number:</td>
                                            <td style={{ borderTop: 'none', borderRight: 'none', padding: '4px' }}>{invoice.invoice_number}</td>
                                        </tr>
                                        <tr>
                                            <td className="text-purple" style={{ borderLeft: 'none', padding: '4px' }}>PI Date:</td>
                                            <td style={{ borderRight: 'none', padding: '4px' }}>{formatDate(invoice.invoice_date || invoice.created_at)}</td>
                                        </tr>
                                        <tr>
                                            <td className="text-purple" style={{ borderLeft: 'none', padding: '4px' }}>Consignor's GST No:</td>
                                            <td style={{ borderRight: 'none', padding: '4px' }}>{s.gstin || ''}</td>
                                        </tr>
                                        <tr>
                                            <td className="text-purple" style={{ borderLeft: 'none', padding: '4px' }}>Consignor's Concerned Person:</td>
                                            <td style={{ borderRight: 'none', padding: '4px' }}>{invoice.created_by_name}</td>
                                        </tr>
                                        <tr>
                                            <td className="text-purple" style={{ borderLeft: 'none', borderBottom: 'none', padding: '4px' }}>Contact No:</td>
                                            <td style={{ borderRight: 'none', borderBottom: 'none', padding: '4px' }}>{s.phone || ''}</td>
                                        </tr>
                                        </tbody>
                                    </table>
                                </td>
                            </tr>

                            {/* ROW 3: Sub Headers */}
                            <tr>
                                <td colSpan="2" className="bg-green text-purple bold center" style={{ padding: '6px', fontSize: '12px' }}>
                                    Bill To &amp; Ship To Address
                                </td>
                                <td colSpan="2" className="bg-green text-purple bold center" style={{ padding: '6px', fontSize: '12px' }}>
                                    Bank Details
                                </td>
                            </tr>

                            {/* ROW 4: Address and Bank Details */}
                            <tr>
                                <td colSpan="2" style={{ padding: '0', verticalAlign: 'top', width: '55%' }}>
                                    <table style={{ fontSize: '11px', fontWeight: 'bold', border: 'none', height: '100%', width: '100%' }}>
                                        <tbody>
                                        <tr>
                                            <td style={{ padding: '6px', fontSize: '13px', borderTop: 'none', borderLeft: 'none', borderRight: 'none' }}>
                                                Consignee: <span style={{ fontSize: '14px' }}>{(invoice.customer_name || '').toUpperCase()}</span>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td style={{ padding: '6px', borderLeft: 'none', borderRight: 'none' }}>
                                                Address: {invoice.billing_address}
                                            </td>
                                        </tr>
                                        <tr>
                                            <td style={{ padding: '4px 6px', borderLeft: 'none', borderRight: 'none' }}>
                                                GST No. {invoice.customer_gstin}
                                            </td>
                                        </tr>
                                        <tr>
                                            <td style={{ padding: '0', borderLeft: 'none', borderRight: 'none' }}>
                                                <table style={{ border: 'none', width: '100%' }}>
                                                    <tbody>
                                                    <tr>
                                                        <td style={{ padding: '4px 6px', width: '50%', borderTop: 'none', borderBottom: 'none', borderLeft: 'none' }}>
                                                            Concerned Person: {customer.contact_person || ''}
                                                        </td>
                                                        <td style={{ padding: '4px 6px', borderTop: 'none', borderBottom: 'none', borderRight: 'none' }}>
                                                            Transporter Name: {invoice.transporter_name || ''}
                                                        </td>
                                                    </tr>
                                                    </tbody>
                                                </table>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td style={{ padding: '4px 6px', borderLeft: 'none', borderRight: 'none' }}>
                                                Contact No: {customer.phone_primary || ''}
                                            </td>
                                        </tr>
                                        <tr>
                                            <td style={{ padding: '4px 6px', borderBottom: 'none', borderLeft: 'none', borderRight: 'none' }}>
                                                Delivery Location: {invoice.shipping_address}
                                            </td>
                                        </tr>
                                        </tbody>
                                    </table>
                                </td>
                                <td colSpan="2" style={{ padding: '0', verticalAlign: 'top', width: '45%' }}>
                                    <table style={{ height: '100%', border: 'none', width: '100%' }}>
                                        <tbody>
                                        <tr>
                                            <td style={{ width: '70%', padding: '6px', fontSize: '11px', fontWeight: 'bold', borderTop: 'none', borderBottom: 'none', borderLeft: 'none' }}>
                                                <div className="center" style={{ color: 'black', marginBottom: '6px' }}>A/C Details</div>
                                                Bank Name: <span className="text-red">{s.bank_name || 'ICICI BANK LTD.'}</span><br/>
                                                A/C Name: <span className="text-red">{s.bank_account_name || s.company_name || 'Sikko Industries Ltd.'}</span><br/>
                                                A/c. No. <span className="text-red">{s.bank_account_no || ''}</span><br/>
                                                IFSC Code - <span className="text-red">{s.bank_ifsc || ''}</span><br/>
                                                SWIFT Code - <span className="text-red">{s.bank_swift || ''}</span><br/>
                                                Branch - <span className="text-red">{s.bank_branch || ''}</span>
                                            </td>
                                            <td className="center" style={{ width: '30%', padding: '6px', borderTop: 'none', borderBottom: 'none', borderRight: 'none' }}>
                                                <div style={{ fontSize: '9px', fontWeight: 'bold', marginBottom: '6px' }}>Scan QR Code for UPI<br/>Transaction</div>
                                                {s.upi_qr_path ? (
                                                    <img src={`https://invoice-backend-20wq.onrender.com${s.upi_qr_path}`} style={{ width: '80px', height: '80px', border: '1px solid #ccc', objectFit: 'contain' }} alt="UPI QR" />
                                                ) : (
                                                    <div style={{ width: '80px', height: '80px', border: '1px solid #ccc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '8px', color: '#999' }}>No QR</div>
                                                )}
                                            </td>
                                        </tr>
                                        </tbody>
                                    </table>
                                </td>
                            </tr>
                            </tbody>
                        </table>

                        {/* Items Table */}
                        <table className="preview-table mt-n1 center" style={{ fontSize: '10px' }}>
                            <thead>
                                <tr className="bold">
                                    <th style={{ padding: '5px', width: '4%' }}>Sl. No.</th>
                                    <th style={{ padding: '5px', width: '18%' }}>Product Name</th>
                                    <th style={{ padding: '5px', width: '7%' }}>HSN Code</th>
                                    <th style={{ padding: '5px', width: '7%' }}>Packing Size</th>
                                    <th style={{ padding: '5px', width: '6%' }}>Qt. C/S</th>
                                    <th style={{ padding: '5px', width: '8%' }}>Quantity in Unit</th>
                                    <th style={{ padding: '5px', width: '8%' }}>Price Per Unit</th>
                                    <th style={{ padding: '5px', width: '9%' }}>Taxable Value</th>
                                    <th style={{ padding: '5px', width: '5%' }}>CGST<br/>%</th>
                                    <th style={{ padding: '5px', width: '5%' }}>SGST<br/>%</th>
                                    <th style={{ padding: '5px', width: '5%' }}>IGST<br/>%</th>
                                    <th style={{ padding: '5px', width: '7%' }}>GST Amt.</th>
                                    <th style={{ padding: '5px', width: '11%' }}>Total amt. with GST</th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.map((item, index) => {
                                    const cgst = parseFloat(item.cgst_amount) || 0;
                                    const sgst = parseFloat(item.sgst_amount) || 0;
                                    const igst = parseFloat(item.igst_amount) || 0;
                                    const gstRate = parseFloat(item.gst_rate) || 0;
                                    const totalTax = cgst + sgst + igst;
                                    return (
                                        <tr key={index}>
                                            <td style={{ padding: '5px' }}>{index + 1}</td>
                                            <td style={{ padding: '5px', fontWeight: 'bold' }}>
                                                {item.product_name}
                                                {item.product_description && (
                                                    <div className="text-red" style={{ fontSize: '8px', marginTop: '2px' }}>{item.product_description}</div>
                                                )}
                                            </td>
                                            <td style={{ padding: '5px' }}>{item.hsn_code}</td>
                                            <td style={{ padding: '5px' }}>{item.unit}</td>
                                            <td style={{ padding: '5px' }}></td>
                                            <td style={{ padding: '5px' }}>{Math.round(parseFloat(item.quantity) || 0)}</td>
                                            <td style={{ padding: '5px' }}>{item.rate}</td>
                                            <td style={{ padding: '5px' }}>{item.taxable_amount}</td>
                                            <td style={{ padding: '5px' }}>{cgst > 0 ? `${(gstRate / 2).toFixed(1)}%` : ''}</td>
                                            <td style={{ padding: '5px' }}>{sgst > 0 ? `${(gstRate / 2).toFixed(1)}%` : ''}</td>
                                            <td style={{ padding: '5px' }}>{igst > 0 ? `${gstRate}%` : ''}</td>
                                            <td style={{ padding: '5px' }}>{totalTax.toFixed(2)}</td>
                                            <td style={{ padding: '5px' }}>{parseFloat(item.total_amount || 0).toFixed(2)}</td>
                                        </tr>
                                    );
                                })}
                                <tr className="bold">
                                    <td colSpan="7" style={{ padding: '5px', textAlign: 'center' }}>Total</td>
                                    <td style={{ padding: '5px' }}>{parseFloat(invoice.taxable_amount || 0).toFixed(2)}</td>
                                    <td style={{ padding: '5px' }}></td>
                                    <td style={{ padding: '5px' }}></td>
                                    <td style={{ padding: '5px' }}></td>
                                    <td style={{ padding: '5px' }}>{parseFloat(invoice.total_tax || 0).toFixed(2)}</td>
                                    <td style={{ padding: '5px' }}></td>
                                </tr>
                            </tbody>
                        </table>

                        {/* Total Words Row */}
                        <table className="preview-table mt-n1" style={{ fontSize: '11px' }}>
                            <tbody>
                            <tr>
                                <td style={{ width: '10%', padding: '5px', fontSize: '9px' }}>Amt. in<br/>Word</td>
                                <td className="text-red bold center" style={{ width: '62%', padding: '5px', textTransform: 'uppercase' }}>
                                    {invoice.amount_in_words || ''}
                                </td>
                                <td className="bold center" style={{ width: '14%', padding: '5px', fontSize: '12px' }}>
                                    Total Amt.
                                </td>
                                <td className="bold center" style={{ width: '14%', padding: '5px', fontSize: '12px' }}>
                                    {(parseFloat(invoice.taxable_amount || 0) + parseFloat(invoice.total_tax || 0)).toFixed(2)}
                                </td>
                            </tr>
                            </tbody>
                        </table>

                        {/* Bottom Section */}
                        <table className="preview-table mt-n1" style={{ fontSize: '10px' }}>
                            <tbody>
                            <tr>
                                <td style={{ width: '72%', padding: '5px', verticalAlign: 'top' }}>
                                    <div className="text-red bold" style={{ fontStyle: 'italic', textDecoration: 'underline', marginBottom: '4px' }}>TERMS &amp; CONDITIONS:</div>
                                    <div style={{ fontSize: '10px', lineHeight: '1.4', whiteSpace: 'pre-line' }}>
                                        {invoice.terms_and_conditions || `1. Ones this proforma invoice is confirmed by the consignee, it can not be changed OR cancelled.
2. Payment Terms: 100% Advanced
3. All good sent outstation is at buyer's risk.
4. All dispute will be settled at court of law- Ahmedabad (Gujarat) Jurisdiction.
5. Above quoted prices are all exfactory (Ahmedabad-Gujarat).
6. Goods sold once will not be taken back at any circumstances.
7. Material will dispatch WITHIN 15 days after payment procedure.`}
                                    </div>
                                </td>
                                <td style={{ width: '28%', padding: '0', verticalAlign: 'top' }}>
                                    <table className="bold" style={{ fontSize: '10px', border: 'none', height: '100%', width: '100%' }}>
                                        <tbody>
                                        <tr>
                                            <td className="text-purple" style={{ padding: '5px', borderTop: 'none', borderLeft: 'none' }}>Freight Charges</td>
                                            <td className="center" style={{ padding: '5px', borderTop: 'none', borderRight: 'none' }}>0.00</td>
                                        </tr>
                                        <tr>
                                            <td className="text-purple" style={{ padding: '5px', borderLeft: 'none' }}>Round Off.</td>
                                            <td className="center" style={{ padding: '5px', borderRight: 'none' }}>{invoice.round_off || '0.00'}</td>
                                        </tr>
                                        <tr>
                                            <td className="text-red" style={{ padding: '5px', borderLeft: 'none' }}>Previous Cr. Amt. <span style={{ fontWeight: 'normal' }}>(If Any)</span></td>
                                            <td className="center" style={{ padding: '5px', borderRight: 'none' }}></td>
                                        </tr>
                                        <tr>
                                            <td className="center" style={{ padding: '8px', fontSize: '14px', borderLeft: 'none' }}>Final Amt.</td>
                                            <td className="text-red center" style={{ padding: '8px', fontSize: '15px', borderRight: 'none' }}>{invoice.grand_total}</td>
                                        </tr>
                                        <tr>
                                            <td colSpan="2" className="center" style={{ padding: '15px 5px', fontSize: '10px', borderLeft: 'none', borderRight: 'none', fontWeight: 'normal' }}>
                                                For {s.company_name || 'Sikko Industries Ltd'}<br/><br/><br/>
                                                Trade Executive<br/>
                                                ({invoice.created_by_name})
                                            </td>
                                        </tr>
                                        <tr>
                                            <td colSpan="2" className="center" style={{ padding: '6px', fontSize: '10px', backgroundColor: '#dbead5', borderBottom: 'none', borderLeft: 'none', borderRight: 'none', fontWeight: 'normal' }}>
                                                Proforma Confirmed &amp; Accepted by Consignee<br/>
                                                (Sign &amp; Stamp)<br/>
                                                <b>{invoice.customer_name}</b>
                                            </td>
                                        </tr>
                                        </tbody>
                                    </table>
                                </td>
                            </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default ViewInvoice;