export const buildTaskPayload = ({ title, description, assignee, dueDate, priority, status }) => ({
  title: (title || '').trim(),
  description: (description || '').trim(),
  assignee: (assignee || null),
  dueDate: dueDate || null,
  priority: priority || 'medium',
  status: status || 'Todo'
});
