import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import '../styles/DeployDashboard.css';

export default function DeployDashboard() {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = [
    { id: 'all', name: 'All Resources', icon: '🌐' },
    { id: 'compute', name: 'Compute', icon: '💻' },
    { id: 'storage', name: 'Storage', icon: '💾' },
    { id: 'database', name: 'Database', icon: '🗄️' },
    { id: 'networking', name: 'Networking', icon: '🌐' },
    { id: 'security', name: 'Security & Identity', icon: '🔐' },
    { id: 'containers', name: 'Containers', icon: '📦' },
    { id: 'serverless', name: 'Serverless', icon: '⚡' },
  ];

  const resources = [
    // Compute
    {
      id: 'ec2',
      name: 'EC2',
      fullName: 'Amazon EC2',
      description: 'Virtual servers in the cloud',
      category: 'compute',
      iconUrl: 'https://cdn.worldvectorlogo.com/logos/aws-ec2.svg',
      color: '#FF9900',
      path: '/deploy/ec2',
      status: 'available',
      popular: true,
    },
    {
      id: 'lambda',
      name: 'Lambda',
      fullName: 'AWS Lambda',
      description: 'Run code without servers',
      category: 'serverless',
      iconUrl: 'https://cdn.worldvectorlogo.com/logos/aws-lambda-1.svg',
      color: '#FF9900',
      path: '/deploy/lambda',
      status: 'coming-soon',
      popular: true,
    },
    {
      id: 'ecs',
      name: 'ECS',
      fullName: 'Amazon ECS',
      description: 'Container orchestration service',
      category: 'containers',
      iconUrl: 'https://cdn.worldvectorlogo.com/logos/aws-ecs.svg',
      color: '#FF9900',
      path: '/deploy/ecs',
      status: 'coming-soon',
    },
    {
      id: 'eks',
      name: 'EKS',
      fullName: 'Amazon EKS',
      description: 'Managed Kubernetes service',
      category: 'containers',
      iconUrl: 'https://cdn.worldvectorlogo.com/logos/aws-eks.svg',
      color: '#FF9900',
      path: '/deploy/eks',
      status: 'coming-soon',
    },

    // Storage
    {
      id: 's3',
      name: 'S3',
      fullName: 'Amazon S3',
      description: 'Object storage service',
      category: 'storage',
      iconUrl: 'https://cdn.worldvectorlogo.com/logos/aws-s3.svg',
      color: '#569A31',
      path: '/deploy/s3',
      status: 'available',
      popular: true,
    },
    {
      id: 'ebs',
      name: 'EBS',
      fullName: 'Amazon EBS',
      description: 'Block storage for EC2',
      category: 'storage',
      iconUrl: 'https://cdn.worldvectorlogo.com/logos/aws-ebs.svg',
      color: '#569A31',
      path: '/deploy/ebs',
      status: 'coming-soon',
    },
    {
      id: 'efs',
      name: 'EFS',
      fullName: 'Amazon EFS',
      description: 'Elastic file storage',
      category: 'storage',
      iconUrl: 'https://cdn.worldvectorlogo.com/logos/aws-efs.svg',
      color: '#569A31',
      path: '/deploy/efs',
      status: 'coming-soon',
    },

    // Database
    {
      id: 'rds',
      name: 'RDS',
      fullName: 'Amazon RDS',
      description: 'Managed relational database',
      category: 'database',
      iconUrl: 'https://cdn.worldvectorlogo.com/logos/aws-rds.svg',
      color: '#3B48CC',
      path: '/deploy/rds',
      status: 'coming-soon',
      popular: true,
    },
    {
      id: 'dynamodb',
      name: 'DynamoDB',
      fullName: 'Amazon DynamoDB',
      description: 'NoSQL database service',
      category: 'database',
      iconUrl: 'https://cdn.worldvectorlogo.com/logos/aws-dynamodb.svg',
      color: '#3B48CC',
      path: '/deploy/dynamodb',
      status: 'coming-soon',
    },
    {
      id: 'elasticache',
      name: 'ElastiCache',
      fullName: 'Amazon ElastiCache',
      description: 'In-memory caching',
      category: 'database',
      iconUrl: 'https://cdn.worldvectorlogo.com/logos/aws-elasticache.svg',
      color: '#3B48CC',
      path: '/deploy/elasticache',
      status: 'coming-soon',
    },

    // Networking
    {
      id: 'vpc',
      name: 'VPC',
      fullName: 'Amazon VPC',
      description: 'Virtual private cloud',
      category: 'networking',
      iconUrl: 'https://cdn.worldvectorlogo.com/logos/aws-vpc.svg',
      color: '#8C4FFF',
      path: '/deploy/vpc',
      status: 'coming-soon',
    },
    {
      id: 'alb',
      name: 'ELB',
      fullName: 'Elastic Load Balancing',
      description: 'Application load balancer',
      category: 'networking',
      iconUrl: 'https://cdn.worldvectorlogo.com/logos/aws-elastic-load-balancing.svg',
      color: '#8C4FFF',
      path: '/deploy/alb',
      status: 'coming-soon',
    },
    {
      id: 'cloudfront',
      name: 'CloudFront',
      fullName: 'Amazon CloudFront',
      description: 'Content delivery network',
      category: 'networking',
      iconUrl: 'https://cdn.worldvectorlogo.com/logos/aws-cloudfront.svg',
      color: '#8C4FFF',
      path: '/deploy/cloudfront',
      status: 'coming-soon',
    },
    {
      id: 'route53',
      name: 'Route 53',
      fullName: 'Amazon Route 53',
      description: 'DNS web service',
      category: 'networking',
      iconUrl: 'https://cdn.worldvectorlogo.com/logos/aws-route53.svg',
      color: '#8C4FFF',
      path: '/deploy/route53',
      status: 'coming-soon',
    },

    // Security & Identity
    {
      id: 'iam',
      name: 'IAM',
      fullName: 'AWS IAM',
      description: 'Identity and access management',
      category: 'security',
      iconUrl: 'https://cdn.worldvectorlogo.com/logos/aws-iam.svg',
      color: '#DD344C',
      path: '/deploy/iam',
      status: 'available',
      popular: true,
    },
    {
      id: 'iam-role',
      name: 'IAM Role',
      fullName: 'AWS IAM Role',
      description: 'AWS service permissions',
      category: 'security',
      iconUrl: 'https://cdn.worldvectorlogo.com/logos/aws-iam.svg',
      color: '#DD344C',
      path: '/deploy/iam-role',
      status: 'coming-soon',
    },
    {
      id: 'security-group',
      name: 'Security Group',
      fullName: 'EC2 Security Group',
      description: 'Virtual firewall rules',
      category: 'security',
      iconUrl: 'https://cdn.worldvectorlogo.com/logos/aws-ec2.svg',
      color: '#DD344C',
      path: '/deploy/security-group',
      status: 'coming-soon',
    },
    {
      id: 'kms',
      name: 'KMS',
      fullName: 'AWS KMS',
      description: 'Encryption key management',
      category: 'security',
      iconUrl: 'https://cdn.worldvectorlogo.com/logos/aws-kms.svg',
      color: '#DD344C',
      path: '/deploy/kms',
      status: 'coming-soon',
    },

    // Serverless
    {
      id: 'api-gateway',
      name: 'API Gateway',
      fullName: 'Amazon API Gateway',
      description: 'Create and manage APIs',
      category: 'serverless',
      iconUrl: 'https://cdn.worldvectorlogo.com/logos/aws-api-gateway.svg',
      color: '#FF9900',
      path: '/deploy/api-gateway',
      status: 'coming-soon',
    },
    {
      id: 'sns',
      name: 'SNS',
      fullName: 'Amazon SNS',
      description: 'Pub/sub messaging',
      category: 'serverless',
      iconUrl: 'https://cdn.worldvectorlogo.com/logos/aws-sns.svg',
      color: '#FF9900',
      path: '/deploy/sns',
      status: 'coming-soon',
    },
    {
      id: 'sqs',
      name: 'SQS',
      fullName: 'Amazon SQS',
      description: 'Message queuing service',
      category: 'serverless',
      iconUrl: 'https://cdn.worldvectorlogo.com/logos/aws-sqs.svg',
      color: '#FF9900',
      path: '/deploy/sqs',
      status: 'coming-soon',
    },
  ];

  const filteredResources = selectedCategory === 'all' 
    ? resources 
    : resources.filter(r => r.category === selectedCategory);

  const popularResources = resources.filter(r => r.popular);

  const handleResourceClick = (resource) => {
    if (resource.status === 'available') {
      navigate(resource.path);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="deploy-dashboard">
        <div className="deploy-dashboard-container">
          {/* Header */}
          <div className="deploy-header">
            <div className="deploy-header-content">
              <h1 className="deploy-title">
                <svg className="deploy-title-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                Deploy AWS Resources
              </h1>
              <p className="deploy-subtitle">
                Choose from our comprehensive catalog of AWS services and deploy with one click
              </p>
            </div>
          </div>

          {/* Popular Resources */}
          <div className="popular-section">
            <h2 className="section-title">
              <svg className="section-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
              Popular Resources
            </h2>
            <div className="popular-grid">
              {popularResources.map((resource) => (
                <div
                  key={resource.id}
                  className={`popular-card ${resource.status === 'coming-soon' ? 'disabled' : ''}`}
                  onClick={() => handleResourceClick(resource)}
                >
                  <div className="popular-card-icon">
                    <img 
                      src={resource.iconUrl} 
                      alt={resource.fullName}
                      className="aws-service-logo"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'block';
                      }}
                    />
                    <div className="aws-service-fallback" style={{ display: 'none', color: resource.color }}>
                      {resource.name}
                    </div>
                  </div>
                  <div className="popular-card-content">
                    <h3 className="popular-card-title">{resource.fullName}</h3>
                    <p className="popular-card-description">{resource.description}</p>
                  </div>
                  {resource.status === 'available' ? (
                    <svg className="popular-card-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  ) : (
                    <span className="coming-soon-badge">Coming Soon</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Category Filter */}
          <div className="category-filter">
            <h2 className="section-title">Browse by Category</h2>
            <div className="category-tabs">
              {categories.map((category) => (
                <button
                  key={category.id}
                  className={`category-tab ${selectedCategory === category.id ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(category.id)}
                >
                  <span className="category-icon">{category.icon}</span>
                  <span className="category-name">{category.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Resources Grid */}
          <div className="resources-section">
            <div className="resources-header">
              <h2 className="section-title">
                {selectedCategory === 'all' ? 'All Resources' : categories.find(c => c.id === selectedCategory)?.name}
              </h2>
              <span className="resources-count">{filteredResources.length} resources</span>
            </div>
            <div className="resources-grid">
              {filteredResources.map((resource) => (
                <div
                  key={resource.id}
                  className={`resource-card ${resource.status === 'coming-soon' ? 'disabled' : ''}`}
                  onClick={() => handleResourceClick(resource)}
                >
                  <div className="resource-card-header">
                    <div className="resource-icon">
                      <img 
                        src={resource.iconUrl} 
                        alt={resource.fullName}
                        className="aws-service-logo-small"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                      <div className="aws-service-fallback-small" style={{ display: 'none', color: resource.color }}>
                        {resource.name}
                      </div>
                    </div>
                    {resource.status === 'coming-soon' && (
                      <span className="status-badge coming-soon">Coming Soon</span>
                    )}
                    {resource.status === 'available' && (
                      <span className="status-badge available">Available</span>
                    )}
                  </div>
                  <h3 className="resource-title">{resource.fullName}</h3>
                  <p className="resource-description">{resource.description}</p>
                  {resource.status === 'available' && (
                    <button className="resource-deploy-btn">
                      Deploy Now
                      <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="quick-actions">
            <div className="quick-action-card">
              <svg className="quick-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h3>View Deployments</h3>
              <p>Check status of your deployed resources</p>
              <button className="quick-action-btn" onClick={() => navigate('/deployments')}>
                Go to Deployments
              </button>
            </div>
            <div className="quick-action-card">
              <svg className="quick-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
              </svg>
              <h3>AWS Accounts</h3>
              <p>Manage your AWS account credentials</p>
              <button className="quick-action-btn" onClick={() => navigate('/aws-accounts')}>
                Manage Accounts
              </button>
            </div>
            <div className="quick-action-card">
              <svg className="quick-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <h3>Dashboard</h3>
              <p>View overview and statistics</p>
              <button className="quick-action-btn" onClick={() => navigate('/dashboard')}>
                Go to Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
