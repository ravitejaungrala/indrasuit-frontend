import { useState, useEffect, useCallback } from 'react';

/**
 * Custom hook for fetching and persisting data with automatic retry
 * @param {Function} fetchFunction - Async function that fetches the data
 * @param {string} cacheKey - Unique key for caching data in sessionStorage
 * @param {Object} options - Configuration options
 * @returns {Object} - { data, loading, error, refetch }
 */
export const usePersistedData = (fetchFunction, cacheKey, options = {}) => {
  const {
    initialData = null,
    enableCache = true,
    onSuccess = null,
    onError = null
  } = options;

  const [data, setData] = useState(() => {
    // Try to load from sessionStorage on mount
    if (enableCache && cacheKey) {
      try {
        const cached = sessionStorage.getItem(cacheKey);
        if (cached) {
          return JSON.parse(cached);
        }
      } catch (err) {
        console.warn('Failed to load cached data:', err);
      }
    }
    return initialData;
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await fetchFunction();
      setData(result);

      // Cache the data in sessionStorage
      if (enableCache && cacheKey) {
        try {
          sessionStorage.setItem(cacheKey, JSON.stringify(result));
        } catch (err) {
          console.warn('Failed to cache data:', err);
        }
      }

      if (onSuccess) {
        onSuccess(result);
      }

      return result;
    } catch (err) {
      const errorMessage = err.response?.data?.error || err.message || 'Failed to fetch data';
      setError(errorMessage);
      
      if (onError) {
        onError(err);
      }

      // Don't clear data on error - keep showing cached data
      console.error('Data fetch error:', err);
      
      return null;
    } finally {
      setLoading(false);
    }
  }, [fetchFunction, cacheKey, enableCache, onSuccess, onError]);

  // Fetch data on mount
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refetch = useCallback(() => {
    return fetchData();
  }, [fetchData]);

  const clearCache = useCallback(() => {
    if (cacheKey) {
      sessionStorage.removeItem(cacheKey);
    }
    setData(initialData);
  }, [cacheKey, initialData]);

  return {
    data,
    loading,
    error,
    refetch,
    clearCache,
    setData // Allow manual data updates
  };
};
