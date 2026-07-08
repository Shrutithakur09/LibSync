import { useEffect, useState } from 'react';
import api from '../utils/api';

const useApi = (path, deps = []) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!path) {
      setData(null);
      setLoading(false);
      setError('');
      return;
    }

    let mounted = true;
    setLoading(true);
    setError('');

    api
      .get(path)
      .then((response) => {
        if (mounted) {
          setData(response.data);
        }
      })
      .catch((err) => {
        if (mounted) {
          setError(err.response?.data?.message || 'Unable to load data');
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [path, ...deps]);

  return { data, loading, error };
};

export default useApi;
