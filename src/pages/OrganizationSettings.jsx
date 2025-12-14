import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api'; // Import your centralized api instance
import Navbar from '../components/Navbar';
import '../styles/OrganizationSettings.css';

const OrganizationSettings = () => {
  const [organization, setOrganization] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    allowMemberInvites: true,
    requireMFA: false
  });

  const navigate = useNavigate();

  useEffect(() => {
    fetchOrganization();
  }, []);

  const fetchOrganization = async () => {
    try {
      setLoading(true);
      setError('');
      
      console.log('📡 Fetching organization details...');
      
      // Using the centralized api instance
      const response = await api.get('/organization/current');
      
      console.log('✅ Organization details received:', response.data);
      const orgData = response.data.organization;
      
      setOrganization(orgData);
      setFormData({
        name: orgData.name || '',
        allowMemberInvites: orgData.settings?.allowMemberInvites ?? true,
        requireMFA: orgData.settings?.requireMFA ?? false
      });
      
    } catch (error) {
      console.error('❌ Error fetching organization:', error);
      
      if (error.response?.status === 404) {
        setError('Organization not found');
      } else if (error.isNetworkError) {
        setError('Network error. Please check your connection.');
      } else {
        setError('Failed to load organization settings');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!organization?.isOwner) {
      setError('Only organization owners can modify settings');
      return;
    }
    
    setSaving(true);
    setMessage('');
    setError('');

    try {
      console.log('📤 Updating organization settings:', formData);
      
      // Using the centralized api instance
      const response = await api.put('/organization/settings', formData);
      
      console.log('✅ Settings updated:', response.data);
      setMessage('Settings updated successfully!');
      
      // Refresh organization data
      await fetchOrganization();
      
    } catch (error) {
      console.error('❌ Error updating settings:', error);
      
      let errorMessage = error.response?.data?.error || 'Failed to update settings';
      if (error.isNetworkError) {
        errorMessage = 'Network error. Please check your connection.';
      } else if (error.response?.status === 403) {
        errorMessage = 'Only organization owners can modify settings';
      }
      
      setError(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleDeleteOrganization = async () => {
    if (!window.confirm('Are you absolutely sure you want to delete this organization? This action cannot be undone and will delete all associated data, members, and resources.')) {
      return;
    }
    
    const confirmation = window.prompt('Type "DELETE" to confirm deletion:');
    if (confirmation !== 'DELETE') {
      alert('Deletion cancelled');
      return;
    }
    
    setDeleting(true);
    
    try {
      console.log('🗑️  Deleting organization...');
      
      // Using the centralized api instance
      await api.delete('/organization');
      
      console.log('✅ Organization deleted');
      alert('Organization deleted successfully');
      
      // Clear local storage and redirect to home
      localStorage.clear();
      navigate('/');
      window.location.reload();
      
    } catch (error) {
      console.error('❌ Error deleting organization:', error);
      alert(error.response?.data?.error || 'Failed to delete organization');
    } finally {
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const handleLeaveOrganization = async () => {
    if (!window.confirm('Are you sure you want to leave this organization? You will lose access to all organization resources.')) {
      return;
    }
    
    try {
      console.log('👋 Leaving organization...');
      
      // Using the centralized api instance
      await api.post('/organization/leave');
      
      console.log('✅ Left organization');
      alert('Successfully left the organization');
      
      // Refresh the page to update UI
      window.location.reload();
      
    } catch (error) {
      console.error('❌ Error leaving organization:', error);
      alert(error.response?.data?.error || 'Failed to leave organization');
    }
  };

  const handleResetForm = () => {
    if (organization) {
      setFormData({
        name: organization.name || '',
        allowMemberInvites: organization.settings?.allowMemberInvites ?? true,
        requireMFA: organization.settings?.requireMFA ?? false
      });
    }
    setError('');
    setMessage('');
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="organization-settings">
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading organization settings...</p>
          </div>
        </div>
      </>
    );
  }

  if (!organization) {
    return (
      <>
        <Navbar />
        <div className="organization-settings">
          <div className="error-container">
            <div className="error-icon">⚠️</div>
            <h2>Organization Not Found</h2>
            <p>Unable to load organization settings. The organization may have been deleted or you may not have access.</p>
            <button 
              onClick={() => navigate('/dashboard')} 
              className="btn-primary"
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      </>
    );
  }

  const isOwner = organization.isOwner;

  return (
    <>
      <Navbar />
      <div className="organization-settings">
        <div className="settings-container">
          {/* Header */}
          <div className="settings-header">
            <div className="header-content">
              <h1>🏢 Organization Settings</h1>
              <p className="header-subtitle">
                Manage your organization's configuration and preferences
              </p>
            </div>
            <div className="header-stats">
              <div className="stat-item">
                <span className="stat-count">{organization.memberCount || 0}</span>
                <span className="stat-label">Members</span>
              </div>
              <div className="stat-item">
                <span className="stat-count">{organization.awsAccountCount || 0}</span>
                <span className="stat-label">AWS Accounts</span>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="settings-tabs">
            <button className="tab active">General</button>
            <button 
              className="tab" 
              onClick={() => navigate('/organization/members')}
            >
              Members
            </button>
            <button 
              className="tab" 
              onClick={() => navigate('/organization/usage')}
            >
              Usage
            </button>
            <button 
              className="tab" 
              onClick={() => navigate('/organization/billing')}
            >
              Billing
            </button>
          </div>

          {/* Messages */}
          {message && (
            <div className="success-message">
              <span className="success-icon">✓</span>
              {message}
              <button 
                onClick={() => setMessage('')} 
                className="dismiss-btn"
              >
                ×
              </button>
            </div>
          )}
          {error && (
            <div className="error-message">
              <span className="error-icon">⚠️</span>
              {error}
              <button 
                onClick={() => setError('')} 
                className="dismiss-btn"
              >
                ×
              </button>
            </div>
          )}

          {/* Settings Form */}
          <form onSubmit={handleSubmit} className="settings-form">
            <div className="form-section">
              <div className="section-header">
                <h2>Organization Information</h2>
                <span className="section-subtitle">Basic organization details</span>
              </div>
              
              <div className="form-group">
                <label className="form-label">
                  Organization Name *
                  {!isOwner && <span className="readonly-badge">Read-only</span>}
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={!isOwner}
                  className={!isOwner ? 'readonly' : ''}
                  required
                  placeholder="Enter organization name"
                />
                <small className="form-help">
                  This name will appear in the dashboard and notifications
                </small>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Organization ID</label>
                  <input
                    type="text"
                    value={organization.id || organization._id || 'N/A'}
                    disabled
                    className="readonly"
                  />
                  <small className="form-help">Unique identifier for your organization</small>
                </div>

                <div className="form-group">
                  <label className="form-label">Subscription Plan</label>
                  <div className={`plan-badge ${organization.subscription?.plan?.toLowerCase() || 'free'}`}>
                    {organization.subscription?.plan?.toUpperCase() || 'FREE'}
                  </div>
                  <small className="form-help">
                    Status: {organization.subscription?.status || 'Active'}
                  </small>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Created On</label>
                <input
                  type="text"
                  value={new Date(organization.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                  disabled
                  className="readonly"
                />
              </div>
            </div>

            <div className="form-section">
              <div className="section-header">
                <h2>Security Settings</h2>
                <span className="section-subtitle">Manage organization security preferences</span>
              </div>
              
              <div className="form-group checkbox-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="allowMemberInvites"
                    checked={formData.allowMemberInvites}
                    onChange={handleChange}
                    disabled={!isOwner}
                    className="checkbox-input"
                  />
                  <span className="checkbox-custom"></span>
                  <div className="checkbox-content">
                    <span className="checkbox-title">Allow members to invite others</span>
                    <p className="checkbox-description">
                      When enabled, organization members can invite new users to join the organization
                    </p>
                  </div>
                </label>
              </div>

              <div className="form-group checkbox-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="requireMFA"
                    checked={formData.requireMFA}
                    onChange={handleChange}
                    disabled={!isOwner}
                    className="checkbox-input"
                  />
                  <span className="checkbox-custom"></span>
                  <div className="checkbox-content">
                    <span className="checkbox-title">Require Multi-Factor Authentication</span>
                    <p className="checkbox-description">
                      Require all organization members to enable MFA for enhanced security. 
                      Members will be prompted to set up MFA on their next login.
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {/* Form Actions */}
            {isOwner ? (
              <div className="form-actions">
                <button 
                  type="button" 
                  className="btn-secondary"
                  onClick={handleResetForm}
                  disabled={saving}
                >
                  Reset
                </button>
                <button 
                  type="submit" 
                  disabled={saving} 
                  className="btn-primary"
                >
                  {saving ? (
                    <>
                      <span className="spinner-small"></span>
                      Saving...
                    </>
                  ) : 'Save Changes'}
                </button>
              </div>
            ) : (
              <div className="info-message">
                <span className="info-icon">ℹ️</span>
                Only the organization owner can modify these settings. 
                Contact <strong>{organization.owner?.email || 'the owner'}</strong> for changes.
              </div>
            )}
          </form>

          {/* Danger Zone */}
          <div className="danger-zone">
            <div className="danger-header">
              <h2>⚠️ Danger Zone</h2>
              <span className="danger-subtitle">Irreversible and destructive actions</span>
            </div>
            
            <div className="danger-content">
              {isOwner ? (
                <div className="danger-item">
                  <div className="danger-info">
                    <h3>Delete Organization</h3>
                    <p>
                      Permanently delete this organization and all associated data. 
                      This includes all members, AWS accounts, applications, and resources. 
                      This action cannot be undone.
                    </p>
                  </div>
                  <button 
                    className="btn-danger"
                    onClick={handleDeleteOrganization}
                    disabled={deleting}
                  >
                    {deleting ? 'Deleting...' : 'Delete Organization'}
                  </button>
                </div>
              ) : (
                <div className="danger-item">
                  <div className="danger-info">
                    <h3>Leave Organization</h3>
                    <p>
                      Leave this organization. You will lose access to all organization 
                      resources and applications. You can only rejoin if invited again.
                    </p>
                  </div>
                  <button 
                    className="btn-danger"
                    onClick={handleLeaveOrganization}
                  >
                    Leave Organization
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default OrganizationSettings;