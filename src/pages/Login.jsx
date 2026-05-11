import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import './AuthPages.css';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const result = await login(username, password);
        if (result.success) {
            navigate('/');
        } else {
            setError(result.message);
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
                        <h2 className="login-title">Sikko Industries Ltd</h2>
                    </div>

                    {error && (
                        <div className="auth-alert auth-alert-danger">
                            <i className="fas fa-exclamation-circle"></i>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="auth-form-group">
                            <label className="auth-form-label">Username or Email</label>
                            <div className="input-wrap">
                                <i className="fas fa-user"></i>
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="Enter username or email"
                                    required
                                    autoFocus
                                />
                            </div>
                        </div>
                        <div className="auth-form-group">
                            <label className="auth-form-label">Password</label>
                            <div className="input-wrap">
                                <i className="fas fa-lock"></i>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter password"
                                    required
                                    style={{ paddingRight: '45px' }}
                                />
                                <i
                                    className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'} toggle-password`}
                                    onClick={() => setShowPassword(!showPassword)}
                                ></i>
                            </div>
                        </div>
                        <div className="remember-row">
                            <label><input type="checkbox" /> Remember me</label>
                        </div>
                        <button type="submit" className="btn-login">
                            Sign In <i className="fas fa-arrow-right"></i>
                        </button>
                        <div className="auth-link-row">
                            Don't have an account? <Link to="/signup" className="auth-link">Sign up</Link>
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

export default Login;
