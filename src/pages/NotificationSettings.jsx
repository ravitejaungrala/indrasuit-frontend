import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api'; // Import your centralized api instance
import Navbar from '../components/Navbar';
import '../styles/Notifications.css';

const NotificationSettings = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [actionLoading, setActionLoading] = useState({});
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchNotifications();
  }, [filter]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError(null);

      // Try to load from cache first for instant display
      const cacheKey = `notifications-cache-${filter}`;
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        try {
          setNotifications(JSON.parse(cached));
        } catch (e) {
          console.error('Error parsing cached notifications:', e);
        }
      }

      console.log('📡 Fetching notifications with filter:', filter);
      
      // Using the centralized api instance
      const params = { limit: 100 };
      if (filter === 'unread') {
        params.unreadOnly = 'true';
      }
      
      const response = await api.get('/notifications', { params });
      
      console.log('✅ Notifications received:', response.data);
      const notificationsList = response.data.notifications || [];
      setNotifications(notificationsList);
      
      // Save to cache for next time
      sessionStorage.setItem(cacheKey, JSON.stringify(notificationsList));
      
    } catch (error) {
      console.error('❌ Error fetching notifications:', error);
      setError('Failed to load notifications. Please try again.');
      
      // Only show error if we don't have cached data
      const cacheKey = `notifications-cache-${filter}`;
      if (!sessionStorage.getItem(cacheKey)) {
        setError('Failed to load notifications. Please check your connection.');
      }
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId) => {
    setActionLoading(prev => ({ ...prev, [notificationId]: 'read' }));
    
    try {
      console.log('📝 Marking notification as read:', notificationId);
      
      // Using the centralized api instance
      await api.put(`/notifications/${notificationId}/read`);
      
      setNotifications(notifications.map(n => 
        n._id === notificationId ? { ...n, read: true } : n
      ));
    } catch (error) {
      console.error('❌ Error marking as read:', error);
      alert('Failed to mark as read. Please try again.');
    } finally {
      setActionLoading(prev => ({ ...prev, [notificationId]: null }));
    }
  };

  const markAllAsRead = async () => {
    if (notifications.filter(n => !n.read).length === 0) return;
    
    try {
      console.log('📝 Marking all notifications as read');
      
      // Using the centralized api instance
      await api.put('/notifications/read/all');
      
      setNotifications(notifications.map(n => ({ ...n, read: true })));
      alert('All notifications marked as read!');
    } catch (error) {
      console.error('❌ Error marking all as read:', error);
      alert('Failed to mark all as read. Please try again.');
    }
  };

  const deleteNotification = async (notificationId) => {
    if (!window.confirm('Are you sure you want to delete this notification?')) return;
    
    setActionLoading(prev => ({ ...prev, [notificationId]: 'delete' }));
    
    try {
      console.log('🗑️  Deleting notification:', notificationId);
      
      // Using the centralized api instance
      await api.delete(`/notifications/${notificationId}`);
      
      setNotifications(notifications.filter(n => n._id !== notificationId));
    } catch (error) {
      console.error('❌ Error deleting notification:', error);
      alert('Failed to delete notification. Please try again.');
    } finally {
      setActionLoading(prev => ({ ...prev, [notificationId]: null }));
    }
  };

  const clearAllNotifications = async () => {
    if (!window.confirm('Are you sure you want to delete all notifications? This cannot be undone.')) return;
    
    try {
      // Note: This endpoint might need to be implemented on your backend
      // You can implement it by deleting each notification individually or add a bulk delete endpoint
      await Promise.all(notifications.map(notification => 
        api.delete(`/notifications/${notification._id}`)
      ));
      
      setNotifications([]);
      // Clear cache
      ['all', 'unread'].forEach(filter => {
        sessionStorage.removeItem(`notifications-cache-${filter}`);
      });
      
      alert('All notifications cleared!');
    } catch (error) {
      console.error('❌ Error clearing all notifications:', error);
      alert('Failed to clear notifications. Please try again.');
    }
  };

  const getNotificationIcon = (type) => {
    const icons = {
      deployment_success: '✅',
      deployment_failed: '❌',
      deployment_started: '🚀',
      limit_warning: '⚠️',
      limit_reached: '🚫',
      subscription_expiring: '⏰',
      member_added: '👤',
      member_removed: '👋',
      security_alert: '🔒',
      system: '📢',
      info: 'ℹ️',
      warning: '⚠️',
      error: '❌',
      success: '✅'
    };
    return icons[type] || '📬';
  };

  const getPriorityLabel = (priority) => {
    const labels = {
      critical: 'Critical',
      high: 'High',
      medium: 'Medium',
      low: 'Low',
      info: 'Info'
    };
    return labels[priority] || priority;
  };

  const formatDate = (date) => {
    const now = new Date();
    const notificationDate = new Date(date);
    const diffMs = now - notificationDate;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    // For older dates, show date and time
    return notificationDate.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getNotificationTypeLabel = (type) => {
    return type.replace(/_/g, ' ')
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  if (loading && notifications.length === 0) {
    return (
      <>
        <Navbar />
        <div className="notifications-page">
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading notifications...</p>
          </div>
        </div>
      </>
    );
  }

  const unreadCount = notifications.filter(n => !n.read).length;
  const totalCount = notifications.length;

  return (
    <>
      <Navbar />
      <div className="notifications-page">
        <div className="notifications-header">
          <div className="header-content">
            <h1>🔔 Notifications</h1>
            <p className="header-subtitle">
              Manage your notification preferences and view history
            </p>
          </div>
          <div className="header-stats">
            <div className="stat-item">
              <span className="stat-count">{totalCount}</span>
              <span className="stat-label">Total</span>
            </div>
            <div className="stat-item unread">
              <span className="stat-count">{unreadCount}</span>
              <span className="stat-label">Unread</span>
            </div>
          </div>
        </div>

        <div className="notifications-controls">
          <div className="filters-section">
            <div className="filter-buttons">
              <button
                className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >
                All
              </button>
              <button
                className={`filter-btn ${filter === 'unread' ? 'active' : ''}`}
                onClick={() => setFilter('unread')}
              >
                Unread
              </button>
            </div>
            <div className="control-actions">
              <button 
                className="refresh-btn" 
                onClick={fetchNotifications}
                disabled={loading}
                title="Refresh notifications"
              >
                ↻
              </button>
              {unreadCount > 0 && (
                <button 
                  className="mark-all-btn" 
                  onClick={markAllAsRead}
                  disabled={loading}
                >
                  Mark All as Read
                </button>
              )}
              {notifications.length > 0 && (
                <button 
                  className="clear-all-btn" 
                  onClick={clearAllNotifications}
                  disabled={loading}
                >
                  Clear All
                </button>
              )}
            </div>
          </div>
        </div>

        {error && (
          <div className="error-banner">
            <span className="error-icon">⚠️</span>
            <span>{error}</span>
            <button onClick={fetchNotifications} className="retry-btn">
              Retry
            </button>
          </div>
        )}

        <div className="notifications-container">
          {notifications.length === 0 ? (
            <div className="no-notifications-full">
              <div className="empty-icon">📭</div>
              <h2>No notifications found</h2>
              <p>You're all caught up! New notifications will appear here.</p>
              <button 
                className="refresh-btn-large"
                onClick={fetchNotifications}
              >
                Refresh
              </button>
            </div>
          ) : (
            <div className="notifications-list-full">
              {notifications.map((notification) => {
                const isLoading = actionLoading[notification._id];
                
                return (
                  <div
                    key={notification._id}
                    className={`notification-card ${!notification.read ? 'unread' : ''}`}
                    onClick={() => !notification.read && markAsRead(notification._id)}
                  >
                    <div className="notification-icon-large">
                      {getNotificationIcon(notification.type)}
                    </div>
                    <div className="notification-content">
                      <div className="notification-header-row">
                        <h3 className="notification-title">{notification.title}</h3>
                        <div className="notification-metadata">
                          <span className={`priority-badge ${notification.priority}`}>
                            {getPriorityLabel(notification.priority)}
                          </span>
                          <span className="notification-type-badge">
                            {getNotificationTypeLabel(notification.type)}
                          </span>
                        </div>
                      </div>
                      <p className="notification-message-full">{notification.message}</p>
                      <div className="notification-footer">
                        <span className="notification-date">
                          {formatDate(notification.createdAt)}
                        </span>
                        {notification.read ? (
                          <span className="read-indicator">Read</span>
                        ) : (
                          <span className="unread-indicator">Unread</span>
                        )}
                      </div>
                    </div>
                    <div className="notification-actions-full">
                      {!notification.read && (
                        <button
                          className="action-btn read-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            markAsRead(notification._id);
                          }}
                          disabled={isLoading}
                          title="Mark as read"
                        >
                          {isLoading === 'read' ? '...' : '✓'}
                        </button>
                      )}
                      <button
                        className="action-btn delete-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteNotification(notification._id);
                        }}
                        disabled={isLoading}
                        title="Delete notification"
                      >
                        {isLoading === 'delete' ? '...' : '🗑️'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Settings Section */}
        <div className="notification-settings">
          <h3>📋 Notification Preferences</h3>
          <div className="settings-grid">
            <div className="setting-item">
              <div className="setting-info">
                <h4>Email Notifications</h4>
                <p>Receive notifications via email</p>
              </div>
              <label className="toggle-switch">
                <input type="checkbox" defaultChecked />
                <span className="slider"></span>
              </label>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <h4>Browser Notifications</h4>
                <p>Show desktop notifications</p>
              </div>
              <label className="toggle-switch">
                <input type="checkbox" defaultChecked />
                <span className="slider"></span>
              </label>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <h4>Deployment Alerts</h4>
                <p>Notifications for deployments</p>
              </div>
              <label className="toggle-switch">
                <input type="checkbox" defaultChecked />
                <span className="slider"></span>
              </label>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <h4>Security Alerts</h4>
                <p>Important security notifications</p>
              </div>
              <label className="toggle-switch">
                <input type="checkbox" defaultChecked />
                <span className="slider"></span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default NotificationSettings;