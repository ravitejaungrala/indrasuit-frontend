import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api'; // Import your centralized api instance
import Navbar from '../components/Navbar';
import '../styles/DeployApplication.css';

export default function DeployApplication() {
  const navigate = useNavigate();
  const [deploymentMethod, setDeploymentMethod] = useState('github');
  const [deploymentTarget, setDeploymentTarget] = useState('ecs'); // 'ecs' or 'ec2'
  const [awsAccounts, setAwsAccounts] = useState([]);
  const [ec2Instances, setEc2Instances] = useState([]);
  const [loadingInstances, setLoadingInstances] = useState(false);
  const [loading, setLoading] = useState(false);
  const [renderError, setRenderError] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  
  const [formData, setFormData] = useState({
    name: '',
    awsAccountId: '',
    ec2InstanceId: '',
    
    // GitHub fields
    githubRepoUrl: '',
    githubBranch: 'main',
    githubToken: '',
    appType: 'auto',
    buildCommand: '',
    startCommand: '',
    
    // Docker fields
    dockerImage: '',
    dockerTag: 'latest',
    
    // Runtime
    port: 3000,
    cpu: '512',
    memory: '1024',
    environmentVariables: ''
  });

  useEffect(() => {
    fetchAwsAccounts().catch(err => {
      console.error('Error fetching AWS accounts:', err);
      setRenderError(err.message);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try {
      // Auto-fill commands based on app type
      if (deploymentMethod === 'github' && formData.appType !== 'auto') {
        const defaults = getDefaultCommands(formData.appType);
        if (defaults) {
          setFormData(prev => ({
            ...prev,
            buildCommand: defaults.buildCommand || '',
            startCommand: defaults.startCommand || '',
            port: defaults.port || 3000
          }));
        }
      }
    } catch (err) {
      console.error('Error in auto-fill useEffect:', err);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.appType, deploymentMethod]);

  const fetchAwsAccounts = async () => {
    try {
      console.log('📡 Fetching AWS accounts...');
      
      // Using the centralized api instance
      const response = await api.get('/aws/accounts');
      console.log('✅ AWS Accounts:', response.data);
      
      // Handle both response formats: array or {accounts: array}
      const accounts = Array.isArray(response.data) ? response.data : (response.data.accounts || []);
      
      setAwsAccounts(accounts);
      if (accounts.length > 0) {
        setFormData(prev => ({ ...prev, awsAccountId: accounts[0]._id }));
      }
    } catch (error) {
      console.error('❌ Error fetching AWS accounts:', error);
      
      if (error.response?.status === 401) {
        alert('Session expired. Please login again.');
        navigate('/login');
      } else if (error.isNetworkError) {
        alert('Network error. Please check your connection and ensure the backend server is running.');
      } else {
        alert('Failed to load AWS accounts. Please add an AWS account first.');
      }
    }
  };

  const fetchEc2Instances = async (accountId) => {
    if (!accountId) return;
    
    setLoadingInstances(true);
    setEc2Instances([]);
    
    try {
      console.log(`📡 Fetching EC2 instances for account ${accountId}...`);
      
      // Using the centralized api instance
      const response = await api.get(`/ec2/instances/${accountId}`);
      console.log('✅ EC2 Instances:', response.data);
      
      setEc2Instances(response.data.instances || []);
    } catch (error) {
      console.error('❌ Error fetching EC2 instances:', error);
      setEc2Instances([]);
    } finally {
      setLoadingInstances(false);
    }
  };

  const handleAwsAccountChange = (accountId) => {
    setFormData(prev => ({ ...prev, awsAccountId: accountId, ec2InstanceId: '' }));
    setFormErrors(prev => ({ ...prev, ec2InstanceId: '' }));
    
    if (deploymentTarget === 'ec2') {
      fetchEc2Instances(accountId);
    }
  };

  const getDefaultCommands = (appType) => {
    const defaults = {
      nodejs: { 
        buildCommand: 'npm install', 
        startCommand: 'npm start', 
        port: 3000 
      },
      react: { 
        buildCommand: 'npm install && npm run build', 
        startCommand: 'npx serve -s build -l 3000', 
        port: 3000 
      },
      nextjs: { 
        buildCommand: 'npm install && npm run build', 
        startCommand: 'npm start', 
        port: 3000 
      },
      python: { 
        buildCommand: 'pip install -r requirements.txt', 
        startCommand: 'python app.py', 
        port: 8080 
      },
      static: { 
        buildCommand: '', 
        startCommand: 'npx serve -s . -l 8080', 
        port: 8080 
      }
    };
    return defaults[appType] || defaults.nodejs;
  };

  const validateForm = () => {
    const errors = {};
    
    // Required fields validation
    if (!formData.name.trim()) {
      errors.name = 'Application name is required';
    }
    
    if (!formData.awsAccountId) {
      errors.awsAccountId = 'AWS account is required';
    }
    
    if (deploymentTarget === 'ec2' && !formData.ec2InstanceId) {
      errors.ec2InstanceId = 'EC2 instance is required';
    }
    
    if (deploymentMethod === 'github') {
      if (!formData.githubRepoUrl.trim()) {
        errors.githubRepoUrl = 'Repository URL is required';
      }
      if (!formData.startCommand.trim()) {
        errors.startCommand = 'Start command is required';
      }
    } else {
      if (!formData.dockerImage.trim()) {
        errors.dockerImage = 'Docker image is required';
      }
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    setFormErrors({});

    try {
      // Parse environment variables
      const envVars = {};
      if (formData.environmentVariables) {
        formData.environmentVariables.split('\n').forEach(line => {
          const trimmed = line.trim();
          if (trimmed && trimmed.includes('=')) {
            const [key, ...valueParts] = trimmed.split('=');
            if (key && valueParts.length > 0) {
              envVars[key.trim()] = valueParts.join('=').trim();
            }
          }
        });
      }

      const payload = {
        name: formData.name.trim(),
        deploymentMethod,
        deploymentTarget,
        awsAccountId: formData.awsAccountId,
        runtime: {
          port: parseInt(formData.port) || 3000,
          cpu: formData.cpu || '512',
          memory: formData.memory || '1024',
          environmentVariables: envVars
        }
      };

      // Add EC2 instance ID if deploying to EC2
      if (deploymentTarget === 'ec2' && formData.ec2InstanceId) {
        payload.ec2InstanceId = formData.ec2InstanceId;
      }

      if (deploymentMethod === 'github') {
        payload.github = {
          repoUrl: formData.githubRepoUrl.trim(),
          branch: formData.githubBranch || 'main',
          token: formData.githubToken || undefined,
          appType: formData.appType || 'auto',
          buildCommand: formData.buildCommand.trim() || undefined,
          startCommand: formData.startCommand.trim()
        };
      } else {
        payload.docker = {
          image: formData.dockerImage.trim(),
          tag: formData.dockerTag || 'latest',
          registry: 'dockerhub'
        };
      }

      console.log('📤 Deploying application with payload:', payload);
      
      // Using the centralized api instance
      const response = await api.post('/applications', payload);
      
      console.log('✅ Deployment started:', response.data);
      
      alert('🎉 Application deployment started! Check the Applications page for status.');
      navigate('/applications');
    } catch (error) {
      console.error('❌ Error deploying application:', error);
      
      let errorMessage = error.response?.data?.error || 'Failed to deploy application';
      if (error.isNetworkError) {
        errorMessage = 'Network error. Please check your connection.';
      } else if (error.response?.status === 400) {
        errorMessage = error.response.data.message || 'Invalid form data';
      }
      
      alert(`Error: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error for this field when user starts typing
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  if (renderError) {
    return (
      <div>
        <Navbar />
        <div className="deploy-app-page">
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

  return (
    <div>
      <Navbar />
      <div className="deploy-app-page">
        <div className="deploy-app-container">
          <div className="deploy-app-header">
            <button className="btn-back" onClick={() => navigate('/applications')}>
              ← Back to Applications
            </button>
            <div className="header-content">
              <h1 className="deploy-app-title">🚀 Deploy New Application</h1>
              <p className="deploy-app-subtitle">
                Deploy your application from GitHub or Docker to AWS
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="deploy-app-form">
            {/* Application Name */}
            <div className="form-section">
              <label className="form-label">
                Application Name *
                {formErrors.name && <span className="error-text"> - {formErrors.name}</span>}
              </label>
              <input
                type="text"
                className={`form-input ${formErrors.name ? 'error' : ''}`}
                placeholder="my-awesome-app"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                required
              />
              <small className="form-hint">
                Use lowercase letters, numbers, and hyphens only
              </small>
            </div>

            {/* Deployment Method */}
            <div className="form-section">
              <label className="form-label">Deployment Method *</label>
              <div className="method-selector">
                <button
                  type="button"
                  className={`method-btn ${deploymentMethod === 'github' ? 'active' : ''}`}
                  onClick={() => setDeploymentMethod('github')}
                >
                  <div className="method-icon">🌐</div>
                  <div className="method-info">
                    <div className="method-name">GitHub Repository</div>
                    <div className="method-desc">Deploy from source code</div>
                  </div>
                </button>
                <button
                  type="button"
                  className={`method-btn ${deploymentMethod === 'docker' ? 'active' : ''}`}
                  onClick={() => setDeploymentMethod('docker')}
                >
                  <div className="method-icon">🐳</div>
                  <div className="method-info">
                    <div className="method-name">Docker Image</div>
                    <div className="method-desc">Deploy pre-built image</div>
                  </div>
                </button>
              </div>
            </div>

            {/* GitHub Configuration */}
            {deploymentMethod === 'github' && (
              <div className="config-section">
                <div className="section-header">
                  <h3 className="section-title">🌐 GitHub Configuration</h3>
                  <span className="section-subtitle">Deploy from your GitHub repository</span>
                </div>
                
                <div className="form-section">
                  <label className="form-label">
                    Repository URL *
                    {formErrors.githubRepoUrl && <span className="error-text"> - {formErrors.githubRepoUrl}</span>}
                  </label>
                  <input
                    type="url"
                    className={`form-input ${formErrors.githubRepoUrl ? 'error' : ''}`}
                    placeholder="https://github.com/username/repository"
                    value={formData.githubRepoUrl}
                    onChange={(e) => handleInputChange('githubRepoUrl', e.target.value)}
                    required
                  />
                </div>

                <div className="form-section">
                  <label className="form-label">GitHub Token (for private repos)</label>
                  <input
                    type="password"
                    className="form-input"
                    placeholder="ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx (optional)"
                    value={formData.githubToken}
                    onChange={(e) => handleInputChange('githubToken', e.target.value)}
                  />
                  <small className="form-help">
                    🔐 Required for private repositories. Generate at: 
                    <a href="https://github.com/settings/tokens" target="_blank" rel="noopener noreferrer"> GitHub Settings</a>
                  </small>
                </div>

                <div className="form-row">
                  <div className="form-section">
                    <label className="form-label">Branch</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="main"
                      value={formData.githubBranch}
                      onChange={(e) => handleInputChange('githubBranch', e.target.value)}
                    />
                  </div>

                  <div className="form-section">
                    <label className="form-label">Application Type</label>
                    <select
                      className="form-select"
                      value={formData.appType}
                      onChange={(e) => handleInputChange('appType', e.target.value)}
                    >
                      <option value="auto">Auto-detect</option>
                      <option value="nodejs">Node.js</option>
                      <option value="react">React</option>
                      <option value="nextjs">Next.js</option>
                      <option value="python">Python</option>
                      <option value="static">Static HTML</option>
                    </select>
                  </div>
                </div>

                <div className="form-section">
                  <label className="form-label">Build Command</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="npm install && npm run build"
                    value={formData.buildCommand}
                    onChange={(e) => handleInputChange('buildCommand', e.target.value)}
                  />
                  <small className="form-hint">
                    Leave empty if no build step is required
                  </small>
                </div>

                <div className="form-section">
                  <label className="form-label">
                    Start Command *
                    {formErrors.startCommand && <span className="error-text"> - {formErrors.startCommand}</span>}
                  </label>
                  <input
                    type="text"
                    className={`form-input ${formErrors.startCommand ? 'error' : ''}`}
                    placeholder="npm start"
                    value={formData.startCommand}
                    onChange={(e) => handleInputChange('startCommand', e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

            {/* Docker Configuration */}
            {deploymentMethod === 'docker' && (
              <div className="config-section">
                <div className="section-header">
                  <h3 className="section-title">🐳 Docker Configuration</h3>
                  <span className="section-subtitle">Deploy a pre-built Docker image</span>
                </div>
                
                <div className="form-row">
                  <div className="form-section" style={{ flex: 2 }}>
                    <label className="form-label">
                      Docker Image *
                      {formErrors.dockerImage && <span className="error-text"> - {formErrors.dockerImage}</span>}
                    </label>
                    <input
                      type="text"
                      className={`form-input ${formErrors.dockerImage ? 'error' : ''}`}
                      placeholder="nginx, node:18, username/image"
                      value={formData.dockerImage}
                      onChange={(e) => {
                        // Clean up the input - remove "docker pull" if user pastes it
                        let value = e.target.value.trim();
                        value = value.replace(/^docker\s+pull\s+/i, '');
                        handleInputChange('dockerImage', value);
                      }}
                      required
                    />
                    <small className="form-hint">
                      Enter just the image name (e.g., nginx, flyhii/triaright-frontend:sha-5063fe2)
                    </small>
                  </div>

                  <div className="form-section" style={{ flex: 1 }}>
                    <label className="form-label">Tag</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="latest"
                      value={formData.dockerTag}
                      onChange={(e) => handleInputChange('dockerTag', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Runtime Configuration */}
            <div className="config-section">
              <div className="section-header">
                <h3 className="section-title">⚙️ Runtime Configuration</h3>
                <span className="section-subtitle">Configure your application resources</span>
              </div>
              
              <div className="form-row">
                <div className="form-section">
                  <label className="form-label">Port</label>
                  <input
                    type="number"
                    className="form-input"
                    min="1"
                    max="65535"
                    value={formData.port}
                    onChange={(e) => handleInputChange('port', e.target.value)}
                  />
                </div>

                <div className="form-section">
                  <label className="form-label">CPU</label>
                  <select
                    className="form-select"
                    value={formData.cpu}
                    onChange={(e) => handleInputChange('cpu', e.target.value)}
                  >
                    <option value="256">256 (0.25 vCPU)</option>
                    <option value="512">512 (0.5 vCPU)</option>
                    <option value="1024">1024 (1 vCPU)</option>
                    <option value="2048">2048 (2 vCPU)</option>
                  </select>
                </div>

                <div className="form-section">
                  <label className="form-label">Memory (MB)</label>
                  <select
                    className="form-select"
                    value={formData.memory}
                    onChange={(e) => handleInputChange('memory', e.target.value)}
                  >
                    <option value="512">512 MB</option>
                    <option value="1024">1024 MB (1 GB)</option>
                    <option value="2048">2048 MB (2 GB)</option>
                    <option value="4096">4096 MB (4 GB)</option>
                  </select>
                </div>
              </div>

              <div className="form-section">
                <label className="form-label">Environment Variables</label>
                <textarea
                  className="form-textarea"
                  placeholder="NODE_ENV=production&#10;API_URL=https://api.example.com&#10;DATABASE_URL=mongodb://..."
                  rows={5}
                  value={formData.environmentVariables}
                  onChange={(e) => handleInputChange('environmentVariables', e.target.value)}
                />
                <small className="form-hint">One variable per line in KEY=VALUE format</small>
              </div>
            </div>

            {/* AWS Configuration */}
            <div className="config-section">
              <div className="section-header">
                <h3 className="section-title">☁️ AWS Configuration</h3>
                <span className="section-subtitle">Select your AWS account and deployment target</span>
              </div>
              
              <div className="form-section">
                <label className="form-label">
                  AWS Account *
                  {formErrors.awsAccountId && <span className="error-text"> - {formErrors.awsAccountId}</span>}
                </label>
                <select
                  className={`form-select ${formErrors.awsAccountId ? 'error' : ''}`}
                  value={formData.awsAccountId}
                  onChange={(e) => handleAwsAccountChange(e.target.value)}
                  required
                >
                  <option value="">Select AWS Account</option>
                  {awsAccounts.map(account => (
                    <option key={account._id} value={account._id}>
                      {account.accountName} ({account.region})
                    </option>
                  ))}
                </select>
                {awsAccounts.length === 0 && (
                  <small className="form-hint" style={{ color: '#ef4444' }}>
                    No AWS accounts found. Please add an AWS account first.
                  </small>
                )}
              </div>

              <div className="form-section">
                <label className="form-label">Deployment Target *</label>
                <div className="method-selector">
                  <button
                    type="button"
                    className={`method-btn ${deploymentTarget === 'ecs' ? 'active' : ''}`}
                    onClick={() => {
                      setDeploymentTarget('ecs');
                      setFormData(prev => ({ ...prev, ec2InstanceId: '' }));
                    }}
                  >
                    <div className="method-icon">📦</div>
                    <div className="method-info">
                      <div className="method-name">AWS ECS/Fargate</div>
                      <div className="method-desc">Serverless containers</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    className={`method-btn ${deploymentTarget === 'ec2' ? 'active' : ''}`}
                    onClick={() => {
                      setDeploymentTarget('ec2');
                      if (formData.awsAccountId) {
                        fetchEc2Instances(formData.awsAccountId);
                      }
                    }}
                  >
                    <div className="method-icon">💻</div>
                    <div className="method-info">
                      <div className="method-name">Existing EC2 Instance</div>
                      <div className="method-desc">Deploy to your EC2</div>
                    </div>
                  </button>
                </div>
              </div>

              {deploymentTarget === 'ec2' && (
                <div className="form-section">
                  <label className="form-label">
                    EC2 Instance *
                    {formErrors.ec2InstanceId && <span className="error-text"> - {formErrors.ec2InstanceId}</span>}
                  </label>
                  <select
                    className={`form-select ${formErrors.ec2InstanceId ? 'error' : ''}`}
                    value={formData.ec2InstanceId}
                    onChange={(e) => handleInputChange('ec2InstanceId', e.target.value)}
                    required
                    disabled={loadingInstances || !formData.awsAccountId}
                  >
                    <option value="">
                      {loadingInstances ? 'Loading instances...' : 'Select EC2 Instance'}
                    </option>
                    {ec2Instances.map(instance => (
                      <option key={instance.InstanceId} value={instance.InstanceId}>
                        {instance.Tags?.find(t => t.Key === 'Name')?.Value || instance.InstanceId} 
                        {' '}({instance.State?.Name}) - {instance.InstanceType}
                      </option>
                    ))}
                  </select>
                  {!loadingInstances && ec2Instances.length === 0 && formData.awsAccountId && (
                    <small className="form-hint" style={{ color: '#ef4444' }}>
                      No EC2 instances found in this account. Please create an EC2 instance first.
                    </small>
                  )}
                  {!formData.awsAccountId && (
                    <small className="form-hint">
                      Please select an AWS account first
                    </small>
                  )}
                </div>
              )}
            </div>

            {/* Submit */}
            <div className="form-actions">
              <button
                type="button"
                className="btn-cancel"
                onClick={() => navigate('/applications')}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-deploy"
                disabled={loading || awsAccounts.length === 0}
              >
                {loading ? (
                  <>
                    <span className="spinner-small"></span>
                    Deploying...
                  </>
                ) : (
                  '🚀 Deploy Application'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}