import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api'; // Import your centralized api instance
import Navbar from '../components/Navbar';
import '../styles/Applications.css';

export default function Applications() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [renderError, setRenderError] = useState(null);
  const [actionLoading, setActionLoading] = useState({});

  useEffect(() => {
    try {
      fetchApplications();
    } catch (err) {
      console.error('Error in useEffect:', err);
      setRenderError(err.message);
      setLoading(false);
    }
  }, []);

  const fetchApplications = async () => {
    try {
      console.log('📡 Fetching applications...');
      
      // Using the centralized api instance
      const response = await api.get('/applications');
      
      console.log('✅ Applications response:', response.data);
      setApplications(Array.isArray(response.data) ? response.data : []);
      setError('');
    } catch (error) {
      console.error('❌ Error fetching applications:', error);
      
      if (error.response?.status === 401) {
        setError('Session expired. Please login again.');
        setTimeout(() => navigate('/login'), 2000);
      } else if (error.isNetworkError) {
        setError('Network error. Please check your connection and ensure the backend server is running.');
      } else {
        setError(error.response?.data?.error || 'Failed to load applications. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (appId, action) => {
    setActionLoading(prev => ({ ...prev, [appId]: action }));
    
    try {
      console.log(`🎬 Performing ${action} on app ${appId}`);
      
      // Using the centralized api instance
      await api.post(`/applications/${appId}/${action}`, {});
      
      console.log(`✅ ${action} action successful`);
      
      // Refresh applications list
      await fetchApplications();
      
      alert(`Application ${action} initiated successfully!`);
    } catch (error) {
      console.error(`❌ Error ${action} application:`, error);
      
      let errorMessage = error.response?.data?.error || `Failed to ${action} application`;
      if (error.isNetworkError) {
        errorMessage = 'Network error. Please check your connection.';
      }
      
      alert(errorMessage);
    } finally {
      setActionLoading(prev => ({ ...prev, [appId]: null }));
    }
  };

  const handleDelete = async (appId) => {
    if (!window.confirm('Are you sure you want to delete this application? This action cannot be undone.')) return;
    
    setActionLoading(prev => ({ ...prev, [appId]: 'delete' }));
    
    try {
      console.log('🗑️  Deleting application:', appId);
      
      // Using the centralized api instance
      await api.delete(`/applications/${appId}`);
      
      console.log('✅ Application deleted successfully');
      alert('Application deleted successfully');
      
      // Refresh applications list
      await fetchApplications();
    } catch (error) {
      console.error('❌ Error deleting application:', error);
      
      let errorMessage = error.response?.data?.error || 'Failed to delete application';
      if (error.isNetworkError) {
        errorMessage = 'Network error. Please check your connection.';
      }
      
      alert(errorMessage);
    } finally {
      setActionLoading(prev => ({ ...prev, [appId]: null }));
    }
  };

  const handleRestart = async (appId) => {
    setActionLoading(prev => ({ ...prev, [appId]: 'restart' }));
    
    try {
      console.log(`🔁 Restarting app ${appId}`);
      
      await api.post(`/applications/${appId}/restart`, {});
      
      console.log(`✅ Restart action successful`);
      await fetchApplications();
      alert('Application restart initiated successfully!');
    } catch (error) {
      console.error('❌ Error restarting application:', error);
      alert(error.response?.data?.error || 'Failed to restart application');
    } finally {
      setActionLoading(prev => ({ ...prev, [appId]: null }));
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      running: '#10b981',
      stopped: '#6b7280',
      pending: '#f59e0b',
      building: '#3b82f6',
      deploying: '#8b5cf6',
      failed: '#ef4444',
      error: '#ef4444'
    };
    return colors[status] || '#6b7280';
  };

  const getStatusIcon = (status) => {
    const icons = {
      running: '▶️',
      stopped: '⏹️',
      pending: '⏳',
      building: '🔨',
      deploying: '🚀',
      failed: '❌',
      error: '⚠️'
    };
    return icons[status] || '❓';
  };

  const getStatusDescription = (status) => {
    const descriptions = {
      running: 'Running and accessible',
      stopped: 'Stopped',
      pending: 'Setting up',
      building: 'Building container',
      deploying: 'Deploying to AWS',
      failed: 'Deployment failed',
      error: 'Encountered an error'
    };
    return descriptions[status] || 'Unknown status';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const getMethodIcon = (method) => {
    return method === 'github' ? '🌐' : '🐳';
  };

  const getMethodLabel = (method) => {
    return method === 'github' ? 'GitHub' : 'Docker';
  };

  if (renderError) {
    return (
      <div>
        <Navbar />
        <div className="applications-page">
          <div className="error-container">
            <div className="error-icon">⚠️</div>
            <h2>Error Loading Page</h2>
            <p className="error-message">{renderError}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="btn-primary"
            >
              Reload Page
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="applications-page">
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading applications...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="applications-page">
        <div className="applications-container">
          {/* Header */}
          <div className="applications-header">
            <div className="header-content">
              <h1 className="applications-title">📱 My Applications</h1>
              <p className="applications-subtitle">
                Manage your deployed applications in one place
              </p>
              <div className="applications-stats">
                <span className="stat-item">
                  <span className="stat-count">{applications.length}</span>
                  <span className="stat-label">Total Applications</span>
                </span>
                <span className="stat-item">
                  <span className="stat-count">
                    {applications.filter(app => app.status === 'running').length}
                  </span>
                  <span className="stat-label">Running</span>
                </span>
              </div>
            </div>
            <div className="header-actions">
              <button 
                className="btn-refresh"
                onClick={fetchApplications}
                disabled={loading}
                title="Refresh applications"
              >
                ↻
              </button>
              <button 
                className="btn-new-app"
                onClick={() => navigate('/deploy-application')}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Deploy New Application
              </button>
            </div>
          </div>

          {error && (
            <div className="error-banner">
              <span className="error-icon">⚠️</span>
              <span>{error}</span>
              <button 
                onClick={fetchApplications} 
                className="btn-retry"
              >
                Retry
              </button>
            </div>
          )}

          {/* Applications List */}
          {applications.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🚀</div>
              <h3>No Applications Yet</h3>
              <p>Deploy your first application from GitHub or Docker to get started</p>
              <div className="empty-actions">
                <button 
                  className="btn-primary"
                  onClick={() => navigate('/deploy-application')}
                >
                  Deploy First Application
                </button>
                <button 
                  className="btn-secondary"
                  onClick={() => navigate('/tutorial')}
                >
                  View Tutorial
                </button>
              </div>
            </div>
          ) : (
            <div className="applications-grid">
              {applications.map((app) => {
                const isLoading = actionLoading[app._id];
                
                return (
                  <div key={app._id} className="app-card">
                    <div className="app-card-header">
                      <div className="app-icon">
                        {getMethodIcon(app.deploymentMethod)}
                      </div>
                      <div 
                        className="app-status-badge" 
                        style={{ 
                          backgroundColor: `${getStatusColor(app.status)}15`,
                          borderColor: getStatusColor(app.status),
                          color: getStatusColor(app.status)
                        }}
                      >
                        <span className="status-dot">{getStatusIcon(app.status)}</span>
                        {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                      </div>
                    </div>

                    <h3 className="app-name">{app.name}</h3>
                    
                    <div className="app-description">
                      <span className="method-badge">
                        {getMethodIcon(app.deploymentMethod)} {getMethodLabel(app.deploymentMethod)}
                      </span>
                      <span className="status-description">
                        {getStatusDescription(app.status)}
                      </span>
                    </div>
                    
                    {app.url && (
                      <a 
                        href={app.url.startsWith('http') ? app.url : `http://${app.url}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="app-url"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                        {app.url}
                      </a>
                    )}

                    <div className="app-details">
                      {app.deploymentMethod === 'github' ? (
                        <div className="app-detail">
                          <span className="detail-label">Repository:</span>
                          <span className="detail-value">
                            {app.github?.repoUrl?.split('/').slice(-2).join('/') || 'N/A'}
                          </span>
                        </div>
                      ) : (
                        <div className="app-detail">
                          <span className="detail-label">Image:</span>
                          <span className="detail-value">
                            {app.docker?.image || 'N/A'}:{app.docker?.tag || 'latest'}
                          </span>
                        </div>
                      )}
                      <div className="app-detail">
                        <span className="detail-label">Region:</span>
                        <span className="detail-value">{app.aws?.region || 'us-east-1'}</span>
                      </div>
                      <div className="app-detail">
                        <span className="detail-label">Last Deployed:</span>
                        <span className="detail-value">{formatDate(app.lastDeployedAt)}</span>
                      </div>
                    </div>

                    <div className="app-actions">
                      <button 
                        className="btn-action btn-view"
                        onClick={() => navigate(`/applications/${app._id}`)}
                        title="View application details"
                      >
                        <span className="action-icon">👁️</span>
                        View
                      </button>
                      
                      {app.status === 'running' && (
                        <>
                          <button 
                            className="btn-action btn-stop"
                            onClick={() => handleAction(app._id, 'stop')}
                            disabled={isLoading}
                            title="Stop application"
                          >
                            <span className="action-icon">⏹️</span>
                            {isLoading === 'stop' ? '...' : 'Stop'}
                          </button>
                          <button 
                            className="btn-action btn-restart"
                            onClick={() => handleRestart(app._id)}
                            disabled={isLoading}
                            title="Restart application"
                          >
                            <span className="action-icon">🔁</span>
                            {isLoading === 'restart' ? '...' : 'Restart'}
                          </button>
                        </>
                      )}
                      
                      {app.status === 'stopped' && (
                        <button 
                          className="btn-action btn-start"
                          onClick={() => handleAction(app._id, 'start')}
                          disabled={isLoading}
                          title="Start application"
                        >
                          <span className="action-icon">▶️</span>
                          {isLoading === 'start' ? '...' : 'Start'}
                        </button>
                      )}
                      
                      <button 
                        className="btn-action btn-redeploy"
                        onClick={() => handleAction(app._id, 'deploy')}
                        disabled={isLoading || app.status === 'deploying' || app.status === 'building'}
                        title="Redeploy application"
                      >
                        <span className="action-icon">🚀</span>
                        {isLoading === 'deploy' ? '...' : 'Redeploy'}
                      </button>
                      
                      <button 
                        className="btn-action btn-delete"
                        onClick={() => handleDelete(app._id)}
                        disabled={isLoading}
                        title="Delete application"
                      >
                        <span className="action-icon">🗑️</span>
                        {isLoading === 'delete' ? '...' : 'Delete'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}