import { useCallback, useEffect, useState } from 'react';
import { fetchTaskComments, fetchTaskHistory, postTaskComment } from '../services/api.js';

export const useTaskTimeline = (taskId) => {
  const [comments, setComments] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!taskId) {
      setComments([]);
      setHistory([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [commentsRes, historyRes] = await Promise.all([
        fetchTaskComments(taskId),
        fetchTaskHistory(taskId)
      ]);
      setComments(commentsRes.data);
      setHistory(historyRes.data);
    } catch (err) {
      setError('Görev geçmişi alınamadı.');
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  useEffect(() => {
    load();
  }, [load]);

  const addComment = useCallback(
    async (body) => {
      if (!taskId || !body) {
        throw new Error('Yorum içeriği boş olamaz.');
      }
      const response = await postTaskComment(taskId, { body });
      await load();
      return response.data;
    },
    [load, taskId]
  );

  return { comments, history, loading, error, addComment };
};
