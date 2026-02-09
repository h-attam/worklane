export const buildProjectPayload = ({ title, description, owner, startDate, endDate }) => ({
  title: (title || '').trim(),
  description: (description || '').trim(),
  owner: (owner || 'Sahip').trim(),
  startDate: startDate || null,
  endDate: endDate || null
});
