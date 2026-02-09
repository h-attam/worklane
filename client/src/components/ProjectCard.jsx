import { Link } from 'react-router-dom';

function ProjectCard({ project, onDelete }) {
  return (
    <article className="flex h-full flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-md shadow-[#0f172a0d]">
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-[0.4em] text-[#94a3b8]">Proje</div>
        <h3 className="mt-2 text-2xl font-semibold text-[#0f172a]">{project.title}</h3>
        <p className="mt-3 text-sm leading-relaxed text-[#475569]">{project.description || 'Açıklama yok.'}</p>
      </div>
      <div className="mt-6 flex items-center justify-between text-xs font-semibold text-[#475569]">
        <div className="space-y-1">
          <p>Sahip: <span className="text-[#0f172a]">{project.owner}</span></p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to={`/projects/${project.id}`}
            className="rounded-2xl border border-transparent bg-[#e0e7ff] px-3 py-1 text-xs font-semibold text-[#1e3a8a] transition-colors hover:bg-[#c7d2fe] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
          >
            Aç
          </Link>
          <button
            onClick={() => onDelete(project.id)}
            className="rounded-2xl border border-transparent bg-[#fef2f2] px-3 py-1 text-xs font-semibold text-[#b91c1c] transition-colors hover:bg-[#fee2e2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ef4444]"
          >
            Sil
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProjectCard;
