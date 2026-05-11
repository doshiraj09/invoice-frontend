import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import './AuthPages.css';

const Signup = () => {
    const [formData, setFormData] = useState({
        full_name: '', email: '', username: '', password: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        try {
            const { data } = await axios.post('https://invoice-backend-20wq.onrender.com/api/auth/signup', formData);
            setSuccess(data.message);
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        }
    };

    return (
        <>
            <video className="video-bg" autoPlay muted loop playsInline>
                <source src="/static/login_bg.mp4" type="video/mp4" />
            </video>
            <div className="video-overlay"></div>

            <div className="login-container">
                <div className="login-card">
                    <div className="login-header">
                        <div className="login-logo">
                            <img src="/static/images/logo.png" alt="Sikko Industries" />
                        </div>
                        <h2 className="login-title">Sikko Employee Sign Up</h2>
                        <p className="login-subtitle">Register for access to the Invoice System</p>
                    </div>

                    {error && (
                        <div className="auth-alert auth-alert-danger">
                            <i className="fas fa-exclamation-circle"></i>
                            {error}
                        </div>
                    )}
                    {success && (
                        <div className="auth-alert auth-alert-success">
                            <i className="fas fa-check-circle"></i>
                            {success}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="auth-form-group">
                            <label className="auth-form-label">Full Name</label>
                            <div className="input-wrap">
                                <i className="fas fa-id-card"></i>
                                <input type="text" name="full_name" value={formData.full_name} onChange={handleChange} placeholder="Enter your full name" required autoFocus />
                            </div>
                        </div>
                        <div className="auth-form-group">
                            <label className="auth-form-label">Email Address</label>
                            <div className="input-wrap">
                                <i className="fas fa-envelope"></i>
                                <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Enter your email" required />
                            </div>
                        </div>
                        <div className="auth-form-group">
                            <label className="auth-form-label">Username</label>
                            <div className="input-wrap">
                                <i className="fas fa-user"></i>
                                <input type="text" name="username" value={formData.username} onChange={handleChange} placeholder="Choose a username" required />
                            </div>
                        </div>
                        <div className="auth-form-group">
                            <label className="auth-form-label">Password</label>
                            <div className="input-wrap">
                                <i className="fas fa-lock"></i>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Create a password"
                                    required
                                    style={{ paddingRight: '45px' }}
                                />
                                <i
                                    className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'} toggle-password`}
                                    onClick={() => setShowPassword(!showPassword)}
                                ></i>
                            </div>
                        </div>
                        <button type="submit" className="btn-login" style={{ marginTop: '10px' }}>
                            Request Access <i className="fas fa-user-plus"></i>
                        </button>
                        <div className="auth-link-row">
                            Already have an account? <Link to="/login" className="auth-link">Sign in</Link>
                        </div>
                    </form>
                </div>
                <div className="login-footer">
                    &copy; 2026 Sikko Industries &middot; Professional Invoice System
                </div>
            </div>
        </>
    );
};

export default Signup;
