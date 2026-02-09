import { updateTask, deleteTask, addComment, getCommentsByTask, getTaskHistory } from '../services/storeService.js';

export const handleUpdateTask = async (req, res) => {
  const { id } = req.params;
  const task = await updateTask(id, req.body);
  if (!task) {
    return res.status(404).json({ message: 'Görev bulunamadı.' });
  }
  res.json(task);
};

export const handleDeleteTask = async (req, res) => {
  const { id } = req.params;
  const removed = await deleteTask(id);
  if (!removed) {
    return res.status(404).json({ message: 'Görev bulunamadı.' });
  }
  res.status(204).send();
};

export const handleAddComment = async (req, res) => {
  const { id } = req.params;
  const { body } = req.body;
  if (!body) {
    return res.status(400).json({ message: 'Yorum içeriği gerekli.' });
  }
  const comment = await addComment(id, { body, author: req.body.author });
  if (!comment) {
    return res.status(404).json({ message: 'Görev bulunamadı.' });
  }
  res.status(201).json(comment);
};

export const handleListTaskComments = (req, res) => {
  const { id } = req.params;
  res.json(getCommentsByTask(id));
};

export const handleTaskHistory = (req, res) => {
  const { id } = req.params;
  res.json(getTaskHistory(id));
};
