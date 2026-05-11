import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Sidebar = () => {
    const { user, logout } = useContext(AuthContext);

    return (
        <aside className="sidebar" id="sidebar">
            <div className="sidebar-header">
                <NavLink to="/" className="sidebar-logo">
                    <div className="logo-icon">
                        <img src="/static/images/logo.png" alt="Sikko" style={{ width: '36px', height: '36px', objectFit: 'contain' }} />
                    </div>
                    <div className="logo-text">
                        <span className="logo-name">Sikko Industries</span>
                        <span className="logo-tagline">Fertilizer Solutions</span>
                    </div>
                </NavLink>
            </div>
            
            <div className="sidebar-menu-label">MAIN MENU</div>

            <nav className="sidebar-nav">
                <ul>
                    <li className="nav-item">
                        <NavLink to="/" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
                            <i className="fas fa-th-large"></i> <span>Dashboard</span>
                        </NavLink>
                    </li>
                    <li className="nav-item">
                        <NavLink to="/customers" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
                            <i className="fas fa-users"></i> <span>Customers</span>
                        </NavLink>
                    </li>
                    <li className="nav-item">
                        <NavLink to="/products" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
                            <i className="fas fa-boxes-stacked"></i> <span>Products</span>
                        </NavLink>
                    </li>
                </ul>
            </nav>

            <div className="sidebar-menu-label">INVOICING</div>
            <nav className="sidebar-nav">
                <ul>
                    <li className="nav-item">
                        <NavLink to="/invoices/create" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
                            <i className="fas fa-file-circle-plus"></i> <span>Create Invoice</span>
                        </NavLink>
                    </li>
                    <li className="nav-item">
                        <NavLink to="/invoices" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
                            <i className="fas fa-file-invoice"></i> <span>Invoice History</span>
                        </NavLink>
                    </li>
                </ul>
            </nav>

            <div className="sidebar-menu-label">SYSTEM</div>
            <nav className="sidebar-nav">
                <ul>
                    {(user?.role === 'admin' || user?.role === 'accountant') && (
                        <li className="nav-item">
                            <NavLink to="/settings" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
                                <i className="fas fa-gear"></i> <span>Settings</span>
                            </NavLink>
                        </li>
                    )}
                    {user?.role === 'admin' && (
                        <li className="nav-item">
                            <NavLink to="/users" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
                                <i className="fas fa-user-shield"></i> <span>User Management</span>
                            </NavLink>
                        </li>
                    )}
                </ul>
            </nav>

            <div className="sidebar-footer">
                <div className="sidebar-user">
                    <div className="user-avatar">
                        <i className="fas fa-user-tie"></i>
                    </div>
                    <div className="user-info">
                        <span className="user-name">{user?.full_name}</span>
                        <span className="user-role" style={{ color: '#4ade80', fontWeight: 700, textTransform: 'uppercase', fontSize: '0.65rem', marginTop: '2px' }}>{user?.role} DEPT</span>
                        <span className="user-role" style={{ marginTop: '2px' }}>
                            {user?.designation ? `${user.designation} · ` : ''}ID: {user?.emp_id || 'N/A'}
                        </span>
                    </div>
                    <button onClick={logout} className="logout-btn" title="Logout">
                        <i className="fas fa-sign-out-alt"></i>
                    </button>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
