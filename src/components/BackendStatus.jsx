import { useState, useEffect } from 'react';
import api from '../utils/api';

export default function BackendStatus() {
  const [status, setStatus] = useState('checking');
  const [apiUrl, setApiUrl] = useState('');

  useEffect(() => {
    checkBackendStatus();
  }, []);

  const checkBackendStatus = async () => {
    // Use the same logic as api.js
    const getApiUrl = () => {
      const isProduction = window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1';
      const envApiUrl = import.meta.env.VITE_API_URL;
      
      if (envApiUrl) {
        return envApiUrl;
      }
      
      if (isProduction) {
        return `http://${window.location.hostname}:5000`;
      }
      
      return 'http://localhost:5000';
    };

    const currentApiUrl = `${getApiUrl()}/api`;
    setApiUrl(currentApiUrl);
    
    try {
      const response = await fetch(currentApiUrl.replace('/api', '/api/health'));
      if (response.ok) {
        setStatus('online');
      } else {
        setStatus('error');
      }
    } catch (error) {
      console.error('Backend check failed:', error);
      setStatus('offline');
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'online': return '#10b981';
      case 'offline': return '#ef4444';
      case 'error': return '#f59e0b';
      default: return '#6b7280';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'online': return '✅ Backend Online';
      case 'offline': return '❌ Backend Offline';
      case 'error': return '⚠️ Backend Error';
      default: return '🔍 Checking...';
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: '10px',
      right: '10px',
      background: 'white',
      padding: '8px 12px',
      borderRadius: '6px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      border: `2px solid ${getStatusColor()}`,
      fontSize: '12px',
      zIndex: 1000
    }}>
      <div style={{ color: getStatusColor(), fontWeight: '600' }}>
        {getStatusText()}
      </div>
      <div style={{ color: '#6b7280', fontSize: '10px', marginTop: '2px' }}>
        {apiUrl}
      </div>
      <button 
        onClick={checkBackendStatus}
        style={{
          background: 'none',
          border: 'none',
          color: '#3b82f6',
          cursor: 'pointer',
          fontSize: '10px',
          marginTop: '2px'
        }}
      >
        🔄 Refresh
      </button>
    </div>
  );
}