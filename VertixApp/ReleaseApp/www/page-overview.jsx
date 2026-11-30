function parseOverviewDate(dStr) {
  if (!dStr) return new Date();
  if (/^\d{4}-\d{2}-\d{2}$/.test(dStr)) return new Date(dStr + 'T00:00:00');
  const months = { Jan:0, Feb:1, Mar:2, Apr:3, May:4, Jun:5, Jul:6, Aug:7, Sep:8, Oct:9, Nov:10, Dec:11 };
  const parts = String(dStr).trim().split(/\s+/);
  if (parts.length === 3 && months[parts[1]] !== undefined) {
    return new Date(parseInt(parts[2], 10), months[parts[1]], parseInt(parts[0], 10));
  }
  const d = new Date(dStr);
  return isNaN(d) ? new Date() : d;
}

function BalanceCard({ curr, setCurr, cards = [], go }) {
  const [open, setOpen] = useState(false);
  const cObj = CURRENCIES[curr] || CURRENCIES.INR;
  const inrFactor = cObj.rate / CURRENCIES.INR.rate;

  const financialCards = (cards || []).filter(c => c.isFinancial !== false);
  const totalInrBalance = financialCards.reduce((sum, c) => sum + (Number(c.balance) || 0), 0);
  const displayBalance = totalInrBalance * inrFactor;

  return (
    <Card style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative' }}>
        <span style={{ fontSize: 13, fontWeight: 500 }}>Total Balance</span>
        <button type="button" className="pill" onClick={() => setOpen(o => !o)}
          style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '4px 10px', fontSize: 12, boxShadow: 'none', cursor: 'pointer' }}>
          <Flag code={cObj.flag} />{cObj.code}<I.chevDown size={12} />
        </button>
        {open && (
          <div style={{ position: 'absolute', top: 'calc(100% + 6px)', right: 0, zIndex: 30, background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 12, padding: 6, minWidth: 165, boxShadow: '0 12px 28px rgba(0,0,0,.18)', display: 'flex', flexDirection: 'column', gap: 2 }}>
            {Object.values(CURRENCIES).map(item => (
              <button type="button" key={item.code} onClick={() => { setCurr(item.code); setOpen(false); }}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '6px 9px', borderRadius: 8, border: 0, cursor: 'pointer', fontSize: 12, textAlign: 'left',
                  background: curr === item.code ? 'var(--card-3)' : 'transparent', color: 'var(--text)', fontWeight: curr === item.code ? 600 : 400 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}><Flag code={item.flag} />{item.code} <span className="muted" style={{ fontSize: 10.5 }}>({item.sym.trim()})</span></span>
                {curr === item.code && <I.check size={12} sw={2.5} />}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="num" style={{ fontSize: 30, fontWeight: 600, letterSpacing: '-.03em' }}>
        <CountUp value={displayBalance} prefix={cObj.sym} decimals={2} />
      </div>
      <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: -6 }}>
        <span className="delta"><I.arrowUp size={10} />Live</span>
        <span className="muted" style={{ fontSize: 11 }}>Synced from {financialCards.length} financial card{financialCards.length === 1 ? '' : 's'}</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <button className="btn btn-ink" style={{ justifyContent: 'center' }} onClick={() => go('manage')}><I.wallet size={14} />Manage Cards</button>
        <button className="btn btn-ghost" style={{ justifyContent: 'center' }} onClick={() => go('manage')}><I.plus size={14} />Add / Edit Balance</button>
      </div>
      <div className="sub" style={{ padding: 10 }}>
        <div style={{ fontSize: 12, marginBottom: 8 }}>Your Accounts & Cards <span className="muted">| {financialCards.length} active</span></div>
        {financialCards.length === 0 ? (
          <div className="muted" style={{ fontSize: 11.5, padding: '10px 4px', textAlign: 'center' }}>
            No cards added yet. Go to <b style={{ color: 'var(--accent)', cursor: 'pointer' }} onClick={() => go('manage')}>Manage</b> to add a card and set your balance.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: 6 }}>
            {financialCards.slice(0, 3).map(fc => (
              <div key={fc.id} onClick={() => go('manage')} style={{ background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 10, padding: 8, cursor: 'pointer' }}>
                <div style={{ fontSize: 11, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{fc.bank}</div>
                <div className="num" style={{ fontSize: 12.5, fontWeight: 600, margin: '5px 0 2px', color: 'var(--accent)' }}>{cObj.sym}{fmt((Number(fc.balance) || 0) * inrFactor, 0)}</div>
                <div className="muted" style={{ fontSize: 9.5 }}>{fc.type}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}

function MiniStat({ title, valueInr, badgeText, subText, neg, icon, hot, curr, onClick }) {
  const Ico = I[icon] || I.dollar;
  const cObj = CURRENCIES[curr] || CURRENCIES.INR;
  const inrFactor = cObj.rate / CURRENCIES.INR.rate;
  const converted = (Number(valueInr) || 0) * inrFactor;

  return (
    <div onClick={onClick} className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 120, cursor: onClick ? 'pointer' : 'default',
      ...(hot ? { background: 'linear-gradient(160deg, var(--accent-2), var(--accent))', color: '#fff', borderColor: 'transparent', boxShadow: '0 14px 30px -12px var(--accent)' } : {}) }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 12.5, fontWeight: 500, opacity: hot ? .95 : 1 }}>{title}</span>
        <span style={{ width: 24, height: 24, borderRadius: 8, display: 'grid', placeItems: 'center', background: hot ? 'rgba(255,255,255,.2)' : 'var(--card-3)' }}><Ico size={13} /></span>
      </div>
      <div>
        <div style={{ fontSize: 25, fontWeight: 600, letterSpacing: '-.03em' }}>
          <CountUp value={converted} prefix={cObj.sym} decimals={curr === 'INR' ? 0 : 2} />
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 6 }}>
          <span className={'delta' + (neg ? ' neg' : '')} style={hot ? { background: 'rgba(255,255,255,.22)', color: '#fff' } : {}}>
            {neg ? <I.arrowDown size={10} /> : <I.arrowUp size={10} />}{badgeText}
          </span>
          <span style={{ fontSize: 11, opacity: hot ? .85 : 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} className={hot ? '' : 'muted'}>
            {subText}
          </span>
        </div>
      </div>
    </div>
  );
}

function IncomeChart({ curr }) {
  const [hover, setHover] = useState(null);
  const cObj = CURRENCIES[curr] || CURRENCIES.INR;
  const max = 50;
  return (
    <Card title="Total Income" sub="View your income in a certain period of time">
      <div className="sub" style={{ padding: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 10 }}>
          <span style={{ fontWeight: 500 }}>Profit and Loss</span>
          <span style={{ display: 'flex', gap: 10 }} className="muted">
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><i style={{ width: 8, height: 8, borderRadius: 2, background: 'var(--accent)' }} />Profit</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><i style={{ width: 8, height: 8, borderRadius: 2, background: 'var(--ink)' }} />Loss</span>
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '24px 1fr', gap: 6, height: 150 }}>
          <div className="muted" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontSize: 9.5, paddingBottom: 16 }}>
            {['50k','40k','30k','20k','10k','0'].map(t => <span key={t}>{t}</span>)}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${INCOME.length},1fr)`, gap: 7, alignItems: 'end' }}>
            {INCOME.map((d, i) => (
              <div key={d.m} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end', position: 'relative' }}>
                {hover === i && <div style={{ position: 'absolute', bottom: `calc(${(d.p + d.l) / max * 100}% + 4px)`, background: 'var(--ink)', color: 'var(--ink-text)', fontSize: 10, padding: '3px 6px', borderRadius: 6, whiteSpace: 'nowrap', zIndex: 2 }}>{cObj.sym}{Math.round((d.p + d.l) * cObj.rate)}k</div>}
                <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 2, height: 'calc(100% - 16px)', justifyContent: 'flex-end' }}>
                  {d.p > 0 && <div style={{ height: `${d.p / max * 100}%`, borderRadius: 4, background: 'repeating-linear-gradient(-45deg, var(--accent) 0 3px, color-mix(in oklab, var(--accent) 70%, #fff) 3px 6px)', transformOrigin: 'bottom', animation: `grow .9s ${i * .05}s both cubic-bezier(.2,.8,.2,1)`, opacity: hover === null || hover === i ? 1 : .45, transition: 'opacity .2s' }} />}
                  <div style={{ height: `${d.l / max * 100}%`, borderRadius: 4, background: 'var(--ink)', transformOrigin: 'bottom', animation: `grow .9s ${i * .05 + .1}s both cubic-bezier(.2,.8,.2,1)`, opacity: hover === null || hover === i ? 1 : .45, transition: 'opacity .2s' }} />
                </div>
                <span className="muted" style={{ fontSize: 9.5 }}>{d.m}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}

function SpendingLimit({ curr }) {
  const cObj = CURRENCIES[curr] || CURRENCIES.INR;
  return (
    <Card style={{ padding: 16 }}>
      <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 12 }}>Monthly Spending Limit</div>
      <div className="progress" style={{ height: 8 }}><i style={{ width: '22%' }} /></div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginTop: 8 }}>
        <span><b className="num">{cObj.sym}{fmt(1225.50 * cObj.rate, 2)}</b> <span className="muted">spent out of</span></span><b className="num">{cObj.sym}{fmt(5500 * cObj.rate, 2)}</b>
      </div>
    </Card>
  );
}

function RecentActivities({ curr }) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState({});
  const cObj = CURRENCIES[curr] || CURRENCIES.INR;
  const rows = ACTIVITIES.filter(a => (a.name + a.id).toLowerCase().includes(q.toLowerCase()));
  const stc = { 'Completed': '#16a34a', 'Pending': '#f59e0b', 'In Progress': '#3b82f6' };
  return (
    <Card title="Recent Activities" right={
      <div style={{ display: 'flex', gap: 8 }}>
        <label className="pill" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '0 12px', height: 32, boxShadow: 'none' }}>
          <I.search size={13} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search" style={{ border: 0, outline: 0, background: 'none', fontSize: 12, width: 110 }} />
        </label>
        <button className="pill" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '0 12px', height: 32, fontSize: 12, boxShadow: 'none' }}>Filter<I.filter size={13} /></button>
      </div>}>
      <table className="tbl">
        <thead><tr><th style={{ width: 28 }}><span className="check" style={{ borderRadius: 5, width: 15, height: 15 }} /></th><th>Order ID</th><th>Activity</th><th>Price</th><th>Status</th><th>Date</th><th></th></tr></thead>
        <tbody>
          {rows.map(a => {
            const Ico = I[a.icon];
            return (
              <tr key={a.id} onClick={() => setSel(s => ({ ...s, [a.id]: !s[a.id] }))} style={{ cursor: 'pointer' }}>
                <td><span className={'check' + (sel[a.id] ? ' on' : '')} style={{ borderRadius: 5, width: 15, height: 15 }}>{sel[a.id] && <I.check size={10} sw={3} />}</span></td>
                <td className="num">{a.id}</td>
                <td><span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span style={{ width: 20, height: 20, borderRadius: 6, background: a.c, color: '#fff', display: 'grid', placeItems: 'center' }}><Ico size={11} /></span>{a.name}</span></td>
                <td className="num">{cObj.sym}{fmt(a.price * cObj.rate, 0)}</td>
                <td><span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><i style={{ width: 6, height: 6, borderRadius: 9, background: stc[a.status] }} />{a.status}</span></td>
                <td className="muted">{a.date}</td>
                <td className="muted"><I.dots size={14} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Card>
  );
}

function LiveWorkspacePulse({ tasks = [], thisMonthSpendInr = 0, curr, go }) {
  const cObj = CURRENCIES[curr] || CURRENCIES.INR;
  const inrFactor = cObj.rate / CURRENCIES.INR.rate;

  const [budgetInr, setBudgetInr] = useState(() => {
    try { return Number(JSON.parse(localStorage.getItem('vertix:monthly_budget_inr'))) || 5000; } catch { return 5000; }
  });
  const [editingBudget, setEditingBudget] = useState(false);
  const [bInput, setBInput] = useState(String(budgetInr));

  const subs = useMemo(() => {
    try { return JSON.parse(localStorage.getItem('vertix:subscriptions_clean')) || []; } catch { return []; }
  }, []);
  const activeSubs = subs.filter(s => s.autoPay !== false);
  const totalSubsInr = activeSubs.reduce((s, x) => s + (Number(x.price) || 0), 0);

  const totalTasks = tasks.length;
  const doneTasks = tasks.filter(t => t.status === 'done').length;

  const taskRatio = totalTasks > 0 ? Math.min(1, doneTasks / totalTasks) : 0.08;
  const budgetRatio = Math.min(1, thisMonthSpendInr / Math.max(1, budgetInr));
  const subRatio = Math.min(1, activeSubs.length / 5);

  const saveBudget = e => {
    e.preventDefault();
    const v = Math.max(500, Number(bInput) || 5000);
    setBudgetInr(v);
    localStorage.setItem('vertix:monthly_budget_inr', JSON.stringify(v));
    setEditingBudget(false);
  };

  return (
    <Card
      title="Workspace Pulse"
      sub="Live progress across your Tasks, Monthly Budget & Subscriptions"
      right={
        <button className="link" onClick={() => { setBInput(String(budgetInr)); setEditingBudget(v => !v); }}>
          {editingBudget ? 'Cancel' : 'Set Budget'}
        </button>
      }
    >
      {editingBudget && (
        <form onSubmit={saveBudget} style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
          <input type="number" className="field" style={{ height: 30, fontSize: 12 }} value={bInput} onChange={e => setBInput(e.target.value)} placeholder="Monthly Budget in INR" />
          <button type="submit" className="btn btn-sm btn-accent">Save</button>
        </form>
      )}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, padding: '8px 0 4px' }}>
        <Rings size={118} values={[taskRatio, budgetRatio, subRatio]} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
          <div onClick={() => go('tasks')} style={{ borderLeft: '2.5px solid #ff375f', paddingLeft: 9, cursor: 'pointer' }}>
            <div className="muted" style={{ fontSize: 11 }}>Tasks Completed</div>
            <div className="num" style={{ fontSize: 16, fontWeight: 600 }}>
              {doneTasks}<span className="muted" style={{ fontSize: 11, fontWeight: 500 }}> / {totalTasks} tasks</span>
            </div>
          </div>
          <div onClick={() => go('program')} style={{ borderLeft: '2.5px solid #30d158', paddingLeft: 9, cursor: 'pointer' }}>
            <div className="muted" style={{ fontSize: 11 }}>This Month vs Budget</div>
            <div className="num" style={{ fontSize: 15, fontWeight: 600 }}>
              {cObj.sym}{fmt(thisMonthSpendInr * inrFactor, 0)}
              <span className="muted" style={{ fontSize: 11, fontWeight: 500 }}> / {cObj.sym}{fmt(budgetInr * inrFactor, 0)}</span>
            </div>
          </div>
          <div onClick={() => go('program')} style={{ borderLeft: '2.5px solid #40c8e0', paddingLeft: 9, cursor: 'pointer' }}>
            <div className="muted" style={{ fontSize: 11 }}>Active Auto-Pay Plans</div>
            <div className="num" style={{ fontSize: 15, fontWeight: 600 }}>
              {activeSubs.length} plans
              <span className="muted" style={{ fontSize: 11, fontWeight: 500 }}> ({cObj.sym}{fmt(totalSubsInr * inrFactor, 0)})</span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

const UPCOMING_FESTIVALS = [
  { mmdd: '01-14', name: 'Makar Sankranti / Uttarayan' },
  { mmdd: '01-26', name: 'Republic Day' },
  { mmdd: '03-04', name: 'Holi (Dhuleti)' },
  { mmdd: '08-15', name: 'Independence Day' },
  { mmdd: '09-04', name: 'Janmashtami' },
  { mmdd: '09-14', name: 'Ganesh Chaturthi' },
  { mmdd: '10-02', name: 'Gandhi Jayanti' },
  { mmdd: '10-20', name: 'Dussehra (Vijayadashami)' },
  { mmdd: '11-06', name: 'Dhanteras' },
  { mmdd: '11-08', name: 'Diwali (Deepavali)' },
  { mmdd: '11-09', name: 'Govardhan Puja / New Year' },
  { mmdd: '11-10', name: 'Bhai Dooj' },
  { mmdd: '11-24', name: 'Guru Nanak Jayanti' },
  { mmdd: '12-25', name: 'Christmas Day' },
];

function DailyPlannerCard({ go, currentUser, toast }) {
  const storageKey = `vertix:u:${currentUser?.id || 'lin'}:reminders`;
  const [notes, setNotes] = useState(() => {
    try {
      const s = JSON.parse(localStorage.getItem(storageKey));
      if (s) return s;
    } catch {}
    return [
      { id: 1, text: 'Review monthly SyncSpend report', time: 'Today', done: false, c: '#f0561d' },
      { id: 2, text: 'Check active card balances in Manage', time: 'Evening', done: false, c: '#3b82f6' },
    ];
  });
  const [textInput, setTextInput] = useState('');
  const [timeInput, setTimeInput] = useState('Today');

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(notes));
  }, [notes, storageKey]);

  const upcomingHolidays = useMemo(() => {
    const now = new Date();
    const yr = now.getFullYear();
    const list = [];
    UPCOMING_FESTIVALS.forEach(f => {
      let d = new Date(`${yr}-${f.mmdd}T00:00:00`);
      if (d < new Date(now.getFullYear(), now.getMonth(), now.getDate())) {
        d = new Date(`${yr + 1}-${f.mmdd}T00:00:00`);
      }
      const diffDays = Math.round((d - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / (1000 * 60 * 60 * 24));
      list.push({ ...f, dateObj: d, diffDays });
    });
    return list.sort((a, b) => a.diffDays - b.diffDays);
  }, []);

  const nextFest = upcomingHolidays[0];

  const addReminder = e => {
    e.preventDefault();
    if (!textInput.trim()) return;
    const colors = ['#f0561d', '#3b82f6', '#8b5cf6', '#22c55e', '#ec4899'];
    setNotes(prev => [
      { id: Date.now(), text: textInput.trim(), time: timeInput.trim() || 'Today', done: false, c: colors[prev.length % colors.length] },
      ...prev
    ]);
    setTextInput('');
    if (toast) toast('Reminder added', 'done');
  };

  return (
    <Card title="Daily Planner & Festivals" sub="Upcoming Indian holidays & personal quick notes" right={<button className="link" onClick={() => go('calendar')}>Indian Calendar</button>}>
      {nextFest && (
        <div style={{ borderRadius: 14, padding: 12, background: 'linear-gradient(160deg, color-mix(in oklab, var(--accent) 28%, var(--card-2)), color-mix(in oklab, var(--accent) 8%, var(--card-2)))', border: '1px solid color-mix(in oklab, var(--accent) 32%, transparent)', marginBottom: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 10.5 }}>
              <span className="muted">Next Indian Festival:</span>{' '}
              <b>{nextFest.diffDays === 0 ? 'Today!' : nextFest.diffDays === 1 ? 'Tomorrow' : `in ${nextFest.diffDays} days`}</b>
            </div>
            <div style={{ fontSize: 15, fontWeight: 600, margin: '2px 0' }}>{nextFest.name}</div>
            <div className="muted" style={{ fontSize: 11 }}>
              {nextFest.dateObj.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
            </div>
          </div>
          <button className="btn btn-accent btn-sm" onClick={() => go('calendar')}>
            <I.calendar size={12} />Calendar
          </button>
        </div>
      )}

      <form onSubmit={addReminder} style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
        <input className="field" placeholder="Add a quick note or reminder..." value={textInput} onChange={e => setTextInput(e.target.value)} style={{ flex: 1, height: 32, fontSize: 12 }} />
        <input className="field" placeholder="Time" value={timeInput} onChange={e => setTimeInput(e.target.value)} style={{ width: 78, height: 32, fontSize: 12 }} />
        <button type="submit" className="btn btn-sm btn-ink" style={{ height: 32, padding: '0 10px' }}><I.plus size={12} /></button>
      </form>

      <div style={{ maxHeight: 110, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 4 }}>
        {notes.map(n => (
          <div key={n.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 4px', fontSize: 12 }}>
            <button type="button" className={'check' + (n.done ? ' on' : '')} style={{ width: 15, height: 15 }} onClick={() => setNotes(l => l.map(x => x.id === n.id ? { ...x, done: !x.done } : x))}>
              {n.done && <I.check size={9} sw={3} />}
            </button>
            <i style={{ width: 3, height: 14, borderRadius: 3, background: n.c }} />
            <span style={{ flex: 1, textDecoration: n.done ? 'line-through' : 'none', color: n.done ? 'var(--muted)' : 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {n.text}
            </span>
            <span className="muted" style={{ fontSize: 11 }}>{n.time}</span>
            <button type="button" className="ibtn" style={{ width: 20, height: 20, color: 'var(--muted)' }} onClick={() => setNotes(l => l.filter(x => x.id !== n.id))}>
              <I.x size={11} />
            </button>
          </div>
        ))}
      </div>
    </Card>
  );
}

function ExpenseCard({ curr, expenses = SYNCSPEND_EXPENSES, go }) {
  const [tab, setTab] = useState('categories');
  const cObj = CURRENCIES[curr] || CURRENCIES.INR;
  const inrFactor = cObj.rate / CURRENCIES.INR.rate;
  const list = expenses && expenses.length ? expenses : SYNCSPEND_EXPENSES;

  const totalInr = list.reduce((s, x) => s + (Number(x.amount) || 0), 0);
  const convertedTotal = totalInr * inrFactor;

  const catColors = Object.fromEntries(EXPENSE_CATEGORIES.map(cat => [cat.name, cat.c]));
  const dynamicCats = useMemo(() => {
    const map = {};
    list.forEach(x => {
      if (!map[x.cat]) map[x.cat] = { name: x.cat, count: 0, totalInr: 0, c: catColors[x.cat] || '#6366f1' };
      map[x.cat].count += 1;
      map[x.cat].totalInr += Number(x.amount) || 0;
    });
    return Object.values(map).sort((a, b) => b.totalInr - a.totalInr).map(c => ({
      ...c,
      pct: ((c.totalInr / Math.max(1, totalInr)) * 100).toFixed(1),
    }));
  }, [list, totalInr]);

  const donutItems = dynamicCats.map(cat => ({ v: cat.totalInr, c: cat.c }));
  const dotSym = String.fromCharCode(0x00B7);

  return (
    <Card title="SyncSpend Expenses" sub={`${list.length} transactions ${dotSym} 14 Apr - 18 Oct 2026`}
      right={
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <Seg value={tab} onChange={setTab} options={[{ v: 'categories', label: 'Categories' }, { v: 'items', label: `All (${list.length})` }]} />
          <button className="link" onClick={() => go('program')}>Open Spend</button>
        </div>
      }>
      {tab === 'categories' ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, paddingTop: 6 }}>
          <Donut size={122} sw={13} items={donutItems} center={`${cObj.sym}${fmt(convertedTotal, curr === 'INR' ? 0 : 2)}`} sub={`Total (${list.length} txns)`} />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
            {dynamicCats.map(cat => (
              <div key={cat.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, fontSize: 11.5 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  <i style={{ width: 7, height: 7, borderRadius: 9, background: cat.c, flex: 'none' }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{cat.name}</span>
                  <span className="muted" style={{ fontSize: 10 }}>({cat.count})</span>
                </span>
                <span className="num" style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                  {cObj.sym}{fmt(cat.totalInr * inrFactor, curr === 'INR' ? 0 : 2)} <span className="muted" style={{ fontSize: 10, fontWeight: 400 }}>{cat.pct}%</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div style={{ maxHeight: 175, overflowY: 'auto', paddingRight: 4, marginTop: 4, display: 'flex', flexDirection: 'column', gap: 5 }}>
          {list.map(exp => (
            <div key={exp.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '5px 8px', borderRadius: 8, background: 'var(--card-2)', fontSize: 11.5 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <i style={{ width: 7, height: 7, borderRadius: 9, background: catColors[exp.cat] || 'var(--accent)', flex: 'none' }} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 550, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{exp.desc}</div>
                  <div className="muted" style={{ fontSize: 10 }}>{exp.cat} {dotSym} {exp.date}</div>
                </div>
              </div>
              <div className="num" style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                {cObj.sym}{fmt(exp.amount * inrFactor, curr === 'INR' ? 0 : 2)}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

function MyTasks({ go, tasks = [], setTasks, openNew }) {
  return (
    <Card title="My tasks" sub="Your active tasks" right={<button className="link" onClick={() => go('tasks')}>All tasks</button>}>
      {tasks.length === 0 ? (
        <div className="muted" style={{ fontSize: 12, padding: '24px 0', textAlign: 'center' }}>
          No tasks yet. <button className="link" onClick={openNew}>+ Create a task</button>
        </div>
      ) : (
        tasks.slice(0, 6).map((t, i) => (
          <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '8px 0', borderTop: i ? '1px solid var(--line)' : 0 }}>
            <button className={'check' + (t.status === 'done' ? ' on' : '')} onClick={() => setTasks(l => l.map(x => x.id === t.id ? { ...x, status: x.status === 'done' ? 'todo' : 'done' } : x))}>{t.status === 'done' && <I.check size={11} sw={3} />}</button>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12.5, fontWeight: 550, textDecoration: t.status === 'done' ? 'line-through' : 'none', color: t.status === 'done' ? 'var(--muted)' : 'var(--text)' }}>{t.title}</div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 4 }}><ProjectChip id={t.project} label={t.projectName} /><span className="muted" style={{ fontSize: 11 }}>{t.due}</span></div>
            </div>
            <PriChip pri={t.pri} />
          </div>
        ))
      )}
    </Card>
  );
}

function ThisWeek() {
  const days = [['Mon', .45], ['Tue', .3], ['Wed', .35], ['Thu', .6], ['Fri', .25], ['Sat', 0], ['Sun', 0]];
  return (
    <Card title="This week" sub="Tasks the team finished" right={<I.arrowUp size={14} />}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: -4, marginBottom: 12 }}>
        <span className="num" style={{ fontSize: 24, fontWeight: 600 }}>27</span>
        <span className="muted" style={{ fontSize: 12 }}>finished so far</span>
        <span className="up" style={{ fontSize: 11.5, fontWeight: 500 }}>+4% vs last week</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 6 }}>
        {days.map(([d, v], i) => (
          <div key={d} style={{ textAlign: 'center' }}>
            <div className="sub" style={{ height: 110, display: 'flex', alignItems: 'flex-end', padding: 0, overflow: 'hidden', borderRadius: 10 }}>
              <div style={{ width: '100%', height: `${Math.max(v * 100, 2)}%`, borderRadius: '8px 8px 0 0', background: i === 4 ? 'linear-gradient(var(--accent-2), color-mix(in oklab,var(--accent-2) 70%, #fff))' : 'color-mix(in oklab, var(--accent) 65%, var(--card-2))', transformOrigin: 'bottom', animation: `grow .9s ${i * .06}s both cubic-bezier(.2,.8,.2,1)` }} />
            </div>
            <div className="muted" style={{ fontSize: 10.5, marginTop: 6 }}>{d}</div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function OverviewPage({ go, focus, setFocus, toast, openNew, tasks = [], setTasks, cards = [], expenses = SYNCSPEND_EXPENSES, currentUser }) {
  const [curr, setCurr] = useState(() => {
    try { return JSON.parse(localStorage.getItem('vertix:currency')) || 'INR'; } catch { return 'INR'; }
  });
  useEffect(() => {
    localStorage.setItem('vertix:currency', JSON.stringify(curr));
  }, [curr]);

  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const tzName = useMemo(() => {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata'; } catch { return 'Asia/Kolkata'; }
  }, []);

  const hr = now.getHours();
  const greeting = hr >= 5 && hr < 12
    ? 'Good morning'
    : hr >= 12 && hr < 17
    ? 'Good afternoon'
    : hr >= 17 && hr < 21
    ? 'Good evening'
    : 'Good night';

  const formattedDate = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const formattedTime = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  const expList = expenses && expenses.length ? expenses : SYNCSPEND_EXPENSES;
  const finCards = (cards || []).filter(c => c.isFinancial !== false);
  const totalCardBalanceInr = finCards.reduce((s, c) => s + (Number(c.balance) || 0), 0);
  const totalSpendingInr = expList.reduce((s, x) => s + (Number(x.amount) || 0), 0);

  const curMonthIdx = now.getMonth();
  const curYear = now.getFullYear();
  const thisMonthExpenses = expList.filter(x => {
    const d = parseOverviewDate(x.date);
    return d.getMonth() === curMonthIdx && d.getFullYear() === curYear;
  });
  const thisMonthSpendInr = thisMonthExpenses.reduce((s, x) => s + (Number(x.amount) || 0), 0);
  const avgSpendInr = expList.length > 0 ? Math.round(totalSpendingInr / expList.length) : 0;
  const netAvailableInr = totalCardBalanceInr > 0 ? Math.max(0, totalCardBalanceInr - thisMonthSpendInr) : avgSpendInr;

  const monthPct = totalSpendingInr > 0 ? `${Math.round((thisMonthSpendInr / totalSpendingInr) * 100)}%` : '0%';
  const dotSym = String.fromCharCode(0x00B7);

  return (
    <div className="page">
      <PageHead
        title={`${greeting}, ${(currentUser?.name || 'Lin').split(' ')[0]}`}
        sub={`${formattedDate} ${dotSym} ${formattedTime} (${tzName}) ${dotSym} ${tasks.filter(t => t.status !== 'done').length} open tasks`}
        right={<>
          <button className="btn btn-ghost" onClick={openNew}><I.plus size={14} />New task</button>
          <button className="btn btn-accent" onClick={() => go('program')}><I.wallet size={14} />Add Spend</button>
        </>}
      />
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, marginTop: -4 }}>
        <StatTile label="Open tasks" value={tasks.filter(t => t.status !== 'done').length} />
        <StatTile label="Completed" value={tasks.filter(t => t.status === 'done').length} />
        <StatTile label="Cards & IDs" value={(cards || []).length} />
        <StatTile label="Total Txns" value={expList.length} />
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'minmax(280px,1.05fr) minmax(300px,1.1fr) minmax(320px,1.5fr)', marginBottom: 14 }}>
        <BalanceCard curr={curr} setCurr={setCurr} cards={cards} go={go} />
        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <MiniStat
            title="Card Balance"
            valueInr={totalCardBalanceInr}
            badgeText={`${finCards.length} cards`}
            subText="Live in Manage"
            icon="dollar"
            hot
            curr={curr}
            onClick={() => go('manage')}
          />
          <MiniStat
            title="Total Spending"
            valueInr={totalSpendingInr}
            badgeText={`${expList.length} txns`}
            subText="All-time spend"
            neg
            icon="wallet"
            curr={curr}
            onClick={() => go('program')}
          />
          <MiniStat
            title="This Month Spend"
            valueInr={thisMonthSpendInr}
            badgeText={monthPct}
            subText={`${thisMonthExpenses.length} txns this month`}
            neg
            icon="arrowDown"
            curr={curr}
            onClick={() => go('program')}
          />
          <MiniStat
            title={totalCardBalanceInr > 0 ? 'Net Liquidity' : 'Avg Per Spend'}
            valueInr={netAvailableInr}
            badgeText="Live"
            subText={totalCardBalanceInr > 0 ? 'Balance after Oct spend' : 'Across all spends'}
            icon="dollar"
            curr={curr}
            onClick={() => go('insights')}
          />
        </div>
        <IncomeChart curr={curr} />
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 14 }}>
        <LiveWorkspacePulse tasks={tasks} thisMonthSpendInr={thisMonthSpendInr} curr={curr} go={go} />
        <DailyPlannerCard go={go} currentUser={currentUser} toast={toast} />
        <ExpenseCard curr={curr} expenses={expenses} go={go} />
        <MyTasks go={go} tasks={tasks} setTasks={setTasks} openNew={openNew} />
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'minmax(280px,1fr) 2.2fr', marginBottom: 14, alignItems: 'start' }}>
        <div className="grid">
          <SpendingLimit curr={curr} />
          <ThisWeek />
        </div>
        <RecentActivities curr={curr} />
      </div>
    </div>
  );
}
window.OverviewPage = OverviewPage;
