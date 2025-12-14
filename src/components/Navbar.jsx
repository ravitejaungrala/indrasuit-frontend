import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import NotificationCenter from './NotificationCenter';
import '../styles/Navbar.css';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [deployMenuOpen, setDeployMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  
  const navbarRef = useRef(null);
  const deployDropdownRef = useRef(null);
  const profileDropdownRef = useRef(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Check if click is outside deploy dropdown
      if (deployDropdownRef.current && !deployDropdownRef.current.contains(event.target)) {
        setDeployMenuOpen(false);
      }
      
      // Check if click is outside profile dropdown
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
        setProfileMenuOpen(false);
      }

      // Close mobile menu when clicking outside navbar
      if (navbarRef.current && !navbarRef.current.contains(event.target) && mobileMenuOpen) {
        closeMobileMenu();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [mobileMenuOpen]);

  // Close dropdowns when route changes
  useEffect(() => {
    setDeployMenuOpen(false);
    setProfileMenuOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const getInitials = (email, name) => {
    if (name) {
      return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }
    return email ? email[0].toUpperCase() : 'U';
  };

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    setDeployMenuOpen(false);
    setProfileMenuOpen(false);
  };

  return (
    <nav className="navbar" ref={navbarRef}>
      <div className="navbar-container">
        <Link to="/dashboard" className="navbar-brand" onClick={closeMobileMenu}>
          <div className="navbar-logo">
            <svg viewBox="0 0 100 100" className="logo-svg">
              {/* Cloud */}
              <path d="M30 45 Q20 45 20 55 Q20 65 30 65 L70 65 Q80 65 80 55 Q80 45 70 45 Q70 35 60 35 Q50 25 40 35 Q30 35 30 45 Z" fill="#1e5a8e" />
              {/* Sun */}
              <circle cx="70" cy="55" r="15" fill="#f39c12" />
              <path d="M70 35 L70 30 M85 55 L90 55 M70 75 L70 80 M55 55 L50 55 M78 42 L82 38 M78 68 L82 72 M62 42 L58 38 M62 68 L58 72" stroke="#f39c12" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </div>
          <span className="navbar-title">RaDynamics</span>
        </Link>

        <button 
          className={`navbar-toggle ${mobileMenuOpen ? 'active' : ''}`}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <div className={`navbar-menu ${mobileMenuOpen ? 'active' : ''}`}>
          <div className="navbar-links">
            <Link 
              to="/dashboard" 
              className={`navbar-link ${isActive('/dashboard') ? 'active' : ''}`}
              onClick={closeMobileMenu}
            >
              <svg className="navbar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              <span>Dashboard</span>
            </Link>

            <Link 
              to="/aws-accounts" 
              className={`navbar-link ${isActive('/aws-accounts') ? 'active' : ''}`}
              onClick={closeMobileMenu}
            >
              <svg className="navbar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
              </svg>
              <span>AWS Accounts</span>
            </Link>

            <div className="navbar-dropdown" ref={deployDropdownRef}>
              <button 
                className={`navbar-link ${isActive('/deploy') ? 'active' : ''}`}
                onClick={() => setDeployMenuOpen(!deployMenuOpen)}
              >
                <svg className="navbar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <span>Deploy</span>
                <svg className="navbar-dropdown-icon" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
              <div className={`navbar-dropdown-menu ${deployMenuOpen ? 'active' : ''}`}>
                <Link to="/deploy/ec2" className="navbar-dropdown-item" onClick={closeMobileMenu}>
                  <svg className="navbar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
                  </svg>
                  EC2 Instance
                </Link>
                <Link to="/deploy/s3" className="navbar-dropdown-item" onClick={closeMobileMenu}>
                  <svg className="navbar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                  </svg>
                  S3 Bucket
                </Link>
                <Link to="/deploy/iam" className="navbar-dropdown-item" onClick={closeMobileMenu}>
                  <svg className="navbar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  IAM User
                </Link>
              </div>
            </div>

            <Link 
              to="/applications" 
              className={`navbar-link ${isActive('/applications') ? 'active' : ''}`}
              onClick={closeMobileMenu}
            >
              <svg className="navbar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              <span>Applications</span>
            </Link>

            <Link 
              to="/deployments" 
              className={`navbar-link ${isActive('/deployments') ? 'active' : ''}`}
              onClick={closeMobileMenu}
            >
              <svg className="navbar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <span>Deployments</span>
            </Link>

            <Link 
              to="/analytics" 
              className={`navbar-link ${isActive('/analytics') ? 'active' : ''}`}
              onClick={closeMobileMenu}
            >
              <svg className="navbar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <span>Analytics</span>
            </Link>

            <Link 
              to="/templates" 
              className={`navbar-link ${isActive('/templates') ? 'active' : ''}`}
              onClick={closeMobileMenu}
            >
              <svg className="navbar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
              </svg>
              <span>Templates</span>
            </Link>
          </div>

          <div className="navbar-profile-section">
            <NotificationCenter />
            <div className="navbar-dropdown profile-dropdown" ref={profileDropdownRef}>
              <button 
                className="navbar-profile-button"
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
              >
                {user?.profilePhoto ? (
                  <img src={user.profilePhoto} alt="Profile" className="navbar-profile-photo" />
                ) : (
                  <div className="navbar-profile-avatar">
                    {getInitials(user?.email, user?.name)}
                  </div>
                )}
                <svg className="navbar-dropdown-icon" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
              <div className={`navbar-dropdown-menu profile-menu ${profileMenuOpen ? 'active' : ''}`}>
                <div className="profile-menu-header">
                  <div className="profile-menu-info">
                    <p className="profile-menu-name">{user?.name || 'User'}</p>
                    <p className="profile-menu-email">{user?.email}</p>
                  </div>
                </div>
                <div className="profile-menu-divider"></div>
                <Link 
                  to="/profile" 
                  className="navbar-dropdown-item" 
                  onClick={() => { closeMobileMenu(); setProfileMenuOpen(false); }}
                >
                  <svg className="navbar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Edit Profile
                </Link>
                <button 
                  className="navbar-dropdown-item logout-item" 
                  onClick={() => { handleLogout(); setProfileMenuOpen(false); }}
                >
                  <svg className="navbar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
