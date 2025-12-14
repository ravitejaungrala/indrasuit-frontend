import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../utils/api'; // Import your centralized api instance
import '../styles/AnalyticsDashboard.css';

const AnalyticsDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [deploymentStats, setDeploymentStats] = useState([]);
  const [resourceDistribution, setResourceDistribution] = useState([]);
  const [performanceMetrics, setPerformanceMetrics] = useState(null);
  const [timeRange, setTimeRange] = useState(30);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);

      // Try to load from cache first for instant display
      const cacheKey = `analytics-cache-${timeRange}`;
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        try {
          const cachedData = JSON.parse(cached);
          setOverview(cachedData.overview);
          setDeploymentStats(cachedData.deploymentStats);
          setResourceDistribution(cachedData.resourceDistribution);
          setPerformanceMetrics(cachedData.performanceMetrics);
          setLoading(false);
        } catch (e) {
          console.error('Error parsing cached data:', e);
        }
      }

      console.log('Fetching analytics data...');
      
      // Fetch all analytics data in parallel for better performance
      const [overviewRes, deploymentsRes, resourcesRes, performanceRes] = await Promise.all([
        api.get('/analytics/overview'),
        api.get(`/analytics/deployments?days=${timeRange}`),
        api.get('/analytics/resources'),
        api.get('/analytics/performance?days=7')
      ]);

      const overviewData = overviewRes.data;
      const deploymentsData = deploymentsRes.data;
      const resourcesData = resourcesRes.data;
      const performanceData = performanceRes.data;

      console.log('Analytics data loaded:', {
        overview: overviewData,
        deployments: deploymentsData,
        resources: resourcesData,
        performance: performanceData
      });

      setOverview(overviewData.overview);
      setDeploymentStats(deploymentsData.deployments || []);
      setResourceDistribution(resourcesData.distribution || []);
      setPerformanceMetrics(performanceData.performance || {});

      // Save all data to cache with timeRange key
      sessionStorage.setItem(cacheKey, JSON.stringify({
        overview: overviewData.overview,
        deploymentStats: deploymentsData.deployments || [],
        resourceDistribution: resourcesData.distribution || [],
        performanceMetrics: performanceData.performance || {},
        timestamp: Date.now()
      }));

      setLoading(false);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      setError('Unable to load analytics. Please check your connection and try again.');
      
      // Only show error if we don't have cached data
      const cacheKey = `analytics-cache-${timeRange}`;
      if (!sessionStorage.getItem(cacheKey)) {
        setError('Unable to load analytics. Please check your connection and ensure the backend server is running.');
      }
      
      setLoading(false);
    }
  };

  const refreshAnalytics = () => {
    const cacheKey = `analytics-cache-${timeRange}`;
    sessionStorage.removeItem(cacheKey);
    fetchAnalytics();
  };

  const formatDuration = (seconds) => {
    if (!seconds && seconds !== 0) return 'N/A';
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}m ${secs}s`;
  };

  if (loading && !overview) {
    return (
      <>
        <Navbar />
        <div className="analytics-dashboard">
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Loading analytics data...</p>
          </div>
        </div>
      </>
    );
  }

  if (error && !overview) {
    return (
      <>
        <Navbar />
        <div className="analytics-dashboard">
          <div className="error-message">
            <h2>⚠️ Unable to Load Analytics</h2>
            <p>{error}</p>
            <button className="retry-btn" onClick={fetchAnalytics}>
              Retry
            </button>
          </div>
        </div>
      </>
    );
  }

  if (!overview) {
    return (
      <>
        <Navbar />
        <div className="analytics-dashboard">
          <div className="error-message">
            <h2>📊 No Analytics Data</h2>
            <p>Deploy some resources to see analytics data here.</p>
            <button className="primary-btn" onClick={() => navigate('/deployments')}>
              Go to Deployments
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="analytics-dashboard">
        <div className="analytics-header">
          <div className="header-left">
            <h1>📊 Analytics Dashboard</h1>
            <p className="dashboard-subtitle">
              Insights and metrics for your deployments and resources
            </p>
          </div>
          <div className="header-right">
            <div className="time-range-selector">
              <button
                className={timeRange === 7 ? 'active' : ''}
                onClick={() => setTimeRange(7)}
              >
                7 Days
              </button>
              <button
                className={timeRange === 30 ? 'active' : ''}
                onClick={() => setTimeRange(30)}
              >
                30 Days
              </button>
              <button
                className={timeRange === 90 ? 'active' : ''}
                onClick={() => setTimeRange(90)}
              >
                90 Days
              </button>
            </div>
            <button 
              className="refresh-btn" 
              onClick={refreshAnalytics}
              disabled={loading}
              title="Refresh analytics"
            >
              {loading ? '↻' : '↻'}
            </button>
          </div>
        </div>

        {/* Overview Cards */}
        <div className="overview-cards">
          <div className="stat-card" onClick={() => navigate('/deployments')} style={{ cursor: 'pointer' }}>
            <div className="stat-icon">🚀</div>
            <div className="stat-content">
              <div className="stat-label">Today's Deployments</div>
              <div className="stat-value">{overview.todayDeployments || 0}</div>
              <div className="stat-change">
                {overview.deploymentChange && (
                  <span className={overview.deploymentChange > 0 ? 'positive' : 'negative'}>
                    {overview.deploymentChange > 0 ? '↑' : '↓'} {Math.abs(overview.deploymentChange)}%
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="stat-card" onClick={() => navigate('/deployments')} style={{ cursor: 'pointer' }}>
            <div className="stat-icon">📦</div>
            <div className="stat-content">
              <div className="stat-label">Total Deployments</div>
              <div className="stat-value">{overview.totalDeployments || 0}</div>
              <div className="stat-trend">All time</div>
            </div>
          </div>

          <div className="stat-card success" onClick={() => navigate('/deployments')} style={{ cursor: 'pointer' }}>
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <div className="stat-label">Success Rate</div>
              <div className="stat-value">{overview.successRate || 0}%</div>
              <div className="stat-change">
                {overview.successRateChange && (
                  <span className={overview.successRateChange > 0 ? 'positive' : 'negative'}>
                    {overview.successRateChange > 0 ? '↑' : '↓'} {Math.abs(overview.successRateChange)}%
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="stat-card" onClick={() => navigate('/aws-accounts')} style={{ cursor: 'pointer' }}>
            <div className="stat-icon">☁️</div>
            <div className="stat-content">
              <div className="stat-label">AWS Accounts</div>
              <div className="stat-value">{overview.activeAWSAccounts || 0}</div>
              <div className="stat-subtitle">Active accounts</div>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="charts-grid">
          {/* Deployment Trend */}
          <div className="chart-card">
            <div className="chart-header">
              <h3>Deployment Trend ({timeRange} Days)</h3>
              {deploymentStats.length > 0 && (
                <div className="chart-summary">
                  <span className="summary-item">
                    <span className="legend-color success"></span>
                    {deploymentStats.reduce((sum, stat) => sum + stat.successful, 0)} successful
                  </span>
                  <span className="summary-item">
                    <span className="legend-color failed"></span>
                    {deploymentStats.reduce((sum, stat) => sum + stat.failed, 0)} failed
                  </span>
                </div>
              )}
            </div>
            <div className="chart-container">
              {deploymentStats.length > 0 ? (
                <div className="simple-chart">
                  {deploymentStats.map((stat, index) => {
                    const maxTotal = Math.max(...deploymentStats.map(s => s.total || 1));
                    return (
                      <div key={index} className="chart-bar-group">
                        <div className="chart-bars">
                          <div
                            className="chart-bar success"
                            style={{ 
                              height: `${((stat.successful || 0) / maxTotal) * 100}%`,
                              opacity: stat.successful ? 1 : 0.3
                            }}
                            title={`${stat.successful || 0} successful`}
                          />
                          <div
                            className="chart-bar failed"
                            style={{ 
                              height: `${((stat.failed || 0) / maxTotal) * 100}%`,
                              opacity: stat.failed ? 1 : 0.3
                            }}
                            title={`${stat.failed || 0} failed`}
                          />
                        </div>
                        <div className="chart-label">
                          {new Date(stat.date).toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric' 
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="no-data">
                  <p>No deployments in the last {timeRange} days</p>
                  <p className="subtext">
                    Try selecting a different time range or deploy some resources
                  </p>
                </div>
              )}
            </div>
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-color success"></span> Successful
              </span>
              <span className="legend-item">
                <span className="legend-color failed"></span> Failed
              </span>
            </div>
          </div>

          {/* Resource Distribution */}
          <div className="chart-card">
            <h3>Resource Distribution</h3>
            <div className="chart-container">
              {resourceDistribution.length > 0 ? (
                <div className="resource-distribution">
                  {resourceDistribution.map((resource, index) => (
                    <div key={index} className="resource-item">
                      <div className="resource-header">
                        <span className="resource-type">{resource.type || 'Unknown'}</span>
                        <span className="resource-count">
                          {resource.count || 0} ({resource.percentage || 0}%)
                        </span>
                      </div>
                      <div className="resource-bar">
                        <div
                          className="resource-fill"
                          style={{ width: `${resource.percentage || 0}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="no-data">No resource data available</div>
              )}
            </div>
          </div>

          {/* Performance Metrics */}
          {performanceMetrics && (
            <div className="chart-card">
              <h3>Performance Metrics</h3>
              <div className="metrics-grid">
                <div className="metric-item">
                  <div className="metric-icon">⏱️</div>
                  <div className="metric-content">
                    <div className="metric-label">Avg Deployment Time</div>
                    <div className="metric-value">
                      {formatDuration(performanceMetrics.avgDuration)}
                    </div>
                  </div>
                </div>
                <div className="metric-item">
                  <div className="metric-icon">⚡</div>
                  <div className="metric-content">
                    <div className="metric-label">Fastest Deployment</div>
                    <div className="metric-value success">
                      {formatDuration(performanceMetrics.fastestDeployment)}
                    </div>
                  </div>
                </div>
                <div className="metric-item">
                  <div className="metric-icon">🐢</div>
                  <div className="metric-content">
                    <div className="metric-label">Slowest Deployment</div>
                    <div className="metric-value warning">
                      {formatDuration(performanceMetrics.slowestDeployment)}
                    </div>
                  </div>
                </div>
                <div className="metric-item">
                  <div className="metric-icon">📊</div>
                  <div className="metric-content">
                    <div className="metric-label">Total Deployments</div>
                    <div className="metric-value">
                      {performanceMetrics.totalDeployments || 0}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Usage Limits */}
          {overview && overview.usage && overview.limits && (
            <div className="chart-card">
              <div className="chart-header">
                <h3>Usage & Limits</h3>
                <div className="plan-badge">
                  {overview.subscription?.plan?.toUpperCase() || 'FREE'}
                </div>
              </div>
              <div className="usage-meters">
                <div className="usage-meter">
                  <div className="usage-header">
                    <span>AWS Accounts</span>
                    <span>
                      {overview.usage.awsAccounts || 0} / {overview.limits.maxAWSAccounts || 0}
                    </span>
                  </div>
                  <div className="usage-bar">
                    <div
                      className="usage-fill"
                      style={{
                        width: `${(overview.usage.awsAccounts || 0) / (overview.limits.maxAWSAccounts || 1) * 100}%`
                      }}
                    />
                  </div>
                </div>

                <div className="usage-meter">
                  <div className="usage-header">
                    <span>Deployments This Month</span>
                    <span>
                      {overview.usage.deploymentsThisMonth || 0} / {overview.limits.maxDeploymentsPerMonth || 0}
                    </span>
                  </div>
                  <div className="usage-bar">
                    <div
                      className="usage-fill"
                      style={{
                        width: `${(overview.usage.deploymentsThisMonth || 0) / (overview.limits.maxDeploymentsPerMonth || 1) * 100}%`
                      }}
                    />
                  </div>
                </div>

                <div className="usage-meter">
                  <div className="usage-header">
                    <span>Team Members</span>
                    <span>
                      {overview.usage.users || 0} / {overview.limits.maxUsers || 0}
                    </span>
                  </div>
                  <div className="usage-bar">
                    <div
                      className="usage-fill"
                      style={{
                        width: `${(overview.usage.users || 0) / (overview.limits.maxUsers || 1) * 100}%`
                      }}
                    />
                  </div>
                </div>
              </div>
              <div className="subscription-info">
                <span className="plan-status">
                  Status: <span className={`status-${overview.subscription?.status?.toLowerCase() || 'active'}`}>
                    {overview.subscription?.status || 'Active'}
                  </span>
                </span>
                {overview.subscription?.renewsAt && (
                  <span className="renewal-date">
                    Renews: {new Date(overview.subscription.renewsAt).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default AnalyticsDashboard;