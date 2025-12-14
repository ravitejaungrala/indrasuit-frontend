import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api'; // Import your centralized api instance
import Navbar from '../components/Navbar';
import '../styles/Templates.css';

const Templates = () => {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [awsAccounts, setAwsAccounts] = useState([]);
  const [deploying, setDeploying] = useState({});
  const [deleting, setDeleting] = useState({});
  const [creating, setCreating] = useState(false);
  
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    description: '',
    resourceType: 'ec2',
    category: 'compute',
    config: {},
    tags: [],
    isPublic: false
  });

  useEffect(() => {
    fetchTemplates();
    fetchAwsAccounts();
  }, [filter, searchTerm]);

  const fetchTemplates = async () => {
    try {
      setLoading(true);

      // Try to load from cache first for instant display
      const cacheKey = `templates-cache-${filter}-${searchTerm}`;
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        try {
          setTemplates(JSON.parse(cached));
        } catch (e) {
          console.error('Error parsing cached templates:', e);
        }
      }

      console.log('📡 Fetching templates with filter:', filter, 'search:', searchTerm);
      
      // Using the centralized api instance
      let url = '/templates';
      const params = {};
      
      if (filter !== 'all') {
        if (filter === 'my') {
          url = '/templates/my/list';
        } else {
          params.resourceType = filter;
        }
      }
      
      if (searchTerm) {
        params.search = searchTerm;
      }

      const response = await api.get(url, { params });
      
      console.log('✅ Templates received:', response.data);
      const templatesList = response.data.templates || [];
      setTemplates(templatesList);
      
      // Save to cache for next time
      sessionStorage.setItem(cacheKey, JSON.stringify(templatesList));
      
    } catch (error) {
      console.error('❌ Error fetching templates:', error);
      
      // Only show error if we don't have cached data
      const cacheKey = `templates-cache-${filter}-${searchTerm}`;
      if (!sessionStorage.getItem(cacheKey)) {
        // Error already handled by api.js interceptor
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchAwsAccounts = async () => {
    try {
      const response = await api.get('/aws/accounts');
      setAwsAccounts(response.data.accounts || []);
    } catch (error) {
      console.error('Error fetching AWS accounts:', error);
    }
  };

  const handleCreateTemplate = async (e) => {
    e.preventDefault();
    setCreating(true);
    
    try {
      console.log('📤 Creating new template:', newTemplate);
      
      // Validate config is valid JSON
      try {
        if (typeof newTemplate.config === 'string') {
          JSON.parse(newTemplate.config);
        }
      } catch (err) {
        alert('Invalid JSON configuration');
        return;
      }

      // Using the centralized api instance
      const response = await api.post('/templates', newTemplate);
      
      console.log('✅ Template created:', response.data);
      alert('Template created successfully!');
      
      setShowCreateModal(false);
      setNewTemplate({
        name: '',
        description: '',
        resourceType: 'ec2',
        category: 'compute',
        config: {},
        tags: [],
        isPublic: false
      });
      
      // Refresh templates list
      fetchTemplates();
      
    } catch (error) {
      console.error('❌ Error creating template:', error);
      
      let errorMessage = error.response?.data?.error || 'Failed to create template';
      if (error.isNetworkError) {
        errorMessage = 'Network error. Please check your connection.';
      }
      
      alert(`Error: ${errorMessage}`);
    } finally {
      setCreating(false);
    }
  };

  const handleDeployFromTemplate = async (templateId) => {
    if (awsAccounts.length === 0) {
      alert('Please add an AWS account first');
      navigate('/aws-accounts');
      return;
    }

    setDeploying(prev => ({ ...prev, [templateId]: true }));
    
    try {
      console.log('🚀 Deploying from template:', templateId);
      
      const awsAccountId = awsAccounts[0]._id;

      // Using the centralized api instance
      const response = await api.post(`/templates/${templateId}/deploy`, { awsAccountId });
      
      console.log('✅ Deployment started:', response.data);
      alert('Deployment started successfully!');
      
      navigate('/deployments');
      
    } catch (error) {
      console.error('❌ Error deploying from template:', error);
      
      let errorMessage = error.response?.data?.error || 'Failed to deploy from template';
      if (error.isNetworkError) {
        errorMessage = 'Network error. Please check your connection.';
      }
      
      alert(`Error: ${errorMessage}`);
    } finally {
      setDeploying(prev => ({ ...prev, [templateId]: false }));
    }
  };

  const handleDeleteTemplate = async (templateId) => {
    if (!window.confirm('Are you sure you want to delete this template? This action cannot be undone.')) return;

    setDeleting(prev => ({ ...prev, [templateId]: true }));
    
    try {
      console.log('🗑️  Deleting template:', templateId);
      
      // Using the centralized api instance
      await api.delete(`/templates/${templateId}`);
      
      console.log('✅ Template deleted');
      alert('Template deleted successfully!');
      
      // Refresh templates list
      fetchTemplates();
      
    } catch (error) {
      console.error('❌ Error deleting template:', error);
      
      let errorMessage = error.response?.data?.error || 'Failed to delete template';
      if (error.isNetworkError) {
        errorMessage = 'Network error. Please check your connection.';
      }
      
      alert(`Error: ${errorMessage}`);
    } finally {
      setDeleting(prev => ({ ...prev, [templateId]: false }));
    }
  };

  const getResourceIcon = (type) => {
    const icons = {
      ec2: '🖥️',
      s3: '🪣',
      iam: '👤',
      rds: '🗄️',
      lambda: '⚡',
      vpc: '🌐',
      cloudfront: '🌍',
      ecs: '📦',
      ecr: '🐳',
      dynamodb: '📊',
      other: '📦'
    };
    return icons[type] || '📦';
  };

  const getCategoryColor = (category) => {
    const colors = {
      compute: '#FF9900',
      storage: '#3B48CC',
      database: '#C925D1',
      networking: '#147EBA',
      security: '#DD344C',
      serverless: '#FF9900',
      container: '#2496ED',
      analytics: '#00A1C9',
      other: '#666'
    };
    return colors[category] || '#666';
  };

  const formatConfigPreview = (config) => {
    if (!config) return 'No configuration';
    
    try {
      const configObj = typeof config === 'string' ? JSON.parse(config) : config;
      const keys = Object.keys(configObj);
      return keys.length > 0 
        ? `${keys.length} configuration parameters`
        : 'Empty configuration';
    } catch (err) {
      return 'Invalid configuration';
    }
  };

  const handleConfigChange = (value) => {
    try {
      const parsed = JSON.parse(value);
      setNewTemplate({ ...newTemplate, config: parsed });
    } catch (err) {
      // Keep the string value if JSON is invalid
      setNewTemplate({ ...newTemplate, config: value });
    }
  };

  if (loading && templates.length === 0) {
    return (
      <>
        <Navbar />
        <div className="templates-page">
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading templates...</p>
          </div>
        </div>
      </>
    );
  }

  const filteredTemplates = templates.filter(template => {
    if (filter === 'my') {
      const userId = localStorage.getItem('userId');
      return template.createdBy?._id === userId;
    }
    return true;
  });

  return (
    <>
      <Navbar />
      <div className="templates-page">
        <div className="templates-container">
          {/* Header */}
          <div className="templates-header">
            <div className="header-content">
              <h1>🤖 Deployment Templates</h1>
              <p className="header-subtitle">
                Save and reuse deployment configurations for AWS resources
              </p>
              <div className="templates-stats">
                <span className="stat-item">
                  <span className="stat-count">{templates.length}</span>
                  <span className="stat-label">Total Templates</span>
                </span>
                <span className="stat-item">
                  <span className="stat-count">
                    {templates.filter(t => t.isPublic).length}
                  </span>
                  <span className="stat-label">Public</span>
                </span>
              </div>
            </div>
            <button 
              className="create-btn" 
              onClick={() => setShowCreateModal(true)}
              disabled={awsAccounts.length === 0}
              title={awsAccounts.length === 0 ? 'Add AWS account first' : 'Create new template'}
            >
              + Create Template
            </button>
          </div>

          {/* Controls */}
          <div className="templates-controls">
            <div className="search-section">
              <div className="search-box">
                <input
                  type="text"
                  placeholder="Search templates by name, description, or tags..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <button 
                  className="search-btn"
                  onClick={fetchTemplates}
                >
                  Search
                </button>
              </div>
              <button 
                className="refresh-btn" 
                onClick={fetchTemplates}
                disabled={loading}
              >
                ↻ Refresh
              </button>
            </div>

            <div className="filter-section">
              <div className="filter-buttons">
                <button
                  className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                  onClick={() => setFilter('all')}
                >
                  All Templates
                </button>
                <button
                  className={`filter-btn ${filter === 'my' ? 'active' : ''}`}
                  onClick={() => setFilter('my')}
                >
                  My Templates
                </button>
                <button
                  className={`filter-btn ${filter === 'ec2' ? 'active' : ''}`}
                  onClick={() => setFilter('ec2')}
                >
                  EC2 Instances
                </button>
                <button
                  className={`filter-btn ${filter === 's3' ? 'active' : ''}`}
                  onClick={() => setFilter('s3')}
                >
                  S3 Buckets
                </button>
                <button
                  className={`filter-btn ${filter === 'iam' ? 'active' : ''}`}
                  onClick={() => setFilter('iam')}
                >
                  IAM Resources
                </button>
              </div>
            </div>
          </div>

          {/* Templates Grid */}
          <div className="templates-grid">
            {filteredTemplates.length === 0 ? (
              <div className="no-templates">
                <div className="empty-icon">📁</div>
                <h3>No templates found</h3>
                <p>
                  {searchTerm || filter !== 'all' 
                    ? 'Try changing your search or filter criteria'
                    : 'Create your first template to get started'}
                </p>
                <button 
                  onClick={() => setShowCreateModal(true)}
                  disabled={awsAccounts.length === 0}
                >
                  Create Your First Template
                </button>
              </div>
            ) : (
              filteredTemplates.map((template) => {
                const isDeploying = deploying[template._id];
                const isDeleting = deleting[template._id];
                const isOwner = template.createdBy?._id === localStorage.getItem('userId');
                
                return (
                  <div key={template._id} className="template-card">
                    <div className="template-header">
                      <div className="template-icon">
                        {getResourceIcon(template.resourceType)}
                      </div>
                      <div className="template-info">
                        <h3 className="template-name">{template.name}</h3>
                        <p className="template-description">
                          {template.description || 'No description provided'}
                        </p>
                      </div>
                      {isOwner && (
                        <span className="owner-badge">Your Template</span>
                      )}
                    </div>

                    <div className="template-meta">
                      <span
                        className="category-badge"
                        style={{ 
                          backgroundColor: `${getCategoryColor(template.category)}20`,
                          color: getCategoryColor(template.category),
                          borderColor: getCategoryColor(template.category)
                        }}
                      >
                        {template.category}
                      </span>
                      <span className="resource-type">
                        {template.resourceType.toUpperCase()}
                      </span>
                      {template.isPublic && (
                        <span className="public-badge">Public</span>
                      )}
                    </div>

                    <div className="template-config-preview">
                      <span className="config-label">
                        {formatConfigPreview(template.config)}
                      </span>
                    </div>

                    <div className="template-stats">
                      <span className="stat">
                        <span className="stat-icon">📊</span>
                        <span className="stat-text">Used {template.usageCount || 0} times</span>
                      </span>
                      <span className="stat">
                        <span className="stat-icon">🔢</span>
                        <span className="stat-text">v{template.version || 1}</span>
                      </span>
                      {template.lastUsed && (
                        <span className="stat">
                          <span className="stat-icon">🕒</span>
                          <span className="stat-text">
                            {new Date(template.lastUsed).toLocaleDateString()}
                          </span>
                        </span>
                      )}
                    </div>

                    {template.tags && template.tags.length > 0 && (
                      <div className="template-tags">
                        {template.tags.slice(0, 3).map((tag, index) => (
                          <span key={index} className="tag">{tag}</span>
                        ))}
                        {template.tags.length > 3 && (
                          <span className="tag-more">+{template.tags.length - 3}</span>
                        )}
                      </div>
                    )}

                    <div className="template-actions">
                      <button
                        className="deploy-btn"
                        onClick={() => handleDeployFromTemplate(template._id)}
                        disabled={isDeploying || awsAccounts.length === 0}
                      >
                        {isDeploying ? (
                          <>
                            <span className="spinner-small"></span>
                            Deploying...
                          </>
                        ) : (
                          <>
                            <span className="btn-icon">🚀</span>
                            Deploy
                          </>
                        )}
                      </button>
                      
                      <div className="secondary-actions">
                        <button
                          className="view-btn"
                          onClick={() => navigate(`/templates/${template._id}`)}
                          title="View details"
                        >
                          👁️ Details
                        </button>
                        
                        {isOwner && (
                          <button
                            className="delete-btn"
                            onClick={() => handleDeleteTemplate(template._id)}
                            disabled={isDeleting}
                            title="Delete template"
                          >
                            {isDeleting ? '...' : '🗑️'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Create Template Modal */}
          {showCreateModal && (
            <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <h2>Create New Template</h2>
                  <button 
                    className="modal-close"
                    onClick={() => setShowCreateModal(false)}
                  >
                    ×
                  </button>
                </div>
                
                <form onSubmit={handleCreateTemplate}>
                  <div className="form-group">
                    <label className="form-label">Template Name *</label>
                    <input
                      type="text"
                      required
                      value={newTemplate.name}
                      onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
                      placeholder="e.g., Production EC2 Setup"
                      className="form-input"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Description</label>
                    <textarea
                      value={newTemplate.description}
                      onChange={(e) => setNewTemplate({ ...newTemplate, description: e.target.value })}
                      placeholder="Describe what this template does, what resources it creates, and any special considerations..."
                      rows="3"
                      className="form-textarea"
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Resource Type *</label>
                      <select
                        value={newTemplate.resourceType}
                        onChange={(e) => setNewTemplate({ ...newTemplate, resourceType: e.target.value })}
                        className="form-select"
                      >
                        <option value="ec2">EC2 Instance</option>
                        <option value="s3">S3 Bucket</option>
                        <option value="iam">IAM Role/Policy</option>
                        <option value="rds">RDS Database</option>
                        <option value="lambda">Lambda Function</option>
                        <option value="vpc">VPC Network</option>
                        <option value="ecs">ECS Service</option>
                        <option value="cloudfront">CloudFront Distribution</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Category *</label>
                      <select
                        value={newTemplate.category}
                        onChange={(e) => setNewTemplate({ ...newTemplate, category: e.target.value })}
                        className="form-select"
                      >
                        <option value="compute">Compute</option>
                        <option value="storage">Storage</option>
                        <option value="database">Database</option>
                        <option value="networking">Networking</option>
                        <option value="security">Security</option>
                        <option value="serverless">Serverless</option>
                        <option value="container">Container</option>
                        <option value="analytics">Analytics</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Configuration (JSON) *</label>
                    <textarea
                      value={typeof newTemplate.config === 'object' 
                        ? JSON.stringify(newTemplate.config, null, 2) 
                        : newTemplate.config}
                      onChange={(e) => handleConfigChange(e.target.value)}
                      placeholder={`{
  "instance_type": "t2.micro",
  "ami_id": "ami-0c55b159cbfafe1f0",
  "storage_size": 30
}`}
                      rows="8"
                      className="form-textarea code"
                    />
                    <small className="form-help">
                      Enter valid JSON configuration for the resource
                    </small>
                  </div>

                  <div className="form-group">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={newTemplate.isPublic}
                        onChange={(e) => setNewTemplate({ ...newTemplate, isPublic: e.target.checked })}
                        className="checkbox-input"
                      />
                      <span className="checkbox-custom"></span>
                      <span className="checkbox-text">
                        Make this template public (visible to all organization members)
                      </span>
                    </label>
                  </div>

                  <div className="modal-actions">
                    <button 
                      type="button" 
                      className="btn-secondary"
                      onClick={() => setShowCreateModal(false)}
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      className="btn-primary"
                      disabled={creating}
                    >
                      {creating ? (
                        <>
                          <span className="spinner-small"></span>
                          Creating...
                        </>
                      ) : 'Create Template'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Templates;