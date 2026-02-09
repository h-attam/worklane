import { useCallback, useEffect, useState } from 'react';
import { fetchNotifications } from '../services/api.js';

export const useNotifications = (enabled = true) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!enabled) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await fetchNotifications();
      setNotifications(response.data);
    } catch (err) {
      setError('Bildirimler alınamıyor.');
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled) {
      setNotifications([]);
      setLoading(false);
      setError(null);
      return;
    }
    load();
  }, [load, enabled]);

  return { notifications, loading, error, refresh: load };
};
