import { useCallback, useEffect, useState } from 'react';
import { fetchTasks, createTask, updateTask, deleteTask } from '../services/api.js';

export const useTasks = (projectId) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!projectId) {
      setTasks([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await fetchTasks(projectId);
      setTasks(response.data);
    } catch (err) {
      setError('Görevler yüklenemedi.');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    load();
  }, [load]);

  const addTask = async (payload) => {
    const response = await createTask(projectId, payload);
    setTasks((prev) => [...prev, response.data]);
    return response.data;
  };

  const changeTask = async (taskId, updates) => {
    const response = await updateTask(taskId, updates);
    setTasks((prev) => prev.map((task) => (task.id === taskId ? response.data : task)));
    return response.data;
  };

  const removeTask = async (taskId) => {
    await deleteTask(taskId);
    setTasks((prev) => prev.filter((task) => task.id !== taskId));
  };

  return { tasks, loading, error, addTask, changeTask, removeTask };
};
