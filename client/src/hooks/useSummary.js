import { useCallback, useEffect, useState } from 'react';
import { fetchSummary } from '../services/api.js';

export const useSummary = (enabled = true) => {
  const [summary, setSummary] = useState({ totalProjects: 0, totalTasks: 0, statusBreakdown: {} });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!enabled) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await fetchSummary();
      setSummary(response.data);
    } catch (err) {
      setError('Özet yüklenemedi.');
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled) {
      setSummary({ totalProjects: 0, totalTasks: 0, statusBreakdown: {} });
      setLoading(false);
      setError(null);
      return;
    }
    load();
  }, [load, enabled]);

  return { summary, loading, error, refresh: load };
};
