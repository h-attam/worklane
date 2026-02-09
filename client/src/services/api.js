import axios from "axios";
import { getStoredToken } from "./authService.js";

const api = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("worklane_token");
      localStorage.removeItem("worklane_user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

export const fetchProjects = (params) => api.get("/projects", { params });
export const createProject = (payload) => api.post("/projects", payload);
export const deleteProject = (id) => api.delete(`/projects/${id}`);

export const fetchTasks = (projectId) =>
  api.get(`/projects/${projectId}/tasks`);
export const createTask = (projectId, payload) =>
  api.post(`/projects/${projectId}/tasks`, payload);
export const updateTask = (taskId, payload) =>
  api.put(`/tasks/${taskId}`, payload);
export const deleteTask = (taskId) => api.delete(`/tasks/${taskId}`);
export const fetchSummary = () => api.get("/summary");
export const login = (payload) => api.post("/auth/login", payload);
export const fetchTaskComments = (taskId) =>
  api.get(`/tasks/${taskId}/comments`);
export const fetchTaskHistory = (taskId) => api.get(`/tasks/${taskId}/history`);
export const postTaskComment = (taskId, payload) =>
  api.post(`/tasks/${taskId}/comments`, payload);
export const exportProjectSnapshot = (projectId) =>
  api.get(`/projects/${projectId}/export`);
export const fetchNotifications = () => api.get("/notifications");
