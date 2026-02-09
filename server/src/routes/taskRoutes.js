import { Router } from 'express';
import {
  handleUpdateTask,
  handleDeleteTask,
  handleAddComment,
  handleListTaskComments,
  handleTaskHistory
} from '../controllers/taskController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.put('/tasks/:id', protect, handleUpdateTask);
router.delete('/tasks/:id', protect, handleDeleteTask);
router.post('/tasks/:id/comments', protect, handleAddComment);
router.get('/tasks/:id/comments', protect, handleListTaskComments);
router.get('/tasks/:id/history', protect, handleTaskHistory);

export default router;
