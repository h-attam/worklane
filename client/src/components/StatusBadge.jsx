const palette = {
  Todo: 'bg-[#e0f2fe] text-[#0f172a]',
  'In Progress': 'bg-[#fef3c7] text-[#1e293b]',
  Done: 'bg-[#dcfce7] text-[#0f172a]'
};

function StatusBadge({ status, className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.3em] ${palette[status] || 'bg-[#e2e8f0] text-[#475569]'} ${className}`}
    >
      {status}
    </span>
  );
}

export default StatusBadge;
