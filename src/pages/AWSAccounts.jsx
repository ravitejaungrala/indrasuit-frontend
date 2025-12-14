import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../utils/api';
import '../styles/AWSAccounts.css';

export default function AWSAccounts() {
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [accountMode, setAccountMode] = useState(null); // 'single' or 'organization'
  const [selectedOrg, setSelectedOrg] = useState('all');
  const [accountTypeFilter, setAccountTypeFilter] = useState('all'); // 'all', 'single', 'organization'
  const [showAccounts, setShowAccounts] = useState(true); // Toggle for showing accounts - DEFAULT TO TRUE
  const [selectedAccountId, setSelectedAccountId] = useState(null); // Track which account card to show
  const [formData, setFormData] = useState({
    organizationName: '',
    organizationId: '',
    accountName: '',
    accountId: '',
    accountType: 'production',
    accessKey: '',
    secretKey: '',
    region: 'us-east-1',
    description: '',
    tags: '',
    isPrimary: false
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    fetchAccounts();
  }, [navigate]);

  const fetchAccounts = async () => {
    try {
      // Try to load from cache first for instant display
      const cached = sessionStorage.getItem('aws-accounts-cache');
      if (cached) {
        const cachedAccounts = JSON.parse(cached);
        setAccounts(cachedAccounts);
        const orgs = [...new Set(cachedAccounts.map(acc => acc.organizationName))];
        setOrganizations(orgs);
        if (cachedAccounts.length > 0) {
          setShowAccounts(true);
        }
        setLoading(false);
      }

      // Fetch fresh data from API
      const { data } = await api.get('/aws/accounts');
      console.log('Fetched accounts:', data.accounts);
      const accountsList = data.accounts || [];
      setAccounts(accountsList);
      
      // Extract unique organizations
      const orgs = [...new Set(accountsList.map(acc => acc.organizationName))];
      setOrganizations(orgs);
      
      // Auto-expand accounts section if there are accounts
      if (accountsList.length > 0) {
        setShowAccounts(true);
      }

      // Save to cache for next time
      sessionStorage.setItem('aws-accounts-cache', JSON.stringify(accountsList));
    } catch (err) {
      console.error('Error fetching accounts:', err);
      // Only show error if we don't have cached data
      if (!sessionStorage.getItem('aws-accounts-cache')) {
        setError('Unable to load AWS accounts. Please check your connection.');
      }
      // Keep showing cached data even on error
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const payload = {
        ...formData,
        // For single account mode, use account name as organization name
        organizationName: accountMode === 'single' ? formData.accountName : formData.organizationName,
        tags: formData.tags ? formData.tags.split(',').map(t => t.trim()) : []
      };
      
      const response = await api.post('/aws/verify', payload);
      console.log('Account added successfully:', response.data); // Debug log
      setSuccess('AWS account verified and saved successfully!');
      setShowForm(false);
      setAccountMode(null);
      setFormData({
        organizationName: '',
        organizationId: '',
        accountName: '',
        accountId: '',
        accountType: 'production',
        accessKey: '',
        secretKey: '',
        region: 'us-east-1',
        description: '',
        tags: '',
        isPrimary: false
      });
      
      // Refresh accounts list
      await fetchAccounts();
      
      // Auto-expand accounts section
      setShowAccounts(true);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to verify credentials');
    }
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setAccountMode(null);
    setFormData({
      organizationName: '',
      organizationId: '',
      accountName: '',
      accountId: '',
      accountType: 'production',
      accessKey: '',
      secretKey: '',
      region: 'us-east-1',
      description: '',
      tags: '',
      isPrimary: false
    });
  };

  const handleDelete = async (accountId) => {
    if (!window.confirm('Are you sure you want to delete this AWS account?')) {
      return;
    }

    try {
      await api.delete(`/aws/accounts/${accountId}`);
      setSuccess('Account deleted successfully');
      fetchAccounts();
    } catch (err) {
      setError('Failed to delete account');
    }
  };

  const handleSetPrimary = async (accountId) => {
    try {
      await api.put(`/aws/accounts/${accountId}/primary`);
      setSuccess('Primary account updated');
      fetchAccounts();
    } catch (err) {
      setError('Failed to update primary account');
    }
  };

  // Filter by account type (single vs organization)
  let typeFilteredAccounts = accounts;
  if (accountTypeFilter === 'single') {
    // Single accounts: accountName === organizationName
    typeFilteredAccounts = accounts.filter(acc => acc.accountName === acc.organizationName);
  } else if (accountTypeFilter === 'organization') {
    // Organization accounts: accountName !== organizationName
    typeFilteredAccounts = accounts.filter(acc => acc.accountName !== acc.organizationName);
  }

  // Then filter by organization
  const filteredAccounts = selectedOrg === 'all' 
    ? typeFilteredAccounts 
    : typeFilteredAccounts.filter(acc => acc.organizationName === selectedOrg);

  const groupedAccounts = filteredAccounts.reduce((groups, account) => {
    const org = account.organizationName;
    if (!groups[org]) {
      groups[org] = [];
    }
    groups[org].push(account);
    return groups;
  }, {});

  // Count single and organization accounts
  const singleAccountsCount = accounts.filter(acc => acc.accountName === acc.organizationName).length;
  const orgAccountsCount = accounts.filter(acc => acc.accountName !== acc.organizationName).length;

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading AWS accounts...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />

      <div className="aws-accounts-container">
        <div className="aws-accounts-header">
          <div>
            <h1 className="page-title">AWS Accounts</h1>
            <p className="page-subtitle">Manage your AWS account credentials and organizations</p>
          </div>
          <button onClick={() => setShowForm(!showForm)} className="btn btn-primary">
            <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            {showForm ? 'Cancel' : 'Add Account'}
          </button>
        </div>

        {error && (
          <div className="alert alert-error">
            <svg className="alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            {error}
          </div>
        )}
        
        {success && (
          <div className="alert alert-success">
            <svg className="alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            {success}
          </div>
        )}

        {showForm && !accountMode && (
          <div className="card form-card account-type-selector">
            <h2 className="form-title">Choose Account Type</h2>
            <p className="form-subtitle">Select how you want to add your AWS account</p>
            
            <div className="account-type-selection">
              <div 
                className="account-type-card compact"
                onClick={() => setAccountMode('single')}
              >
                <div className="card-content">
                  <div className="account-type-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <div className="card-text">
                    <h3 className="account-type-title">Single Account</h3>
                    <p className="account-type-description">
                      Standalone AWS account for individual use
                    </p>
                  </div>
                </div>
                <div className="card-arrow">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>

              <div 
                className="account-type-card compact"
                onClick={() => setAccountMode('organization')}
              >
                <div className="card-content">
                  <div className="account-type-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  <div className="card-text">
                    <h3 className="account-type-title">Organization Account</h3>
                    <p className="account-type-description">
                      Part of an organization with multiple accounts
                    </p>
                  </div>
                </div>
                <div className="card-arrow">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </div>

            <button 
              type="button" 
              onClick={handleCancelForm} 
              className="btn btn-outline btn-block"
              style={{ marginTop: 'var(--spacing-lg)' }}
            >
              Cancel
            </button>
          </div>
        )}

        {showForm && accountMode && (
          <div className="card form-card">
            <div className="form-header-with-back">
              <button 
                type="button" 
                onClick={() => setAccountMode(null)} 
                className="btn-back"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back
              </button>
              <h2 className="form-title">
                {accountMode === 'single' ? 'Add Single Account' : 'Add Organization Account'}
              </h2>
            </div>
            
            <form onSubmit={handleSubmit}>
              {accountMode === 'organization' && (
                <div className="form-section">
                  <h3 className="section-title">Organization Information</h3>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Organization Name *</label>
                      <input
                        type="text"
                        value={formData.organizationName}
                        onChange={(e) => setFormData({ ...formData, organizationName: e.target.value })}
                        placeholder="e.g., Acme Corporation"
                        required
                      />
                      <small>Name of your organization or company</small>
                    </div>

                    <div className="form-group">
                      <label>Organization ID</label>
                      <input
                        type="text"
                        value={formData.organizationId}
                        onChange={(e) => setFormData({ ...formData, organizationId: e.target.value })}
                        placeholder="e.g., o-abc123xyz"
                      />
                      <small>AWS Organization ID (optional)</small>
                    </div>
                  </div>
                </div>
              )}

              <div className="form-section">
                <h3 className="section-title">
                  {accountMode === 'single' ? 'Account Information' : 'Account Details'}
                </h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Account Name *</label>
                    <input
                      type="text"
                      value={formData.accountName}
                      onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
                      placeholder={accountMode === 'single' ? 'e.g., My AWS Account' : 'e.g., Production Account'}
                      required
                    />
                    <small>{accountMode === 'single' ? 'Name for your AWS account' : 'Friendly name for this account'}</small>
                  </div>

                  {accountMode === 'organization' && (
                    <div className="form-group">
                      <label>AWS Account ID</label>
                      <input
                        type="text"
                        value={formData.accountId}
                        onChange={(e) => setFormData({ ...formData, accountId: e.target.value })}
                        placeholder="e.g., 123456789012"
                        pattern="[0-9]{12}"
                      />
                      <small>12-digit AWS account number</small>
                    </div>
                  )}
                </div>

                <div className="form-row">
                  {accountMode === 'organization' && (
                    <div className="form-group">
                      <label>Account Type *</label>
                      <select
                        value={formData.accountType}
                        onChange={(e) => setFormData({ ...formData, accountType: e.target.value })}
                      >
                        <option value="production">Production</option>
                        <option value="staging">Staging</option>
                        <option value="development">Development</option>
                        <option value="testing">Testing</option>
                        <option value="sandbox">Sandbox</option>
                      </select>
                      <small>Environment type for this account</small>
                    </div>
                  )}

                  <div className="form-group">
                    <label>Default Region *</label>
                    <select
                      value={formData.region}
                      onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                    >
                      <option value="us-east-1">US East (N. Virginia)</option>
                      <option value="us-east-2">US East (Ohio)</option>
                      <option value="us-west-1">US West (N. California)</option>
                      <option value="us-west-2">US West (Oregon)</option>
                      <option value="eu-west-1">Europe (Ireland)</option>
                      <option value="eu-central-1">Europe (Frankfurt)</option>
                      <option value="ap-south-1">Asia Pacific (Mumbai)</option>
                      <option value="ap-southeast-1">Asia Pacific (Singapore)</option>
                      <option value="ap-northeast-1">Asia Pacific (Tokyo)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3 className="section-title">AWS Credentials</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Access Key ID *</label>
                    <input
                      type="text"
                      value={formData.accessKey}
                      onChange={(e) => setFormData({ ...formData, accessKey: e.target.value })}
                      placeholder="AKIAIOSFODNN7EXAMPLE"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Secret Access Key *</label>
                    <input
                      type="password"
                      value={formData.secretKey}
                      onChange={(e) => setFormData({ ...formData, secretKey: e.target.value })}
                      placeholder="wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"
                      required
                    />
                  </div>
                </div>
              </div>

              {accountMode === 'organization' && (
                <div className="form-section">
                  <h3 className="section-title">Additional Details</h3>
                  <div className="form-group">
                    <label>Description</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Brief description of this account's purpose"
                      rows="3"
                    />
                  </div>

                  <div className="form-group">
                    <label>Tags</label>
                    <input
                      type="text"
                      value={formData.tags}
                      onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                      placeholder="e.g., production, us-east, critical"
                    />
                    <small>Comma-separated tags for organization</small>
                  </div>

                  <div className="checkbox-group">
                    <input
                      type="checkbox"
                      id="isPrimary"
                      checked={formData.isPrimary}
                      onChange={(e) => setFormData({ ...formData, isPrimary: e.target.checked })}
                    />
                    <label htmlFor="isPrimary">Set as primary account for this organization</label>
                  </div>
                </div>
              )}

              <button type="submit" className="btn btn-success btn-block">
                Verify and Save Account
              </button>
            </form>
          </div>
        )}

        {/* Registered Accounts Section */}
        {!showForm && (
          <div className="registered-accounts-section">
            <div 
              className="registered-accounts-header clickable"
              onClick={() => setShowAccounts(!showAccounts)}
            >
              <h2 className="registered-accounts-title">
                <svg className="section-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Registered Accounts
                <svg 
                  className={`expand-icon ${showAccounts ? 'expanded' : ''}`}
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </h2>
              <span className="total-accounts-badge">
                {accounts.length} {accounts.length === 1 ? 'Account' : 'Accounts'}
              </span>
            </div>

            {/* Collapsible Accounts Content */}
            {showAccounts && (
              <>
                {/* Filter Section */}
                <div className="filter-section">
                  <div className="filter-group">
                    <label>Account Type:</label>
                    <select 
                      value={accountTypeFilter} 
                      onChange={(e) => {
                        setAccountTypeFilter(e.target.value);
                        setSelectedOrg('all'); // Reset org filter when changing type
                      }}
                      className="filter-select"
                    >
                      <option value="all">All Accounts ({accounts.length})</option>
                      <option value="single">Single Accounts ({singleAccountsCount})</option>
                      <option value="organization">Organization Accounts ({orgAccountsCount})</option>
                    </select>
                  </div>

                  {/* Organization Filter - only show if there are multiple orgs in filtered results */}
                  {organizations.length > 1 && accountTypeFilter !== 'single' && (
                    <div className="filter-group">
                      <label>Filter by Organization:</label>
                      <select 
                        value={selectedOrg} 
                        onChange={(e) => setSelectedOrg(e.target.value)}
                        className="filter-select"
                      >
                        <option value="all">All Organizations</option>
                        {organizations.map(org => (
                          <option key={org} value={org}>
                            {org} ({typeFilteredAccounts.filter(a => a.organizationName === org).length})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {/* Accounts by Organization */}
                {Object.keys(groupedAccounts).length === 0 ? (
          <div className="empty-state">
            <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
            </svg>
            <h3>No AWS Accounts</h3>
            <p>Add your first AWS account to get started with deployments</p>
            <button onClick={() => setShowForm(true)} className="btn btn-primary">
              Add AWS Account
            </button>
          </div>
        ) : (
            Object.entries(groupedAccounts).map(([orgName, orgAccounts]) => (
              <div key={orgName} className="organization-section">
                <div className="organization-header">
                  <h3 className="organization-name">
                    <svg className="org-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    {orgName}
                  </h3>
                  <span className="account-count">{orgAccounts.length} account{orgAccounts.length !== 1 ? 's' : ''}</span>
                </div>

              <div className="accounts-list">
                {orgAccounts.map((account) => (
                  <div key={account._id} className="account-list-item">
                    {/* Account List Row */}
                    <div 
                      className={`account-row ${selectedAccountId === account._id ? 'expanded' : ''}`}
                      onClick={() => setSelectedAccountId(selectedAccountId === account._id ? null : account._id)}
                    >
                      <div className="account-row-main">
                        <div className="account-row-icon">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
                          </svg>
                        </div>
                        <div className="account-row-info">
                          <div className="account-row-title">
                            <h4>{account.accountName}</h4>
                            {account.isPrimary && (
                              <span className="badge badge-primary">Primary</span>
                            )}
                          </div>
                          <div className="account-row-meta">
                            <span className="meta-item">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                              </svg>
                              {account.region}
                            </span>
                            <span className={`meta-item badge badge-${account.accountType}`}>
                              {account.accountType}
                            </span>
                            <span className={`meta-item badge ${account.verified ? 'badge-success' : 'badge-warning'}`}>
                              {account.verified ? 'Verified' : 'Pending'}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="account-row-arrow">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>

                    {/* Expanded Account Card */}
                    {selectedAccountId === account._id && (
                      <div className="account-card-expanded">
                        <div className="account-details">
                          {account.accountId && (
                            <div className="detail-row">
                              <span className="detail-label">Account ID:</span>
                              <span className="detail-value">{account.accountId}</span>
                            </div>
                          )}
                          <div className="detail-row">
                            <span className="detail-label">Region:</span>
                            <span className="detail-value">{account.region}</span>
                          </div>
                          <div className="detail-row">
                            <span className="detail-label">Status:</span>
                            <span className={`badge ${account.verified ? 'badge-success' : 'badge-warning'}`}>
                              {account.verified ? 'Verified' : 'Pending'}
                            </span>
                          </div>
                          {account.description && (
                            <div className="detail-row">
                              <span className="detail-label">Description:</span>
                              <span className="detail-value">{account.description}</span>
                            </div>
                          )}
                          {account.tags && account.tags.length > 0 && (
                            <div className="detail-row">
                              <span className="detail-label">Tags:</span>
                              <div className="tags-container">
                                {account.tags.map((tag, idx) => (
                                  <span key={idx} className="tag">{tag}</span>
                                ))}
                              </div>
                            </div>
                          )}
                          <div className="detail-row">
                            <span className="detail-label">Added:</span>
                            <span className="detail-value">{new Date(account.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>

                        <div className="account-actions">
                          {!account.isPrimary && (
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSetPrimary(account._id);
                              }}
                              className="btn btn-sm btn-outline"
                            >
                              Set as Primary
                            </button>
                          )}
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(account._id);
                            }}
                            className="btn btn-sm btn-danger"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              </div>
            ))
          )
        }
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
