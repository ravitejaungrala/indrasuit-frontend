import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../contexts/ToastContext';
import Navbar from '../components/Navbar';
import api from '../utils/api';

export default function DeployEC2() {
  const navigate = useNavigate();
  const toast = useToast();
  const [accounts, setAccounts] = useState([]);
  const [formData, setFormData] = useState({
    instanceName: '',
    region: 'us-east-1',
    availabilityZone: '',
    instanceType: 't2.micro',
    amiId: '',
    keyPairOption: 'existing', // 'existing' or 'new'
    keyName: '',
    newKeyPairName: '',
    newKeyPairType: 'rsa',
    vpcId: '',
    subnetId: '',
    assignPublicIp: true,
    securityGroupIds: [],
    volumeSize: 20,
    volumeType: 'gp3',
    enableEncryption: true,
    iamRole: '',
    userData: '',
    shutdownBehavior: 'stop',
    enableMonitoring: false,
    awsAccountId: ''
  });
  
  // Additional state for dropdowns
  const [keyPairs, setKeyPairs] = useState([]);
  const [vpcs, setVpcs] = useState([]);
  const [subnets, setSubnets] = useState([]);
  const [securityGroups, setSecurityGroups] = useState([]);
  const [iamRoles, setIamRoles] = useState([]);
  const [showKeyPairModal, setShowKeyPairModal] = useState(false);
  const [showReview, setShowReview] = useState(false);
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const regions = [
    { value: 'us-east-1', label: 'US East (N. Virginia)' },
    { value: 'us-east-2', label: 'US East (Ohio)' },
    { value: 'us-west-1', label: 'US West (N. California)' },
    { value: 'us-west-2', label: 'US West (Oregon)' },
    { value: 'eu-west-1', label: 'Europe (Ireland)' },
    { value: 'eu-central-1', label: 'Europe (Frankfurt)' },
    { value: 'ap-south-1', label: 'Asia Pacific (Mumbai)' },
    { value: 'ap-southeast-1', label: 'Asia Pacific (Singapore)' },
  ];

  const availabilityZones = {
    'us-east-1': ['us-east-1a', 'us-east-1b', 'us-east-1c', 'us-east-1d'],
    'us-east-2': ['us-east-2a', 'us-east-2b', 'us-east-2c'],
    'us-west-1': ['us-west-1a', 'us-west-1b'],
    'us-west-2': ['us-west-2a', 'us-west-2b', 'us-west-2c'],
    'eu-west-1': ['eu-west-1a', 'eu-west-1b', 'eu-west-1c'],
    'eu-central-1': ['eu-central-1a', 'eu-central-1b', 'eu-central-1c'],
    'ap-south-1': ['ap-south-1a', 'ap-south-1b'],
    'ap-southeast-1': ['ap-southeast-1a', 'ap-southeast-1b', 'ap-southeast-1c'],
  };

  const instanceTypes = [
    { value: 't2.micro', label: 't2.micro (1 vCPU, 1 GB RAM) - $8.50/month - Free Tier' },
    { value: 't2.small', label: 't2.small (1 vCPU, 2 GB RAM) - $17/month' },
    { value: 't2.medium', label: 't2.medium (2 vCPU, 4 GB RAM) - $34/month' },
    { value: 't3.micro', label: 't3.micro (2 vCPU, 1 GB RAM) - $7.50/month' },
    { value: 't3.small', label: 't3.small (2 vCPU, 2 GB RAM) - $15/month' },
    { value: 't3.medium', label: 't3.medium (2 vCPU, 4 GB RAM) - $30/month' },
  ];

  const commonAMIs = [
    { id: 'ami-0c55b159cbfafe1f0', name: 'Amazon Linux 2023', region: 'us-east-1' },
    { id: 'ami-0557a15b87f6559cf', name: 'Ubuntu 22.04 LTS', region: 'us-east-1' },
    { id: 'ami-0d70546e43a941d70', name: 'Amazon Linux 2023', region: 'us-west-2' },
    { id: 'ami-0735c191cf914754d', name: 'Ubuntu 22.04 LTS', region: 'us-west-2' },
  ];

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
      const { data } = await api.get('/aws/accounts');
      console.log('Fetched AWS accounts for EC2 deployment:', data.accounts); // Debug log
      setAccounts(data.accounts || []);
      
      if (!data.accounts || data.accounts.length === 0) {
        setError('No AWS accounts found. Please add an AWS account first.');
      }
    } catch (err) {
      console.error('Error fetching AWS accounts:', err); // Debug log
      setError('Failed to fetch AWS accounts: ' + (err.response?.data?.error || err.message));
    }
  };

  const fetchKeyPairs = async (accountId, region) => {
    try {
      const { data } = await api.get(`/ec2/key-pairs?accountId=${accountId}&region=${region}`);
      setKeyPairs(data.keyPairs || []);
    } catch (err) {
      console.error('Failed to fetch key pairs:', err);
    }
  };

  const fetchVPCs = async (accountId, region) => {
    try {
      const { data } = await api.get(`/ec2/vpcs?accountId=${accountId}&region=${region}`);
      setVpcs(data.vpcs || []);
    } catch (err) {
      console.error('Failed to fetch VPCs:', err);
    }
  };

  const fetchSubnets = async (accountId, region, vpcId) => {
    try {
      const { data } = await api.get(`/ec2/subnets?accountId=${accountId}&region=${region}&vpcId=${vpcId}`);
      setSubnets(data.subnets || []);
    } catch (err) {
      console.error('Failed to fetch subnets:', err);
    }
  };

  const fetchSecurityGroups = async (accountId, region, vpcId) => {
    try {
      const { data } = await api.get(`/ec2/security-groups?accountId=${accountId}&region=${region}&vpcId=${vpcId}`);
      setSecurityGroups(data.securityGroups || []);
    } catch (err) {
      console.error('Failed to fetch security groups:', err);
    }
  };

  const fetchIAMRoles = async (accountId) => {
    try {
      const { data } = await api.get(`/ec2/iam-roles?accountId=${accountId}`);
      setIamRoles(data.roles || []);
    } catch (err) {
      console.error('Failed to fetch IAM roles:', err);
    }
  };

  const handleCreateKeyPair = async () => {
    // Validation
    if (!formData.awsAccountId) {
      toast.error('Please select an AWS account first');
      setShowKeyPairModal(false);
      return;
    }

    if (!formData.newKeyPairName) {
      toast.error('Please enter a key pair name');
      return;
    }

    // Validate key pair name format
    if (!/^[a-zA-Z0-9_-]+$/.test(formData.newKeyPairName)) {
      toast.error('Key pair name can only contain letters, numbers, hyphens, and underscores');
      return;
    }

    setLoading(true);
    toast.info('Creating key pair...', 2000);

    try {
      const { data } = await api.post('/ec2/create-key-pair', {
        awsAccountId: formData.awsAccountId,
        region: formData.region,
        keyPairName: formData.newKeyPairName,
        keyPairType: formData.newKeyPairType
      });

      // Auto-download private key
      const blob = new Blob([data.privateKey], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${formData.newKeyPairName}.pem`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      toast.success(`✅ Key pair "${formData.newKeyPairName}" created and downloaded!`);
      setFormData({ ...formData, keyName: formData.newKeyPairName, keyPairOption: 'existing', newKeyPairName: '' });
      setShowKeyPairModal(false);
      
      // Refresh key pairs list
      await fetchKeyPairs(formData.awsAccountId, formData.region);
    } catch (err) {
      console.error('Key pair creation error:', err);
      const errorMsg = err.response?.data?.error || err.message || 'Failed to create key pair';
      toast.error(`❌ ${errorMsg}`);
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // Handle region change - fetch resources for new region
  const handleRegionChange = (region) => {
    setFormData({ ...formData, region, availabilityZone: '', vpcId: '', subnetId: '', securityGroupIds: [] });
    if (formData.awsAccountId) {
      fetchKeyPairs(formData.awsAccountId, region);
      fetchVPCs(formData.awsAccountId, region);
      fetchIAMRoles(formData.awsAccountId);
    }
  };

  // Handle VPC change - fetch subnets and security groups
  const handleVPCChange = (vpcId) => {
    setFormData({ ...formData, vpcId, subnetId: '', securityGroupIds: [] });
    if (vpcId && formData.awsAccountId) {
      fetchSubnets(formData.awsAccountId, formData.region, vpcId);
      fetchSecurityGroups(formData.awsAccountId, formData.region, vpcId);
    }
  };

  // Handle AWS account change
  const handleAccountChange = (accountId) => {
    setFormData({ ...formData, awsAccountId: accountId });
    if (accountId) {
      fetchKeyPairs(accountId, formData.region);
      fetchVPCs(accountId, formData.region);
      fetchIAMRoles(accountId);
    }
  };

  const handleReview = (e) => {
    e.preventDefault();
    setShowReview(true);
  };

  const handleSubmit = async () => {
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const deploymentData = {
        awsAccountId: formData.awsAccountId,
        instance_name: formData.instanceName,
        region: formData.region,
        availability_zone: formData.availabilityZone,
        instance_type: formData.instanceType,
        ami_id: formData.amiId,
        key_name: formData.keyName,
        vpc_id: formData.vpcId,
        subnet_id: formData.subnetId,
        assign_public_ip: formData.assignPublicIp,
        security_group_ids: formData.securityGroupIds,
        root_volume_size: formData.volumeSize,
        root_volume_type: formData.volumeType,
        enable_ebs_encryption: formData.enableEncryption,
        iam_role: formData.iamRole,
        user_data: formData.userData,
        shutdown_behavior: formData.shutdownBehavior,
        enable_monitoring: formData.enableMonitoring,
      };

      const { data} = await api.post('/deploy/ec2', deploymentData);
      setSuccess(`EC2 deployment started! ID: ${data.deploymentId}`);
      
      // Show toast notification
      toast.success(`🚀 EC2 Deployment Started: ${formData.instanceName}`, 5000);
      
      setTimeout(() => navigate('/deployments'), 2000);
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Deployment failed';
      setError(errorMsg);
      toast.error(`❌ Deployment Failed: ${errorMsg}`, 5000);
    } finally {
      setLoading(false);
    }
  };

  if (showReview) {
    return (
      <div>
        <Navbar />
        <div className="container" style={{ paddingTop: '2rem', maxWidth: '800px' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '2rem' }}>Review and Launch</h1>

          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          <div className="card">
            <h3>Instance Configuration</h3>
            <div style={{ marginBottom: '1rem' }}>
              <strong>Instance Name:</strong> {formData.instanceName}<br/>
              <strong>Region:</strong> {formData.region}<br/>
              <strong>Availability Zone:</strong> {formData.availabilityZone || 'Auto-assign'}<br/>
              <strong>Instance Type:</strong> {formData.instanceType}<br/>
              <strong>AMI ID:</strong> {formData.amiId}<br/>
              <strong>Key Pair:</strong> {formData.keyName}<br/>
            </div>

            <h3>Network Configuration</h3>
            <div style={{ marginBottom: '1rem' }}>
              <strong>VPC:</strong> {formData.vpcId || 'Default'}<br/>
              <strong>Subnet:</strong> {formData.subnetId || 'Auto-assign'}<br/>
              <strong>Public IP:</strong> {formData.assignPublicIp ? 'Yes' : 'No'}<br/>
              <strong>Security Groups:</strong> {formData.securityGroupIds.length || 'Default'}<br/>
            </div>

            <h3>Storage</h3>
            <div style={{ marginBottom: '1rem' }}>
              <strong>Volume Size:</strong> {formData.volumeSize} GB<br/>
              <strong>Volume Type:</strong> {formData.volumeType}<br/>
              <strong>Encryption:</strong> {formData.enableEncryption ? 'Enabled' : 'Disabled'}<br/>
            </div>

            <h3>Advanced Settings</h3>
            <div style={{ marginBottom: '1rem' }}>
              <strong>IAM Role:</strong> {formData.iamRole || 'None'}<br/>
              <strong>User Data:</strong> {formData.userData ? 'Configured' : 'None'}<br/>
              <strong>Shutdown Behavior:</strong> {formData.shutdownBehavior}<br/>
              <strong>Monitoring:</strong> {formData.enableMonitoring ? 'Enabled' : 'Disabled'}<br/>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
              <button 
                type="button" 
                onClick={() => setShowReview(false)} 
                className="btn"
                style={{ flex: 1 }}
              >
                Back to Edit
              </button>
              <button 
                type="button" 
                onClick={handleSubmit} 
                className="btn btn-success"
                style={{ flex: 1 }}
                disabled={loading}
              >
                {loading ? 'Launching...' : 'Launch Instance'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="container" style={{ paddingTop: '2rem', maxWidth: '800px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '2rem' }}>Launch EC2 Instance</h1>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {/* Key Pair Creation Modal */}
        {showKeyPairModal && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}>
            <div className="card" style={{ maxWidth: '500px', width: '90%' }}>
              <h2>Create New Key Pair</h2>
              <div className="form-group">
                <label>Key Pair Name *</label>
                <input
                  type="text"
                  value={formData.newKeyPairName}
                  onChange={(e) => setFormData({ ...formData, newKeyPairName: e.target.value })}
                  placeholder="my-key-pair"
                  required
                />
              </div>
              <div className="form-group">
                <label>Key Pair Type *</label>
                <select
                  value={formData.newKeyPairType}
                  onChange={(e) => setFormData({ ...formData, newKeyPairType: e.target.value })}
                >
                  <option value="rsa">RSA</option>
                  <option value="ed25519">ED25519</option>
                </select>
              </div>
              <div style={{ background: '#FFF3CD', padding: '1rem', borderRadius: '4px', marginBottom: '1rem' }}>
                ⚠️ The private key will download automatically. Save it securely - you won't be able to download it again!
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button 
                  type="button" 
                  onClick={() => setShowKeyPairModal(false)} 
                  className="btn"
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
                <button 
                  type="button" 
                  onClick={handleCreateKeyPair} 
                  className="btn btn-success"
                  style={{ flex: 1 }}
                  disabled={loading}
                >
                  {loading ? 'Creating...' : 'Create Key Pair'}
                </button>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleReview} className="card">
          {/* AWS Account */}
          <div className="form-group">
            <label>AWS Account *</label>
            <select
              value={formData.awsAccountId}
              onChange={(e) => handleAccountChange(e.target.value)}
              required
            >
              <option value="">Select AWS Account</option>
              {accounts.map((acc) => (
                <option key={acc._id} value={acc._id}>
                  {acc.accountName} ({acc.region})
                </option>
              ))}
            </select>
          </div>

          {/* Instance Name */}
          <div className="form-group">
            <label>Instance Name *</label>
            <input
              type="text"
              value={formData.instanceName}
              onChange={(e) => setFormData({ ...formData, instanceName: e.target.value })}
              placeholder="my-web-server"
              required
            />
            <small>A friendly name to identify your instance</small>
          </div>

          {/* Region */}
          <div className="form-group">
            <label>Region *</label>
            <select
              value={formData.region}
              onChange={(e) => handleRegionChange(e.target.value)}
              required
            >
              {regions.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
            <small>Geographic location where your instance will run</small>
          </div>

          {/* Availability Zone */}
          <div className="form-group">
            <label>Availability Zone</label>
            <select
              value={formData.availabilityZone}
              onChange={(e) => setFormData({ ...formData, availabilityZone: e.target.value })}
            >
              <option value="">No preference (Auto-assign)</option>
              {(availabilityZones[formData.region] || []).map((az) => (
                <option key={az} value={az}>{az}</option>
              ))}
            </select>
            <small>Specific data center within the region (optional)</small>
          </div>

          {/* AMI Selection */}
          <div className="form-group">
            <label>AMI ID *</label>
            <input
              type="text"
              value={formData.amiId}
              onChange={(e) => setFormData({ ...formData, amiId: e.target.value })}
              placeholder="ami-0c55b159cbfafe1f0"
              pattern="ami-[a-z0-9]{8,}"
              required
            />
            <small>Quick select:</small>
            <div style={{ marginTop: '0.5rem' }}>
              {commonAMIs.filter(ami => ami.region === formData.region).map((ami) => (
                <button
                  key={ami.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, amiId: ami.id })}
                  style={{
                    padding: '0.5rem 1rem',
                    fontSize: '0.875rem',
                    background: '#f3f4f6',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.375rem',
                    cursor: 'pointer',
                    marginRight: '0.5rem',
                    marginBottom: '0.5rem'
                  }}
                >
                  {ami.name}
                </button>
              ))}
            </div>
          </div>

          {/* Instance Type */}
          <div className="form-group">
            <label>Instance Type *</label>
            <select
              value={formData.instanceType}
              onChange={(e) => setFormData({ ...formData, instanceType: e.target.value })}
              required
            >
              {instanceTypes.map((type) => (
                <option key={type.value} value={type.value}>{type.label}</option>
              ))}
            </select>
            <small>Choose based on your CPU and memory requirements</small>
          </div>

          {/* Key Pair */}
          <div className="form-group">
            <label>Key Pair *</label>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <label style={{ display: 'flex', alignItems: 'center' }}>
                <input
                  type="radio"
                  value="existing"
                  checked={formData.keyPairOption === 'existing'}
                  onChange={(e) => setFormData({ ...formData, keyPairOption: e.target.value })}
                  style={{ marginRight: '0.5rem' }}
                />
                Use existing key pair
              </label>
              <label style={{ display: 'flex', alignItems: 'center' }}>
                <input
                  type="radio"
                  value="new"
                  checked={formData.keyPairOption === 'new'}
                  onChange={(e) => setFormData({ ...formData, keyPairOption: e.target.value })}
                  style={{ marginRight: '0.5rem' }}
                />
                Create new key pair
              </label>
            </div>

            {formData.keyPairOption === 'existing' ? (
              <select
                value={formData.keyName}
                onChange={(e) => setFormData({ ...formData, keyName: e.target.value })}
                required
              >
                <option value="">Select key pair</option>
                {keyPairs.map((kp) => (
                  <option key={kp.name} value={kp.name}>{kp.name}</option>
                ))}
              </select>
            ) : (
              <div>
                <button
                  type="button"
                  onClick={() => {
                    if (!formData.awsAccountId) {
                      toast.error('Please select an AWS account first');
                      setFormData({ ...formData, keyPairOption: 'existing' });
                      return;
                    }
                    setShowKeyPairModal(true);
                  }}
                  className="btn btn-primary"
                  style={{ width: '100%', marginBottom: '0.5rem' }}
                >
                  🔑 Create New Key Pair
                </button>
                <small style={{ display: 'block', color: '#6b7280' }}>
                  Click the button above to create a new SSH key pair
                </small>
              </div>
            )}
            <small>SSH key for instance access. Private key downloads automatically for new keys.</small>
          </div>

          {/* Network Configuration */}
          <h3 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Network Configuration</h3>

          <div className="form-group">
            <label>VPC</label>
            <select
              value={formData.vpcId}
              onChange={(e) => handleVPCChange(e.target.value)}
            >
              <option value="">Default VPC</option>
              {vpcs.map((vpc) => (
                <option key={vpc.id} value={vpc.id}>{vpc.name || vpc.id}</option>
              ))}
            </select>
            <small>Virtual Private Cloud for network isolation</small>
          </div>

          <div className="form-group">
            <label>Subnet</label>
            <select
              value={formData.subnetId}
              onChange={(e) => setFormData({ ...formData, subnetId: e.target.value })}
              disabled={!formData.vpcId}
            >
              <option value="">Auto-assign</option>
              {subnets.map((subnet) => (
                <option key={subnet.id} value={subnet.id}>
                  {subnet.name || subnet.id} ({subnet.availabilityZone})
                </option>
              ))}
            </select>
            <small>IP address range within VPC</small>
          </div>

          <div className="checkbox-group">
            <input
              type="checkbox"
              id="publicIp"
              checked={formData.assignPublicIp}
              onChange={(e) => setFormData({ ...formData, assignPublicIp: e.target.checked })}
            />
            <label htmlFor="publicIp">Auto-assign Public IP</label>
          </div>

          <div className="form-group">
            <label>Security Groups</label>
            <select
              multiple
              value={formData.securityGroupIds}
              onChange={(e) => {
                const selected = Array.from(e.target.selectedOptions, option => option.value);
                setFormData({ ...formData, securityGroupIds: selected });
              }}
              style={{ height: '100px' }}
            >
              {securityGroups.map((sg) => (
                <option key={sg.id} value={sg.id}>{sg.name} - {sg.description}</option>
              ))}
            </select>
            <small>Hold Ctrl/Cmd to select multiple. Leave empty for default security group.</small>
          </div>

          {/* Storage Configuration */}
          <h3 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Storage Configuration</h3>

          <div className="form-group">
            <label>Root Volume Size (GB) *</label>
            <input
              type="number"
              value={formData.volumeSize}
              onChange={(e) => setFormData({ ...formData, volumeSize: parseInt(e.target.value) })}
              min="8"
              max="16384"
              required
            />
            <small>Minimum 8 GB, Maximum 16384 GB</small>
          </div>

          <div className="form-group">
            <label>Volume Type *</label>
            <select
              value={formData.volumeType}
              onChange={(e) => setFormData({ ...formData, volumeType: e.target.value })}
              required
            >
              <option value="gp3">General Purpose SSD (gp3) - Recommended</option>
              <option value="gp2">General Purpose SSD (gp2)</option>
              <option value="io1">Provisioned IOPS SSD (io1)</option>
              <option value="io2">Provisioned IOPS SSD (io2)</option>
            </select>
          </div>

          <div className="checkbox-group">
            <input
              type="checkbox"
              id="encryption"
              checked={formData.enableEncryption}
              onChange={(e) => setFormData({ ...formData, enableEncryption: e.target.checked })}
            />
            <label htmlFor="encryption">Enable EBS Encryption (Recommended)</label>
          </div>

          {/* IAM Role */}
          <h3 style={{ marginTop: '2rem', marginBottom: '1rem' }}>IAM Role (Optional)</h3>

          <div className="form-group">
            <label>IAM Instance Profile</label>
            <select
              value={formData.iamRole}
              onChange={(e) => setFormData({ ...formData, iamRole: e.target.value })}
            >
              <option value="">None</option>
              {iamRoles.map((role) => (
                <option key={role.name} value={role.name}>{role.name}</option>
              ))}
            </select>
            <small>Allows instance to access AWS services without storing credentials</small>
          </div>

          {/* Advanced Settings */}
          <h3 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Advanced Settings</h3>

          <div className="form-group">
            <label>User Data (Optional)</label>
            <textarea
              value={formData.userData}
              onChange={(e) => setFormData({ ...formData, userData: e.target.value })}
              placeholder="#!/bin/bash&#10;yum update -y&#10;yum install -y nginx"
              rows="6"
              style={{ fontFamily: 'monospace' }}
            />
            <small>Script to run when instance starts (max 16 KB)</small>
          </div>

          <div className="form-group">
            <label>Shutdown Behavior *</label>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <label style={{ display: 'flex', alignItems: 'center' }}>
                <input
                  type="radio"
                  value="stop"
                  checked={formData.shutdownBehavior === 'stop'}
                  onChange={(e) => setFormData({ ...formData, shutdownBehavior: e.target.value })}
                  style={{ marginRight: '0.5rem' }}
                />
                Stop (can restart later)
              </label>
              <label style={{ display: 'flex', alignItems: 'center' }}>
                <input
                  type="radio"
                  value="terminate"
                  checked={formData.shutdownBehavior === 'terminate'}
                  onChange={(e) => setFormData({ ...formData, shutdownBehavior: e.target.value })}
                  style={{ marginRight: '0.5rem' }}
                />
                Terminate (delete instance)
              </label>
            </div>
            <small>Action when OS shuts down</small>
          </div>

          <div className="checkbox-group">
            <input
              type="checkbox"
              id="monitoring"
              checked={formData.enableMonitoring}
              onChange={(e) => setFormData({ ...formData, enableMonitoring: e.target.checked })}
            />
            <label htmlFor="monitoring">Enable Detailed CloudWatch Monitoring (+$2.10/month)</label>
          </div>

          <button type="submit" className="btn btn-success" style={{ width: '100%', marginTop: '2rem' }} disabled={loading}>
            Review and Launch
          </button>
        </form>
      </div>
    </div>
  );
}
