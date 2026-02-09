import StatusBadge from './StatusBadge.jsx';

const priorityPalette = {
  low: 'bg-[#e0f2fe] text-[#0f172a]',
  medium: 'bg-[#f8fafc] text-[#0f172a]',
  high: 'bg-[#fee2e2] text-[#b91c1c]'
};

function TaskCard({ task, onStatusChange, onDelete, onSelect, onPriorityChange }) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-transparent bg-white px-4 py-5 shadow-md shadow-[#0f172a0d]">
      <div className="flex items-start justify-between">
        <div>
          <h4 className="text-base font-semibold text-[#0f172a]">{task.title}</h4>
          <div className="flex items-center gap-2">
            <StatusBadge status={task.status} />
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#94a3b8]">
              Öncelik: {task.priority || 'medium'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {onSelect && (
            <button
              type="button"
              onClick={() => onSelect(task)}
              className="rounded-full border border-[#e5e7eb] px-3 py-1 text-[11px] font-semibold text-[#475569] transition hover:border-[#cbd5f5] hover:text-[#1e3a8a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
            >
              Detay
            </button>
          )}
          <button
            type="button"
            onClick={() => onDelete(task.id)}
            className="rounded-full border border-transparent bg-[#fef2f2] px-3 py-1 text-xs font-semibold text-[#b91c1c] transition hover:bg-[#fee2e2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ef4444]"
          >
            Sil
          </button>
        </div>
      </div>
      <p className="text-sm text-[#475569]">{task.description || 'Detay yok.'}</p>
      <div className="flex items-center justify-between text-xs uppercase tracking-wide text-[#94a3b8]">
        <span>{task.assignee || 'Atanmamış'}</span>
        <span>{task.dueDate ? new Date(task.dueDate).toLocaleDateString('tr-TR') : 'Tarih yok'}</span>
      </div>
      <div className="flex flex-col gap-2">
        <label className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#475569]">Statü güncelle</label>
        <select
          value={task.status}
          onChange={(event) => onStatusChange(task.id, { status: event.target.value })}
          className="rounded-lg border border-gray-200 bg-[#f8fafc] px-3 py-2 text-sm font-semibold text-[#0f172a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
        >
          {['Todo', 'In Progress', 'Done'].map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-wrap gap-2">
        {['low', 'medium', 'high'].map((level) => (
          <button
            key={level}
            type="button"
            onClick={() => onPriorityChange?.(task.id, { priority: level })}
            className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.3em] transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6] ${
              priorityPalette[level]
            } ${task.priority === level ? 'border border-[#0f172a]' : 'border border-transparent'}`}
          >
            {level}
          </button>
        ))}
      </div>
    </div>
  );
}

export default TaskCard;
