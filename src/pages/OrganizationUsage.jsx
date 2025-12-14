import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api'; // Import your centralized api instance
import Navbar from '../components/Navbar';
import '../styles/OrganizationUsage.css'; // Create this CSS file for styling

const OrganizationUsage = () => {
  const [usage, setUsage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeRange, setTimeRange] = useState('month'); // 'month', 'week', 'day'
  const navigate = useNavigate();

  useEffect(() => {
    fetchUsage();
  }, [timeRange]);

  const fetchUsage = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('📡 Fetching organization usage...');
      
      // Using the centralized api instance
      const response = await api.get('/organization/usage', {
        params: { period: timeRange }
      });
      
      console.log('✅ Usage data received:', response.data);
      setUsage(response.data);
      
    } catch (error) {
      console.error('❌ Error fetching usage:', error);
      
      if (error.response?.status === 404) {
        setError('Usage data not available');
      } else if (error.isNetworkError) {
        setError('Network error. Please check your connection.');
      } else {
        setError('Failed to load usage data');
      }
    } finally {
      setLoading(false);
    }
  };

  const getPercentage = (current, max) => {
    if (max === -1 || max === 0) return 0;
    if (max === undefined) return 0;
    return Math.min(Math.round((current / max) * 100), 100);
  };

  const getPercentageColor = (percentage) => {
    if (percentage >= 90) return '#ef4444'; // Red for high usage
    if (percentage >= 75) return '#f59e0b'; // Orange for medium-high
    if (percentage >= 50) return '#3b82f6'; // Blue for medium
    return '#10b981'; // Green for low
  };

  const getUsageLevel = (percentage) => {
    if (percentage >= 90) return 'High';
    if (percentage >= 75) return 'Medium-High';
    if (percentage >= 50) return 'Medium';
    if (percentage >= 25) return 'Low';
    return 'Very Low';
  };

  const formatNumber = (num) => {
    if (num === -1) return 'Unlimited';
    if (num === 0) return '0';
    return num.toLocaleString();
  };

  const getUsageIcon = (type) => {
    const icons = {
      awsAccounts: '☁️',
      deployments: '🚀',
      deploymentsThisMonth: '📊',
      users: '👥',
      storage: '💾',
      bandwidth: '📡'
    };
    return icons[type] || '📈';
  };

  if (loading && !usage) {
    return (
      <>
        <Navbar />
        <div className="organization-usage">
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading usage data...</p>
          </div>
        </div>
      </>
    );
  }

  if (error && !usage) {
    return (
      <>
        <Navbar />
        <div className="organization-usage">
          <div className="error-container">
            <div className="error-icon">⚠️</div>
            <h2>Unable to Load Usage Data</h2>
            <p className="error-message">{error}</p>
            <button onClick={fetchUsage} className="btn-primary">
              Retry
            </button>
          </div>
        </div>
      </>
    );
  }

  if (!usage) {
    return (
      <>
        <Navbar />
        <div className="organization-usage">
          <div className="empty-container">
            <div className="empty-icon">📊</div>
            <h2>No Usage Data Available</h2>
            <p>Start using services to see usage statistics here</p>
            <button onClick={() => navigate('/dashboard')} className="btn-primary">
              Go to Dashboard
            </button>
          </div>
        </div>
      </>
    );
  }

  const usageItems = [
    {
      id: 'awsAccounts',
      title: 'AWS Accounts',
      current: usage.usage?.awsAccounts || 0,
      max: usage.limits?.maxAWSAccounts || 0,
      description: 'Active AWS accounts connected to your organization',
      icon: '☁️'
    },
    {
      id: 'deployments',
      title: 'Total Deployments',
      current: usage.usage?.deployments || 0,
      max: usage.limits?.maxDeployments || 0,
      description: 'All-time deployment count',
      icon: '🚀'
    },
    {
      id: 'deploymentsThisMonth',
      title: 'Monthly Deployments',
      current: usage.usage?.deploymentsThisMonth || 0,
      max: usage.limits?.maxDeploymentsPerMonth || 0,
      description: 'Deployments made this month',
      icon: '📊'
    },
    {
      id: 'users',
      title: 'Team Members',
      current: usage.usage?.users || 0,
      max: usage.limits?.maxUsers || 0,
      description: 'Active organization members',
      icon: '👥'
    }
  ];

  return (
    <>
      <Navbar />
      <div className="organization-usage">
        <div className="usage-container">
          {/* Header */}
          <div className="usage-header">
            <div className="header-content">
              <h1>📊 Usage & Limits</h1>
              <p className="header-subtitle">
                Monitor your organization's resource usage against plan limits
              </p>
            </div>
            <div className="header-stats">
              <div className="plan-badge">
                <span className="plan-name">{usage.subscription?.plan?.toUpperCase() || 'FREE'}</span>
                <span className={`plan-status ${usage.subscription?.status?.toLowerCase() || 'active'}`}>
                  {usage.subscription?.status || 'Active'}
                </span>
              </div>
            </div>
          </div>

          {/* Time Range Selector */}
          <div className="time-range-selector">
            <button
              className={`range-btn ${timeRange === 'day' ? 'active' : ''}`}
              onClick={() => setTimeRange('day')}
            >
              Today
            </button>
            <button
              className={`range-btn ${timeRange === 'week' ? 'active' : ''}`}
              onClick={() => setTimeRange('week')}
            >
              This Week
            </button>
            <button
              className={`range-btn ${timeRange === 'month' ? 'active' : ''}`}
              onClick={() => setTimeRange('month')}
            >
              This Month
            </button>
            <button
              className="refresh-btn"
              onClick={fetchUsage}
              disabled={loading}
              title="Refresh usage data"
            >
              ↻
            </button>
          </div>

          {/* Usage Grid */}
          <div className="usage-grid">
            {usageItems.map((item) => {
              const percentage = getPercentage(item.current, item.max);
              const color = getPercentageColor(percentage);
              const usageLevel = getUsageLevel(percentage);
              
              return (
                <div key={item.id} className="usage-card">
                  <div className="usage-card-header">
                    <div className="usage-icon">
                      {item.icon}
                    </div>
                    <div className="usage-info">
                      <h3 className="usage-title">{item.title}</h3>
                      <p className="usage-description">{item.description}</p>
                    </div>
                  </div>
                  
                  <div className="usage-numbers">
                    <div className="usage-current">
                      <span className="current-value">{formatNumber(item.current)}</span>
                      <span className="current-label">Current</span>
                    </div>
                    <div className="usage-max">
                      <span className="max-value">{formatNumber(item.max)}</span>
                      <span className="max-label">Limit</span>
                    </div>
                    <div className="usage-percentage">
                      <span 
                        className="percentage-value"
                        style={{ color }}
                      >
                        {percentage}%
                      </span>
                      <span className="percentage-label">Used</span>
                    </div>
                  </div>
                  
                  <div className="usage-progress">
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{ 
                          width: `${percentage}%`,
                          backgroundColor: color
                        }}
                      />
                    </div>
                    <div className="progress-label">
                      <span className="usage-level" style={{ color }}>
                        {usageLevel} Usage
                      </span>
                      <span className="usage-remaining">
                        {item.max === -1 ? 'Unlimited' : `${formatNumber(item.max - item.current)} remaining`}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Additional Usage Stats */}
          {usage.analytics && (
            <div className="analytics-section">
              <h2>📈 Analytics</h2>
              <div className="analytics-grid">
                <div className="analytic-card">
                  <div className="analytic-icon">📊</div>
                  <div className="analytic-content">
                    <h4>Avg. Deployment Time</h4>
                    <p className="analytic-value">
                      {usage.analytics.avgDeploymentTime || 0}s
                    </p>
                  </div>
                </div>
                <div className="analytic-card">
                  <div className="analytic-icon">✅</div>
                  <div className="analytic-content">
                    <h4>Success Rate</h4>
                    <p className="analytic-value">
                      {usage.analytics.successRate || 0}%
                    </p>
                  </div>
                </div>
                <div className="analytic-card">
                  <div className="analytic-icon">💾</div>
                  <div className="analytic-content">
                    <h4>Storage Used</h4>
                    <p className="analytic-value">
                      {usage.analytics.storageUsed || 0} GB
                    </p>
                  </div>
                </div>
                <div className="analytic-card">
                  <div className="analytic-icon">📡</div>
                  <div className="analytic-content">
                    <h4>Bandwidth (24h)</h4>
                    <p className="analytic-value">
                      {usage.analytics.bandwidth24h || 0} MB
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Billing & Plan Information */}
          <div className="billing-section">
            <div className="billing-info">
              <div className="billing-content">
                <h2>💳 Current Plan</h2>
                <div className="plan-details">
                  <div className="plan-name-large">
                    {usage.subscription?.plan?.toUpperCase() || 'FREE'} PLAN
                  </div>
                  <div className="plan-features">
                    <ul>
                      <li>
                        <span className="feature-icon">✓</span>
                        <span>{formatNumber(usage.limits?.maxAWSAccounts)} AWS Accounts</span>
                      </li>
                      <li>
                        <span className="feature-icon">✓</span>
                        <span>{formatNumber(usage.limits?.maxDeploymentsPerMonth)} Monthly Deployments</span>
                      </li>
                      <li>
                        <span className="feature-icon">✓</span>
                        <span>{formatNumber(usage.limits?.maxUsers)} Team Members</span>
                      </li>
                      <li>
                        <span className="feature-icon">✓</span>
                        <span>Email Support</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
              
              <div className="billing-actions">
                {usage.subscription?.plan?.toLowerCase() === 'free' ? (
                  <>
                    <p className="upgrade-text">
                      Upgrade to unlock more features and higher limits
                    </p>
                    <button
                      className="btn-upgrade"
                      onClick={() => navigate('/organization/billing')}
                    >
                      Upgrade Plan
                    </button>
                  </>
                ) : (
                  <>
                    <div className="billing-dates">
                      {usage.subscription?.currentPeriodEnd && (
                        <p>
                          Current period ends: {new Date(usage.subscription.currentPeriodEnd).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    <button
                      className="btn-manage"
                      onClick={() => navigate('/organization/billing')}
                    >
                      Manage Subscription
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Usage Tips */}
          <div className="usage-tips">
            <h3>💡 Usage Tips</h3>
            <div className="tips-grid">
              <div className="tip-card">
                <div className="tip-icon">💾</div>
                <div className="tip-content">
                  <h4>Optimize Storage</h4>
                  <p>Remove unused Docker images and old deployment artifacts to free up storage.</p>
                </div>
              </div>
              <div className="tip-card">
                <div className="tip-icon">🚀</div>
                <div className="tip-content">
                  <h4>Monitor Deployments</h4>
                  <p>Regularly review and clean up inactive or failed deployments.</p>
                </div>
              </div>
              <div className="tip-card">
                <div className="tip-icon">👥</div>
                <div className="tip-content">
                  <h4>Manage Team</h4>
                  <p>Remove inactive team members to stay within your user limit.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default OrganizationUsage;