const COLS = [
  { id: 'todo', name: 'To do', dot: <span style={{ width: 9, height: 9, borderRadius: '50%', border: '1.5px solid var(--muted)' }} /> },
  { id: 'progress', name: 'In progress', dot: <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#3b82f6' }} /> },
  { id: 'done', name: 'Done', dot: <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#22c55e' }} /> },
];

function TaskCard({ t, onDragStart, onDragEnd, dragging, onToggle, onDelete }) {
  const done = t.status === 'done';
  return (
    <div className={'tcard' + (dragging ? ' dragging' : '')} draggable
      onDragStart={e => { e.dataTransfer.setData('text/plain', t.id); e.dataTransfer.effectAllowed = 'move'; onDragStart(t.id); }}
      onDragEnd={onDragEnd}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
          <ProjectChip id={t.project} label={t.projectName} />
          <PriChip pri={t.pri} />
        </div>
        <button className="ibtn" title="Delete task" onClick={() => onDelete(t.id)} style={{ width: 22, height: 22, color: 'var(--red)' }}><I.x size={13} /></button>
      </div>
      <h4 style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginTop: 6 }}>
        <button className={'check' + (done ? ' on' : '')} style={{ width: 16, height: 16, marginTop: 1 }} onClick={() => onToggle(t.id)}>{done && <I.check size={10} sw={3} />}</button>
        <span style={{ textDecoration: done ? 'line-through' : 'none', color: done ? 'var(--muted)' : 'var(--text)' }}>{t.title}</span>
      </h4>
      <div className="meta" style={{ marginTop: 8 }}>
        <span><I.calendar size={11} />{t.due}</span>
        <button className="btn btn-sm btn-ghost" onClick={() => onDelete(t.id)} style={{ marginLeft: 'auto', fontSize: 10.5, padding: '2px 8px', height: 22, color: 'var(--red)' }}>Delete</button>
      </div>
    </div>
  );
}

function TasksPage({ tasks, setTasks, toast, openNew }) {
  const [view, setView] = useState('Board');
  const [dragId, setDragId] = useState(null);
  const [over, setOver] = useState(null);
  const [q, setQ] = useState('');
  const [proj, setProj] = useState('all');

  const validTasks = tasks.filter(t => t.status !== 'review');
  const filtered = validTasks.filter(t =>
    (!q || (t.title + (t.projectName || t.project)).toLowerCase().includes(q.toLowerCase())) &&
    (proj === 'all' || (t.projectName || t.project) === proj));

  const counts = {
    open: validTasks.filter(t => t.status !== 'done').length,
    progress: validTasks.filter(t => t.status === 'progress').length,
    done: validTasks.filter(t => t.status === 'done').length,
  };

  const move = (id, status) => {
    const t = tasks.find(x => String(x.id) === String(id));
    if (!t || t.status === status) return;
    const prev = tasks;
    setTasks(ts => [{ ...t, status }, ...ts.filter(x => String(x.id) !== String(id))]);
    if (status === 'done') toast(`Done: ${t.title}`, 'done', () => setTasks(prev));
    else toast(`Moved to ${COLS.find(c => c.id === status)?.name || status}`, 'move', () => setTasks(prev));
  };

  const deleteTask = id => {
    const prev = tasks;
    setTasks(ts => ts.filter(x => String(x.id) !== String(id)));
    toast('Task deleted', 'done', () => setTasks(prev));
  };

  const categories = [...new Set(validTasks.map(t => t.projectName || t.project).filter(Boolean))];

  return (
    <div className="page">
      <PageHead title="Activity & Tasks" sub={`${counts.open} open tasks`}
        right={<>
          <Seg value={view} onChange={setView} options={[{ v: 'Board', label: 'Board', icon: <I.board size={13} /> }, { v: 'List', label: 'List', icon: <I.list size={13} /> }]} />
          <button className="btn btn-accent" onClick={openNew}><I.plus size={14} />New task</button>
        </>} />
      <div style={{ display: 'flex', gap: 8, marginBottom: 14, marginTop: -4 }}>
        <StatTile label="Open" value={counts.open} />
        <StatTile label="In progress" value={counts.progress} />
        <StatTile label="Completed" value={counts.done} />
      </div>

      <div className="pill" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: 5, marginBottom: 14, borderRadius: 16 }}>
        <div className="seg" style={{ background: 'transparent', border: 0 }}>
          <select value={proj} onChange={e => setProj(e.target.value)} style={{ height: 30, borderRadius: 999, border: '1px solid var(--line)', background: 'var(--card-2)', fontSize: 12, padding: '0 10px', color: 'var(--text)', fontFamily: 'inherit' }}>
            <option value="all">All categories</option>
            {categories.map(cName => <option key={cName} value={cName}>{cName}</option>)}
          </select>
        </div>
        <label style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 7, height: 30, padding: '0 12px', borderRadius: 999, background: 'var(--card-2)', border: '1px solid var(--line)' }}>
          <I.search size={13} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by task title or category..." style={{ flex: 1, border: 0, outline: 0, background: 'none', fontSize: 12 }} />
        </label>
      </div>

      {view === 'Board' ? (
        <div className="board" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
          {COLS.map(c => {
            const items = filtered.filter(t => t.status === c.id);
            return (
              <div key={c.id} className={'col' + (over === c.id ? ' over' : '')}
                onDragOver={e => { e.preventDefault(); setOver(c.id); }}
                onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(null); }}
                onDrop={e => { e.preventDefault(); move(e.dataTransfer.getData('text/plain'), c.id); setOver(null); setDragId(null); }}>
                <div className="col-h">{c.dot}{c.name}<span className="n">{items.length}</span>
                  <button className="ibtn" style={{ marginLeft: 'auto', width: 24, height: 24 }} onClick={openNew}><I.plus size={13} /></button>
                </div>
                {items.map(t => (
                  <TaskCard key={t.id} t={t} dragging={dragId === t.id} onDragStart={setDragId} onDragEnd={() => { setDragId(null); setOver(null); }}
                    onToggle={id => move(id, t.status === 'done' ? 'todo' : 'done')} onDelete={deleteTask} />
                ))}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card" style={{ padding: 8 }}>
          <table className="tbl">
            <thead><tr><th></th><th>Task</th><th>Category</th><th>Status</th><th>Priority</th><th>Due Date</th><th>Action</th></tr></thead>
            <tbody>
              {filtered.map(t => (
                <tr key={t.id}>
                  <td style={{ width: 30 }}><button className={'check' + (t.status === 'done' ? ' on' : '')} onClick={() => move(t.id, t.status === 'done' ? 'todo' : 'done')}>{t.status === 'done' && <I.check size={11} sw={3} />}</button></td>
                  <td style={{ fontWeight: 500, textDecoration: t.status === 'done' ? 'line-through' : '', color: t.status === 'done' ? 'var(--muted)' : '' }}>{t.title}</td>
                  <td><ProjectChip id={t.project} label={t.projectName} /></td>
                  <td>{COLS.find(c => c.id === t.status)?.name || 'To do'}</td>
                  <td><PriChip pri={t.pri} /></td>
                  <td className="muted">{t.due}</td>
                  <td><button className="btn btn-sm btn-ghost" onClick={() => deleteTask(t.id)} style={{ color: 'var(--red)', fontSize: 11, padding: '2px 8px' }}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
window.TasksPage = TasksPage;
