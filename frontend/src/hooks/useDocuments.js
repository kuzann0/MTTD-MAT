import { useState, useEffect, useRef } from 'react';
import { documentAPI } from '../services/api';

export function useDocuments(filters = {}, includeArchived = false) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Track if component is mounted to prevent memory leaks
  const isMounted = useRef(true);
  // Track previous filters to avoid unnecessary calls
  const prevFiltersKey = useRef();
  
  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const refetch = async () => {
    if (!isMounted.current) return;
    
    setLoading(true);
    setError(null);
    
    try {
      let response;
      if (includeArchived) {
        response = await documentAPI.getArchived();
      } else {
        response = await documentAPI.getAll(filters);
      }
      
      if (isMounted.current) {
        setDocuments(response.data || []);
      }
    } catch (err) {
      if (isMounted.current) {
        setError(err.message || 'Failed to fetch documents');
        setDocuments([]);
      }
    } finally {
      if (isMounted.current) {
        setLoading(false);
      }
    }
  };

  // Use JSON.stringify for deep comparison of filters object
  useEffect(() => {
    const filtersKey = JSON.stringify(filters);
    
    // Only refetch if filters actually changed
    if (prevFiltersKey.current !== filtersKey) {
      prevFiltersKey.current = filtersKey;
      refetch();
    }
  }, [filters, includeArchived]);

  return { documents, loading, error, refetch };
}