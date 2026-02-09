import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useProjects } from '../hooks/useProjects.js';
import { useSummary } from '../hooks/useSummary.js';
import { useNotifications } from '../hooks/useNotifications.js';
import { useAuth } from '../hooks/useAuth.jsx';
import ProjectCard from '../components/ProjectCard.jsx';

function Dashboard() {
  const { isAuthenticated } = useAuth();
  const { projects, loading, error, meta, filters, updateFilters, addProject, removeProject } = useProjects({}, isAuthenticated);
  const { summary, loading: summaryLoading, error: summaryError } = useSummary(isAuthenticated);
  const { notifications, loading: notificationsLoading, error: notificationsError } = useNotifications(isAuthenticated);
  const [form, setForm] = useState({ title: '', owner: '', description: '' });
  const totalProjects = useMemo(() => projects.length, [projects]);

  if (!isAuthenticated) {
    return (
      <div className="space-y-6 rounded-2xl border border-gray-200 bg-white px-6 py-8 text-center shadow-sm shadow-[#0f172a0d]">
        <p className="text-sm font-semibold tracking-[0.3em] text-[#475569]">Kilitli Alan</p>
        <h2 className="text-2xl font-semibold text-[#0f172a]">Giriş yaparak devam et</h2>
        <p className="text-sm text-[#475569]">
          Projeleri görüntülemek ve yeni görevler eklemek için önce oturum açmalısın.
        </p>
        <Link
          to="/login"
          className="inline-flex items-center justify-center rounded-2xl bg-[#0f172a] px-6 py-2 text-xs font-semibold uppercase tracking-[0.4em] text-white transition hover:bg-[#1f2937] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
        >
          Giriş Yap
        </Link>
      </div>
    );
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.title || !form.owner) {
      return;
    }
    await addProject(form);
    setForm({ title: '', owner: '', description: '' });
  };

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-gray-200 bg-white px-6 py-6 shadow-sm shadow-[#0f172a0d]">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.4em] text-[#94a3b8]">Worklane Insights</p>
            <h1 className="text-3xl font-semibold text-[#0f172a]">Projeler & Görevler</h1>
          </div>
          <div className="rounded-2xl border border-gray-100 bg-[#f8fafc] px-4 py-2 text-sm font-semibold text-[#475569]">
            {summaryLoading ? 'Özet yükleniyor…' : `${summary.totalProjects} aktif proje`}
          </div>
        </div>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#475569]">
          Seri bir şekilde projeleri planlayın, görevleri atayın ve statülerle ilerlemeyi takip edin. Worklane sada tasarımı korurken
          ihtiyaç duyduğunuz veriyi ekranınıza getirir.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {['Projeler', 'Toplam Görev', 'Açık Statüler'].map((label, index) => {
          const values = [summary.totalProjects, summary.totalTasks, Object.values(summary.statusBreakdown || {}).reduce((acc, value) => acc + value, 0)];
          return (
            <div key={label} className="flex flex-col rounded-2xl border border-gray-200 bg-white px-5 py-4 shadow-sm">
              <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-[#94a3b8]">{label}</p>
              <p className="mt-2 text-3xl font-semibold text-[#0f172a]">{summaryLoading ? '—' : values[index]}</p>
              {label === 'Açık Statüler' && !summaryLoading && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {Object.entries(summary.statusBreakdown || {}).map(([status, count]) => (
                    <span key={status} className="text-xs text-[#475569]">
                      {status}: <span className="font-semibold text-[#0f172a]">{count}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white px-6 py-5 shadow-sm">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#94a3b8]">Statü</p>
            <select
              value={filters.status}
              onChange={(event) => updateFilters({ status: event.target.value })}
              className="mt-2 w-full rounded-xl border border-gray-200 bg-[#f8fafc] px-3 py-2 text-sm font-semibold text-[#0f172a] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
            >
              <option value="">Tümü</option>
              <option value="Todo">Todo</option>
              <option value="In Progress">In Progress</option>
              <option value="Done">Done</option>
            </select>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#94a3b8]">Sorumlu</p>
            <input
              type="text"
              value={filters.owner}
              onChange={(event) => updateFilters({ owner: event.target.value })}
              placeholder="Sorumlu adı"
              className="mt-2 w-full rounded-xl border border-gray-200 bg-[#f8fafc] px-3 py-2 text-sm font-semibold text-[#0f172a] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
            />
          </div>
          <div className="flex flex-col items-end justify-between">
            <div className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#94a3b8]">Gösterim</div>
            <div className="mt-2 text-sm text-[#475569]">
              {meta.total} proje · Sayfa {meta.page}/{meta.totalPages}
            </div>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={meta.page <= 1}
            onClick={() => updateFilters({ page: meta.page - 1 }, false)}
            className="rounded-2xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-[#475569] transition hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Önceki
          </button>
          <button
            type="button"
            disabled={meta.page >= meta.totalPages}
            onClick={() => updateFilters({ page: meta.page + 1 }, false)}
            className="rounded-2xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-[#475569] transition hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Sonraki
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white px-6 py-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#0f172a]">İş Akışı Bildirimleri</h2>
          <span className="text-xs font-semibold uppercase tracking-[0.3em] text-[#94a3b8]">Otomasyon</span>
        </div>
        <div className="mt-4 space-y-3">
          {notificationsLoading && <p className="text-sm text-[#475569]">Bildirimler yükleniyor…</p>}
          {notificationsError && (
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#ef4444]">{notificationsError}</p>
          )}
          {!notificationsLoading && notifications.length === 0 && (
            <p className="text-sm text-[#94a3b8]">Henüz otomasyon mesajı yok.</p>
          )}
          {!notificationsLoading &&
            notifications.map((notification) => (
              <div key={notification.id} className="rounded-2xl border border-gray-100 bg-[#f8fafc] px-4 py-3 text-sm text-[#475569]">
                <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.3em] text-[#94a3b8]">
                  <span>{new Date(notification.createdAt).toLocaleTimeString('tr-TR')}</span>
                  <span>{notification.message?.slice(0, 12)}…</span>
                </div>
                <p className="mt-1 font-semibold text-[#0f172a]">{notification.message}</p>
              </div>
            ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-gray-200 bg-white px-6 py-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#0f172a]">Yeni Proje Oluştur</h2>
            <span className="text-xs font-semibold uppercase tracking-[0.4em] text-[#94a3b8]">Hızlı</span>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-[11px] font-semibold uppercase tracking-[0.4em] text-[#94a3b8]">Proje Başlığı</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="Örn. Ürün Revizyonu"
                className="w-full rounded-xl border border-gray-200 bg-[#f8fafc] px-3 py-2 text-sm font-semibold text-[#0f172a] outline-none transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[11px] font-semibold uppercase tracking-[0.4em] text-[#94a3b8]">Sorumlu</label>
              <input
                type="text"
                value={form.owner}
                onChange={(e) => setForm((prev) => ({ ...prev, owner: e.target.value }))}
                placeholder="Örn. Ürün Takımı"
                className="w-full rounded-xl border border-gray-200 bg-[#f8fafc] px-3 py-2 text-sm font-semibold text-[#0f172a] outline-none transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[11px] font-semibold uppercase tracking-[0.4em] text-[#94a3b8]">Açıklama</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Projeye kısa bir özet ekleyin."
              className="w-full rounded-xl border border-gray-200 bg-[#f8fafc] px-3 py-2 text-sm font-semibold text-[#0f172a] outline-none transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
            />
          </div>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0f172a] px-4 py-3 text-sm font-semibold uppercase tracking-[0.4em] text-white transition-colors hover:bg-[#1f2937] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
          >
            <span>Proje Oluştur</span>
          </button>
        </form>

        <div className="rounded-2xl border border-gray-200 bg-white px-6 py-5 shadow-sm shadow-[#0f172a0d]">
          <h2 className="text-lg font-semibold text-[#0f172a]">Neden Worklane?</h2>
          <p className="mt-2 text-sm text-[#475569]">
            Dashboard’ta projeleri ve görevleri statüye göre ayırarak net bir ilerleme sunarız. Yeni projeleri anında kaydedip, takımlar arası
            iletişimi tartışmalara ihtiyaç duymadan yürütürsünüz.
          </p>
          {summaryError && <p className="mt-3 text-xs font-semibold uppercase tracking-[0.4em] text-[#ef4444]">{summaryError}</p>}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-[#0f172a]">Projeler</h2>
          <span className="text-xs font-semibold uppercase tracking-[0.3em] text-[#94a3b8]">Kartlar</span>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {loading && <p className="text-[#475569]">Projeler yükleniyor...</p>}
          {error && <p className="text-[#b91c1c]">{error}</p>}
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} onDelete={removeProject} />
          ))}
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
