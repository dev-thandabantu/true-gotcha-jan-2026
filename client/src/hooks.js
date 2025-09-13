import { useState, useEffect } from 'react';

// Custom hook for managing player side with validation
export function usePlayerSide() {
  const [side, setSide] = useState(null);
  
  useEffect(() => {
    const savedSide = localStorage.getItem('playerSide');
    if (savedSide && ['A', 'B'].includes(savedSide)) {
      setSide(savedSide);
    }
  }, []);
  
  const updateSide = (newSide) => {
    if (['A', 'B'].includes(newSide)) {
      localStorage.setItem('playerSide', newSide);
      setSide(newSide);
    }
  };
  
  return [side, updateSide];
}

// Custom hook for API calls with error handling
export function useApi() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const makeRequest = async (url, options = {}) => {
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        },
        ...options
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }
      
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };
  
  return { makeRequest, loading, error, setError };
}

// Debounce hook for API calls
export function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  
  return debouncedValue;
}