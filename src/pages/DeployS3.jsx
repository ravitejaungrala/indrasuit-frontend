import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../contexts/ToastContext';
import Navbar from '../components/Navbar';
import api from '../utils/api';

export default function DeployS3() {
  const navigate = useNavigate();
  const toast = useToast();
  const [accounts, setAccounts] = useState([]);
  const [formData, setFormData] = useState({
    // General Configuration
    bucketName: '',
    awsAccountId: '',
    region: 'us-east-1',
    bucketType: 'general-purpose', // general-purpose or directory
    
    // Access Management
    isPublic: false,
    blockPublicAcls: true,
    blockPublicPolicy: true,
    ignorePublicAcls: true,
    restrictPublicBuckets: true,
    
    // Versioning
    versioning: false,
    mfaDelete: false,
    
    // Encryption
    encryption: true,
    encryptionType: 'SSE-S3', // SSE-S3, SSE-KMS, SSE-C
    kmsKeyId: '',
    bucketKeyEnabled: true,
    
    // Logging & Monitoring
    serverAccessLogging: false,
    accessLogTargetBucket: '',
    accessLogTargetPrefix: '',
    cloudTrailLogging: false,
    
    // Lifecycle Management
    lifecycleEnabled: false,
    lifecycleRules: [],
    
    // Transfer Acceleration
    transferAcceleration: false,
    
    // Requester Pays
    requesterPays: false,
    
    // Static Website Hosting
    staticWebsiteHosting: false,
    indexDocument: 'index.html',
    errorDocument: 'error.html',
    
    // Cross-Origin Resource Sharing (CORS)
    corsEnabled: false,
    corsRules: [],
    
    // Notifications
    eventNotifications: false,
    notificationConfigurations: [],
    
    // Object Lock
    objectLockEnabled: false,
    objectLockMode: 'GOVERNANCE', // GOVERNANCE or COMPLIANCE
    objectLockRetentionDays: 1,
    
    // Replication
    crossRegionReplication: false,
    replicationRules: [],
    
    // Intelligent Tiering
    intelligentTiering: false,
    
    // Tags
    tags: [{ key: 'Environment', value: 'Production' }],
    
    // Table Bucket Specific
    tableFormat: 'iceberg',
    enableTableMetadata: true,
    enableSchemaEvolution: false,
    
    // Vector Bucket Specific
    vectorDimension: '768',
    customVectorDimension: '',
    distanceMetric: 'cosine',
    enableVectorIndex: true,
    enableSimilaritySearch: true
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
      console.log('Fetched AWS accounts for S3 deployment:', data.accounts); // Debug log
      setAccounts(data.accounts || []);
      
      if (!data.accounts || data.accounts.length === 0) {
        setError('No AWS accounts found. Please add an AWS account first.');
      }
    } catch (err) {
      console.error('Error fetching AWS accounts:', err); // Debug log
      setError('Failed to fetch AWS accounts: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const { data } = await api.post('/deploy/s3', formData);
      setSuccess(`Deployment started! ID: ${data.deploymentId}`);
      
      // Show toast notification
      toast.success(`🚀 S3 Deployment Started: ${formData.bucketName}`, 5000);
      
      setTimeout(() => navigate('/deployments'), 2000);
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Deployment failed';
      setError(errorMsg);
      toast.error(`❌ Deployment Failed: ${errorMsg}`, 5000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="container" style={{ paddingTop: '2rem', maxWidth: '800px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1rem' }}>Deploy S3 Bucket</h1>
        
        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '1rem', marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '0.5rem', color: '#1f2937' }}>
            🪣 S3 Bucket Types Available
          </h3>
          <div style={{ fontSize: '0.9rem', color: '#4b5563', lineHeight: '1.5' }}>
            <strong>General Purpose:</strong> Traditional S3 buckets for websites, backups, data lakes<br/>
            <strong>Directory:</strong> Ultra-low latency for high-performance applications<br/>
            <strong>Table:</strong> Structured data with Apache Iceberg, Delta Lake support<br/>
            <strong>Vector:</strong> AI/ML embeddings, similarity search, vector databases
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} className="card">
          {/* General Configuration */}
          <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: '#1f2937' }}>
              📋 General Configuration
            </h3>
            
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
              <label>AWS Region</label>
              <select
                value={formData.region}
                onChange={(e) => setFormData({ ...formData, region: e.target.value })}
              >
                <option value="us-east-1">US East (N. Virginia) us-east-1</option>
                <option value="us-west-2">US West (Oregon) us-west-2</option>
                <option value="eu-west-1">Europe (Ireland) eu-west-1</option>
                <option value="ap-northeast-1">Asia Pacific (Tokyo) ap-northeast-1</option>
                <option value="ap-south-1">Asia Pacific (Mumbai) ap-south-1</option>
              </select>
            </div>

            <div className="form-group">
              <label>Bucket Type</label>
              <select
                value={formData.bucketType}
                onChange={(e) => setFormData({ ...formData, bucketType: e.target.value })}
              >
                <option value="general-purpose">General Purpose (Recommended)</option>
                <option value="directory">Directory Buckets (Low-latency, Express One Zone)</option>
                <option value="table">Table Buckets (Structured data, Apache Iceberg)</option>
                <option value="vector">Vector Buckets (AI/ML embeddings, vector search)</option>
              </select>
              <small style={{ color: '#6b7280', fontSize: '0.875rem', display: 'block', marginTop: '0.5rem' }}>
                <strong>General Purpose:</strong> Recommended for most use cases and access patterns<br/>
                <strong>Directory:</strong> Faster processing within a single Availability Zone<br/>
                <strong>Table:</strong> Optimized for structured data with Apache Iceberg format<br/>
                <strong>Vector:</strong> Specialized for AI/ML workloads and vector embeddings
              </small>
            </div>

            {/* Table Bucket Configuration */}
            {formData.bucketType === 'table' && (
              <div style={{ background: '#f0f9ff', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
                <h4 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.5rem', color: '#0369a1' }}>
                  📊 Table Bucket Configuration
                </h4>
                <div className="form-group">
                  <label>Table Format</label>
                  <select
                    value={formData.tableFormat || 'iceberg'}
                    onChange={(e) => setFormData({ ...formData, tableFormat: e.target.value })}
                  >
                    <option value="iceberg">Apache Iceberg (Recommended)</option>
                    <option value="delta">Delta Lake</option>
                    <option value="hudi">Apache Hudi</option>
                  </select>
                </div>
                <div className="checkbox-group">
                  <input
                    type="checkbox"
                    id="enableTableMetadata"
                    checked={formData.enableTableMetadata || false}
                    onChange={(e) => setFormData({ ...formData, enableTableMetadata: e.target.checked })}
                  />
                  <label htmlFor="enableTableMetadata">Enable automatic table metadata management</label>
                </div>
                <div className="checkbox-group">
                  <input
                    type="checkbox"
                    id="enableSchemaEvolution"
                    checked={formData.enableSchemaEvolution || false}
                    onChange={(e) => setFormData({ ...formData, enableSchemaEvolution: e.target.checked })}
                  />
                  <label htmlFor="enableSchemaEvolution">Enable schema evolution</label>
                </div>
              </div>
            )}

            {/* Vector Bucket Configuration */}
            {formData.bucketType === 'vector' && (
              <div style={{ background: '#f0fdf4', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
                <h4 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.5rem', color: '#059669' }}>
                  🤖 Vector Bucket Configuration
                </h4>
                <div className="form-group">
                  <label>Vector Dimension</label>
                  <select
                    value={formData.vectorDimension || '768'}
                    onChange={(e) => setFormData({ ...formData, vectorDimension: e.target.value })}
                  >
                    <option value="128">128 dimensions</option>
                    <option value="256">256 dimensions</option>
                    <option value="512">512 dimensions</option>
                    <option value="768">768 dimensions (BERT/OpenAI)</option>
                    <option value="1024">1024 dimensions</option>
                    <option value="1536">1536 dimensions (OpenAI text-embedding-ada-002)</option>
                    <option value="custom">Custom dimension</option>
                  </select>
                </div>
                {formData.vectorDimension === 'custom' && (
                  <div className="form-group">
                    <label>Custom Dimension Size</label>
                    <input
                      type="number"
                      min="1"
                      max="65536"
                      value={formData.customVectorDimension || ''}
                      onChange={(e) => setFormData({ ...formData, customVectorDimension: e.target.value })}
                      placeholder="Enter dimension size (1-65536)"
                    />
                  </div>
                )}
                <div className="form-group">
                  <label>Distance Metric</label>
                  <select
                    value={formData.distanceMetric || 'cosine'}
                    onChange={(e) => setFormData({ ...formData, distanceMetric: e.target.value })}
                  >
                    <option value="cosine">Cosine Similarity</option>
                    <option value="euclidean">Euclidean Distance</option>
                    <option value="dot-product">Dot Product</option>
                    <option value="manhattan">Manhattan Distance</option>
                  </select>
                </div>
                <div className="checkbox-group">
                  <input
                    type="checkbox"
                    id="enableVectorIndex"
                    checked={formData.enableVectorIndex || true}
                    onChange={(e) => setFormData({ ...formData, enableVectorIndex: e.target.checked })}
                  />
                  <label htmlFor="enableVectorIndex">Enable automatic vector indexing</label>
                </div>
                <div className="checkbox-group">
                  <input
                    type="checkbox"
                    id="enableSimilaritySearch"
                    checked={formData.enableSimilaritySearch || true}
                    onChange={(e) => setFormData({ ...formData, enableSimilaritySearch: e.target.checked })}
                  />
                  <label htmlFor="enableSimilaritySearch">Enable similarity search API</label>
                </div>
              </div>
            )}

            <div className="form-group">
              <label>Bucket Name</label>
              <input
                type="text"
                value={formData.bucketName}
                onChange={(e) => setFormData({ ...formData, bucketName: e.target.value.toLowerCase() })}
                placeholder={
                  formData.bucketType === 'table' ? 'my-table-bucket-12345' :
                  formData.bucketType === 'vector' ? 'my-vector-bucket-12345' :
                  'my-unique-bucket-name-12345'
                }
                pattern="[a-z0-9][a-z0-9-]*[a-z0-9]"
                required
              />
              <small style={{ color: '#6b7280', fontSize: '0.875rem', display: 'block', marginTop: '0.5rem' }}>
                ⚠️ Must be globally unique across ALL AWS accounts<br/>
                • Use lowercase letters, numbers, and hyphens only<br/>
                • Must be 3-63 characters and begin/end with letter or number
                {formData.bucketType === 'table' && <><br/>• Table buckets support structured data queries</>}
                {formData.bucketType === 'vector' && <><br/>• Vector buckets optimize for similarity search</>}
              </small>
            </div>
          </div>

          {/* Access Management & Security */}
          <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: '#1f2937' }}>
              🔒 Access Management & Security
            </h3>
            
            <div className="checkbox-group">
              <input
                type="checkbox"
                id="isPublic"
                checked={formData.isPublic}
                onChange={(e) => setFormData({ ...formData, isPublic: e.target.checked })}
              />
              <label htmlFor="isPublic">Make bucket public</label>
            </div>

            <div className="checkbox-group">
              <input
                type="checkbox"
                id="blockPublicAcls"
                checked={formData.blockPublicAcls}
                onChange={(e) => setFormData({ ...formData, blockPublicAcls: e.target.checked })}
              />
              <label htmlFor="blockPublicAcls">Block public ACLs</label>
            </div>

            <div className="checkbox-group">
              <input
                type="checkbox"
                id="blockPublicPolicy"
                checked={formData.blockPublicPolicy}
                onChange={(e) => setFormData({ ...formData, blockPublicPolicy: e.target.checked })}
              />
              <label htmlFor="blockPublicPolicy">Block public bucket policies</label>
            </div>
          </div>

          {/* Versioning */}
          <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: '#1f2937' }}>
              📝 Versioning
            </h3>
            
            <div className="checkbox-group">
              <input
                type="checkbox"
                id="versioning"
                checked={formData.versioning}
                onChange={(e) => setFormData({ ...formData, versioning: e.target.checked })}
              />
              <label htmlFor="versioning">Enable versioning</label>
            </div>

            {formData.versioning && (
              <div className="checkbox-group">
                <input
                  type="checkbox"
                  id="mfaDelete"
                  checked={formData.mfaDelete}
                  onChange={(e) => setFormData({ ...formData, mfaDelete: e.target.checked })}
                />
                <label htmlFor="mfaDelete">Enable MFA Delete</label>
              </div>
            )}
          </div>

          {/* Encryption */}
          <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: '#1f2937' }}>
              🔐 Default Encryption
            </h3>
            
            <div className="checkbox-group">
              <input
                type="checkbox"
                id="encryption"
                checked={formData.encryption}
                onChange={(e) => setFormData({ ...formData, encryption: e.target.checked })}
              />
              <label htmlFor="encryption">Enable server-side encryption</label>
            </div>

            {formData.encryption && (
              <>
                <div className="form-group">
                  <label>Encryption Type</label>
                  <select
                    value={formData.encryptionType}
                    onChange={(e) => setFormData({ ...formData, encryptionType: e.target.value })}
                  >
                    <option value="SSE-S3">SSE-S3 (Amazon S3 managed keys)</option>
                    <option value="SSE-KMS">SSE-KMS (AWS Key Management Service)</option>
                  </select>
                </div>

                {formData.encryptionType === 'SSE-KMS' && (
                  <div className="form-group">
                    <label>KMS Key ID (Optional)</label>
                    <input
                      type="text"
                      value={formData.kmsKeyId}
                      onChange={(e) => setFormData({ ...formData, kmsKeyId: e.target.value })}
                      placeholder="arn:aws:kms:region:account:key/key-id"
                    />
                  </div>
                )}

                <div className="checkbox-group">
                  <input
                    type="checkbox"
                    id="bucketKeyEnabled"
                    checked={formData.bucketKeyEnabled}
                    onChange={(e) => setFormData({ ...formData, bucketKeyEnabled: e.target.checked })}
                  />
                  <label htmlFor="bucketKeyEnabled">Enable bucket key (reduces KMS costs)</label>
                </div>
              </>
            )}
          </div>

          {/* Advanced Features */}
          <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: '#1f2937' }}>
              ⚡ Advanced Features
            </h3>
            
            <div className="checkbox-group">
              <input
                type="checkbox"
                id="transferAcceleration"
                checked={formData.transferAcceleration}
                onChange={(e) => setFormData({ ...formData, transferAcceleration: e.target.checked })}
              />
              <label htmlFor="transferAcceleration">Enable Transfer Acceleration</label>
            </div>

            <div className="checkbox-group">
              <input
                type="checkbox"
                id="requesterPays"
                checked={formData.requesterPays}
                onChange={(e) => setFormData({ ...formData, requesterPays: e.target.checked })}
              />
              <label htmlFor="requesterPays">Enable Requester Pays</label>
            </div>

            <div className="checkbox-group">
              <input
                type="checkbox"
                id="intelligentTiering"
                checked={formData.intelligentTiering}
                onChange={(e) => setFormData({ ...formData, intelligentTiering: e.target.checked })}
              />
              <label htmlFor="intelligentTiering">Enable Intelligent Tiering</label>
            </div>
          </div>

          {/* Static Website Hosting - Only for General Purpose buckets */}
          {formData.bucketType === 'general-purpose' && (
            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: '#1f2937' }}>
                🌐 Static Website Hosting
              </h3>
              
              <div className="checkbox-group">
                <input
                  type="checkbox"
                  id="staticWebsiteHosting"
                  checked={formData.staticWebsiteHosting}
                  onChange={(e) => setFormData({ ...formData, staticWebsiteHosting: e.target.checked })}
                />
                <label htmlFor="staticWebsiteHosting">Enable static website hosting</label>
              </div>

            {formData.staticWebsiteHosting && (
              <>
                <div className="form-group">
                  <label>Index Document</label>
                  <input
                    type="text"
                    value={formData.indexDocument}
                    onChange={(e) => setFormData({ ...formData, indexDocument: e.target.value })}
                    placeholder="index.html"
                  />
                </div>

                <div className="form-group">
                  <label>Error Document</label>
                  <input
                    type="text"
                    value={formData.errorDocument}
                    onChange={(e) => setFormData({ ...formData, errorDocument: e.target.value })}
                    placeholder="error.html"
                  />
                </div>
              </>
            )}
            </div>
          )}

          {/* Tags */}
          <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: '#1f2937' }}>
              🏷️ Tags
            </h3>
            
            {formData.tags.map((tag, index) => (
              <div key={index} style={{ display: 'flex', gap: '1rem', marginBottom: '0.5rem' }}>
                <input
                  type="text"
                  placeholder="Key"
                  value={tag.key}
                  onChange={(e) => {
                    const newTags = [...formData.tags];
                    newTags[index].key = e.target.value;
                    setFormData({ ...formData, tags: newTags });
                  }}
                  style={{ flex: 1 }}
                />
                <input
                  type="text"
                  placeholder="Value"
                  value={tag.value}
                  onChange={(e) => {
                    const newTags = [...formData.tags];
                    newTags[index].value = e.target.value;
                    setFormData({ ...formData, tags: newTags });
                  }}
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  onClick={() => {
                    const newTags = formData.tags.filter((_, i) => i !== index);
                    setFormData({ ...formData, tags: newTags });
                  }}
                  style={{ padding: '0.5rem', background: '#ef4444', color: 'white', border: 'none', borderRadius: '4px' }}
                >
                  ✕
                </button>
              </div>
            ))}
            
            <button
              type="button"
              onClick={() => setFormData({ ...formData, tags: [...formData.tags, { key: '', value: '' }] })}
              style={{ padding: '0.5rem 1rem', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px' }}
            >
              + Add Tag
            </button>
          </div>

          <button type="submit" className="btn btn-success" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Deploying...' : 'Deploy S3 Bucket'}
          </button>
        </form>
      </div>
    </div>
  );
}
