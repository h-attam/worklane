import { promises as fs } from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import { buildProjectPayload } from "../models/projectModel.js";
import { buildTaskPayload } from "../models/taskModel.js";

const storeFile = new URL("../../data/store.json", import.meta.url);

const now = () => new Date().toISOString();

let store = {
  projects: [],
  tasks: [],
  users: [],
  comments: [],
  notifications: [],
};

const automationMessages = {
  "In Progress": "Görev başladığı anda başkalarına bilgi verildi.",
  Done: "Görev tamamlandı, ekip bilgilendirildi.",
};

const addHistoryEntry = (task, message, type = "system") => {
  const entry = { id: uuidv4(), type, message, createdAt: now() };
  task.history = task.history || [];
  task.history.push(entry);
  return entry;
};

const persistStore = async () => {
  await fs.mkdir(path.dirname(storeFile.pathname), { recursive: true });
  await fs.writeFile(storeFile, JSON.stringify(store, null, 2), "utf-8");
};

const seedData = () => {
  const project = {
    id: uuidv4(),
    title: "Worklane MVP",
    description: "Prodüksiyon odaklı görev takip akışı.",
    owner: "admin@worklane.test", // Updated to match admin email
    startDate: now(),
    endDate: null,
    createdAt: now(),
    updatedAt: now(),
  };

  const task = {
    id: uuidv4(),
    projectId: project.id,
    title: "Yol haritası güncelle",
    description: "Dashboard ve proje detay sayfaları tanımlanmalı.",
    assignee: "Ürün Takımı",
    dueDate: null,
    priority: "medium",
    status: "Todo",
    createdAt: now(),
    updatedAt: now(),
    history: [],
  };

  store.projects = [project];
  store.tasks = [task];
  addHistoryEntry(task, "Görev oluşturuldu.", "system");
};

import { hashPassword } from "./authService.js";

export const bootStore = async () => {
  try {
    const contents = await fs.readFile(storeFile, "utf-8");
    store = JSON.parse(contents);
  } catch (error) {
    const hashedPassword = await hashPassword("admin123");
    store.users = [
      {
        id: "user-1",
        email: "admin@test.com",
        password: hashedPassword,
        name: "Worklane Admin",
        role: "admin",
      },
    ];
    seedData();
    await persistStore();
  }
};

export const getProjects = () => store.projects;
export const getProjectById = (id) =>
  store.projects.find((project) => project.id === id);

export const createProject = async (payload) => {
  const body = buildProjectPayload(payload);
  const project = {
    id: uuidv4(),
    ...body,
    createdAt: now(),
    updatedAt: now(),
  };
  store.projects.push(project);
  await persistStore();
  return project;
};

export const deleteProject = async (id) => {
  const index = store.projects.findIndex((project) => project.id === id);
  if (index === -1) {
    return false;
  }
  store.projects.splice(index, 1);
  store.tasks = store.tasks.filter((task) => task.projectId !== id);
  await persistStore();
  return true;
};

export const getTasksByProject = (projectId) =>
  store.tasks.filter((task) => task.projectId === projectId);

export const createTask = async (projectId, payload) => {
  const project = getProjectById(projectId);
  if (!project) {
    return null;
  }
  const body = buildTaskPayload(payload);
  const task = {
    id: uuidv4(),
    projectId,
    ...body,
    createdAt: now(),
    updatedAt: now(),
    history: [],
  };
  addHistoryEntry(task, "Görev oluşturuldu.", "system");
  store.tasks.push(task);
  await persistStore();
  return task;
};

export const updateTask = async (taskId, updates) => {
  const index = store.tasks.findIndex((task) => task.id === taskId);
  if (index === -1) {
    return null;
  }
  const current = store.tasks[index];
  const body = buildTaskPayload(updates);
  const updatedTask = {
    ...current,
    ...body,
    updatedAt: now(),
  };
  if (updates.status && updates.status !== current.status) {
    const message = automationMessages[updates.status];
    if (message) {
      const entry = addHistoryEntry(updatedTask, message, "automation");
      store.notifications.push({
        id: uuidv4(),
        message: entry.message,
        createdAt: entry.createdAt,
      });
    }
  }
  store.tasks[index] = updatedTask;
  await persistStore();
  return updatedTask;
};

export const deleteTask = async (taskId) => {
  const index = store.tasks.findIndex((task) => task.id === taskId);
  if (index === -1) {
    return false;
  }
  store.tasks.splice(index, 1);
  await persistStore();
  return true;
};

export const addComment = async (taskId, { author = "Sistem", body }) => {
  const task = store.tasks.find((item) => item.id === taskId);
  if (!task) {
    return null;
  }
  const comment = {
    id: uuidv4(),
    taskId,
    author,
    body: (body || "").trim(),
    createdAt: now(),
  };
  store.comments.push(comment);
  addHistoryEntry(task, `${author} yorum ekledi: ${comment.body}`, "comment");
  await persistStore();
  return comment;
};

export const getCommentsByTask = (taskId) =>
  store.comments.filter((comment) => comment.taskId === taskId);
export const getTaskHistory = (taskId) => {
  const task = store.tasks.find((item) => item.id === taskId);
  return task ? task.history || [] : [];
};

export const exportProjectSnapshot = (projectId) => {
  const project = getProjectById(projectId);
  if (!project) {
    return null;
  }
  const tasks = getTasksByProject(projectId);
  const comments = store.comments.filter((comment) =>
    tasks.some((task) => task.id === comment.taskId),
  );
  return {
    project,
    tasks,
    comments,
    exportedAt: now(),
  };
};

export const getSummary = () => {
  const statusBreakdown = store.tasks.reduce(
    (acc, task) => {
      acc[task.status] = (acc[task.status] || 0) + 1;
      return acc;
    },
    { Todo: 0, "In Progress": 0, Done: 0 },
  );

  return {
    totalProjects: store.projects.length,
    totalTasks: store.tasks.length,
    statusBreakdown,
    notifications: store.notifications.slice(-3),
  };
};

export const findUserByEmail = (email) =>
  store.users.find((user) => user.email === email);
export const getNotifications = () => store.notifications;
