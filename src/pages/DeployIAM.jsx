import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../utils/api';

export default function DeployIAM() {
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState([]);
  const [formData, setFormData] = useState({
    username: '',
    permissions: 'ReadOnlyAccess',
    awsAccountId: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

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
      setAccounts(data.accounts || []);
    } catch (err) {
      setError('Failed to fetch AWS accounts');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const { data } = await api.post('/deploy/iam', formData);
      setSuccess(`Deployment started! ID: ${data.deploymentId}`);
      setTimeout(() => navigate('/deployments'), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Deployment failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="container" style={{ paddingTop: '2rem', maxWidth: '800px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '2rem' }}>Deploy IAM User</h1>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} className="card">
          <div className="form-group">
            <label>AWS Account</label>
            <select
              value={formData.awsAccountId}
              onChange={(e) => setFormData({ ...formData, awsAccountId: e.target.value })}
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

          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              placeholder="john-doe"
              required
            />
          </div>

          <div className="form-group">
            <label>Permissions</label>
            <select
              value={formData.permissions}
              onChange={(e) => setFormData({ ...formData, permissions: e.target.value })}
            >
              <option value="ReadOnlyAccess">ReadOnlyAccess</option>
              <option value="PowerUserAccess">PowerUserAccess</option>
              <option value="AdministratorAccess">AdministratorAccess</option>
            </select>
            <small style={{ color: '#6b7280', fontSize: '0.875rem', display: 'block', marginTop: '0.5rem' }}>
              Choose the appropriate permission level for this user
            </small>
          </div>

          <div style={{ background: '#fef3c7', border: '1px solid #fbbf24', borderRadius: '8px', padding: '1rem', marginBottom: '1rem' }}>
            <p style={{ fontSize: '0.875rem', color: '#92400e' }}>
              <strong>Note:</strong> This will create an IAM user with the selected permissions. 
              Make sure to follow the principle of least privilege.
            </p>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', background: '#8b5cf6' }} disabled={loading}>
            {loading ? 'Deploying...' : 'Deploy IAM User'}
          </button>
        </form>
      </div>
    </div>
  );
}
