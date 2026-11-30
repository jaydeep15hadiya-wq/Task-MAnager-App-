const REPORT_COLORS = ['#f0561d', '#3b82f6', '#8b5cf6', '#22c55e', '#ec4899', '#14b8a6', '#eab308'];

function parseDateSafe(dStr) {
  if (!dStr) return new Date('2026-10-18');
  if (/^\d{4}-\d{2}-\d{2}$/.test(dStr)) return new Date(dStr + 'T00:00:00');
  const months = { Jan:0, Feb:1, Mar:2, Apr:3, May:4, Jun:5, Jul:6, Aug:7, Sep:8, Oct:9, Nov:10, Dec:11 };
  const parts = String(dStr).trim().split(/\s+/);
  if (parts.length === 3 && months[parts[1]] !== undefined) {
    return new Date(parseInt(parts[2], 10), months[parts[1]], parseInt(parts[0], 10));
  }
  const d = new Date(dStr);
  return isNaN(d) ? new Date('2026-10-18') : d;
}

function InsightsPage({ toast, tasks = [], expenses = [], cards = [], focus, go }) {
  const [reportType, setReportType] = useState('all');
  const [range, setRange] = useState('ALL');
  const [table, setTable] = useState(false);

  const subs = useMemo(() => {
    try { return JSON.parse(localStorage.getItem('vertix:subscriptions_clean')) || []; } catch { return []; }
  }, []);

  const refNow = new Date('2026-10-19T23:59:59');
  const daysLimit = range === '7D' ? 7 : range === '30D' ? 30 : range === '90D' ? 90 : 99999;

  const filteredExpenses = useMemo(() => {
    return (expenses || []).filter(e => {
      if (range === 'ALL') return true;
      const d = parseDateSafe(e.date);
      const diffDays = (refNow - d) / (1000 * 60 * 60 * 24);
      return diffDays >= -365 && diffDays <= daysLimit;
    });
  }, [expenses, range]);

  const filteredTasks = useMemo(() => {
    return (tasks || []).filter(t => {
      if (range === 'ALL') return true;
      if (!t.due || t.due === 'Today' || t.due === 'Tomorrow') return true;
      const d = parseDateSafe(t.due);
      const diffDays = Math.abs((refNow - d) / (1000 * 60 * 60 * 24));
      return diffDays <= daysLimit;
    });
  }, [tasks, range]);

  const totalTasks = filteredTasks.length;
  const doneTasks = filteredTasks.filter(t => t.status === 'done').length;
  const progressTasks = filteredTasks.filter(t => t.status === 'progress').length;
  const todoTasks = filteredTasks.filter(t => t.status === 'todo').length;
  const taskCompletionPct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  const taskCatBreakdown = useMemo(() => {
    const map = {};
    filteredTasks.forEach(t => {
      const k = t.projectName || t.project || 'General';
      if (!map[k]) map[k] = { name: k, count: 0, done: 0, c: REPORT_COLORS[Object.keys(map).length % REPORT_COLORS.length] };
      map[k].count += 1;
      if (t.status === 'done') map[k].done += 1;
    });
    return Object.values(map).sort((a, b) => b.count - a.count);
  }, [filteredTasks]);

  const totalSpend = filteredExpenses.reduce((s, x) => s + (Number(x.amount) || 0), 0);
  const avgSpend = filteredExpenses.length > 0 ? Math.round(totalSpend / filteredExpenses.length) : 0;
  const maxSpendItem = filteredExpenses.reduce((max, x) => (Number(x.amount) > (max?.amount || 0) ? x : max), null);

  const spendCatBreakdown = useMemo(() => {
    const map = {};
    filteredExpenses.forEach(x => {
      const k = x.cat || 'Other';
      if (!map[k]) map[k] = { name: k, sum: 0, count: 0, c: REPORT_COLORS[Object.keys(map).length % REPORT_COLORS.length] };
      map[k].sum += Number(x.amount) || 0;
      map[k].count += 1;
    });
    return Object.values(map).sort((a, b) => b.sum - a.sum);
  }, [filteredExpenses]);

  const monthlySeries = useMemo(() => {
    const mMap = { 'Apr': 0, 'May': 0, 'Jun': 0, 'Jul': 0, 'Aug': 0, 'Sep': 0, 'Oct': 0 };
    const mNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    filteredExpenses.forEach(x => {
      const d = parseDateSafe(x.date);
      const mLabel = mNames[d.getMonth()];
      if (mMap[mLabel] === undefined) mMap[mLabel] = 0;
      mMap[mLabel] += Number(x.amount) || 0;
    });
    const labels = Object.keys(mMap);
    const values = labels.map(k => Math.round(mMap[k]));
    return { labels, values, max: Math.max(...values, 1000) };
  }, [filteredExpenses]);

  const finCards = (cards || []).filter(c => c.isFinancial !== false);
  const idDocs = (cards || []).filter(c => c.isFinancial === false);
  const totalCardBalance = finCards.reduce((s, c) => s + (Number(c.balance) || 0), 0);
  const activeAutoPaySubs = subs.filter(s => s.autoPay);
  const monthlySubCost = activeAutoPaySubs.reduce((s, x) => s + (x.cycle === 'Yearly' ? Math.round(Number(x.price) / 12) : Number(x.price) || 0), 0);

  const exportCsv = () => {
    let csv = '';
    const fname = `vertix-report-${reportType}-${range}.csv`;
    if (reportType === 'tasks') {
      csv = 'ID,Title,Category,Status,Priority,Due\n' + filteredTasks.map(t => `"${t.id}","${t.title}","${t.projectName || t.project}","${t.status}","${t.pri || 'Normal'}","${t.due}"`).join('\n');
    } else if (reportType === 'cards') {
      csv = 'Type,Bank_Authority,Holder,Balance_INR,Expiry\n' + (cards || []).map(c => `"${c.type}","${c.bank}","${c.name}",${c.balance || 0},"${c.exp}"`).join('\n');
    } else {
      csv = 'ID,Date,Description,Category,Amount_INR\n' + filteredExpenses.map(e => `"${e.id}","${e.date}","${e.desc}","${e.cat}",${e.amount}`).join('\n');
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = fname;
    a.click();
    toast(`Exported ${reportType.toUpperCase()} report as CSV`, 'done');
  };

  const inrSym = String.fromCharCode(0x20B9);
  const dotSym = String.fromCharCode(0x00B7);

  return (
    <div className="page">
      <PageHead
        title="Reports & Live Analytics"
        sub="Dynamic reports reacting in real time to your Tasks, Spend, Cards & Timer data"
        right={
          <>
            <Seg
              value={reportType}
              onChange={setReportType}
              options={[
                { v: 'all', label: 'All Data' },
                { v: 'spend', label: 'Spend Report' },
                { v: 'tasks', label: 'Tasks Report' },
                { v: 'cards', label: 'Cards & Balance' },
              ]}
            />
            <Seg value={range} onChange={setRange} options={['7D', '30D', '90D', 'ALL']} />
            <button className="btn btn-ghost" onClick={exportCsv}><I.download size={13} />Export CSV</button>
          </>
        }
      />

      {reportType === 'all' && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 14, marginTop: -4 }}>
          <StatTile label="Total Spend" value={<span style={{ color: 'var(--accent)' }}>{inrSym}{fmt(totalSpend, 0)}</span>} unit={`(${filteredExpenses.length} txns)`} />
          <StatTile label="Card Balance" value={<span style={{ color: '#22c55e' }}>{inrSym}{fmt(totalCardBalance, 0)}</span>} unit={`(${finCards.length} cards)`} />
          <StatTile label="Tasks Completed" value={<span style={{ color: '#3b82f6' }}>{doneTasks}</span>} unit={`/ ${totalTasks} (${taskCompletionPct}%)`} />
          <StatTile label="Timer Session" value={<span style={{ color: '#a78bfa' }}>{focus?.session || 25}</span>} unit="min block" />
        </div>
      )}

      {reportType === 'spend' && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 14, marginTop: -4 }}>
          <StatTile label="Period Spend" value={<span style={{ color: 'var(--accent)' }}>{inrSym}{fmt(totalSpend, 0)}</span>} />
          <StatTile label="Transactions" value={filteredExpenses.length} />
          <StatTile label="Avg per Spend" value={`${inrSym}${fmt(avgSpend, 0)}`} />
          <StatTile label="Highest Spend" value={maxSpendItem ? `${inrSym}${fmt(maxSpendItem.amount, 0)}` : `${inrSym}0`} unit={maxSpendItem ? maxSpendItem.desc : ''} />
        </div>
      )}

      {reportType === 'tasks' && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 14, marginTop: -4 }}>
          <StatTile label="Total Tasks" value={totalTasks} />
          <StatTile label="To Do / Open" value={todoTasks} />
          <StatTile label="In Progress" value={<span style={{ color: '#3b82f6' }}>{progressTasks}</span>} />
          <StatTile label="Completed" value={<span style={{ color: '#22c55e' }}>{doneTasks} ({taskCompletionPct}%)</span>} />
        </div>
      )}

      {reportType === 'cards' && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 14, marginTop: -4 }}>
          <StatTile label="Total Net Balance" value={<span style={{ color: '#22c55e' }}>{inrSym}{fmt(totalCardBalance, 2)}</span>} />
          <StatTile label="Financial Cards" value={finCards.length} />
          <StatTile label="Indian IDs Saved" value={idDocs.length} />
          <StatTile label="Auto-Pay Monthly" value={`${inrSym}${fmt(monthlySubCost, 0)}`} unit={`(${activeAutoPaySubs.length} active)`} />
        </div>
      )}

      {(reportType === 'all' || reportType === 'spend') && (
        <Card
          title="Spend Trend Over Time"
          sub={`Monthly expenditure trend (${filteredExpenses.length} transactions totaling ${inrSym}${fmt(totalSpend, 0)})`}
          style={{ marginBottom: 14 }}
          right={
            <button className="btn btn-ghost btn-sm" onClick={() => setTable(t => !t)}>
              <I.table size={12} />{table ? 'Chart View' : 'Table View'}
            </button>
          }
        >
          {table ? (
            <table className="tbl">
              <thead><tr><th>Month</th><th>Amount Spent (INR)</th></tr></thead>
              <tbody>
                {monthlySeries.labels.map((m, i) => (
                  <tr key={m}><td>{m} 2026</td><td className="num">{inrSym}{fmt(monthlySeries.values[i], 0)}</td></tr>
                ))}
              </tbody>
            </table>
          ) : (
            <LineChart
              data={monthlySeries.values}
              max={monthlySeries.max}
              labels={monthlySeries.labels}
              yTicks={[0, Math.round(monthlySeries.max / 2), monthlySeries.max]}
              color="var(--accent)"
              height={170}
            />
          )}
        </Card>
      )}

      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 14 }}>
        {(reportType === 'all' || reportType === 'spend') && (
          <Card title="Spend by Category" sub="Live distribution from your SyncSpend & custom expenses">
            <div style={{ display: 'grid', placeItems: 'center', padding: '10px 0 16px' }}>
              <Donut
                size={165}
                sw={14}
                center={`${inrSym}${fmt(totalSpend, 0)}`}
                sub={`${filteredExpenses.length} txns`}
                items={spendCatBreakdown.length ? spendCatBreakdown.map(c => ({ v: Math.max(c.sum, 1), c: c.c })) : [{ v: 1, c: 'var(--card-3)' }]}
              />
            </div>
            {spendCatBreakdown.map((c, i) => {
              const pct = ((c.sum / Math.max(1, totalSpend)) * 100).toFixed(1);
              return (
                <div key={c.name} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 0', borderTop: i ? '1px solid var(--line)' : 0, fontSize: 12.5 }}>
                  <i style={{ width: 9, height: 9, borderRadius: 3, background: c.c }} />
                  <span style={{ flex: 1, fontWeight: 500 }}>{c.name} <span className="muted" style={{ fontSize: 11 }}>({c.count})</span></span>
                  <span className="num" style={{ fontWeight: 600 }}>{inrSym}{fmt(c.sum, 0)}</span>
                  <span className="num muted" style={{ width: 45, textAlign: 'right' }}>{pct}%</span>
                </div>
              );
            })}
          </Card>
        )}

        {(reportType === 'all' || reportType === 'tasks') && (
          <Card title="Tasks & Activity Report" sub="Real-time status & category breakdown of your tasks" right={<button className="link" onClick={() => go('tasks')}>Open Tasks</button>}>
            {totalTasks === 0 ? (
              <div className="muted" style={{ padding: '40px 10px', textAlign: 'center', fontSize: 12.5 }}>
                No tasks created yet. Add tasks in the <b>Activity</b> section to see live completion and category analytics here.
              </div>
            ) : (
              <>
                <div style={{ display: 'grid', placeItems: 'center', padding: '10px 0 16px' }}>
                  <Donut
                    size={165}
                    sw={14}
                    center={`${taskCompletionPct}%`}
                    sub={`${doneTasks}/${totalTasks} done`}
                    items={taskCatBreakdown.map(c => ({ v: c.count, c: c.c }))}
                  />
                </div>
                <div style={{ display: 'flex', gap: 4, height: 8, margin: '8px 0 12px' }}>
                  <div style={{ flex: Math.max(doneTasks, 0.1), background: 'var(--green)', borderRadius: 99 }} title="Done" />
                  <div style={{ flex: Math.max(progressTasks, 0.1), background: 'var(--blue)', borderRadius: 99 }} title="In Progress" />
                  <div style={{ flex: Math.max(todoTasks, 0.1), background: 'var(--amber)', borderRadius: 99 }} title="To Do" />
                </div>
                {taskCatBreakdown.map((c, i) => (
                  <div key={c.name} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 0', borderTop: i ? '1px solid var(--line)' : 0, fontSize: 12.5 }}>
                    <i style={{ width: 9, height: 9, borderRadius: 3, background: c.c }} />
                    <span style={{ flex: 1, fontWeight: 500 }}>{c.name}</span>
                    <span className="muted" style={{ fontSize: 11.5 }}>{c.done}/{c.count} completed</span>
                    <span className="num" style={{ width: 42, textAlign: 'right', fontWeight: 600 }}>{Math.round((c.done / c.count) * 100)}%</span>
                  </div>
                ))}
              </>
            )}
          </Card>
        )}

        {reportType === 'tasks' && (
          <Card title="Priority & Task Queue" sub="Breakdown by priority level">
            {['Urgent', 'High', 'Normal'].map(pLevel => {
              const count = filteredTasks.filter(t => (t.pri || 'Normal') === pLevel).length;
              const pct = totalTasks > 0 ? Math.round((count / totalTasks) * 100) : 0;
              const col = pLevel === 'Urgent' ? 'var(--red)' : pLevel === 'High' ? 'var(--amber)' : 'var(--blue)';
              return (
                <div key={pLevel} style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 5 }}>
                    <span style={{ fontWeight: 600 }}>{pLevel} Priority</span>
                    <span className="num">{count} tasks ({pct}%)</span>
                  </div>
                  <div className="progress" style={{ height: 7 }}><i style={{ width: `${pct}%`, background: col }} /></div>
                </div>
              );
            })}
          </Card>
        )}

        {reportType === 'spend' && (
          <Card title="Top Individual Expenses" sub="Largest transactions in selected period">
            {[...filteredExpenses].sort((a, b) => Number(b.amount) - Number(a.amount)).slice(0, 7).map((exp, i) => (
              <div key={exp.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderTop: i ? '1px solid var(--line)' : 0, fontSize: 12.5 }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{exp.desc}</div>
                  <div className="muted" style={{ fontSize: 11 }}>{exp.cat} {dotSym} {exp.date}</div>
                </div>
                <span className="num" style={{ fontWeight: 700, color: 'var(--accent)' }}>{inrSym}{fmt(exp.amount, 0)}</span>
              </div>
            ))}
          </Card>
        )}

        {reportType === 'cards' && (
          <>
            <Card title="Balance Distribution by Card / Bank" sub="Live share of your total balance across saved financial cards" right={<button className="link" onClick={() => go('manage')}>Manage Cards</button>}>
              {finCards.length === 0 ? (
                <div className="muted" style={{ padding: '40px 10px', textAlign: 'center', fontSize: 12.5 }}>
                  No financial cards added yet. Add a card in <b>Manage</b> to view balance distribution.
                </div>
              ) : (
                <>
                  <div style={{ display: 'grid', placeItems: 'center', padding: '10px 0 16px' }}>
                    <Donut
                      size={165}
                      sw={14}
                      center={`${inrSym}${fmt(totalCardBalance, 0)}`}
                      sub={`${finCards.length} accounts`}
                      items={finCards.map((c, idx) => ({ v: Math.max(Number(c.balance) || 1, 1), c: c.color || REPORT_COLORS[idx % REPORT_COLORS.length] }))}
                    />
                  </div>
                  {finCards.map((c, i) => {
                    const pct = totalCardBalance > 0 ? ((Number(c.balance) / totalCardBalance) * 100).toFixed(1) : '0.0';
                    return (
                      <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 0', borderTop: i ? '1px solid var(--line)' : 0, fontSize: 12.5 }}>
                        <i style={{ width: 9, height: 9, borderRadius: 3, background: c.color || 'var(--accent)' }} />
                        <span style={{ flex: 1, fontWeight: 500 }}>{c.bank} <span className="muted" style={{ fontSize: 11 }}>({c.type})</span></span>
                        <span className="num" style={{ fontWeight: 600 }}>{inrSym}{fmt(c.balance, 2)}</span>
                        <span className="num muted" style={{ width: 45, textAlign: 'right' }}>{pct}%</span>
                      </div>
                    );
                  })}
                </>
              )}
            </Card>

            <Card title="Saved Documents & Auto-Pay Commitments" sub="Summary of identity cards and recurring subscriptions">
              <div className="sub" style={{ padding: 12, marginBottom: 12 }}>
                <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Saved Indian IDs & Documents ({idDocs.length})</div>
                {idDocs.length === 0 ? (
                  <div className="muted" style={{ fontSize: 11.5 }}>No non-financial IDs added yet.</div>
                ) : (
                  idDocs.map(d => (
                    <div key={d.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '4px 0' }}>
                      <span>{d.type}</span>
                      <span className="muted">{d.bank}</span>
                    </div>
                  ))
                )}
              </div>
              <div className="sub" style={{ padding: 12 }}>
                <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Active Auto-Pay Subscriptions ({activeAutoPaySubs.length})</div>
                {activeAutoPaySubs.map(s => (
                  <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '4px 0' }}>
                    <span>{s.name} ({s.cycle})</span>
                    <span className="num" style={{ fontWeight: 600 }}>{inrSym}{fmt(s.price, 0)}</span>
                  </div>
                ))}
              </div>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}

