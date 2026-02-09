import { Router } from "express";
import {
  listProjects,
  handleCreateProject,
  handleDeleteProject,
  listProjectTasks,
  handleCreateTask,
  handleExportProject,
  handleSummary,
  handleNotifications,
} from "../controllers/projectController.js";
import { protect, requireRole } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/projects", protect, listProjects);
router.post("/projects", protect, requireRole("admin"), handleCreateProject);
router.delete(
  "/projects/:id",
  protect,
  requireRole("admin"),
  handleDeleteProject,
);
router.get("/projects/:id/tasks", protect, listProjectTasks);
router.post("/projects/:id/tasks", protect, handleCreateTask);
router.get("/projects/:id/export", protect, handleExportProject);
router.get("/summary", protect, handleSummary);
router.get("/notifications", protect, handleNotifications);

export default router;
