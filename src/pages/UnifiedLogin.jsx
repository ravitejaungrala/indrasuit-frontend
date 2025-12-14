import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import '../styles/AuthPages.css';

export default function UnifiedLogin() {
  const [loginMethod, setLoginMethod] = useState('password'); // 'password' or 'otp'
  const [step, setStep] = useState('login'); // 'login' or 'otp-verify'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showDevOTP, setShowDevOTP] = useState(false);
  const [devOTP, setDevOTP] = useState('');
  const [devOTPLoading, setDevOTPLoading] = useState(false);
  const [tempToken, setTempToken] = useState(''); // For password+OTP flow
  const navigate = useNavigate();

  // Get development OTP (for testing)
  const getDevOTP = async () => {
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email first');
      return;
    }
    
    setDevOTPLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/dev/latest-otp/${encodeURIComponent(email)}`);
      if (data.success) {
        setDevOTP(data.otp || 'No OTP found');
        setSuccess(`✅ OTP retrieved: ${data.otp}`);
        setShowDevOTP(true);
      } else {
        setError(data.error || 'Failed to get OTP');
      }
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

  // Password Login - Step 1: Verify password and get OTP
  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      console.log('🔐 Attempting password login for:', email);
      
      const { data } = await api.post('/auth/login', { 
        email: email.trim().toLowerCase(), 
        password 
      });
      
      if (data.success) {
        // Password verified, OTP sent
        console.log('✅ Password verified, OTP sent to email');
        setTempToken(data.tempToken || '');
        setStep('otp-verify');
        setSuccess(data.message || '✅ OTP sent! Check your email for verification.');
        
        // Show dev helper in development
        if (process.env.NODE_ENV === 'development') {
          setShowDevOTP(true);
        }
      }
    } catch (err) {
      console.error('❌ Password login error:', err.response?.data || err.message);
      
      const errorData = err.response?.data;
      
      if (errorData?.needsVerification) {
        setError('Please verify your email first. Complete the signup process.');
        setSuccess('');
      } else if (err.response?.status === 401) {
        setError('Invalid email or password. Please try again.');
      } else if (err.response?.status === 400) {
        setError('Please enter both email and password.');
      } else if (err.response?.status === 429) {
        setError('Too many attempts. Please wait and try again.');
      } else {
        setError(errorData?.error || 'Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP after password (for password login)
  const handleVerifyPasswordOTP = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    // Use dev OTP if entered manually
    const otpToVerify = devOTP && devOTP.length === 6 ? devOTP : otp;

    if (otpToVerify.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      setLoading(false);
      return;
    }

    try {
      console.log('🔐 Verifying OTP for password login:', email);
      
      const { data } = await api.post('/auth/verify-login-otp', { 
        email: email.trim().toLowerCase(), 
        otp: otpToVerify,
        tempToken
      });
      
      if (data.success) {
        console.log('✅ Password + OTP login successful, storing token and user data');
        
        // Store auth data
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify({
          ...data.user,
          name: data.user.name || '',
          profilePhoto: data.user.profilePhoto || ''
        }));
        
        setSuccess('✅ Login successful! Redirecting...');
        
        // Clear OTPs
        setOtp('');
        setDevOTP('');
        setShowDevOTP(false);
        setTempToken('');
        
        // Redirect to dashboard
        setTimeout(() => {
          navigate('/dashboard');
        }, 1000);
      } else {
        setError(data.error || 'OTP verification failed');
      }
    } catch (err) {
      console.error('❌ OTP verification error:', err.response?.data || err.message);
      
      const errorData = err.response?.data;
      
      if (err.response?.status === 401) {
        if (errorData?.code === 'OTP_EXPIRED') {
          setError('OTP has expired. Please request a new one.');
        } else if (errorData?.code === 'SESSION_EXPIRED') {
          setError('Session expired. Please login again.');
        } else {
          setError('Invalid OTP. Please check and try again.');
        }
      } else if (err.response?.status === 404) {
        setError('User not found. Please sign up first.');
      } else {
        setError(errorData?.error || 'OTP verification failed. Please try again.');
      }
      
      // Show dev OTP helper on error
      if (process.env.NODE_ENV === 'development') {
        setShowDevOTP(true);
      }
    } finally {
      setLoading(false);
    }
  };

  // OTP-only Login - Request OTP
  const handleRequestOTP = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      console.log('📧 Requesting OTP-only login for:', email);
      
      const { data } = await api.post('/auth/request-otp', { 
        email: email.trim().toLowerCase() 
      });
      
      if (data.success) {
        setStep('otp-verify');
        setSuccess(data.message || '✅ OTP sent! Check your email and console.');
        setError('');
        
        // Show dev helper in development
        if (process.env.NODE_ENV === 'development') {
          setShowDevOTP(true);
        }
      } else {
        setError(data.error || 'Failed to send OTP');
      }
    } catch (err) {
      console.error('❌ OTP request error:', err.response?.data || err.message);
      
      const errorData = err.response?.data;
      
      if (errorData?.needsVerification) {
        setError('Please verify your email first. Complete the signup process.');
      } else if (err.response?.status === 404) {
        setError('User not found. Please sign up first.');
      } else if (err.response?.status === 429) {
        setError('Too many attempts. Please wait 1 minute.');
      } else {
        setError(errorData?.error || 'Failed to send OTP. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Verify OTP for OTP-only Login
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    // Use dev OTP if entered manually
    const otpToVerify = devOTP && devOTP.length === 6 ? devOTP : otp;

    if (otpToVerify.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      setLoading(false);
      return;
    }

    try {
      console.log('🔐 Verifying OTP-only login for:', email);
      
      const { data } = await api.post('/auth/verify-otp', { 
        email: email.trim().toLowerCase(), 
        otp: otpToVerify 
      });
      
      if (data.success) {
        console.log('✅ OTP-only login successful, storing token and user data');
        
        // Store auth data
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify({
          ...data.user,
          name: data.user.name || '',
          profilePhoto: data.user.profilePhoto || ''
        }));
        
        setSuccess('✅ Login successful! Redirecting...');
        
        // Clear OTPs
        setOtp('');
        setDevOTP('');
        setShowDevOTP(false);
        
        // Redirect to dashboard
        setTimeout(() => {
          navigate('/dashboard');
        }, 1000);
      } else {
        setError(data.error || 'OTP verification failed');
      }
    } catch (err) {
      console.error('❌ OTP verification error:', err.response?.data || err.message);
      
      const errorData = err.response?.data;
      
      if (errorData?.needsVerification) {
        setError('Please verify your email first. Complete the signup process.');
      } else if (err.response?.status === 401) {
        if (errorData?.code === 'OTP_EXPIRED') {
          setError('OTP has expired. Please request a new one.');
        } else {
          setError('Invalid OTP. Please check and try again.');
        }
      } else if (err.response?.status === 404) {
        setError('User not found. Please sign up first.');
      } else {
        setError(errorData?.error || 'OTP verification failed. Please try again.');
      }
      
      // Show dev OTP helper on error
      if (process.env.NODE_ENV === 'development') {
        setShowDevOTP(true);
      }
    } finally {
      setLoading(false);
    }
  };

  // Forgot password handler
  const handleForgotPassword = async () => {
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const { data } = await api.post('/auth/forgot-password', { 
        email: email.trim().toLowerCase() 
      });
      
      if (data.success) {
        setSuccess('✅ Password reset OTP sent! Check your email.');
        // Switch to OTP login
        setLoginMethod('otp');
        setStep('otp-verify');
      } else {
        setError(data.error || 'Failed to send reset OTP.');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send reset OTP.');
    } finally {
      setLoading(false);
    }
  };

  // Reset form state
  const resetFormState = () => {
    setStep('login');
    setOtp('');
    setDevOTP('');
    setError('');
    setSuccess('');
    setShowDevOTP(false);
    setTempToken('');
  };

  const switchLoginMethod = (method) => {
    setLoginMethod(method);
    resetFormState();
  };

  // Resend OTP
  const handleResendOTP = async () => {
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      // Different endpoint based on flow
      if (tempToken) {
        // For password+OTP flow, we need to resend via login endpoint
        const { data } = await api.post('/auth/login', { 
          email: email.trim().toLowerCase(), 
          password 
        });
        
        if (data.success) {
          setSuccess(data.message || '✅ New OTP sent! Check your email.');
          setTempToken(data.tempToken || '');
          setOtp('');
          setDevOTP('');
        } else {
          setError(data.error || 'Failed to resend OTP');
        }
      } else {
        // For OTP-only flow
        const { data } = await api.post('/auth/request-otp', { 
          email: email.trim().toLowerCase() 
        });
        
        if (data.success) {
          setSuccess(data.message || '✅ New OTP sent! Check your email.');
          setOtp('');
          setDevOTP('');
        } else {
          setError(data.error || 'Failed to resend OTP');
        }
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  // Back to password entry from OTP screen
  const handleBackToPassword = () => {
    setStep('login');
    setOtp('');
    setDevOTP('');
    setError('');
    setSuccess('');
    setShowDevOTP(false);
    setTempToken('');
    // Keep email, but clear password for security
    setPassword('');
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-logo">
              <svg viewBox="0 0 100 100" className="logo-svg">
                <path d="M30 45 Q20 45 20 55 Q20 65 30 65 L70 65 Q80 65 80 55 Q80 45 70 45 Q70 35 60 35 Q50 25 40 35 Q30 35 30 45 Z" fill="#1e5a8e" />
                <circle cx="70" cy="55" r="15" fill="#f39c12" />
              </svg>
            </div>
            <h1 className="auth-title">RaDynamics</h1>
            <p className="auth-subtitle">
              {step === 'otp-verify' ? 'Enter verification code' : 'Sign in to your account'}
            </p>
          </div>

          {/* Development Mode Notice */}
          {process.env.NODE_ENV === 'development' && step === 'otp-verify' && (
            <div className="alert alert-info" style={{ 
              background: '#e3f2fd', 
              borderColor: '#2196f3',
              padding: '12px 16px',
              borderRadius: '8px',
              marginBottom: '20px'
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                <svg className="alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: '20px', height: '20px', marginRight: '10px', flexShrink: 0 }}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <strong style={{ color: '#0c5460' }}>Development Mode:</strong> OTPs are logged in console. Check your backend terminal.
                  {showDevOTP && (
                    <button 
                      onClick={getDevOTP}
                      className="btn-text"
                      style={{ 
                        marginLeft: '10px', 
                        fontSize: '0.9em',
                        background: 'none',
                        border: 'none',
                        color: '#2196f3',
                        cursor: 'pointer',
                        textDecoration: 'underline'
                      }}
                      disabled={devOTPLoading}
                    >
                      {devOTPLoading ? 'Loading...' : 'Get OTP'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Login Method Toggle - Only show on initial login screen */}
          {step === 'login' && (
            <div className="login-method-toggle">
              <div className="toggle-buttons">
                <button
                  type="button"
                  className={`toggle-btn ${loginMethod === 'password' ? 'active' : ''}`}
                  onClick={() => switchLoginMethod('password')}
                >
                  <svg className="toggle-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <circle cx="12" cy="16" r="1"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                  Password + OTP (Secure)
                </button>
                <button
                  type="button"
                  className={`toggle-btn ${loginMethod === 'otp' ? 'active' : ''}`}
                  onClick={() => switchLoginMethod('otp')}
                >
                  <svg className="toggle-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                  Email OTP Only
                </button>
              </div>
            </div>
          )}

          {/* Error/Success Messages */}
          {error && (
            <div className="alert alert-error" style={{ 
              background: '#f8d7da', 
              borderColor: '#f5c6cb',
              color: '#721c24',
              padding: '12px 16px',
              borderRadius: '8px',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'flex-start'
            }}>
              <svg className="alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: '20px', height: '20px', marginRight: '10px', flexShrink: 0 }}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
              {error}
            </div>
          )}

          {success && (
            <div className="alert alert-success" style={{ 
              background: '#d4edda', 
              borderColor: '#c3e6cb',
              color: '#155724',
              padding: '12px 16px',
              borderRadius: '8px',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'flex-start'
            }}>
              <svg className="alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: '20px', height: '20px', marginRight: '10px', flexShrink: 0 }}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {success}
            </div>
          )}

          {/* Password Login Form - Step 1 */}
          {step === 'login' && loginMethod === 'password' && (
            <form onSubmit={handlePasswordLogin} className="auth-form">
              <div className="form-group">
                <label style={{ 
                  display: 'block', 
                  marginBottom: '8px', 
                  fontWeight: '600', 
                  color: '#333' 
                }}>
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  autoFocus
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    fontSize: '16px',
                    transition: 'border-color 0.3s'
                  }}
                />
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <label style={{ fontWeight: '600', color: '#333' }}>
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    style={{ 
                      fontSize: '0.9em',
                      background: 'none',
                      border: 'none',
                      color: '#1e5a8e',
                      cursor: 'pointer',
                      textDecoration: 'underline'
                    }}
                    disabled={loading || !email}
                  >
                    Forgot Password?
                  </button>
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    fontSize: '16px',
                    transition: 'border-color 0.3s'
                  }}
                />
              </div>

              <button 
                type="submit" 
                className="btn btn-primary btn-block" 
                disabled={loading || !email || !password}
                style={{
                  width: '100%',
                  padding: '14px',
                  background: 'linear-gradient(135deg, #1e5a8e 0%, #2a7ab8 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'opacity 0.3s',
                  marginTop: '10px'
                }}
              >
                {loading ? (
                  <>
                    <span className="spinner" style={{ 
                      display: 'inline-block',
                      width: '16px',
                      height: '16px',
                      border: '2px solid rgba(255, 255, 255, 0.3)',
                      borderRadius: '50%',
                      borderTopColor: 'white',
                      animation: 'spin 1s ease-in-out infinite',
                      marginRight: '8px'
                    }}></span>
                    Signing in...
                  </>
                ) : 'Sign In with Password'}
              </button>

              <div className="login-security-note" style={{ 
                marginTop: '15px', 
                padding: '10px',
                background: '#f8fafc',
                borderRadius: '6px',
                fontSize: '0.9em',
                color: '#666',
                textAlign: 'center'
              }}>
                <p>
                  <strong>🔒 Two-Factor Authentication:</strong> After entering your password, 
                  you'll receive an OTP via email for additional security.
                </p>
              </div>
            </form>
          )}

          {/* OTP-only Login Form */}
          {step === 'login' && loginMethod === 'otp' && (
            <form onSubmit={handleRequestOTP} className="auth-form">
              <div className="form-group">
                <label style={{ 
                  display: 'block', 
                  marginBottom: '8px', 
                  fontWeight: '600', 
                  color: '#333' 
                }}>
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  autoFocus
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    fontSize: '16px',
                    transition: 'border-color 0.3s'
                  }}
                />
              </div>

              <button 
                type="submit" 
                className="btn btn-primary btn-block" 
                disabled={loading || !email}
                style={{
                  width: '100%',
                  padding: '14px',
                  background: 'linear-gradient(135deg, #1e5a8e 0%, #2a7ab8 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'opacity 0.3s',
                  marginTop: '10px'
                }}
              >
                {loading ? (
                  <>
                    <span className="spinner" style={{ 
                      display: 'inline-block',
                      width: '16px',
                      height: '16px',
                      border: '2px solid rgba(255, 255, 255, 0.3)',
                      borderRadius: '50%',
                      borderTopColor: 'white',
                      animation: 'spin 1s ease-in-out infinite',
                      marginRight: '8px'
                    }}></span>
                    Sending OTP...
                  </>
                ) : 'Send OTP to Email'}
              </button>

              <div className="login-method-info" style={{ marginTop: '15px', textAlign: 'center' }}>
                <p style={{ fontSize: '0.9em', color: '#666' }}>
                  We'll send a 6-digit verification code to your email address.
                </p>
              </div>
            </form>
          )}

          {/* OTP Verification Form - Different handlers based on flow */}
          {step === 'otp-verify' && (
            <form onSubmit={tempToken ? handleVerifyPasswordOTP : handleVerifyOTP} className="auth-form">
              <div className="otp-info" style={{ 
                textAlign: 'center', 
                marginBottom: '25px', 
                padding: '15px',
                background: '#f8fafc',
                borderRadius: '8px'
              }}>
                <h3 style={{ marginTop: 0, color: '#1e5a8e' }}>
                  {tempToken ? '🔐 Two-Factor Authentication' : '📧 Email Verification'}
                </h3>
                <p>Enter the 6-digit code sent to:</p>
                <strong style={{ color: '#1e5a8e', fontSize: '1.1em' }}>{email}</strong>
                <p style={{ fontSize: '0.9em', marginTop: '5px', color: '#666' }}>
                  <em>
                    {tempToken 
                      ? 'Enter the OTP to complete your secure login.' 
                      : 'Check spam folder if you don\'t see it.'}
                  </em>
                </p>
              </div>

              <div className="form-group">
                <label style={{ 
                  display: 'block', 
                  marginBottom: '8px', 
                  fontWeight: '600', 
                  color: '#333' 
                }}>
                  Verification Code
                </label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  maxLength="6"
                  required
                  autoFocus
                  style={{ 
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    fontSize: '1.2em',
                    textAlign: 'center', 
                    letterSpacing: '0.2em',
                    fontWeight: 'bold',
                    transition: 'border-color 0.3s'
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
                disabled={loading || (otp.length !== 6 && (!devOTP || devOTP.length !== 6))}
                style={{
                  width: '100%',
                  padding: '14px',
                  background: 'linear-gradient(135deg, #1e5a8e 0%, #2a7ab8 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'opacity 0.3s',
                  marginTop: '10px'
                }}
              >
                {loading ? (
                  <>
                    <span className="spinner" style={{ 
                      display: 'inline-block',
                      width: '16px',
                      height: '16px',
                      border: '2px solid rgba(255, 255, 255, 0.3)',
                      borderRadius: '50%',
                      borderTopColor: 'white',
                      animation: 'spin 1s ease-in-out infinite',
                      marginRight: '8px'
                    }}></span>
                    Verifying...
                  </>
                ) : tempToken ? 'Verify & Complete Login' : 'Verify & Sign In'}
              </button>

              <div className="otp-actions" style={{ marginTop: '1rem', textAlign: 'center' }}>
                <p style={{ fontSize: '0.9em', color: '#666', marginBottom: '0.5rem' }}>
                  Didn't receive the code?
                </p>
                <button 
                  type="button" 
                  onClick={handleResendOTP}
                  disabled={loading}
                  style={{ 
                    fontSize: '0.9em',
                    background: 'none',
                    border: 'none',
                    color: '#1e5a8e',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                    marginRight: '15px'
                  }}
                >
                  {loading ? 'Sending...' : 'Resend OTP'}
                </button>
                
                {process.env.NODE_ENV === 'development' && (
                  <button 
                    type="button" 
                    onClick={getDevOTP}
                    disabled={devOTPLoading}
                    style={{ 
                      fontSize: '0.9em',
                      background: 'none',
                      border: 'none',
                      color: '#1e5a8e',
                      cursor: 'pointer',
                      textDecoration: 'underline'
                    }}
                  >
                    {devOTPLoading ? 'Loading...' : 'Get OTP from Dev'}
                  </button>
                )}
              </div>

              <div className="auth-footer" style={{ marginTop: '20px' }}>
                <button 
                  type="button" 
                  className="btn-text btn-block" 
                  onClick={tempToken ? handleBackToPassword : resetFormState}
                  style={{ 
                    marginBottom: '10px',
                    width: '100%',
                    background: 'none',
                    border: 'none',
                    color: '#1e5a8e',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                    padding: '10px'
                  }}
                >
                  ← {tempToken ? 'Back to password entry' : 'Back to login options'}
                </button>
              </div>
            </form>
          )}

          {/* Footer */}
          {step === 'login' && (
            <div className="auth-footer" style={{ marginTop: '30px', textAlign: 'center' }}>
              <p style={{ color: '#666', fontSize: '0.95em' }}>
                Don't have an account?{' '}
                <Link to="/signup" style={{ 
                  color: '#1e5a8e', 
                  textDecoration: 'none',
                  fontWeight: '600'
                }}>
                  Sign Up
                </Link>
              </p>
            </div>
          )}
        </div>
      </div>
      
      {/* Development helper modal */}
      {process.env.NODE_ENV === 'development' && step === 'otp-verify' && (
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
      
      {/* Add CSS animation for spinner */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        
        .toggle-buttons {
          display: flex;
          gap: 10px;
          margin-bottom: 25px;
        }
        
        .toggle-btn {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 15px 10px;
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          background: white;
          color: #6b7280;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s;
        }
        
        .toggle-btn:hover {
          border-color: #d1d5db;
          background: #f9fafb;
        }
        
        .toggle-btn.active {
          border-color: #1e5a8e;
          background: #f0f7ff;
          color: #1e5a8e;
        }
        
        .toggle-icon {
          width: 24px;
          height: 24px;
          margin-bottom: 8px;
          stroke-width: 1.5;
        }
        
        @media (max-width: 576px) {
          .toggle-buttons {
            flex-direction: column;
          }
          
          .toggle-btn {
            flex-direction: row;
            justify-content: center;
            gap: 10px;
          }
          
          .toggle-icon {
            margin-bottom: 0;
          }
          
          .dev-helper-modal {
            max-width: calc(100% - 40px);
            left: 20px;
            right: 20px;
          }
        }
      `}</style>
    </div>
  );
}