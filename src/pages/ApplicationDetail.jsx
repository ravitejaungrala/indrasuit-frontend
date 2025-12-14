import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api'; // Import your centralized api instance
import Navbar from '../components/Navbar';
import '../styles/ApplicationDetail.css';

export default function ApplicationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    console.log('🔍 ApplicationDetail mounted, ID:', id);
    fetchApplication();
    
    // Fetch logs separately if needed
    if (id) {
      fetchLogs();
    }
  }, [id]);

  const fetchApplication = async () => {
    try {
      setLoading(true);
      setError('');
      
      console.log('📡 Fetching application details for ID:', id);
      
      // Using the centralized api instance
      const response = await api.get(`/applications/${id}`);
      
      console.log('✅ Application details received:', response.data);
      setApplication(response.data);
    } catch (error) {
      console.error('❌ Error fetching application:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      
      if (error.response?.status === 401) {
        setError('Session expired. Please login again.');
        setTimeout(() => navigate('/login'), 2000);
      } else if (error.response?.status === 404) {
        setError('Application not found');
      } else if (error.isNetworkError) {
        setError('Network error. Please check your connection and ensure the backend server is running.');
      } else {
        setError(error.response?.data?.error || 'Failed to load application');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchLogs = async () => {
    try {
      // Optional: Fetch separate logs if your API supports it
      const response = await api.get(`/applications/${id}/logs`);
      if (response.data && Array.isArray(response.data.logs)) {
        setLogs(response.data.logs);
      }
    } catch (error) {
      console.log('Logs not available or error fetching logs:', error);
      // This is optional, don't show error for logs
    }
  };

  const handleAction = async (action, appId) => {
    setActionLoading(true);
    try {
      console.log(`🎬 Performing action: ${action} on app ${appId}`);
      
      // Using the centralized api instance
      const response = await api.post(`/applications/${appId}/${action}`, {});
      
      console.log(`✅ ${action} action successful:`, response.data);
      
      // Refresh application data
      await fetchApplication();
      
      alert(`Application ${action} initiated successfully!`);
    } catch (error) {
      console.error(`❌ Error performing ${action}:`, error);
      console.error('Error response:', error.response?.data);
      
      let errorMessage = error.response?.data?.error || `Failed to ${action} application`;
      if (error.isNetworkError) {
        errorMessage = 'Network error. Please check your connection.';
      }
      
      alert(errorMessage);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (appId) => {
    if (!window.confirm('Are you sure you want to delete this application? This action cannot be undone.')) {
      return;
    }
    
    setActionLoading(true);
    try {
      console.log('🗑️  Deleting application:', appId);
      
      // Using the centralized api instance
      await api.delete(`/applications/${appId}`);
      
      console.log('✅ Application deleted successfully');
      alert('Application deleted successfully');
      navigate('/applications');
    } catch (error) {
      console.error('❌ Error deleting application:', error);
      
      let errorMessage = error.response?.data?.error || 'Failed to delete application';
      if (error.isNetworkError) {
        errorMessage = 'Network error. Please check your connection.';
      }
      
      alert(errorMessage);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRestart = async (appId) => {
    setActionLoading(true);
    try {
      console.log('🔁 Restarting application:', appId);
      
      const response = await api.post(`/applications/${appId}/restart`, {});
      
      console.log('✅ Restart action successful:', response.data);
      await fetchApplication();
      alert('Application restart initiated successfully!');
    } catch (error) {
      console.error('❌ Error restarting application:', error);
      alert(error.response?.data?.error || 'Failed to restart application');
    } finally {
      setActionLoading(false);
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
      running: 'Application is running and accessible',
      stopped: 'Application is stopped',
      pending: 'Application is being set up',
      building: 'Building application container',
      deploying: 'Deploying to AWS',
      failed: 'Deployment failed',
      error: 'Application encountered an error'
    };
    return descriptions[status] || 'Unknown status';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="app-detail-page">
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading application details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Navbar />
        <div className="app-detail-page">
          <div className="error-container">
            <div className="error-icon">❌</div>
            <h3>Error Loading Application</h3>
            <p className="error-message">{error}</p>
            <button onClick={() => navigate('/applications')} className="btn-back">
              ← Back to Applications
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!application) {
    return (
      <div>
        <Navbar />
        <div className="app-detail-page">
          <div className="error-container">
            <div className="error-icon">🔍</div>
            <h3>Application Not Found</h3>
            <p>The requested application could not be found.</p>
            <button onClick={() => navigate('/applications')} className="btn-back">
              ← Back to Applications
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="app-detail-page">
        <div className="app-detail-container">
          {/* Header */}
          <div className="detail-header">
            <button onClick={() => navigate('/applications')} className="btn-back">
              ← Back to Applications
            </button>
            <div className="header-content">
              <div className="app-icon-large">
                {application.deploymentMethod === 'github' ? '🌐' : '🐳'}
              </div>
              <div className="app-header-info">
                <h1 className="app-title">{application.name}</h1>
                <div className="app-status-container">
                  <div 
                    className="app-status-badge" 
                    style={{ 
                      backgroundColor: `${getStatusColor(application.status)}15`,
                      borderColor: getStatusColor(application.status),
                      color: getStatusColor(application.status)
                    }}
                  >
                    <span className="status-dot">{getStatusIcon(application.status)}</span>
                    {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                  </div>
                  <span className="status-description">{getStatusDescription(application.status)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* URL Section */}
          {application.url && (
            <div className="detail-section">
              <h3><span className="section-icon">🌐</span> Application URL</h3>
              <a 
                href={application.url.startsWith('http') ? application.url : `http://${application.url}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="app-url-link"
              >
                {application.url}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            </div>
          )}

          {/* Quick Stats */}
          <div className="quick-stats">
            <div className="stat-item">
              <div className="stat-label">Deployment Method</div>
              <div className="stat-value">
                <span className="method-badge">
                  {application.deploymentMethod?.toUpperCase() || 'N/A'}
                </span>
              </div>
            </div>
            <div className="stat-item">
              <div className="stat-label">Target</div>
              <div className="stat-value">
                <span className="target-badge">
                  {application.deploymentTarget?.toUpperCase() || 'N/A'}
                </span>
              </div>
            </div>
            <div className="stat-item">
              <div className="stat-label">Last Deployed</div>
              <div className="stat-value">{formatDate(application.lastDeployedAt)}</div>
            </div>
            <div className="stat-item">
              <div className="stat-label">Created</div>
              <div className="stat-value">{formatDate(application.createdAt)}</div>
            </div>
          </div>

          {/* Configuration Section */}
          <div className="detail-section">
            <h3><span className="section-icon">⚙️</span> Configuration</h3>
            <div className="config-grid">
              <div className="config-item">
                <span className="config-label">Deployment Method:</span>
                <span className="config-value">{application.deploymentMethod?.toUpperCase() || 'N/A'}</span>
              </div>
              <div className="config-item">
                <span className="config-label">Deployment Target:</span>
                <span className="config-value">{application.deploymentTarget?.toUpperCase() || 'N/A'}</span>
              </div>
              
              {application.deploymentMethod === 'github' && application.github && (
                <>
                  <div className="config-item">
                    <span className="config-label">Repository:</span>
                    <span className="config-value">
                      <a 
                        href={application.github.repoUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="github-link"
                      >
                        {application.github.repoUrl}
                      </a>
                    </span>
                  </div>
                  <div className="config-item">
                    <span className="config-label">Branch:</span>
                    <span className="config-value">{application.github.branch || 'main'}</span>
                  </div>
                  <div className="config-item">
                    <span className="config-label">App Type:</span>
                    <span className="config-value">{application.github.appType || 'N/A'}</span>
                  </div>
                </>
              )}
              
              {application.deploymentMethod === 'docker' && application.docker && (
                <>
                  <div className="config-item">
                    <span className="config-label">Docker Image:</span>
                    <span className="config-value">{application.docker.image || 'N/A'}</span>
                  </div>
                  <div className="config-item">
                    <span className="config-label">Tag:</span>
                    <span className="config-value">{application.docker.tag || 'latest'}</span>
                  </div>
                </>
              )}
              
              {application.runtime && (
                <>
                  <div className="config-item">
                    <span className="config-label">Port:</span>
                    <span className="config-value">{application.runtime.port || 'N/A'}</span>
                  </div>
                  <div className="config-item">
                    <span className="config-label">CPU:</span>
                    <span className="config-value">{application.runtime.cpu || 'N/A'}</span>
                  </div>
                  <div className="config-item">
                    <span className="config-label">Memory:</span>
                    <span className="config-value">{application.runtime.memory || 'N/A'} MB</span>
                  </div>
                </>
              )}
              
              {application.aws && (
                <div className="config-item">
                  <span className="config-label">Region:</span>
                  <span className="config-value">{application.aws.region || 'us-east-1'}</span>
                </div>
              )}
            </div>
          </div>

          {/* AWS Resources Section */}
          {application.aws && (
            <div className="detail-section">
              <h3><span className="section-icon">☁️</span> AWS Resources</h3>
              <div className="config-grid">
                {application.aws.ecrRepository && (
                  <div className="config-item">
                    <span className="config-label">ECR Repository:</span>
                    <span className="config-value">{application.aws.ecrRepository}</span>
                  </div>
                )}
                {application.aws.ecsCluster && (
                  <div className="config-item">
                    <span className="config-label">ECS Cluster:</span>
                    <span className="config-value">{application.aws.ecsCluster}</span>
                  </div>
                )}
                {application.aws.taskDefinition && (
                  <div className="config-item">
                    <span className="config-label">Task Definition:</span>
                    <span className="config-value">{application.aws.taskDefinition}</span>
                  </div>
                )}
                {application.aws.loadBalancer && (
                  <div className="config-item">
                    <span className="config-label">Load Balancer:</span>
                    <span className="config-value">{application.aws.loadBalancer}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Deployment Logs Section */}
          {(logs.length > 0 || application.deploymentLogs?.length > 0) && (
            <div className="detail-section">
              <div className="section-header">
                <h3><span className="section-icon">📋</span> Recent Logs</h3>
                <button 
                  className="btn-refresh-logs" 
                  onClick={fetchLogs}
                  disabled={actionLoading}
                >
                  Refresh Logs
                </button>
              </div>
              <div className="logs-container">
                {(logs.length > 0 ? logs : application.deploymentLogs).map((log, index) => (
                  <div key={index} className="log-entry">
                    <span className="log-timestamp">
                      {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className="log-content">{log}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Error Message */}
          {application.errorMessage && (
            <div className="detail-section">
              <h3><span className="section-icon">❌</span> Error Details</h3>
              <div className="error-box">
                <pre>{application.errorMessage}</pre>
              </div>
            </div>
          )}

          {/* Actions Section */}
          <div className="detail-actions">
            <div className="actions-header">
              <h3>Application Actions</h3>
              <p className="actions-subtitle">Manage your application deployment</p>
            </div>
            
            <div className="action-buttons">
              {application.status === 'running' && (
                <>
                  <button 
                    className="btn-action btn-stop"
                    onClick={() => handleAction('stop', application._id)}
                    disabled={actionLoading}
                  >
                    <span className="action-icon">⏹️</span>
                    {actionLoading ? 'Processing...' : 'Stop Application'}
                  </button>
                  <button 
                    className="btn-action btn-restart"
                    onClick={() => handleRestart(application._id)}
                    disabled={actionLoading}
                  >
                    <span className="action-icon">🔁</span>
                    {actionLoading ? 'Processing...' : 'Restart'}
                  </button>
                </>
              )}
              
              {application.status === 'stopped' && (
                <button 
                  className="btn-action btn-start"
                  onClick={() => handleAction('start', application._id)}
                  disabled={actionLoading}
                >
                  <span className="action-icon">▶️</span>
                  {actionLoading ? 'Processing...' : 'Start Application'}
                </button>
              )}
              
              <button 
                className="btn-action btn-redeploy"
                onClick={() => handleAction('deploy', application._id)}
                disabled={actionLoading || application.status === 'deploying' || application.status === 'building'}
              >
                <span className="action-icon">🚀</span>
                {actionLoading ? 'Processing...' : 'Redeploy'}
              </button>
              
              <button 
                className="btn-action btn-delete"
                onClick={() => handleDelete(application._id)}
                disabled={actionLoading}
              >
                <span className="action-icon">🗑️</span>
                {actionLoading ? 'Processing...' : 'Delete Application'}
              </button>
            </div>
          </div>

          {/* Metadata */}
          <div className="detail-metadata">
            <div className="metadata-item">
              <span className="metadata-label">Application ID:</span>
              <span className="metadata-value">{application._id}</span>
            </div>
            <div className="metadata-item">
              <span className="metadata-label">Created:</span>
              <span className="metadata-value">{formatDate(application.createdAt)}</span>
            </div>
            <div className="metadata-item">
              <span className="metadata-label">Last Updated:</span>
              <span className="metadata-value">{formatDate(application.updatedAt)}</span>
            </div>
            {application.lastDeployedAt && (
              <div className="metadata-item">
                <span className="metadata-label">Last Deployed:</span>
                <span className="metadata-value">{formatDate(application.lastDeployedAt)}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}