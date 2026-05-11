import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import Layout from '../components/Layout';
import axios from 'axios';

const Settings = () => {
    const { user } = useContext(AuthContext);
    const isAdmin = user?.role === 'admin';
    const [activeTab, setActiveTab] = useState('account');
    const [settings, setSettings] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showPwForm, setShowPwForm] = useState(false);
    const [pwData, setPwData] = useState({ current_password: '', new_password: '', confirm_password: '' });
    const [pwSaving, setPwSaving] = useState(false);
    const [qrUploading, setQrUploading] = useState(false);

    const getAuthHeaders = () => {
        const info = JSON.parse(localStorage.getItem('userInfo'));
        return info?.token ? { Authorization: `Bearer ${info.token}` } : {};
    };

    useEffect(() => { fetchSettings(); }, []);

    const fetchSettings = async () => {
        try {
            const { data } = await axios.get('https://invoice-backend-20wq.onrender.com/api/settings', { headers: getAuthHeaders() });
            if (data) setSettings(data);
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    const handleChange = (e) => setSettings(p => ({ ...p, [e.target.name]: e.target.value }));

    const handleSave = async (e) => {
        e.preventDefault(); setSaving(true);
        try {
            await axios.put('https://invoice-backend-20wq.onrender.com/api/settings', settings, { headers: getAuthHeaders() });
            alert('Settings saved!');
        } catch (e) { alert('Error: ' + (e.response?.data?.message || e.message)); }
        finally { setSaving(false); }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        if (pwData.new_password !== pwData.confirm_password) return alert('Passwords do not match');
        setPwSaving(true);
        try {
            await axios.put('https://invoice-backend-20wq.onrender.com/api/auth/change-password', {
                current_password: pwData.current_password, new_password: pwData.new_password
            }, { headers: getAuthHeaders() });
            alert('Password changed successfully!');
            setPwData({ current_password: '', new_password: '', confirm_password: '' });
            setShowPwForm(false);
        } catch (e) { alert(e.response?.data?.message || 'Error changing password'); }
        finally { setPwSaving(false); }
    };

    const handleQrUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setQrUploading(true);
        try {
            const formData = new FormData();
            formData.append('qr_image', file);
            const { data } = await axios.post('https://invoice-backend-20wq.onrender.com/api/settings/upload-qr', formData, {
                headers: { ...getAuthHeaders(), 'Content-Type': 'multipart/form-data' }
            });
            setSettings(p => ({ ...p, upi_qr_path: data.upi_qr_path }));
            alert('QR Code uploaded!');
        } catch (e) { alert('Error uploading QR: ' + (e.response?.data?.message || e.message)); }
        finally { setQrUploading(false); }
    };

    const getInitials = (name) => (name || 'U').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

    const tabSubtitles = { account: 'View your profile and change password', company: 'Company registration and tax details', bank: 'Bank account and UPI payment details' };

    if (loading) return <Layout page_title="Settings" page_subtitle="Manage your account and system configuration"><div style={{ textAlign: 'center', padding: '40px' }}><i className="fas fa-spinner fa-spin" style={{ fontSize: '2rem', color: '#3a7d44' }}></i></div></Layout>;

    const tabStyle = (t) => ({
        display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 20px', cursor: 'pointer',
        borderRadius: '8px', fontWeight: activeTab === t ? 600 : 400, fontSize: '0.95rem',
        background: activeTab === t ? '#e8f5e9' : 'transparent',
        color: activeTab === t ? '#2e7d32' : '#555', transition: 'all 0.2s'
    });

    const detailRow = (label, value) => (
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid #f0f0f0' }}>
            <span style={{ color: '#888', fontSize: '0.9rem' }}>{label}</span>
            <span style={{ fontWeight: 500, color: '#333', textAlign: 'right' }}>{value || '—'}</span>
        </div>
    );

    const editField = (label, name, opts = {}) => (
        <div style={{ marginBottom: '18px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: 500, color: '#555', fontSize: '0.85rem' }}>{label}</label>
            <input type={opts.type || 'text'} name={name} value={settings[name] || ''} onChange={handleChange}
                placeholder={opts.placeholder || ''} maxLength={opts.maxLength}
                style={{ width: '100%', padding: '10px 14px', border: '1px solid #ddd', borderRadius: '8px', fontSize: '0.9rem' }} />
        </div>
    );

    return (
        <Layout page_title="Settings" page_subtitle={tabSubtitles[activeTab] || 'Manage your account and system configuration'}>
            <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: '24px', minHeight: '70vh' }}>
                {/* Sidebar Tabs */}
                <div className="card" style={{ padding: '16px', height: 'fit-content' }}>
                    <div style={tabStyle('account')} onClick={() => setActiveTab('account')}>
                        <i className="fas fa-user"></i> Account
                    </div>
                    <div style={tabStyle('company')} onClick={() => setActiveTab('company')}>
                        <i className="fas fa-building"></i> Company
                    </div>
                    <div style={tabStyle('bank')} onClick={() => setActiveTab('bank')}>
                        <i className="fas fa-university"></i> Bank
                    </div>
                </div>

                {/* Content */}
                <div>
                    {/* ═══ ACCOUNT TAB ═══ */}
                    {activeTab === 'account' && (
                        <div className="card">
                            <div className="card-header"><h2 className="card-title"><i className="fas fa-user"></i> Profile</h2></div>
                            <div className="card-body">
                                <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '24px' }}>
                                    <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'linear-gradient(135deg, #2e7d32, #66bb6a)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '1.5rem', fontWeight: 700, flexShrink: 0 }}>
                                        {getInitials(user?.full_name)}
                                    </div>
                                    <div>
                                        <h3 style={{ margin: 0, color: '#333' }}>{user?.full_name}</h3>
                                        <p style={{ margin: '4px 0 8px', color: '#888' }}>{user?.email}</p>
                                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                            <span style={{ background: '#e3f2fd', color: '#1565c0', padding: '3px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600 }}>ID: {user?.emp_id || '—'}</span>
                                            <span style={{ background: user?.role === 'admin' ? '#ffebee' : '#e8f5e9', color: user?.role === 'admin' ? '#c62828' : '#2e7d32', padding: '3px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>Role: {user?.role}</span>
                                        </div>
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 40px' }}>
                                    {detailRow('FULL NAME', user?.full_name)}
                                    {detailRow('EMPLOYEE ID', user?.emp_id)}
                                    {detailRow('EMAIL ADDRESS', user?.email)}
                                    {detailRow('PHONE NUMBER', user?.phone || '—')}
                                </div>

                                <div style={{ background: '#e3f2fd', padding: '14px 18px', borderRadius: '8px', margin: '24px 0 20px', display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.9rem', color: '#1565c0' }}>
                                    <i className="fas fa-info-circle"></i>
                                    Your account details are managed by your organization. Contact your system administrator for role changes.
                                </div>

                                {/* Change Password - Toggle Button */}
                                {!showPwForm ? (
                                    <button className="btn btn-secondary" onClick={() => setShowPwForm(true)} style={{ background: '#fff3e0', color: '#e65100', border: '1px solid #ffcc80' }}>
                                        <i className="fas fa-lock"></i> Change Password
                                    </button>
                                ) : (
                                    <div style={{ borderTop: '1px solid #eee', paddingTop: '20px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                            <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px', color: '#e65100' }}>
                                                <i className="fas fa-lock"></i> Change Password
                                            </h4>
                                            <button type="button" onClick={() => { setShowPwForm(false); setPwData({ current_password: '', new_password: '', confirm_password: '' }); }}
                                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#999', fontSize: '1.2rem' }}>
                                                <i className="fas fa-times"></i>
                                            </button>
                                        </div>
                                        <form onSubmit={handleChangePassword}>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                                                <div>
                                                    <label style={{ display: 'block', marginBottom: '6px', fontWeight: 500, fontSize: '0.85rem', color: '#555' }}>Current Password</label>
                                                    <input type="password" value={pwData.current_password} onChange={e => setPwData(p => ({ ...p, current_password: e.target.value }))} required
                                                        style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '8px' }} />
                                                </div>
                                                <div>
                                                    <label style={{ display: 'block', marginBottom: '6px', fontWeight: 500, fontSize: '0.85rem', color: '#555' }}>New Password</label>
                                                    <input type="password" value={pwData.new_password} onChange={e => setPwData(p => ({ ...p, new_password: e.target.value }))} required minLength={6}
                                                        style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '8px' }} />
                                                </div>
                                                <div>
                                                    <label style={{ display: 'block', marginBottom: '6px', fontWeight: 500, fontSize: '0.85rem', color: '#555' }}>Confirm Password</label>
                                                    <input type="password" value={pwData.confirm_password} onChange={e => setPwData(p => ({ ...p, confirm_password: e.target.value }))} required
                                                        style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '8px' }} />
                                                </div>
                                            </div>
                                            <button type="submit" className="btn btn-primary" disabled={pwSaving}>
                                                <i className="fas fa-key"></i> {pwSaving ? 'Changing...' : 'Update Password'}
                                            </button>
                                        </form>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* ═══ COMPANY TAB ═══ */}
                    {activeTab === 'company' && (
                        <>
                            <div className="card" style={{ marginBottom: '20px' }}>
                                <div className="card-header"><h2 className="card-title"><i className="fas fa-building"></i> Company Details</h2></div>
                                <div className="card-body">
                                    <div style={{ marginBottom: '20px', paddingBottom: '20px', borderBottom: '1px solid #eee' }}>
                                        <h3 style={{ margin: '0 0 4px', fontSize: '1.4rem' }}>{settings.company_name || 'Company Name'}</h3>
                                        <p style={{ color: '#888', margin: '0 0 10px' }}>{settings.tagline || ''}</p>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            {settings.financial_year && <span style={{ background: '#e8f5e9', color: '#2e7d32', padding: '3px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600 }}>Est. {settings.financial_year.split('-')[0]}</span>}
                                            {settings.gstin && <span style={{ background: '#e3f2fd', color: '#1565c0', padding: '3px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600 }}>GSTIN Registered</span>}
                                        </div>
                                    </div>
                                    {detailRow('GST Number', settings.gstin)}
                                    {detailRow('PAN', settings.pan)}
                                    {detailRow('CIN', settings.cin)}
                                    {detailRow('Phone', settings.phone)}
                                    {detailRow('Email', settings.email)}
                                    {detailRow('Website', settings.website)}
                                    {detailRow('State Code', settings.state_code)}
                                </div>
                            </div>

                            <div className="card" style={{ marginBottom: '20px' }}>
                                <div className="card-header"><h2 className="card-title"><i className="fas fa-map-marker-alt"></i> Registered Office</h2></div>
                                <div className="card-body">
                                    <p style={{ color: '#555', lineHeight: 1.8, margin: 0 }}>
                                        {[settings.address_line1, settings.address_line2, settings.city, settings.state, settings.pincode].filter(Boolean).join(', ') || 'No address configured'}
                                    </p>
                                </div>
                            </div>

                            {/* Edit form - admin only */}
                            {isAdmin && (
                                <div className="card" style={{ marginBottom: '20px' }}>
                                    <div className="card-header"><h2 className="card-title"><i className="fas fa-edit"></i> Edit Company Info</h2></div>
                                    <div className="card-body">
                                        <form onSubmit={handleSave}>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 24px' }}>
                                                {editField('Company Name', 'company_name')}
                                                {editField('Tagline', 'tagline')}
                                                {editField('GSTIN', 'gstin', { maxLength: 15 })}
                                                {editField('PAN', 'pan', { maxLength: 10 })}
                                                {editField('CIN', 'cin')}
                                                {editField('State Code', 'state_code', { maxLength: 2 })}
                                                {editField('Phone', 'phone')}
                                                {editField('Email', 'email', { type: 'email' })}
                                            </div>
                                            {editField('Website', 'website')}
                                            {editField('Address Line 1', 'address_line1')}
                                            {editField('Address Line 2', 'address_line2')}
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0 16px' }}>
                                                {editField('City', 'city')}
                                                {editField('State', 'state')}
                                                {editField('Pincode', 'pincode')}
                                            </div>
                                            <h4 style={{ margin: '10px 0 16px' }}><i className="fas fa-file-invoice"></i> Invoice Settings</h4>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0 16px' }}>
                                                {editField('Invoice Prefix', 'invoice_prefix')}
                                                {editField('Financial Year', 'financial_year')}
                                                {editField('Current Invoice #', 'current_invoice_number', { type: 'number' })}
                                            </div>
                                            <button type="submit" className="btn btn-primary" disabled={saving}>
                                                <i className="fas fa-save"></i> {saving ? 'Saving...' : 'Save Company Settings'}
                                            </button>
                                        </form>
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    {/* ═══ BANK TAB ═══ */}
                    {activeTab === 'bank' && (
                        <>
                            <div className="card">
                                <div className="card-header"><h2 className="card-title"><i className="fas fa-university"></i> Bank Details & UPI</h2></div>
                                <div className="card-body">
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '40px' }}>
                                        <div>
                                            <h4 style={{ margin: '0 0 16px', color: '#333' }}>Bank Transfer Details</h4>
                                            {isAdmin ? (
                                                <form onSubmit={handleSave}>
                                                    {editField('Bank Name', 'bank_name')}
                                                    {editField('Account Name', 'bank_account_name')}
                                                    {editField('Account No.', 'bank_account_no')}
                                                    {editField('IFSC Code', 'bank_ifsc')}
                                                    {editField('SWIFT Code', 'bank_swift')}
                                                    {editField('Branch', 'bank_branch')}
                                                    {editField('UPI ID', 'bank_upi_id')}
                                                    <button type="submit" className="btn btn-primary" disabled={saving}>
                                                        <i className="fas fa-save"></i> {saving ? 'Saving...' : 'Save Bank Details'}
                                                    </button>
                                                </form>
                                            ) : (
                                                <>
                                                    {detailRow('Bank Name', settings.bank_name)}
                                                    {detailRow('Account Name', settings.bank_account_name)}
                                                    {detailRow('Account No.', settings.bank_account_no)}
                                                    {detailRow('IFSC Code', settings.bank_ifsc)}
                                                    {detailRow('SWIFT Code', settings.bank_swift)}
                                                    {detailRow('Branch', settings.bank_branch)}
                                                    {detailRow('UPI ID', settings.bank_upi_id)}
                                                </>
                                            )}
                                        </div>
                                        <div>
                                            <h4 style={{ margin: '0 0 16px', color: '#333', textAlign: 'center' }}>UPI Payment QR</h4>
                                            <div style={{ width: '220px', height: '220px', border: '2px dashed #ddd', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', background: '#fafafa', overflow: 'hidden' }}>
                                                {settings.upi_qr_path ? (
                                                    <img src={`https://invoice-backend-20wq.onrender.com${settings.upi_qr_path}`} alt="UPI QR" style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '8px' }} />
                                                ) : (
                                                    <div style={{ textAlign: 'center', color: '#bbb' }}>
                                                        <i className="fas fa-qrcode" style={{ fontSize: '3rem', marginBottom: '8px', display: 'block' }}></i>
                                                        <span style={{ fontSize: '0.8rem' }}>No QR uploaded</span>
                                                    </div>
                                                )}
                                            </div>
                                            <p style={{ textAlign: 'center', color: '#888', fontSize: '0.8rem', margin: '0 0 12px' }}>Scan to pay directly via UPI</p>
                                            {isAdmin && (
                                                <label style={{ display: 'block', textAlign: 'center' }}>
                                                    <input type="file" accept="image/*" onChange={handleQrUpload} style={{ display: 'none' }} />
                                                    <span className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                                                        <i className="fas fa-upload"></i> {qrUploading ? 'Uploading...' : 'Upload QR Code'}
                                                    </span>
                                                </label>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default Settings;
