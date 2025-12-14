import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api'; // Import your centralized api instance
import '../styles/Notifications.css';

const NotificationCenter = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchUnreadCount = async () => {
    try {
      console.log('Fetching unread count...');
      // Using the centralized api instance
      const response = await api.get('/notifications/unread/count');
      
      console.log('Unread count:', response.data.count);
      setUnreadCount(response.data.count || 0);
    } catch (error) {
      console.error('Error fetching unread count:', error);
      // Don't set error state for count - it's okay if it fails
    }
  };

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      
      console.log('Fetching notifications...');
      // Using the centralized api instance
      const response = await api.get('/notifications?limit=20');
      
      console.log('Notifications data:', response.data);
      setNotifications(response.data.notifications || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      setLoading(false);
      
      // Show empty state on error
      setNotifications([]);
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      // Using the centralized api instance
      await api.put(`/notifications/${notificationId}/read`);
      
      setNotifications(notifications.map(n => 
        n._id === notificationId ? { ...n, read: true } : n
      ));
      setUnreadCount(Math.max(0, unreadCount - 1));
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      // Using the centralized api instance
      await api.put('/notifications/read/all');
      
      setNotifications(notifications.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const deleteNotification = async (notificationId) => {
    try {
      // Using the centralized api instance
      await api.delete(`/notifications/${notificationId}`);
      
      setNotifications(notifications.filter(n => n._id !== notificationId));
      
      // Update unread count if the deleted notification was unread
      const deletedNotif = notifications.find(n => n._id === notificationId);
      if (deletedNotif && !deletedNotif.read) {
        setUnreadCount(Math.max(0, unreadCount - 1));
      }
    } catch (error) {
      console.error('Error deleting notification:', error);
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
      system: '📢'
    };
    return icons[type] || '📬';
  };

  const getPriorityClass = (priority) => {
    return `priority-${priority}`;
  };

  const formatTime = (date) => {
    const now = new Date();
    const notifDate = new Date(date);
    const diffMs = now - notifDate;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return notifDate.toLocaleDateString();
  };

  const handleNotificationClick = (notification) => {
    // Mark as read if unread
    if (!notification.read) {
      markAsRead(notification._id);
    }
    
    // Navigate based on notification type if needed
    if (notification.link) {
      setIsOpen(false);
      navigate(notification.link);
    }
    
    // You can add specific actions based on notification type
    switch (notification.type) {
      case 'deployment_success':
      case 'deployment_failed':
      case 'deployment_started':
        setIsOpen(false);
        navigate('/deployments');
        break;
      case 'subscription_expiring':
        setIsOpen(false);
        navigate('/billing');
        break;
      case 'member_added':
      case 'member_removed':
        setIsOpen(false);
        navigate('/team');
        break;
      default:
        // Do nothing, just close the dropdown
        break;
    }
  };

  return (
    <div className="notification-center" ref={dropdownRef}>
      <button
        className="notification-bell"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notifications"
      >
        🔔
        {unreadCount > 0 && (
          <span className="notification-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>
        )}
      </button>

      {isOpen && (
        <div className="notification-dropdown">
          <div className="notification-header">
            <h3>Notifications</h3>
            <div className="notification-actions">
              {unreadCount > 0 && (
                <button className="mark-all-read" onClick={markAllAsRead}>
                  Mark all as read
                </button>
              )}
              <button 
                className="refresh-btn" 
                onClick={fetchNotifications}
                disabled={loading}
                aria-label="Refresh notifications"
              >
                ↻
              </button>
            </div>
          </div>

          <div className="notification-list">
            {loading ? (
              <div className="notification-loading">
                <div className="spinner"></div>
                <p>Loading notifications...</p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="no-notifications">
                <p>📭 No notifications</p>
                <p className="subtext">You're all caught up!</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification._id}
                  className={`notification-item ${!notification.read ? 'unread' : ''} ${getPriorityClass(notification.priority)}`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="notification-icon">
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="notification-content">
                    <div className="notification-title">{notification.title}</div>
                    <div className="notification-message">{notification.message}</div>
                    <div className="notification-time">{formatTime(notification.createdAt)}</div>
                  </div>
                  <button
                    className="notification-delete"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteNotification(notification._id);
                    }}
                    aria-label="Delete notification"
                  >
                    ×
                  </button>
                </div>
              ))
            )}
          </div>

          {notifications.length > 0 && (
            <div className="notification-footer">
              <button onClick={() => {
                setIsOpen(false);
                navigate('/notifications');
              }}>
                View All Notifications
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationCenter;