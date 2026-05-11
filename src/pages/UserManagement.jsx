import React, { useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import Layout from '../components/Layout';
import axios from 'axios';

const UserManagement = () => {
    const { user } = React.useContext(AuthContext);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    // Modal state
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [modalData, setModalData] = useState({
        role: 'sales', emp_id: '', designation: '', is_active_user: true
    });

    const getAuthHeaders = () => {
        const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
        return token ? { Authorization: `Bearer ${token}` } : {};
    };

    useEffect(() => {
        fetchUsers();
    }, [search, roleFilter, statusFilter]);

    const fetchUsers = async () => {
        try {
            const params = new URLSearchParams();
            if (search) params.append('search', search);
            if (roleFilter) params.append('role', roleFilter);
            if (statusFilter) params.append('status', statusFilter);

            const response = await axios.get(`https://invoice-backend-20wq.onrender.com/api/users?${params}`, {
                headers: getAuthHeaders()
            });
            setUsers(response.data.users || response.data || []);
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    };

    const openEditModal = (userItem) => {
        setEditingUser(userItem);
        setModalData({
            role: userItem.role || 'staff',
            emp_id: userItem.emp_id || '',
            designation: userItem.designation || '',
            is_active_user: !!userItem.is_active_user
        });
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingUser(null);
    };

    const handleModalSave = async () => {
        try {
            await axios.put(`https://invoice-backend-20wq.onrender.com/api/users/${editingUser.id}`, {
                role: modalData.role,
                emp_id: modalData.emp_id,
                designation: modalData.designation,
                is_active_user: modalData.is_active_user
            }, { headers: getAuthHeaders() });

            setUsers(users.map(u =>
                u.id === editingUser.id ? {
                    ...u,
                    role: modalData.role,
                    emp_id: modalData.emp_id,
                    designation: modalData.designation,
                    is_active_user: modalData.is_active_user
                } : u
            ));

            alert('User updated successfully!');
            closeModal();
        } catch (error) {
            console.error('Error updating user:', error);
            alert('Error updating user: ' + (error.response?.data?.message || error.message));
        }
    };

    const handleDelete = async (userId, userName) => {
        if (userId === user.id) {
            alert('You cannot delete your own account.');
            return;
        }
        if (!window.confirm(`Are you sure you want to permanently delete user "${userName}"? This action cannot be undone.`)) return;
        try {
            await axios.delete(`https://invoice-backend-20wq.onrender.com/api/users/${userId}`, {
                headers: getAuthHeaders()
            });
            setUsers(users.filter(u => u.id !== userId));
            alert('User deleted successfully.');
        } catch (error) {
            console.error('Error deleting user:', error);
            alert('Error deleting user: ' + (error.response?.data?.message || error.message));
        }
    };

    const quickApprove = async (userId) => {
        try {
            await axios.put(`https://invoice-backend-20wq.onrender.com/api/users/${userId}`, {
                role: 'sales',
                is_active_user: true
            }, { headers: getAuthHeaders() });

            setUsers(users.map(u =>
                u.id === userId ? { ...u, role: 'sales', is_active_user: true } : u
            ));
            alert('User approved as Sales!');
        } catch (error) {
            alert('Error approving user: ' + (error.response?.data?.message || error.message));
        }
    };

    const quickReject = async (userId) => {
        if (!window.confirm('Reject and delete this signup request?')) return;
        try {
            await axios.delete(`https://invoice-backend-20wq.onrender.com/api/users/${userId}`, {
                headers: getAuthHeaders()
            });
            setUsers(users.filter(u => u.id !== userId));
            alert('Signup request rejected and deleted.');
        } catch (error) {
            alert('Error rejecting user: ' + (error.response?.data?.message || error.message));
        }
    };

    const getRoleBadgeClass = (role) => {
        switch (role) {
            case 'admin': return 'badge-admin';
            case 'accountant': return 'badge-accountant';
            case 'sales': return 'badge-sales';
            case 'pending': return 'badge-pending';
            default: return 'badge-sales';
        }
    };

    const pendingUsers = users.filter(u => u.role === 'pending');
    const activeUsers = users.filter(u => u.role !== 'pending');

    if (loading) {
        return (
            <Layout page_title="User Management" page_subtitle="Manage employee access, roles, and IDs">
                <div style={{ textAlign: 'center', padding: '40px' }}>
                    <i className="fas fa-spinner fa-spin" style={{ fontSize: '2rem', color: '#3a7d44' }}></i>
                    <p style={{ marginTop: '10px', color: '#666' }}>Loading users...</p>
                </div>
            </Layout>
        );
    }

    return (
        <Layout page_title="User Management" page_subtitle="Manage employee access, roles, and IDs">
            {/* Page Styles */}
            <style>{`
                .um-table { width: 100%; border-collapse: collapse; background: #fff; border-radius: 8px; overflow: hidden; }
                .um-table th { background: #f8f9f5; padding: 12px 16px; font-weight: 600; color: #495057; text-align: left; font-size: 0.85rem; border-bottom: 2px solid #dee2e6; }
                .um-table td { padding: 14px 16px; border-bottom: 1px solid #eee; vertical-align: middle; }
                .um-table tr:hover { background: #f8fdf5; }
                .badge-role { padding: 4px 10px; border-radius: 4px; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.3px; }
                .badge-admin { background: #cce5ff; color: #004085; }
                .badge-accountant { background: #d4edda; color: #155724; }
                .badge-sales { background: #e2e3e5; color: #383d41; }
                .badge-staff { background: #f0f0f0; color: #555; }
                .badge-pending { background: #fff3cd; color: #856404; }
                .status-active { color: #28a745; font-weight: 600; }
                .status-inactive { color: #dc3545; font-weight: 600; }
                .um-actions { display: flex; gap: 6px; justify-content: flex-end; flex-wrap: wrap; }
                .um-actions button { font-size: 0.78rem; padding: 5px 10px; border: none; border-radius: 4px; cursor: pointer; font-weight: 600; display: inline-flex; align-items: center; gap: 4px; transition: all 0.2s; }
                .um-btn-manage { background: #e8f5e9; color: #2e7d32; }
                .um-btn-manage:hover { background: #c8e6c9; }
                .um-btn-delete { background: #ffebee; color: #c62828; }
                .um-btn-delete:hover { background: #ffcdd2; }
                .um-btn-approve { background: #e8f5e9; color: #1b5e20; }
                .um-btn-approve:hover { background: #c8e6c9; }
                .um-btn-reject { background: #ffebee; color: #b71c1c; }
                .um-btn-reject:hover { background: #ffcdd2; }
                .um-btn-details { background: #e3f2fd; color: #1565c0; }
                .um-btn-details:hover { background: #bbdefb; }
                .modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000; display: flex; justify-content: center; align-items: center; }
                .modal-box { background: #fff; padding: 0; border-radius: 12px; width: 100%; max-width: 520px; box-shadow: 0 20px 60px rgba(0,0,0,0.3); }
                .modal-box-header { padding: 20px 24px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: center; }
                .modal-box-header h3 { margin: 0; font-size: 1.1rem; color: #1a3d20; }
                .modal-box-body { padding: 24px; }
                .modal-box-footer { padding: 16px 24px; border-top: 1px solid #eee; display: flex; justify-content: space-between; gap: 10px; }
                .modal-form-group { margin-bottom: 18px; }
                .modal-form-group label { display: block; margin-bottom: 6px; font-size: 0.85rem; font-weight: 600; color: #333; }
                .modal-form-group input, .modal-form-group select { width: 100%; padding: 10px 12px; border: 1px solid #ddd; border-radius: 6px; font-size: 0.9rem; font-family: inherit; }
                .modal-form-group input:focus, .modal-form-group select:focus { border-color: #3a7d44; outline: none; box-shadow: 0 0 0 3px rgba(58,125,68,0.15); }
                .modal-checkbox { display: flex; align-items: center; gap: 10px; margin-top: 20px; }
                .modal-checkbox input[type=checkbox] { width: 18px; height: 18px; accent-color: #3a7d44; }
                .modal-checkbox label { margin: 0; font-weight: 600; cursor: pointer; }
                .pending-card { background: #fffde7; border: 1px solid #fff9c4; border-radius: 8px; padding: 16px; margin-bottom: 8px; display: flex; align-items: center; justify-content: space-between; }
                .pending-info { display: flex; align-items: center; gap: 12px; }
                .pending-avatar { width: 40px; height: 40px; border-radius: 50%; background: #f57f17; color: #fff; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 1.1rem; }
                .pending-actions { display: flex; gap: 6px; }
            `}</style>

            {/* Filters */}
            <div className="page-toolbar">
                <div className="toolbar-left">
                    <div className="toolbar-search">
                        <i className="fas fa-search"></i>
                        <input
                            type="text"
                            placeholder="Search users..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <select
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}
                        style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: '6px' }}
                    >
                        <option value="">All Roles</option>
                        <option value="admin">Admin</option>
                        <option value="accountant">Accountant</option>
                        <option value="sales">Sales</option>
                        <option value="pending">Pending</option>
                    </select>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: '6px' }}
                    >
                        <option value="">All Status</option>
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                    </select>
                </div>
            </div>

            {/* Pending Approval Section */}
            {pendingUsers.length > 0 && (
                <div className="card" style={{ marginBottom: '24px', border: '2px solid #fff9c4' }}>
                    <div className="card-body">
                        <h3 style={{ margin: '0 0 16px 0', color: '#f57f17', fontSize: '1rem' }}>
                            <i className="fas fa-user-clock" style={{ marginRight: '8px' }}></i>
                            Pending Approval ({pendingUsers.length})
                        </h3>
                        {pendingUsers.map(pu => (
                            <div className="pending-card" key={pu.id}>
                                <div className="pending-info">
                                    <div className="pending-avatar">{pu.full_name?.charAt(0)?.toUpperCase()}</div>
                                    <div>
                                        <div style={{ fontWeight: 600, color: '#333' }}>{pu.full_name}</div>
                                        <div style={{ fontSize: '0.83rem', color: '#777' }}>@{pu.username} · {pu.email}</div>
                                    </div>
                                </div>
                                <div className="pending-actions">
                                    <button className="um-btn-details" onClick={() => openEditModal(pu)} title="Edit details & approve with custom role">
                                        <i className="fas fa-edit"></i> Manage
                                    </button>
                                    <button className="um-btn-approve" onClick={() => quickApprove(pu.id)} title="Approve as Staff">
                                        <i className="fas fa-check"></i> Approve
                                    </button>
                                    <button className="um-btn-reject" onClick={() => quickReject(pu.id)} title="Reject & delete">
                                        <i className="fas fa-times"></i> Reject
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Users Table */}
            <div className="card">
                <div className="card-body" style={{ padding: 0 }}>
                    <table className="um-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email / Username</th>
                                <th>Role</th>
                                <th>Emp ID</th>
                                <th>Status</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {activeUsers.length > 0 ? (
                                activeUsers.map((userItem) => (
                                    <tr key={userItem.id}>
                                        <td>
                                            <div style={{ fontWeight: 600, color: '#1a3d20' }}>{userItem.full_name}</div>
                                            <div style={{ fontSize: '0.8rem', color: '#6c757d' }}>{userItem.designation || 'No designation'}</div>
                                        </td>
                                        <td>
                                            <div>{userItem.email}</div>
                                            <div style={{ fontSize: '0.8rem', color: '#6c757d' }}>@{userItem.username}</div>
                                        </td>
                                        <td>
                                            <span className={`badge-role ${getRoleBadgeClass(userItem.role)}`}>
                                                {userItem.role}
                                            </span>
                                        </td>
                                        <td>{userItem.emp_id || '—'}</td>
                                        <td>
                                            {userItem.is_active_user ? (
                                                <span className="status-active"><i className="fas fa-check-circle"></i> Active</span>
                                            ) : (
                                                <span className="status-inactive"><i className="fas fa-clock"></i> Inactive</span>
                                            )}
                                        </td>
                                        <td>
                                            <div className="um-actions">
                                                <button className="um-btn-manage" onClick={() => openEditModal(userItem)}>
                                                    <i className="fas fa-edit"></i> Manage
                                                </button>
                                                {userItem.id !== user.id && (
                                                    <button className="um-btn-delete" onClick={() => handleDelete(userItem.id, userItem.full_name)}>
                                                        <i className="fas fa-trash"></i> Delete
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" style={{ padding: '40px', textAlign: 'center', color: '#6c757d' }}>
                                        <i className="fas fa-users" style={{ fontSize: '3rem', opacity: 0.3, display: 'block', marginBottom: '10px' }}></i>
                                        No users found matching your criteria.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Statistics Summary */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginTop: '24px' }}>
                <div className="card" style={{ textAlign: 'center', padding: '20px' }}>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1565c0' }}>{users.length}</div>
                    <div style={{ color: '#6c757d', fontSize: '0.85rem' }}>Total Users</div>
                </div>
                <div className="card" style={{ textAlign: 'center', padding: '20px' }}>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#28a745' }}>{users.filter(u => u.is_active_user).length}</div>
                    <div style={{ color: '#6c757d', fontSize: '0.85rem' }}>Active Users</div>
                </div>
                <div className="card" style={{ textAlign: 'center', padding: '20px' }}>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f57f17' }}>{pendingUsers.length}</div>
                    <div style={{ color: '#6c757d', fontSize: '0.85rem' }}>Pending Approval</div>
                </div>
                <div className="card" style={{ textAlign: 'center', padding: '20px' }}>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#dc3545' }}>{users.filter(u => !u.is_active_user).length}</div>
                    <div style={{ color: '#6c757d', fontSize: '0.85rem' }}>Inactive</div>
                </div>
            </div>

            {/* Edit/Manage Modal */}
            {showModal && editingUser && (
                <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}>
                    <div className="modal-box">
                        <div className="modal-box-header">
                            <h3><i className="fas fa-user-cog" style={{ marginRight: '8px', color: '#3a7d44' }}></i>Manage: {editingUser.full_name}</h3>
                            <button onClick={closeModal} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#999' }}>&times;</button>
                        </div>
                        <div className="modal-box-body">
                            {/* User info summary */}
                            <div style={{ background: '#f8f9f5', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.88rem', color: '#555' }}>
                                <strong>@{editingUser.username}</strong> · {editingUser.email}
                            </div>

                            <div className="modal-form-group">
                                <label><i className="fas fa-user-tag" style={{ marginRight: '6px', color: '#3a7d44' }}></i>Role</label>
                                <select value={modalData.role} onChange={(e) => setModalData({ ...modalData, role: e.target.value })}>
                                    <option value="pending">Pending</option>
                                    <option value="sales">Sales (Create Invoices Only)</option>
                                    <option value="accountant">Accountant (Manage Invoices/Products)</option>
                                    <option value="admin">Admin (Full Access)</option>
                                </select>
                            </div>

                            <div className="modal-form-group">
                                <label><i className="fas fa-id-badge" style={{ marginRight: '6px', color: '#3a7d44' }}></i>Employee ID</label>
                                <input
                                    type="text"
                                    value={modalData.emp_id}
                                    onChange={(e) => setModalData({ ...modalData, emp_id: e.target.value })}
                                    placeholder="e.g. SIK-1002"
                                />
                            </div>

                            <div className="modal-form-group">
                                <label><i className="fas fa-briefcase" style={{ marginRight: '6px', color: '#3a7d44' }}></i>Designation</label>
                                <input
                                    type="text"
                                    value={modalData.designation}
                                    onChange={(e) => setModalData({ ...modalData, designation: e.target.value })}
                                    placeholder="e.g. Trade Executive"
                                />
                            </div>

                            <div className="modal-checkbox">
                                <input
                                    type="checkbox"
                                    id="modalActiveCheckbox"
                                    checked={modalData.is_active_user}
                                    onChange={(e) => setModalData({ ...modalData, is_active_user: e.target.checked })}
                                />
                                <label htmlFor="modalActiveCheckbox">Account is Active & Approved</label>
                            </div>
                        </div>
                        <div className="modal-box-footer">
                            <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                            <button className="btn btn-primary" onClick={handleModalSave}>
                                <i className="fas fa-save" style={{ marginRight: '6px' }}></i>Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </Layout>
    );
};

export default UserManagement;
