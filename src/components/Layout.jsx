import React, { useContext } from 'react';
import Sidebar from './Sidebar';
import { AuthContext } from '../context/AuthContext';

const Layout = ({ children, page_title, page_subtitle }) => {
    const { user } = useContext(AuthContext);
    
    // Default title if not provided
    const title = page_title || (user ? `Welcome back, ${user.full_name}` : 'Dashboard');
    const subtitle = page_subtitle || '';
    
    return (
        <>
            <Sidebar />
            <main className="main-content" id="mainContent">
                <header className="top-bar" id="topBar">
                    <div className="top-bar-left">
                        <button className="sidebar-toggle" id="sidebarToggle" type="button" aria-label="Toggle sidebar">
                            <i className="fas fa-bars"></i>
                        </button>
                        <div className="page-header-info">
                            <h1 className="page-title">{title}</h1>
                            {subtitle && <p className="page-subtitle">{subtitle}</p>}
                        </div>
                    </div>
                </header>
                <div className="content-wrapper">
                    {children}
                </div>
            </main>
            <div className="sidebar-overlay" id="sidebarOverlay"></div>
        </>
    );
};

export default Layout;
