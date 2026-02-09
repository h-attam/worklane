import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useProjects } from '../hooks/useProjects.js';
import { useTasks } from '../hooks/useTasks.js';
import TaskCard from '../components/TaskCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useTaskTimeline } from '../hooks/useTaskTimeline.js';
import { exportProjectSnapshot } from '../services/api.js';

const statusOrder = ['Todo', 'In Progress', 'Done'];

function ProjectDetail() {
  const { id } = useParams();
  const { projects } = useProjects();
  const project = useMemo(() => projects.find((item) => item.id === id), [projects, id]);
  const { tasks, loading, error, addTask, changeTask, removeTask } = useTasks(id);
  const [selectedTask, setSelectedTask] = useState(null);
  const { comments, history, loading: timelineLoading, error: timelineError, addComment } = useTaskTimeline(
    selectedTask?.id
  );
  const [commentDraft, setCommentDraft] = useState('');
  const [commentError, setCommentError] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState(null);

  const [form, setForm] = useState({ title: '', description: '', assignee: '', dueDate: '', priority: 'medium' });

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.title) {
      return;
    }
    await addTask(form);
    setForm({ title: '', description: '', assignee: '', dueDate: '', priority: 'medium' });
  };

  useEffect(() => {
    if (selectedTask && !tasks.find((task) => task.id === selectedTask.id)) {
      setSelectedTask(null);
      setCommentDraft('');
      setCommentError(null);
    }
  }, [tasks, selectedTask]);

  const handleSelectTask = (task) => {
    setSelectedTask(task);
    setCommentError(null);
    setCommentDraft('');
  };

  const handleCommentSubmit = async (event) => {
    event.preventDefault();
    if (!selectedTask || !commentDraft.trim()) {
      setCommentError('Yorum alanı boş bırakılamaz.');
      return;
    }
    try {
      await addComment(commentDraft.trim());
      setCommentDraft('');
      setCommentError(null);
    } catch (err) {
      setCommentError(err.message || 'Yorum gönderilemedi.');
    }
  };

  const columns = useMemo(() => {
    return statusOrder.map((status) => ({
      status,
      items: tasks.filter((task) => task.status === status)
    }));
  }, [tasks]);

  const statusBreakdown = useMemo(() => {
    return statusOrder.map((status) => ({
      status,
      count: columns.find((column) => column.status === status)?.items.length ?? 0
    }));
  }, [columns]);

  const handleExport = async () => {
    if (!project) {
      return;
    }
    setExporting(true);
    setExportMessage(null);
    try {
      const response = await exportProjectSnapshot(project.id);
      const safeName = (project.title || 'project').toLowerCase().replace(/[^a-z0-9]+/g, '_');
      const filename = `${safeName}_snapshot.json`;
      const blob = new Blob([JSON.stringify(response.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      setExportMessage('Rapor indirildi.');
    } catch (err) {
      setExportMessage('Rapor alınamadı.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-gray-200 bg-white px-6 py-5 shadow-sm shadow-[#0f172a0d]">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <Link to="/" className="text-sm font-semibold text-[#475569]">
              ← Dashboard
            </Link>
            <h1 className="text-3xl font-semibold text-[#0f172a]">{project ? project.title : 'Proje bulunamadı'}</h1>
            <p className="text-sm text-[#475569]">{project?.description}</p>
          </div>
          <div className="flex flex-col gap-2 rounded-2xl border border-gray-100 bg-[#f8fafc] px-4 py-3 text-xs font-semibold uppercase tracking-[0.4em] text-[#475569]">
            <span>{tasks.length} görev</span>
            <span>{project?.owner || 'Sahip ataması yok'}</span>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {statusBreakdown.map((entry) => (
            <div
              key={entry.status}
              className="flex items-center gap-2 rounded-full border border-gray-100 bg-[#f8fafc] px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#475569]"
            >
              <StatusBadge status={entry.status} />
              <span className="text-xs font-semibold text-[#475569]">{entry.count} görev</span>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExport}
            disabled={exporting || !project}
            className="rounded-2xl border border-transparent bg-[#0f172a] px-5 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-white transition hover:bg-[#1f2937] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {exporting ? 'Rapor indiriliyor…' : 'Proje raporu indir'}
          </button>
          {exportMessage && <p className="text-xs text-[#475569]">{exportMessage}</p>}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white px-6 py-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-[#0f172a]">Yorumlar</h3>
            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-[#94a3b8]">
              {selectedTask ? 'Seçilen görev' : 'Görev seçin'}
            </span>
          </div>
          <div className="mt-4 space-y-4">
            {selectedTask ? (
              <>
                <form onSubmit={handleCommentSubmit} className="space-y-3">
                  <textarea
                    rows={3}
                    value={commentDraft}
                    onChange={(event) => setCommentDraft(event.target.value)}
                    className="w-full rounded-2xl border border-gray-200 bg-[#f8fafc] px-3 py-2 text-sm text-[#0f172a] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
                    placeholder="Yorum mesajı girin…"
                  />
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-[#94a3b8]">{comments.length} yorum</p>
                    <button
                      type="submit"
                      className="rounded-2xl bg-[#0f172a] px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-white transition hover:bg-[#1f2937] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
                    >
                      Ekle
                    </button>
                  </div>
                  {commentError && <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#ef4444]">{commentError}</p>}
                </form>
                <div className="space-y-3">
                  {timelineLoading &&
                    Array.from({ length: 2 }).map((_, index) => (
                      <div key={index} className="h-12 animate-pulse rounded-xl bg-[#f1f5f9]" />
                    ))}
                  {!timelineLoading &&
                    (comments.length > 0 ? (
                      comments.map((item) => (
                        <div key={item.id} className="rounded-2xl border border-gray-100 bg-[#f8fafc] px-3 py-2 text-sm text-[#475569]">
                          <p className="font-semibold text-[#0f172a]">{item.author}</p>
                          <p className="text-sm">{item.body}</p>
                          <p className="text-[10px] uppercase tracking-[0.3em] text-[#94a3b8]">
                            {new Date(item.createdAt).toLocaleString('tr-TR')}
                          </p>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-[#94a3b8]">Henüz yorum yok.</p>
                    ))}
                </div>
              </>
            ) : (
              <p className="text-sm text-[#475569]">Görev kartlarından birini seçerek yorumlara ulaşabilirsin.</p>
            )}
          </div>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white px-6 py-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-[#0f172a]">Geçmiş</h3>
            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-[#94a3b8]">
              {selectedTask ? 'Güncel' : 'Beklemede'}
            </span>
          </div>
          <div className="mt-4 space-y-3">
            {timelineLoading && (
              <div className="space-y-2">
                <div className="h-12 animate-pulse rounded-xl bg-[#f1f5f9]" />
                <div className="h-12 animate-pulse rounded-xl bg-[#f1f5f9]" />
              </div>
            )}
            {!timelineLoading && history.length === 0 && (
              <p className="text-sm text-[#475569]">Geçmiş yok ya da görev seçilmedi.</p>
            )}
            {!timelineLoading &&
              history.map((entry) => (
                <div key={entry.id} className="rounded-2xl border border-gray-100 bg-[#f8fafc] px-3 py-2 text-sm text-[#475569]">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.3em] text-[#94a3b8]">
                    <span>{entry.type}</span>
                    <span>{new Date(entry.createdAt).toLocaleString('tr-TR')}</span>
                  </div>
                  <p className="mt-1 font-semibold text-[#0f172a]">{entry.message}</p>
                </div>
              ))}
          </div>
          {!timelineLoading && timelineError && <p className="mt-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#ef4444]">{timelineError}</p>}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-gray-200 bg-white px-6 py-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#0f172a]">Yeni Görev</h2>
            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-[#94a3b8]">Kısa Form</span>
          </div>
          <div className="space-y-2">
            <label className="text-[11px] font-semibold uppercase tracking-[0.4em] text-[#94a3b8]">Başlık</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="Yeni görev başlığı"
              className="w-full rounded-xl border border-gray-200 bg-[#f8fafc] px-3 py-2 text-sm font-semibold text-[#0f172a] outline-none transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[11px] font-semibold uppercase tracking-[0.4em] text-[#94a3b8]">Açıklama</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Görev ile ilgili bilgi ver."
              className="w-full rounded-xl border border-gray-200 bg-[#f8fafc] px-3 py-2 text-sm font-semibold text-[#0f172a] outline-none transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-[11px] font-semibold uppercase tracking-[0.4em] text-[#94a3b8]">Atanan</label>
              <input
                type="text"
                value={form.assignee}
                onChange={(e) => setForm((prev) => ({ ...prev, assignee: e.target.value }))}
                placeholder="Atanan kişi"
                className="w-full rounded-xl border border-gray-200 bg-[#f8fafc] px-3 py-2 text-sm font-semibold text-[#0f172a] outline-none transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[11px] font-semibold uppercase tracking-[0.4em] text-[#94a3b8]">Son Tarih</label>
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm((prev) => ({ ...prev, dueDate: e.target.value }))}
                className="w-full rounded-xl border border-gray-200 bg-[#f8fafc] px-3 py-2 text-sm font-semibold text-[#0f172a] outline-none transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[11px] font-semibold uppercase tracking-[0.4em] text-[#94a3b8]">Öncelik</label>
            <select
              value={form.priority}
              onChange={(e) => setForm((prev) => ({ ...prev, priority: e.target.value }))}
              className="w-full rounded-xl border border-gray-200 bg-[#f8fafc] px-3 py-2 text-sm font-semibold text-[#0f172a] outline-none transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0f172a] px-4 py-3 text-sm font-semibold uppercase tracking-[0.4em] text-white transition-colors hover:bg-[#1f2937] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
          >
            Görev Ekle
          </button>
        </form>
        <div className="rounded-2xl border border-gray-200 bg-white px-6 py-5 shadow-sm">
          <h2 className="text-lg font-semibold text-[#0f172a]">Görev durumları</h2>
          <p className="mt-2 text-sm text-[#475569]">
            Görevler statüler arası geçiş yapabilir. İncelemelerinizde statü ve öncelik bilgileri size yön verir.
          </p>
          <ul className="mt-4 space-y-3 text-sm text-[#0f172a]">
            {statusBreakdown.map((entry) => (
              <li key={entry.status} className="flex items-center justify-between rounded-xl border border-gray-100 bg-[#f8fafc] px-3 py-2">
                <span className="font-semibold text-[#1f2937]">{entry.status}</span>
                <span className="text-xs font-semibold uppercase tracking-[0.3em] text-[#94a3b8]">{entry.count} görev</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-[#0f172a]">Görev tahtası</h2>
        {loading && <p className="text-[#475569]">Görevler yükleniyor...</p>}
        {error && <p className="text-[#b91c1c]">{error}</p>}
        <div className="grid gap-4 lg:grid-cols-3">
          {columns.map((column) => (
            <div key={column.status} className="space-y-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm shadow-[#0f172a0d]">
              <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-[#475569]">{column.status}</h3>
              <div className="space-y-3">
                {column.items.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onStatusChange={changeTask}
                    onDelete={removeTask}
                    onSelect={handleSelectTask}
                    onPriorityChange={changeTask}
                  />
                ))}
                {column.items.length === 0 && <p className="text-xs text-[#94a3b8]">Görev yok</p>}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default ProjectDetail;
