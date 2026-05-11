import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import CreateProduct from './pages/CreateProduct';
import Customers from './pages/Customers';
import CreateCustomer from './pages/CreateCustomer';
import ViewCustomer from './pages/ViewCustomer';
import Invoices from './pages/Invoices';
import CreateInvoice from './pages/CreateInvoice';
import ViewInvoice from './pages/ViewInvoice';
import Settings from './pages/Settings';
import UserManagement from './pages/UserManagement';

const PrivateRoute = ({ children }) => {
    const { user, loading } = useContext(AuthContext);
    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f0f5ed' }}><div style={{ textAlign: 'center' }}><i className="fas fa-spinner fa-spin" style={{ fontSize: '2rem', color: '#3a7d44', marginBottom: '10px', display: 'block' }}></i>Loading...</div></div>;
    return user ? children : <Navigate to="/login" />;
};

const AdminRoute = ({ children }) => {
    const { user, loading } = useContext(AuthContext);
    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f0f5ed' }}><div style={{ textAlign: 'center' }}><i className="fas fa-spinner fa-spin" style={{ fontSize: '2rem', color: '#3a7d44', marginBottom: '10px', display: 'block' }}></i>Loading...</div></div>;
    return user && (user.role === 'admin') ? children : <Navigate to="/" />;
};

function App() {
    return (
        <AuthProvider>
            <Router>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
                    <Route path="/products" element={<PrivateRoute><Products /></PrivateRoute>} />
                    <Route path="/products/create" element={<PrivateRoute><CreateProduct /></PrivateRoute>} />
                    <Route path="/products/:id/edit" element={<PrivateRoute><CreateProduct /></PrivateRoute>} />
                    <Route path="/customers" element={<PrivateRoute><Customers /></PrivateRoute>} />
                    <Route path="/customers/create" element={<PrivateRoute><CreateCustomer /></PrivateRoute>} />
                    <Route path="/customers/:id/edit" element={<PrivateRoute><CreateCustomer /></PrivateRoute>} />
                    <Route path="/customers/:id" element={<PrivateRoute><ViewCustomer /></PrivateRoute>} />
                    <Route path="/invoices" element={<PrivateRoute><Invoices /></PrivateRoute>} />
                    <Route path="/invoices/create" element={<PrivateRoute><CreateInvoice /></PrivateRoute>} />
                    <Route path="/invoices/:id/edit" element={<PrivateRoute><CreateInvoice /></PrivateRoute>} />
                    <Route path="/invoices/:id" element={<PrivateRoute><ViewInvoice /></PrivateRoute>} />
                    <Route path="/settings" element={<PrivateRoute><Settings /></PrivateRoute>} />
                    <Route path="/users" element={<AdminRoute><UserManagement /></AdminRoute>} />
                    <Route path="/*" element={<Navigate to="/" />} />
                </Routes>
            </Router>
        </AuthProvider>
    );
}

export default App;
