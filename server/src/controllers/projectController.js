import {
  getProjects,
  getProjectById, // Added import
  createProject,
  deleteProject,
  getTasksByProject,
  createTask,
  exportProjectSnapshot,
  getSummary,
  getNotifications,
} from "../services/storeService.js";

export const listProjects = (req, res) => {
  const { status = "", owner = "" } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.max(1, parseInt(req.query.limit, 10) || 6);

  let projects = getProjects();
  const filtered = projects.filter((project) => {
    // IDOR Fix: Non-admins can only see their own projects
    if (req.user.role !== "admin" && project.owner !== req.user.email) {
      return false;
    }

    const matchesStatus =
      !status ||
      getTasksByProject(project.id).some((task) => task.status === status);
    const matchesOwner =
      !owner || project.owner.toLowerCase().includes(owner.toLowerCase());
    return matchesStatus && matchesOwner;
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const offset = (page - 1) * limit;
  const pageItems = filtered.slice(offset, offset + limit);

  res.json({
    data: pageItems,
    meta: {
      total,
      page,
      limit,
      totalPages,
    },
  });
};

export const handleCreateProject = async (req, res) => {
  const { title, description, startDate, endDate } = req.body;
  if (!title) {
    return res.status(400).json({ message: "Başlık gereklidir." });
  }
  const owner = req.user.email; // Enforce owner from token
  const project = await createProject({
    title,
    description,
    owner,
    startDate,
    endDate,
  });
  res.status(201).json(project);
};

export const handleDeleteProject = async (req, res) => {
  const { id } = req.params;
  const removed = await deleteProject(id);
  if (!removed) {
    return res.status(404).json({ message: "Proje bulunamadı." });
  }
  res.status(204).send();
};

export const listProjectTasks = (req, res) => {
  const { id } = req.params;
  const project = getProjectById(id);
  if (!project) {
    return res.status(404).json({ message: "Proje bulunamadı." });
  }
  if (req.user.role !== "admin" && project.owner !== req.user.email) {
    return res.status(403).json({ message: "Erişim reddedildi." });
  }
  const tasks = getTasksByProject(id);
  res.json(tasks);
};

export const handleCreateTask = async (req, res) => {
  const { id } = req.params;
  const project = getProjectById(id);
  if (!project) {
    return res.status(404).json({ message: "Proje bulunamadı." });
  }
  if (req.user.role !== "admin" && project.owner !== req.user.email) {
    return res.status(403).json({ message: "Erişim reddedildi." });
  }
  const { title } = req.body;
  if (!title) {
    return res.status(400).json({ message: "Görev başlığı gereklidir." });
  }
  const task = await createTask(id, req.body);
  if (!task) {
    return res.status(404).json({ message: "İlgili proje bulunamadı." });
  }
  res.status(201).json(task);
};

export const handleExportProject = (req, res) => {
  const { id } = req.params;
  const project = getProjectById(id);
  if (!project) {
    return res.status(404).json({ message: "Proje bulunamadı." });
  }
  if (req.user.role !== "admin" && project.owner !== req.user.email) {
    return res.status(403).json({ message: "Erişim reddedildi." });
  }
  const snapshot = exportProjectSnapshot(id);
  if (!snapshot) {
    return res.status(404).json({ message: "Proje bulunamadı." });
  }
  res.json(snapshot);
};

export const handleSummary = (req, res) => {
  res.json(getSummary());
};

export const handleNotifications = (req, res) => {
  res.json(getNotifications());
};
