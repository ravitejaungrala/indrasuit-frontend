import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../contexts/ToastContext';
import Navbar from '../components/Navbar';
import api from '../utils/api';
import '../styles/DeploymentModal.css';

export default function Deployments() {
  const navigate = useNavigate();
  const toast = useToast();
  const [deployments, setDeployments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDeployment, setSelectedDeployment] = useState(null);
  const [activeSection, setActiveSection] = useState('status');
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    fetchDeployments();
    // Auto-sync with AWS on page load
    autoSyncWithAWS();
  }, [navigate]);

  const autoSyncWithAWS = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      const { data } = await api.get(`/sync/auto-sync/${user.id}`);
      
      if (data.deletedExternally > 0) {
        toast.info(`🔄 ${data.deletedExternally} resource(s) deleted in AWS Console`, 5000);
        // Refresh deployments to show updated status
        setTimeout(() => fetchDeployments(), 1000);
      }
    } catch (err) {
      // Silent fail - don't show error for auto-sync
      console.log('Auto-sync skipped:', err.message);
    }
  };

  const fetchDeployments = async () => {
    try {
      // Try to load from cache first for instant display
      const cached = sessionStorage.getItem('deployments-cache');
      if (cached) {
        setDeployments(JSON.parse(cached));
        setLoading(false);
      }

      // Fetch fresh data from API
      const { data } = await api.get('/deploy/list/all');
      const deploymentsList = data.deployments || [];
      setDeployments(deploymentsList);
      
      // Save to cache for next time
      sessionStorage.setItem('deployments-cache', JSON.stringify(deploymentsList));
    } catch (err) {
      console.error('Failed to fetch deployments:', err);
      // Only show error if we don't have cached data
      if (!sessionStorage.getItem('deployments-cache')) {
        toast.error('Unable to load deployments. Please check your connection.');
      }
      // Keep showing cached data even on error
    } finally {
      setLoading(false);
    }
  };

  const viewDetails = async (id) => {
    try {
      const { data } = await api.get(`/deploy/${id}/status`);
      setSelectedDeployment(data.deployment);
      setActiveSection('status'); // Reset to status section when opening modal
      toast.info('📋 Viewing deployment details', 2000);
    } catch (err) {
      console.error('Failed to fetch deployment details');
      toast.error('❌ Failed to load deployment details');
    }
  };

  const deleteDeployment = async (id) => {
    if (!confirm('Are you sure you want to delete this deployment record? (This will NOT destroy AWS resources)')) return;

    try {
      await api.delete(`/deploy/${id}`);
      toast.success('🗑️ Deployment record deleted successfully');
      fetchDeployments();
    } catch (err) {
      console.error('Failed to delete deployment');
      toast.error('❌ Failed to delete deployment record');
    }
  };

  const syncWithAWS = async () => {
    setSyncing(true);
    setSyncMessage('');
    toast.info('🔄 Syncing with AWS...', 3000);
    
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      const { data } = await api.post('/sync/all', { userId: user.id });
      
      const message = `Synced ${data.totalChecked} deployments. ${data.deletedExternally} deleted from AWS Console.`;
      setSyncMessage(`✅ ${message}`);
      toast.success(`✅ ${message}`, 6000);
      fetchDeployments();
    } catch (err) {
      setSyncMessage('❌ Failed to sync with AWS');
      toast.error('❌ Failed to sync with AWS');
    } finally {
      setSyncing(false);
    }
  };

  const syncSingleDeployment = async (id) => {
    toast.info('🔄 Syncing deployment...', 3000);
    try {
      const { data } = await api.post(`/sync/deployment/${id}`);
      setSyncMessage(data.message);
      toast.success('✅ Deployment synced successfully');
      fetchDeployments();
    } catch (err) {
      setSyncMessage('❌ Failed to sync deployment');
      toast.error('❌ Failed to sync deployment');
    }
  };

  const destroyDeployment = async (id) => {
    if (!confirm('⚠️ WARNING: This will DESTROY the AWS resources using Terraform! Are you sure?')) return;

    toast.warning('🔥 Initiating resource destruction...', 4000);
    try {
      const { data } = await api.post(`/deploy/${id}/destroy`);
      toast.success('🔥 Destroy initiated! Check status in a moment.', 6000);
      fetchDeployments();
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Unknown error';
      toast.error(`❌ Failed to destroy: ${errorMsg}`, 6000);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'badge-success';
      case 'pending':
        return 'badge-warning';
      case 'failed':
        return 'badge-error';
      case 'destroying':
        return 'badge-warning';
      case 'destroyed':
        return 'badge-error';
      case 'destroy_failed':
        return 'badge-error';
      case 'deleted_externally':
        return 'badge-info'; // Different color for external deletion
      default:
        return 'badge-warning';
    }
  };

  if (loading) {
    return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading...</div>;
  }

  return (
    <div>
      <Navbar />

      <div className="container" style={{ paddingTop: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0 }}>Deployment History</h1>
          <button
            onClick={syncWithAWS}
            disabled={syncing}
            className="btn btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <svg style={{ width: '20px', height: '20px' }} viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            {syncing ? 'Syncing...' : 'Sync with AWS'}
          </button>
        </div>

        {syncMessage && (
          <div style={{ 
            padding: '1rem', 
            marginBottom: '1rem', 
            borderRadius: '0.5rem',
            background: syncMessage.includes('✅') ? '#d1fae5' : '#fee2e2',
            color: syncMessage.includes('✅') ? '#065f46' : '#991b1b',
            border: `1px solid ${syncMessage.includes('✅') ? '#6ee7b7' : '#fca5a5'}`
          }}>
            {syncMessage}
          </div>
        )}

        <table className="table">
          <thead>
            <tr>
              <th>Resource</th>
              <th>Type</th>
              <th>Status</th>
              <th>Deleted By</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {deployments.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', color: '#6b7280' }}>
                  No deployments yet
                </td>
              </tr>
            ) : (
              deployments.map((deployment) => (
                <tr key={deployment._id}>
                  <td style={{ fontWeight: '500' }}>{deployment.resourceName}</td>
                  <td style={{ textTransform: 'uppercase', fontSize: '0.875rem' }}>{deployment.resourceType}</td>
                  <td>
                    <span className={`badge ${getStatusColor(deployment.status)}`}>
                      {deployment.status === 'deleted_externally' ? 'Deleted Externally' : deployment.status}
                    </span>
                  </td>
                  <td>
                    {deployment.deletedBy ? (
                      <span style={{ 
                        fontSize: '0.875rem',
                        padding: '0.25rem 0.5rem',
                        borderRadius: '0.25rem',
                        background: deployment.deletedBy === 'ui' ? '#dbeafe' : '#fef3c7',
                        color: deployment.deletedBy === 'ui' ? '#1e40af' : '#92400e',
                        fontWeight: '500'
                      }}>
                        {deployment.deletedBy === 'ui' ? '🖥️ RaDynamics UI' : '☁️ AWS Console'}
                      </span>
                    ) : (
                      <span style={{ color: '#9ca3af', fontSize: '0.875rem' }}>-</span>
                    )}
                  </td>
                  <td style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                    {new Date(deployment.createdAt).toLocaleString()}
                  </td>
                  <td>
                    <button
                      onClick={() => viewDetails(deployment._id)}
                      style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', marginRight: '1rem' }}
                    >
                      View
                    </button>
                    {deployment.status === 'completed' && (
                      <>
                        <button
                          onClick={() => syncSingleDeployment(deployment._id)}
                          style={{ background: 'none', border: 'none', color: '#10b981', cursor: 'pointer', marginRight: '1rem' }}
                          title="Check if resource still exists in AWS"
                        >
                          🔄 Sync
                        </button>
                        <button
                          onClick={() => destroyDeployment(deployment._id)}
                          style={{ background: 'none', border: 'none', color: '#f59e0b', cursor: 'pointer', marginRight: '1rem', fontWeight: 'bold' }}
                        >
                          🔥 Destroy
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => deleteDeployment(deployment._id)}
                      style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}
                    >
                      Delete Record
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {selectedDeployment && (
          <div className="modal-overlay" onClick={() => setSelectedDeployment(null)}>
            <div className="modal-container" onClick={(e) => e.stopPropagation()}>
              {/* Modal Header */}
              <div className="modal-header-new">
                <div className="modal-title-section">
                  <div className="modal-icon">
                    {selectedDeployment.resourceType === 's3' && (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                      </svg>
                    )}
                    {selectedDeployment.resourceType === 'ec2' && (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
                      </svg>
                    )}
                    {selectedDeployment.resourceType === 'iam' && (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    )}
                  </div>
                  <div>
                    <h2 className="modal-title">{selectedDeployment.resourceName}</h2>
                    <p className="modal-subtitle">
                      {selectedDeployment.resourceType.toUpperCase()} Deployment
                    </p>
                  </div>
                </div>
                <button onClick={() => setSelectedDeployment(null)} className="modal-close-btn">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Modal Body */}
              <div className="modal-body-new">
                {/* Sidebar Navigation */}
                <div className="modal-sidebar">
                  <div 
                    className={`sidebar-section ${activeSection === 'status' ? 'active' : ''}`}
                    onClick={() => setActiveSection('status')}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Status Information</span>
                  </div>

                  <div 
                    className={`sidebar-section ${activeSection === 'configuration' ? 'active' : ''}`}
                    onClick={() => setActiveSection('configuration')}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span>Configuration</span>
                  </div>

                  {selectedDeployment.terraformOutput && (
                    <div 
                      className={`sidebar-section ${activeSection === 'terraform' ? 'active' : ''}`}
                      onClick={() => setActiveSection('terraform')}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <span>Terraform Output</span>
                    </div>
                  )}

                  {selectedDeployment.errorLog && (
                    <div 
                      className={`sidebar-section ${activeSection === 'error' ? 'active' : ''}`}
                      onClick={() => setActiveSection('error')}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>Error Log</span>
                    </div>
                  )}
                </div>

                {/* Content Area */}
                <div className="modal-content-area">
                  {/* Status Section */}
                  {activeSection === 'status' && (
                    <div>
                      <h3 className="section-content-title">Status Information</h3>
                      <div className="detail-card">
                        <div className="detail-grid">
                          <div className="detail-item">
                            <span className="detail-label">Current Status</span>
                            <span className={`badge ${getStatusColor(selectedDeployment.status)}`}>
                              {selectedDeployment.status === 'deleted_externally' ? 'Deleted Externally' : selectedDeployment.status}
                            </span>
                          </div>
                          {selectedDeployment.deletedBy && (
                            <div className="detail-item">
                              <span className="detail-label">Deleted By</span>
                              <span className="detail-value">
                                {selectedDeployment.deletedBy === 'ui' ? '🖥️ RaDynamics UI' : '☁️ AWS Console'}
                              </span>
                            </div>
                          )}
                          <div className="detail-item">
                            <span className="detail-label">Created At</span>
                            <span className="detail-value">
                              {new Date(selectedDeployment.createdAt).toLocaleString()}
                            </span>
                          </div>
                          {selectedDeployment.lastSyncedAt && (
                            <div className="detail-item">
                              <span className="detail-label">Last Synced</span>
                              <span className="detail-value">
                                {new Date(selectedDeployment.lastSyncedAt).toLocaleString()}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Configuration Section */}
                  {activeSection === 'configuration' && (
                    <div>
                      <h3 className="section-content-title">Configuration</h3>
                      <div className="detail-card">
                        <div className="config-display">
                          <pre className="config-pre">{JSON.stringify(selectedDeployment.config, null, 2)}</pre>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Terraform Output Section */}
                  {activeSection === 'terraform' && selectedDeployment.terraformOutput && (
                    <div>
                      <h3 className="section-content-title">Terraform Output</h3>
                      <div className="detail-card">
                        <div className="output-display">
                          <pre className="output-pre">{selectedDeployment.terraformOutput}</pre>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Error Log Section */}
                  {activeSection === 'error' && selectedDeployment.errorLog && (
                    <div>
                      <h3 className="section-content-title">Error Log</h3>
                      <div className="detail-card error-card">
                        <div className="error-display">
                          <pre className="error-pre">{selectedDeployment.errorLog}</pre>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="modal-footer-new">
                <div className="modal-footer-actions">
                  {selectedDeployment.status === 'completed' && (
                    <>
                      <button 
                        onClick={() => {
                          syncSingleDeployment(selectedDeployment._id);
                        }}
                        className="btn btn-success"
                        style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                      >
                        <svg style={{ width: '18px', height: '18px' }} viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Sync with AWS
                      </button>
                      <button 
                        onClick={() => {
                          if (confirm('⚠️ WARNING: This will DESTROY the AWS resources! Are you sure?')) {
                            destroyDeployment(selectedDeployment._id);
                            setSelectedDeployment(null);
                          }
                        }}
                        className="btn btn-warning"
                        style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                      >
                        <svg style={{ width: '18px', height: '18px' }} viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Destroy Resources
                      </button>
                    </>
                  )}
                  <button 
                    onClick={() => {
                      if (confirm('Delete this deployment record? (This will NOT destroy AWS resources)')) {
                        deleteDeployment(selectedDeployment._id);
                        setSelectedDeployment(null);
                      }
                    }}
                    className="btn btn-danger"
                    style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                  >
                    <svg style={{ width: '18px', height: '18px' }} viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Delete Record
                  </button>
                </div>
                <button onClick={() => setSelectedDeployment(null)} className="btn btn-outline">
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