function SettingsPage({
  prefs, setPref, themeSwitch, focus, setFocus, toast, resetDemo,
  currentUser, allUsers = [], onUpdateProfile, onLoginUser, tasks = [], expenses = []
}) {
  const [sec, setSec] = useState('profile');
  const [notif, setNotif] = useState({ digest: true, finished: true, mentions: true });

  const [editingProfile, setEditingProfile] = useState(false);
  const [editName, setEditName] = useState(currentUser?.name || 'Lin Zhao');
  const [editRole, setEditRole] = useState(currentUser?.role || 'Product designer');
  const [editEmail, setEditEmail] = useState(currentUser?.email || 'lin@pane.app');
  const [editColor, setEditColor] = useState(currentUser?.color || '#c084fc');

  const [loginIdInput, setLoginIdInput] = useState('');
  const [loginNameInput, setLoginNameInput] = useState('');

  useEffect(() => {
    setEditName(currentUser?.name || '');
    setEditRole(currentUser?.role || '');
    setEditEmail(currentUser?.email || '');
    setEditColor(currentUser?.color || '#c084fc');
  }, [currentUser]);

  const refs = { profile: useRef(), notifications: useRef(), appearance: useRef(), focus: useRef(), data: useRef() };
  const jump = k => {
    setSec(k);
    const el = refs[k]?.current;
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
  };

  const menu = [
    ['profile', 'Profile & Login', '#3b82f6', 'user'],
    ['notifications', 'Notifications', '#ec4899', 'bell'],
    ['appearance', 'Appearance', '#8b5cf6', 'palette'],
    ['focus', 'Timer', '#f97316', 'timer'],
    ['data', 'Data', '#14b8a6', 'db'],
  ];

  const exportCsv = () => {
    const csv = 'id,title,category,status,due\n' + (tasks || []).map(t => `"${t.id}","${t.title}","${t.projectName || t.project}","${t.status}","${t.due}"`).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `tasks-${currentUser?.id || 'user'}.csv`;
    a.click();
    toast(`Exported ${tasks.length} tasks as CSV`, 'done');
  };

  const Row = ({ ic, c, t, s, children }) => {
    const Ico = I[ic];
    return (
      <div className="set-row">
        <span className="set-ic" style={{ background: c }}><Ico size={14} /></span>
        <div className="tx"><b>{t}</b><small>{s}</small></div>
        {children}
      </div>
    );
  };

  const setSession = (k, d) => setFocus(f => {
    const v = Math.max(5, Math.min(90, (k === 'session' ? f.session : f.brk) + d));
    return k === 'session' ? { ...f, session: v, total: v * 60, left: f.active ? f.left : v * 60 } : { ...f, brk: v };
  });

  const handleSaveProfile = e => {
    e.preventDefault();
    if (!editName.trim()) return;
    onUpdateProfile({
      name: editName.trim(),
      role: editRole.trim() || 'Member',
      email: editEmail.trim() || `${currentUser.id}@vertix.app`,
      color: editColor,
    });
    setEditingProfile(false);
    toast('Profile updated successfully', 'done');
  };

  const handleUserLogin = e => {
    e.preventDefault();
    const cleanId = loginIdInput.trim().toLowerCase().replace(/\s+/g, '_');
    if (!cleanId) return;
    onLoginUser(cleanId, loginNameInput.trim());
    setLoginIdInput('');
    setLoginNameInput('');
  };

  const dotSym = String.fromCharCode(0x00B7);

  return (
    <div className="page">
      <div style={{ display: 'grid', gridTemplateColumns: '240px minmax(0, 660px)', gap: 18, alignItems: 'start' }}>
        <div style={{ width: 240, position: 'sticky', top: 84, alignSelf: 'start' }}>
          <div className="pill" style={{ display: 'inline-block', padding: '8px 16px', fontWeight: 600, marginBottom: 12, fontSize: 13 }}>Setting</div>
          <div className="card" style={{ padding: 8 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', padding: 10, borderRadius: 14, background: 'var(--card-2)', marginBottom: 6 }}>
              <Avatar who={currentUser?.id} label={currentUser?.name} size={36} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{currentUser?.name}</div>
                <div className="muted" style={{ fontSize: 11, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>ID: {currentUser?.id}</div>
              </div>
            </div>
            {menu.map(([k, l, c, ic]) => {
              const Ico = I[ic];
              return (
                <button key={k} onClick={() => jump(k)} style={{ display: 'flex', width: '100%', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 11, fontSize: 12.5, fontWeight: 500, background: sec === k ? 'var(--card-3)' : 'transparent', transition: 'background .2s' }}>
                  <span className="set-ic" style={{ background: c, width: 24, height: 24, borderRadius: 7 }}><Ico size={12} /></span>
                  <span style={{ flex: 1, textAlign: 'left' }}>{l}</span>
                  <I.chevRight size={13} style={{ opacity: .5 }} />
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid">
          <div ref={refs.profile}>
            <Card title="Profile & User Login" sub="Edit your profile or log in with a User ID to access individual user data">
              <Row
                ic="user"
                c={currentUser?.color || '#3b82f6'}
                t={`${currentUser?.name} (ID: ${currentUser?.id})`}
                s={`${currentUser?.role || 'Member'} ${dotSym} ${currentUser?.email}`}
              >
                <button className="btn btn-ghost btn-sm" onClick={() => setEditingProfile(v => !v)}>
                  {editingProfile ? 'Close' : 'Edit'}
                </button>
              </Row>

              {editingProfile && (
                <form onSubmit={handleSaveProfile} className="sub" style={{ padding: 14, marginTop: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 600 }}>Edit Current Profile</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div>
                      <label className="muted" style={{ fontSize: 11, display: 'block', marginBottom: 4 }}>Full Name</label>
                      <input className="field" value={editName} onChange={e => setEditName(e.target.value)} required />
                    </div>
                    <div>
                      <label className="muted" style={{ fontSize: 11, display: 'block', marginBottom: 4 }}>Role / Title</label>
                      <input className="field" value={editRole} onChange={e => setEditRole(e.target.value)} />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 10, alignItems: 'center' }}>
                    <div>
                      <label className="muted" style={{ fontSize: 11, display: 'block', marginBottom: 4 }}>Email Address</label>
                      <input className="field" value={editEmail} onChange={e => setEditEmail(e.target.value)} />
                    </div>
                    <div>
                      <label className="muted" style={{ fontSize: 11, display: 'block', marginBottom: 4 }}>Avatar Color</label>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {['#c084fc', '#3b82f6', '#f0561d', '#22c55e', '#ec4899', '#f59e0b'].map(col => (
                          <button
                            type="button"
                            key={col}
                            onClick={() => setEditColor(col)}
                            style={{ width: 24, height: 24, borderRadius: '50%', background: col, border: editColor === col ? '2.5px solid var(--text)' : '2px solid transparent', cursor: 'pointer' }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditingProfile(false)}>Cancel</button>
                    <button type="submit" className="btn btn-accent btn-sm">Save Changes</button>
                  </div>
                </form>
              )}

              <div className="sub" style={{ padding: 14, marginTop: 12 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>Log In / Switch User Account</div>
                <div className="muted" style={{ fontSize: 11.5, marginBottom: 10 }}>
                  Enter any User ID to log in. Each User ID has its own separate Tasks, Cards, Balances, and Spend history.
                </div>
                <form onSubmit={handleUserLogin} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8 }}>
                  <input
                    className="field"
                    placeholder="Enter User ID (e.g. jaydeep, user2)"
                    value={loginIdInput}
                    onChange={e => setLoginIdInput(e.target.value)}
                    style={{ height: 36 }}
                    required
                  />
                  <input
                    className="field"
                    placeholder="Display Name (for new ID)"
                    value={loginNameInput}
                    onChange={e => setLoginNameInput(e.target.value)}
                    style={{ height: 36 }}
                  />
                  <button type="submit" className="btn btn-accent" style={{ height: 36 }}>Log In</button>
                </form>

                {allUsers.length > 0 && (
                  <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--line)' }}>
                    <div className="muted" style={{ fontSize: 11, marginBottom: 6 }}>Saved User Accounts (Click to switch):</div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {allUsers.map(u => (
                        <button
                          type="button"
                          key={u.id}
                          onClick={() => onLoginUser(u.id)}
                          className="pill"
                          style={{
                            display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', fontSize: 11.5, cursor: 'pointer',
                            boxShadow: u.id === currentUser?.id ? '0 0 0 1.5px var(--accent)' : 'none',
                            background: u.id === currentUser?.id ? 'var(--accent-soft)' : 'var(--card)'
                          }}
                        >
                          <span style={{ width: 8, height: 8, borderRadius: 9, background: u.color || '#3b82f6' }} />
                          <b>{u.name}</b> <span className="muted">({u.id})</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>

          <div ref={refs.notifications}>
            <Card title="Notifications" sub="Pick what deserves a ping">
              <Row ic="msg" c="#ec4899" t="Mentions" s="When someone @s you in a task"><Toggle on={notif.mentions} onChange={v => setNotif(n => ({ ...n, mentions: v }))} /></Row>
              <Row ic="calendar" c="#14b8a6" t="Daily digest" s="One summary at 9:00 AM"><Toggle on={notif.digest} onChange={v => setNotif(n => ({ ...n, digest: v }))} /></Row>
              <Row ic="timer" c="#8b5cf6" t="Timer finished" s="When a timer session ends"><Toggle on={notif.finished} onChange={v => setNotif(n => ({ ...n, finished: v }))} /></Row>
            </Card>
          </div>

          <div ref={refs.appearance}>
            <Card title="Appearance" sub="The whole app re-tints through its glass">
              <Row ic="moon" c="#8b5cf6" t="Theme" s={prefs.theme === 'auto' ? 'Auto follows your system' : prefs.theme === 'dark' ? 'Dark glass' : 'Light'}>
                <div className="seg">
                  {[['light', 'Light', 'sun'], ['dark', 'Dark', 'moon'], ['auto', 'Auto', 'info']].map(([v, l, ic]) => {
                    const Ico = I[ic];
                    return <button key={v} className={prefs.theme === v ? 'on' : ''} onClick={e => themeSwitch(v, e)}><Ico size={12} />{l}</button>;
                  })}
                </div>
              </Row>
              <div className="set-row" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}><span className="set-ic" style={{ background: '#ec4899' }}><I.image size={14} /></span><div className="tx"><b>Wallpaper</b><small>{WALLPAPERS[prefs.wallpaper].name}</small></div></div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginTop: 12, paddingLeft: 42 }}>
                  {Object.entries(WALLPAPERS).map(([k, w]) => (
                    <button key={k} onClick={() => setPref('wallpaper', k)}>
                      <div className={'wp' + (prefs.wallpaper === k ? ' on' : '')} style={{ background: w.css }}><div className="ui" />
                        {prefs.wallpaper === k && <span style={{ position: 'absolute', right: 6, bottom: 6, width: 18, height: 18, borderRadius: 9, background: 'var(--accent)', display: 'grid', placeItems: 'center', color: '#fff' }}><I.check size={10} sw={3} /></span>}
                      </div><div className="wp-l">{w.name}</div>
                    </button>
                  ))}
                </div>
              </div>
              <div className="set-row" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}><span className="set-ic" style={{ background: '#f97316' }}><I.palette size={14} /></span><div className="tx"><b>Accent</b><small>{ACCENTS.find(a => a.c === prefs.accent)?.name}</small></div></div>
                <div style={{ display: 'flex', gap: 14, marginTop: 12, paddingLeft: 42 }}>
                  {ACCENTS.map(a => <button key={a.c} className={'swatch' + (prefs.accent === a.c ? ' on' : '')} style={{ background: a.c, color: a.c }} onClick={() => setPref('accent', a.c)}>{prefs.accent === a.c && <I.check size={14} sw={3} style={{ color: '#fff' }} />}</button>)}
                </div>
              </div>
              <Row ic="layers" c="#3b82f6" t="Glass" s="Clear shows more of the wallpaper"><Seg value={prefs.glass} onChange={v => setPref('glass', v)} options={[{ v: 'clear', label: 'Clear' }, { v: 'tinted', label: 'Tinted' }]} /></Row>
              <Row ic="shield" c="#22c55e" t="Reduce transparency" s="Solid surfaces, no frost"><Toggle on={prefs.reduce} onChange={v => setPref('reduce', v)} /></Row>
            </Card>
          </div>

          <div ref={refs.focus}>
            <Card title="Focus Timer" sub="Controlled here or from the Clock icon on the left taskbar">
              <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {[['session', 'Session', focus.session], ['brk', 'Break', focus.brk]].map(([k, l, v]) => (
                  <div key={k} className="sub" style={{ padding: 12 }}>
                    <div className="muted" style={{ fontSize: 11.5, marginBottom: 6 }}>{l}</div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <button className="ibtn" style={{ background: 'var(--card-3)', width: 28, height: 28 }} onClick={() => setSession(k, -5)}><I.minus size={13} /></button>
                      <span><b className="num" style={{ fontSize: 26 }}>{v}</b> <span className="muted" style={{ fontSize: 12 }}>min</span></span>
                      <button className="ibtn" style={{ background: 'var(--card-3)', width: 28, height: 28 }} onClick={() => setSession(k, 5)}><I.plus size={13} /></button>
                    </div>
                  </div>
                ))}
              </div>
              <Row ic="play" c="#f97316" t="Timer Session" s={focus.active ? `${focus.running ? 'Running' : 'Paused'} ${dotSym} ${String(Math.floor(focus.left / 60)).padStart(2, '0')}:${String(focus.left % 60).padStart(2, '0')} left` : 'Not running'}>
                <div style={{ display: 'flex', gap: 6 }}>
                  {focus.active ? (
                    <>
                      <button className="btn btn-ghost btn-sm" onClick={() => setFocus(f => ({ ...f, running: !f.running }))}>
                        {focus.running ? <><I.pause size={11} />Pause</> : <><I.play size={10} />Resume</>}
                      </button>
                      <button className="btn btn-ghost btn-sm" onClick={() => setFocus(f => ({ ...f, active: false, running: false, left: f.total }))}>
                        <I.stop size={10} />End
                      </button>
                    </>
                  ) : (
                    <button className="btn btn-accent btn-sm" onClick={() => setFocus(f => ({ ...f, active: true, running: true, left: f.total }))}>
                      <I.play size={10} />Start Timer
                    </button>
                  )}
                </div>
              </Row>
            </Card>
          </div>

          <div ref={refs.data}>
            <Card title="Data" sub={`Workspace storage for user: ${currentUser?.id}`}>
              <Row ic="download" c="#22c55e" t="Export tasks as CSV" s={`${tasks.length} tasks for ${currentUser?.name}`}><button className="ibtn" onClick={exportCsv}><I.chevRight size={14} /></button></Row>
              <Row ic="reset" c="#ef4444" t={<span style={{ color: 'var(--red)' }}>Reset current user data</span>} s="Clears tasks and cards for this user"><button className="ibtn" onClick={resetDemo}><I.chevRight size={14} /></button></Row>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { InsightsPage, SettingsPage });
