import { useEffect, useMemo, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import Notice from '../components/Notice.jsx';
import Skeleton from '../components/Skeleton.jsx';

const emptyForm = { title: '', description: '', dueDate: '' };

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    let active = true;
    api('/tasks')
      .then((data) => { if (active) setTasks(data); })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const visibleTasks = useMemo(() => tasks.filter((task) => {
    if (filter === 'active') return !task.isCompleted;
    if (filter === 'completed') return task.isCompleted;
    return true;
  }), [tasks, filter]);

  const completedCount = tasks.filter((task) => task.isCompleted).length;

  function changeField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  async function saveTask(event) {
    event.preventDefault();
    setError('');
    setSaving(true);
    const payload = { ...form, dueDate: form.dueDate || null };
    try {
      if (editingId) {
        const updated = await api(`/tasks/${editingId}`, { method: 'PATCH', body: payload });
        setTasks((current) => current.map((task) => task._id === updated._id ? updated : task));
        setMessage('Task updated successfully.');
      } else {
        const created = await api('/tasks', { method: 'POST', body: payload });
        setTasks((current) => [created, ...current]);
        setMessage('Task added successfully.');
      }
      resetForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function startEdit(task) {
    setEditingId(task._id);
    setForm({
      title: task.title,
      description: task.description || '',
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function toggleComplete(task) {
    try {
      const updated = await api(`/tasks/${task._id}`, {
        method: 'PATCH', body: { isCompleted: !task.isCompleted },
      });
      setTasks((current) => current.map((item) => item._id === updated._id ? updated : item));
    } catch (err) { setError(err.message); }
  }

  async function deleteTask(task) {
    if (!window.confirm(`Delete “${task.title}”?`)) return;
    try {
      await api(`/tasks/${task._id}`, { method: 'DELETE' });
      // Update local state only after the server confirms successful deletion.
      setTasks((current) => current.filter((item) => item._id !== task._id));
      setMessage('Task deleted.');
    } catch (err) { setError(err.message); }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="sidebar-brand" href="/" aria-label="Taskflow home"><span>✓</span> taskflow</a>
        <div className="side-label">WORKSPACE</div>
        <div className="side-link active"><span>▦</span> My tasks</div>
        <div className="sidebar-bottom">
          <div className="avatar">{user.email?.slice(0, 1).toUpperCase()}</div>
          <div className="user-meta"><strong>{user.email}</strong><small>Personal workspace</small></div>
          <button className="logout-button" onClick={logout} type="button" aria-label="Log out" title="Log out">↗</button>
        </div>
      </aside>

      <main className="dashboard">
        <header className="topbar">
          <div><p className="eyebrow">YOUR WORKSPACE</p><h1>My tasks</h1></div>
          <div className="topbar-date">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</div>
        </header>

        <Notice message={error} onClose={() => setError('')} />
        <Notice message={message} onClose={() => setMessage('')} />

        <section className="summary-row" aria-label="Task summary">
          <div className="summary-card"><span className="summary-icon purple">▦</span><div><strong>{tasks.length}</strong><small>Total tasks</small></div></div>
          <div className="summary-card"><span className="summary-icon orange">◷</span><div><strong>{tasks.length - completedCount}</strong><small>In progress</small></div></div>
          <div className="summary-card"><span className="summary-icon green">✓</span><div><strong>{completedCount}</strong><small>Completed</small></div></div>
        </section>

        <section className="task-form-panel">
          <div className="section-heading"><div><p className="eyebrow">KEEP MOVING FORWARD</p><h2>{editingId ? 'Edit task' : 'Add a new task'}</h2></div></div>
          <form className="task-form" onSubmit={saveTask}>
            <div className="field"><label htmlFor="task-title">Task title</label><input id="task-title" name="title" value={form.title} onChange={changeField} maxLength={120} placeholder="What needs to be done?" required /></div>
            <div className="field"><label htmlFor="task-description">Description</label><textarea id="task-description" name="description" value={form.description} onChange={changeField} maxLength={1000} rows="2" placeholder="Add a few details (optional)" /></div>
            <div className="form-footer">
              <div className="field date-field"><label htmlFor="due-date">Due date</label><input id="due-date" name="dueDate" type="date" value={form.dueDate} onChange={changeField} /></div>
              <div className="form-actions">{editingId && <button className="secondary" type="button" onClick={resetForm}>Cancel</button>}<button className="primary" type="submit" disabled={saving}>{saving ? 'Saving…' : editingId ? 'Save changes' : '+ Add task'}</button></div>
            </div>
          </form>
        </section>

        <section className="tasks-section">
          <div className="tasks-heading"><div><p className="eyebrow">STAY ON TOP OF IT</p><h2>Tasks <span className="count-pill">{visibleTasks.length}</span></h2></div>
            <div className="filter-tabs" aria-label="Filter tasks">
              {['all', 'active', 'completed'].map((value) => <button key={value} type="button" className={filter === value ? 'selected' : ''} onClick={() => setFilter(value)}>{value[0].toUpperCase() + value.slice(1)}</button>)}
            </div>
          </div>
          {loading ? <Skeleton /> : visibleTasks.length ? (
            <div className="task-grid">
              {visibleTasks.map((task) => <article className={`task-card ${task.isCompleted ? 'is-complete' : ''}`} key={task._id}>
                <div className="task-card-top">
                  <button className={`check-button ${task.isCompleted ? 'checked' : ''}`} type="button" onClick={() => toggleComplete(task)} aria-label={task.isCompleted ? 'Mark task as active' : 'Mark task as complete'}>{task.isCompleted ? '✓' : ''}</button>
                  <span className={`status-tag ${task.isCompleted ? 'done' : 'pending'}`}>{task.isCompleted ? 'Completed' : 'In progress'}</span>
                </div>
                <h3>{task.title}</h3>
                <p className="task-description">{task.description || 'No description added.'}</p>
                <div className="task-card-footer"><span className="due-date">◷ {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}</span>
                  <div className="task-actions"><button type="button" onClick={() => startEdit(task)}>Edit</button><button type="button" className="delete-action" onClick={() => deleteTask(task)}>Delete</button></div>
                </div>
              </article>)}
            </div>
          ) : <div className="empty-state"><div>✓</div><h3>{filter === 'all' ? 'No tasks yet' : `No ${filter} tasks`}</h3><p>{filter === 'all' ? 'Add your first task using the form above.' : 'Try another filter or update a task status.'}</p></div>}
        </section>
        <footer className="footer-note">Small steps, meaningful progress.</footer>
      </main>
    </div>
  );
}
