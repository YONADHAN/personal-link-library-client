import React, { useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { useDispatch } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { BookMarked, Loader2 } from 'lucide-react';
import { googleLoginService } from '../../service/auth.service';
import { loginSuccess } from '../../store/authSlice';

const Signin = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Determine where to redirect after login (default to /topics)
    const from = location.state?.from?.pathname || '/topics';

    const handleGoogleSuccess = async (credentialResponse) => {
        try {
            setLoading(true);
            setError('');
            // Send the credential straight to your backend to decode and return a session
            const data = await googleLoginService(credentialResponse.credential);

            // Load user into Redux!
            dispatch(loginSuccess({
                user: data.user,
                token: data.token
            }));

            navigate(from, { replace: true });
        } catch (err) {
            console.error(err);
            setError('Failed to securely log you in. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleError = () => {
        setError('Google Sign-In was unsuccessful. Please try again.');
    };

    return (
        <div className="flex-center" style={{ minHeight: '100vh', flexDirection: 'column', gap: '2rem' }}>

            <div className="nav-brand" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>
                <div className="btn-icon" style={{ background: 'var(--accent-primary)', color: 'white', padding: '1rem' }}>
                    <BookMarked size={36} />
                </div>
                Library<span>.</span>
            </div>

            <div className="glass-card" style={{ width: '100%', maxWidth: '420px', padding: '3rem 2rem', textAlign: 'center' }}>
                <h2 style={{ marginBottom: '0.5rem' }}>Welcome Back</h2>
                <p className="subtitle" style={{ marginBottom: '2.5rem' }}>Log in to access your saved resources and topics.</p>

                {error && (
                    <div className="mb-4 p-3" style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', borderRadius: '8px', fontSize: '0.875rem' }}>
                        {error}
                    </div>
                )}

                <div className="flex-center">
                    {loading ? (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', color: 'var(--text-secondary)' }}>
                            <Loader2 className="loader" size={32} />
                            <span>Authenticating...</span>
                        </div>
                    ) : (
                        <GoogleLogin
                            onSuccess={handleGoogleSuccess}
                            onError={handleGoogleError}
                            shape="pill"
                            size="large"
                            text="continue_with"
                            theme="filled_black"
                        />
                    )}
                </div>
            </div>
        </div>
    );
};

export default Signin;
