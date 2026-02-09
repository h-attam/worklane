import { useCallback, useEffect, useState } from 'react';
import { fetchProjects, createProject, deleteProject } from '../services/api.js';

const DEFAULT_FILTERS = { status: '', owner: '', page: 1, limit: 6 };

export const useProjects = (initialFilters = {}, enabled = true) => {
  const [projects, setProjects] = useState([]);
  const [filters, setFilters] = useState({ ...DEFAULT_FILTERS, ...initialFilters });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: filters.limit, totalPages: 1 });

  const load = useCallback(async () => {
    if (!enabled) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await fetchProjects(filters);
      setProjects(response.data.data || response.data);
      setMeta(
        response.data.meta || {
          total: response.data.length,
          page: filters.page,
          limit: filters.limit,
          totalPages: Math.max(1, Math.ceil((response.data.length || 0) / filters.limit))
        }
      );
    } catch (err) {
      setError('Projeler yüklenemedi.');
    } finally {
      setLoading(false);
    }
  }, [filters, enabled]);

  useEffect(() => {
    if (!enabled) {
      setProjects([]);
      setMeta({ total: 0, page: 1, limit: filters.limit, totalPages: 1 });
      return;
    }
    load();
  }, [load, enabled]);

  const updateFilters = useCallback(
    (next = {}, resetPage = true) => {
      setFilters((prev) => ({
        ...prev,
        ...next,
        page: resetPage ? 1 : next.page ?? prev.page
      }));
    },
    []
  );

  const addProject = useCallback(
    async (payload) => {
      const response = await createProject(payload);
      await load();
      return response.data;
    },
    [load]
  );

  const removeProject = useCallback(
    async (id) => {
      await deleteProject(id);
      await load();
    },
    [load]
  );

  return { projects, loading, error, meta, filters, updateFilters, addProject, removeProject };
};
