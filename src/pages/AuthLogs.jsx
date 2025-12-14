import { useState, useEffect } from 'react';
import api from '../utils/api';
import '../styles/AuthPages.css';

export default function AuthLogs() {
  const [logs, setLogs] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    action: '',
    status: '',
    hours: 24,
    limit: 50
  });

  useEffect(() => {
    fetchLogs();
    fetchRecentActivity();
  }, [filter]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filter.action) params.append('action', filter.action);
      if (filter.status) params.append('status', filter.status);
      params.append('hours', filter.hours);
      params.append('limit', filter.limit);

      const { data } = await api.get(`/auth/logs?${params}`);
      setLogs(data.logs);
      setStats(data.stats);
    } catch (error) {
      console.error('Failed to fetch logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecentActivity = async () => {
    try {
      const { data } = await api.get('/auth/recent-activity?limit=10');
      setRecentActivity(data.recentActivity);
    } catch (error) {
      console.error('Failed to fetch recent activity:', error);
    }
  };

  const getActionIcon = (action) => {
    switch (action) {
      case 'login':
      case 'password_login':
        return '🔐';
      case 'signup':
        return '📝';
      case 'signup_verified':
        return '✅';
      case 'otp_requested':
        return '📧';
      case 'login_failed':
        return '❌';
      default:
        return '📋';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'success':
        return '#10b981';
      case 'failure':
        return '#ef4444';
      case 'warning':
        return '#f59e0b';
      default:
        return '#6b7280';
    }
  };

  const formatAction = (action) => {
    const actionMap = {
      'login': 'OTP Login',
      'password_login': 'Password Login',
      'signup': 'Signup Started',
      'signup_verified': 'Signup Completed',
      'otp_requested': 'OTP Requested',
      'login_failed': 'Login Failed'
    };
    return actionMap[action] || action;
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
          Authentication Logs
        </h1>
        <p style={{ color: '#6b7280' }}>Monitor user authentication activity and security events</p>
      </div>

      {/* Recent Activity Summary */}
      <div style={{ 
        background: 'white', 
        borderRadius: '12px', 
        padding: '1.5rem', 
        marginBottom: '2rem',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
      }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem' }}>
          🕐 Recent Login Activity
        </h2>
        
        {recentActivity.length > 0 ? (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {recentActivity.map((activity, index) => (
              <div key={index} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.75rem',
                background: '#f8fafc',
                borderRadius: '8px',
                border: '1px solid #e2e8f0'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span style={{ fontSize: '1.2em' }}>
                    {activity.method === 'Password' ? '🔐' : '📧'}
                  </span>
                  <div>
                    <div style={{ fontWeight: '500' }}>{activity.email}</div>
                    <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                      {activity.method} Login • {activity.ipAddress}
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                  {activity.timeAgo}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: '#6b7280', fontStyle: 'italic' }}>No recent activity</p>
        )}
      </div>

      {/* Filters */}
      <div style={{ 
        background: 'white', 
        borderRadius: '12px', 
        padding: '1.5rem', 
        marginBottom: '2rem',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
      }}>
        <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem' }}>
          Filters
        </h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>
              Action
            </label>
            <select
              value={filter.action}
              onChange={(e) => setFilter({ ...filter, action: e.target.value })}
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '0.875rem'
              }}
            >
              <option value="">All Actions</option>
              <option value="login">OTP Login</option>
              <option value="password_login">Password Login</option>
              <option value="signup">Signup</option>
              <option value="signup_verified">Signup Verified</option>
              <option value="login_failed">Login Failed</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>
              Status
            </label>
            <select
              value={filter.status}
              onChange={(e) => setFilter({ ...filter, status: e.target.value })}
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '0.875rem'
              }}
            >
              <option value="">All Status</option>
              <option value="success">Success</option>
              <option value="failure">Failure</option>
              <option value="warning">Warning</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>
              Time Range
            </label>
            <select
              value={filter.hours}
              onChange={(e) => setFilter({ ...filter, hours: parseInt(e.target.value) })}
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '0.875rem'
              }}
            >
              <option value={1}>Last Hour</option>
              <option value={6}>Last 6 Hours</option>
              <option value={24}>Last 24 Hours</option>
              <option value={168}>Last Week</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>
              Limit
            </label>
            <select
              value={filter.limit}
              onChange={(e) => setFilter({ ...filter, limit: parseInt(e.target.value) })}
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '0.875rem'
              }}
            >
              <option value={25}>25 logs</option>
              <option value={50}>50 logs</option>
              <option value={100}>100 logs</option>
              <option value={200}>200 logs</option>
            </select>
          </div>
        </div>
      </div>

      {/* Statistics */}
      {stats.length > 0 && (
        <div style={{ 
          background: 'white', 
          borderRadius: '12px', 
          padding: '1.5rem', 
          marginBottom: '2rem',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
        }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem' }}>
            📊 Statistics
          </h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            {stats.map((stat, index) => (
              <div key={index} style={{
                padding: '1rem',
                background: '#f8fafc',
                borderRadius: '8px',
                border: '1px solid #e2e8f0'
              }}>
                <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>
                  {getActionIcon(stat._id)}
                </div>
                <div style={{ fontWeight: '600', fontSize: '1.125rem' }}>
                  {formatAction(stat._id)}
                </div>
                <div style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.25rem' }}>
                  Total: {stat.count} | Success: {stat.successCount} | Failed: {stat.failureCount}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Logs Table */}
      <div style={{ 
        background: 'white', 
        borderRadius: '12px', 
        padding: '1.5rem',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
      }}>
        <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem' }}>
          📋 Authentication Logs ({logs.length})
        </h3>
        
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <div>Loading logs...</div>
          </div>
        ) : logs.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                  <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600' }}>Time</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600' }}>User</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600' }}>Action</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600' }}>Status</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600' }}>IP Address</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600' }}>Details</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log, index) => (
                  <tr key={log._id} style={{ 
                    borderBottom: '1px solid #f3f4f6',
                    backgroundColor: index % 2 === 0 ? '#fafafa' : 'white'
                  }}>
                    <td style={{ padding: '0.75rem', fontSize: '0.875rem' }}>
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td style={{ padding: '0.75rem', fontSize: '0.875rem' }}>
                      {log.userEmail}
                    </td>
                    <td style={{ padding: '0.75rem', fontSize: '0.875rem' }}>
                      <span style={{ marginRight: '0.5rem' }}>
                        {getActionIcon(log.action)}
                      </span>
                      {formatAction(log.action)}
                    </td>
                    <td style={{ padding: '0.75rem', fontSize: '0.875rem' }}>
                      <span style={{ 
                        color: getStatusColor(log.status),
                        fontWeight: '500',
                        textTransform: 'capitalize'
                      }}>
                        {log.status}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem', fontSize: '0.875rem', fontFamily: 'monospace' }}>
                      {log.ipAddress}
                    </td>
                    <td style={{ padding: '0.75rem', fontSize: '0.875rem' }}>
                      {log.errorMessage && (
                        <span style={{ color: '#ef4444' }}>{log.errorMessage}</span>
                      )}
                      {log.duration && (
                        <span style={{ color: '#6b7280' }}>{log.duration}ms</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
            No logs found for the selected filters
          </div>
        )}
      </div>
    </div>
  );
}