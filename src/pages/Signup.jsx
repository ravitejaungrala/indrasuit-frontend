import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import '../styles/AuthPages.css';

export default function Signup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [signupSuccess, setSignupSuccess] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [accountVerified, setAccountVerified] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showDevOTP, setShowDevOTP] = useState(false);
  const [devOTP, setDevOTP] = useState('');
  const [devOTPLoading, setDevOTPLoading] = useState(false);
  const navigate = useNavigate();

  // Function to get development OTP (for testing)
  const getDevOTP = async () => {
    if (!userEmail || !userEmail.includes('@')) {
      setError('Please enter a valid email first');
      return;
    }
    
    setDevOTPLoading(true);
    setError('');
    try {
      const { data } = await api.get(`dev/latest-otp/${encodeURIComponent(userEmail)}`);
      setDevOTP(data.otp || 'No OTP found');
      setSuccessMessage(`✅ OTP retrieved: ${data.otp}`);
      setShowDevOTP(true);
    } catch (err) {
      if (err.response?.status === 404) {
        setError('No active OTP found. Please request a new OTP first.');
      } else if (err.response?.status === 403) {
        setError('Dev OTP endpoint not available in production');
      } else {
        setError(err.response?.data?.error || 'Failed to get dev OTP');
      }
    } finally {
      setDevOTPLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setVerifyingOtp(true);

    // Use dev OTP if entered manually
    const otpToVerify = devOTP && devOTP.length === 6 ? devOTP : otp;

    if (otpToVerify.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      setVerifyingOtp(false);
      return;
    }

    try {
      const { data } = await api.post('auth/verify-signup-otp', { 
        email: userEmail, 
        otp: otpToVerify 
      });
      
      if (data.success) {
        setAccountVerified(true);
        setSuccessMessage('✅ Account verified successfully! You can now login.');
        setError('');
        setShowDevOTP(false);
        
        // Clear OTPs from local state
        setOtp('');
        setDevOTP('');
        
        // Optional: Auto-redirect after 3 seconds
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      }
    } catch (err) {
      console.error('OTP verification error:', err.response?.data);
      
      if (err.response?.status === 401) {
        if (err.response?.data?.code === 'OTP_EXPIRED') {
          setError('OTP has expired. Please request a new one.');
        } else if (err.response?.data?.code === 'INVALID_OTP') {
          setError('Invalid OTP. Please check and try again.');
        } else {
          setError('Invalid or expired OTP. Please request a new one.');
        }
      } else if (err.response?.status === 400) {
        setError(err.response.data.error || 'Account already verified');
      } else if (err.response?.status === 404) {
        setError('User not found. Please sign up again.');
      } else {
        setError(err.response?.data?.error || 'OTP verification failed. Please try again.');
      }
      
      // Show dev OTP helper on error
      if (process.env.NODE_ENV === 'development') {
        setShowDevOTP(true);
      }
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handleResendOtp = async () => {
    setError('');
    setSuccessMessage('');
    setLoading(true);

    try {
      const { data } = await api.post('auth/resend-signup-otp', { email: userEmail });
      if (data.success) {
        setSuccessMessage(data.message || '✅ New OTP sent! Check your email and console.');
        setOtp(''); // Clear current OTP
        setDevOTP(''); // Clear dev OTP
        setShowDevOTP(false);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setShowDevOTP(false);
    setDevOTP('');

    // Validation
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      const { data } = await api.post('auth/signup', { 
        email, 
        password,
        name: name || email.split('@')[0]
      });
      
      if (data.success) {
        setUserEmail(email);
        setOtpSent(true);
        setSuccessMessage(
          data.message || '✅ Account created! Check your email for verification OTP.'
        );
        setError('');
        
        // Show dev helper in development
        if (process.env.NODE_ENV === 'development') {
          setShowDevOTP(true);
        }
      } else if (data.resend || data.needsVerification) {
        // User exists but not verified
        setUserEmail(email);
        setOtpSent(true);
        setSuccessMessage('✅ OTP sent! Please verify your account.');
        setError('');
        
        // Show dev helper in development
        if (process.env.NODE_ENV === 'development') {
          setShowDevOTP(true);
        }
      }
    } catch (err) {
      console.error('Signup error:', err.response?.data);
      
      if (err.response?.status === 409) {
        if (err.response?.data?.code === 'USER_EXISTS_VERIFIED') {
          setError('An account with this email already exists. Please login.');
        } else {
          setError('An account with this email already exists. Please use a different email or login.');
        }
      } else if (err.response?.status === 400) {
        setError(err.response.data.error || 'Invalid input. Please check your details.');
      } else if (err.response?.status === 500) {
        setError('Server error. Please try again later.');
      } else {
        setError(err.response?.data?.error || 'Signup failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Reset form function
  const resetForm = () => {
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setName('');
    setError('');
    setSuccessMessage('');
    setOtpSent(false);
    setOtp('');
    setAccountVerified(false);
    setShowDevOTP(false);
    setDevOTP('');
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          {/* Logo and Title */}
          <div className="auth-header">
            <div className="auth-logo">
              <svg viewBox="0 0 100 100" className="logo-svg">
                <path d="M30 45 Q20 45 20 55 Q20 65 30 65 L70 65 Q80 65 80 55 Q80 45 70 45 Q70 35 60 35 Q50 25 40 35 Q30 35 30 45 Z" fill="#1e5a8e" />
                <circle cx="70" cy="55" r="15" fill="#f39c12" />
              </svg>
            </div>
            <h1 className="auth-title">RaDynamics</h1>
            <p className="auth-subtitle">
              {accountVerified ? 'Account Verified Successfully!' : 
               otpSent ? 'Verify Your Email' : 
               'Create your account'}
            </p>
          </div>

          {/* Success Messages */}
          {successMessage && (
            <div className="alert alert-success">
              <svg className="alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              {successMessage}
            </div>
          )}

          {/* Error Messages */}
          {error && (
            <div className="alert alert-error">
              <svg className="alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              {error}
            </div>
          )}

          {/* Development Mode Notice */}
          {process.env.NODE_ENV === 'development' && !accountVerified && (
            <div className="alert alert-info" style={{ background: '#e3f2fd', borderColor: '#2196f3' }}>
              <svg className="alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <strong>Development Mode:</strong> OTPs are logged in console. Check your backend terminal.
                {showDevOTP && (
                  <button 
                    onClick={getDevOTP}
                    className="btn-text"
                    style={{ marginLeft: '10px', fontSize: '0.9em' }}
                    disabled={devOTPLoading}
                  >
                    {devOTPLoading ? 'Loading...' : 'Get OTP'}
                  </button>
                )}
              </div>
            </div>
          )}

          {accountVerified ? (
            // Account verified - ready to login
            <div className="signup-success">
              <div className="alert alert-success">
                <svg className="alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <h3>Welcome to RaDynamics!</h3>
                  <p>Your account has been verified successfully for <strong>{userEmail}</strong></p>
                </div>
              </div>

              <div className="success-actions">
                <p className="success-message">
                  🎉 You're all set! Now you can log in with your email and password to access your dashboard.
                </p>
                
                <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                  <button 
                    onClick={() => navigate('/login')}
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                  >
                    Go to Login
                  </button>
                  <button 
                    onClick={resetForm}
                    className="btn btn-outline"
                    style={{ flex: 1 }}
                  >
                    Create Another Account
                  </button>
                </div>
              </div>
            </div>
          ) : otpSent ? (
            // OTP verification step
            <div className="otp-verification">
              <div className="alert alert-info">
                <svg className="alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <div>
                  <h3>Check Your Email!</h3>
                  <p>We've sent a verification code to <strong>{userEmail}</strong></p>
                  <p style={{ fontSize: '0.9em', marginTop: '5px' }}>
                    <em>Check spam folder if you don't see it.</em>
                  </p>
                </div>
              </div>

              <form onSubmit={handleVerifyOtp} className="auth-form">
                <div className="form-group">
                  <label>Enter 6-Digit Verification Code</label>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    maxLength="6"
                    required
                    autoFocus
                    style={{ 
                      textAlign: 'center', 
                      fontSize: '1.2em', 
                      letterSpacing: '0.2em',
                      fontWeight: 'bold'
                    }}
                  />
                  
                  {/* Development OTP Helper */}
                  {process.env.NODE_ENV === 'development' && showDevOTP && (
                    <div className="dev-otp-helper" style={{
                      marginTop: '15px',
                      padding: '10px',
                      background: '#f8f9fa',
                      border: '1px dashed #6c757d',
                      borderRadius: '4px'
                    }}>
                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'space-between',
                        marginBottom: '5px'
                      }}>
                        <span style={{ fontSize: '0.9em', color: '#495057' }}>
                          <strong>Dev Helper:</strong> Got OTP from console?
                        </span>
                        {devOTP && (
                          <span style={{ 
                            fontFamily: 'monospace',
                            fontWeight: 'bold',
                            color: '#28a745',
                            fontSize: '1.1em'
                          }}>
                            {devOTP}
                          </span>
                        )}
                      </div>
                      <input
                        type="text"
                        value={devOTP}
                        onChange={(e) => setDevOTP(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="Or enter OTP manually"
                        maxLength="6"
                        style={{
                          width: '100%',
                          textAlign: 'center',
                          padding: '8px',
                          border: '1px solid #ced4da',
                          borderRadius: '4px',
                          fontSize: '1em'
                        }}
                      />
                    </div>
                  )}
                  
                  <small style={{ display: 'block', marginTop: '10px', color: '#666' }}>
                    Enter the 6-digit code from your email
                    {process.env.NODE_ENV === 'development' && ' (check console if not received)'}
                  </small>
                </div>

                <button 
                  type="submit" 
                  className="btn btn-primary btn-block" 
                  disabled={verifyingOtp || (otp.length !== 6 && (!devOTP || devOTP.length !== 6))}
                >
                  {verifyingOtp ? (
                    <>
                      <span className="spinner" style={{ marginRight: '8px' }}></span>
                      Verifying...
                    </>
                  ) : 'Verify Account'}
                </button>

                <div className="otp-actions" style={{ marginTop: '1rem', textAlign: 'center' }}>
                  <p style={{ fontSize: '0.9em', color: '#666', marginBottom: '0.5rem' }}>
                    Didn't receive the code?
                  </p>
                  <button 
                    type="button" 
                    className="btn-text" 
                    onClick={handleResendOtp}
                    disabled={loading}
                    style={{ fontSize: '0.9em', marginRight: '15px' }}
                  >
                    {loading ? 'Sending...' : 'Resend OTP'}
                  </button>
                  
                  {process.env.NODE_ENV === 'development' && (
                    <button 
                      type="button" 
                      className="btn-text" 
                      onClick={getDevOTP}
                      disabled={devOTPLoading}
                      style={{ fontSize: '0.9em' }}
                    >
                      {devOTPLoading ? 'Loading...' : 'Get OTP from Dev'}
                    </button>
                  )}
                </div>
              </form>

              <div className="auth-footer" style={{ marginTop: '20px' }}>
                <button 
                  type="button" 
                  className="btn-text btn-block" 
                  onClick={() => {
                    setOtpSent(false);
                    setOtp('');
                    setDevOTP('');
                    setError('');
                    setSuccessMessage('');
                    setShowDevOTP(false);
                  }}
                  style={{ marginBottom: '10px' }}
                >
                  ← Use a different email
                </button>
                
                <p style={{ fontSize: '0.9em', color: '#666', textAlign: 'center' }}>
                  Having trouble? <Link to="/login" className="auth-link">Try logging in instead</Link>
                </p>
              </div>
            </div>
          ) : (
            // Signup form
            <>
              <form onSubmit={handleSubmit} className="auth-form">
                <div className="form-group">
                  <label>Full Name (Optional)</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                  />
                </div>

                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                    autoFocus
                  />
                </div>

                <div className="form-group">
                  <label>Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a password (min 6 characters)"
                    required
                  />
                  <small style={{ display: 'block', marginTop: '5px', color: '#666' }}>
                    Must be at least 6 characters
                  </small>
                </div>

                <div className="form-group">
                  <label>Confirm Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    required
                  />
                </div>

                <button 
                  type="submit" 
                  className="btn btn-primary btn-block" 
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner" style={{ marginRight: '8px' }}></span>
                      Creating account...
                    </>
                  ) : 'Create Account'}
                </button>
              </form>

              <div className="auth-footer">
                <p>
                  Already have an account?{' '}
                  <Link to="/login" className="auth-link">
                    Sign In
                  </Link>
                </p>
                <p style={{ fontSize: '0.9em', color: '#666', marginTop: '10px' }}>
                  By signing up, you agree to our Terms and Privacy Policy
                </p>
              </div>
            </>
          )}
        </div>
      </div>
      
      {/* Development helper modal */}
      {process.env.NODE_ENV === 'development' && otpSent && (
        <div className="dev-helper-modal" style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          background: 'white',
          border: '2px solid #007bff',
          borderRadius: '8px',
          padding: '15px',
          maxWidth: '350px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          zIndex: 1000
        }}>
          <h4 style={{ marginTop: 0, color: '#007bff' }}>🛠️ Dev Helper</h4>
          <p style={{ fontSize: '0.9em', marginBottom: '10px' }}>
            For testing, get OTP from backend console or:
          </p>
          <button 
            onClick={getDevOTP}
            disabled={devOTPLoading}
            style={{
              width: '100%',
              padding: '8px',
              background: '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            {devOTPLoading ? 'Loading...' : 'Get OTP from API'}
          </button>
          <button 
            onClick={() => setShowDevOTP(!showDevOTP)}
            style={{
              width: '100%',
              padding: '8px',
              marginTop: '8px',
              background: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            {showDevOTP ? 'Hide OTP Input' : 'Show OTP Input'}
          </button>
        </div>
      )}
    </div>
  );
}