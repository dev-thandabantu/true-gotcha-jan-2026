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
    const maxRetries = options.retries || 2;
    const retryDelay = options.retryDelay || 1000;
    
    setLoading(true);
    setError('');
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        if (attempt > 0) {
          // Wait before retry
          await new Promise(resolve => setTimeout(resolve, retryDelay * attempt));
        }
        
        const response = await fetch(url, {
          headers: {
            'Content-Type': 'application/json',
            ...options.headers
          },
          ...options
        });
        
        if (!response.ok) {
          // Check if it's a server error that might benefit from retry
          if (response.status >= 500 && attempt < maxRetries) {
            console.log(`Server error ${response.status}, retrying attempt ${attempt + 1}...`);
            continue;
          }
          
          const errorText = await response.text();
          let errorMessage;
          try {
            const errorData = JSON.parse(errorText);
            errorMessage = errorData.error || `HTTP ${response.status}: ${response.statusText}`;
          } catch {
            errorMessage = `HTTP ${response.status}: ${response.statusText}`;
          }
          throw new Error(errorMessage);
        }
        
        const data = await response.json();
        if (data.error) {
          throw new Error(data.error);
        }
        
        return data;
      } catch (err) {
        // If it's the last attempt or a non-retryable error, throw
        if (attempt === maxRetries || err.message.includes('400') || err.message.includes('401') || err.message.includes('403')) {
          setError(err.message);
          throw err;
        }
        
        console.log(`Request failed (attempt ${attempt + 1}/${maxRetries + 1}):`, err.message);
      } finally {
        if (attempt === maxRetries) {
          setLoading(false);
        }
      }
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