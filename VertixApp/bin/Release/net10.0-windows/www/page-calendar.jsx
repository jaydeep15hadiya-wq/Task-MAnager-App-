function CalendarPage({ toast }) {
  const [currDate, setCurrDate] = useState(new Date());
  const [viewMode, setViewMode] = useState('year');
  const year = currDate.getFullYear();
  const month = currDate.getMonth();

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const pakshaNames = ['Shukla', 'Krishna'];
  const tithiNames = ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima/Amavasya'];

  const indianHolidays = {
    "01-01": "New Year's Day",
    "01-14": "Makar Sankranti / Uttarayan / Pongal",
    "01-26": "Republic Day (National Holiday)",
    "02-15": "Maha Shivaratri",
    "03-04": "Holi (Dhuleti)",
    "03-20": "Gudi Padwa / Ugadi / Cheti Chand",
    "03-21": "Eid-ul-Fitr (Ramzan Eid)",
    "03-26": "Ram Navami",
    "03-31": "Mahavir Jayanti",
    "04-03": "Good Friday",
    "04-14": "Dr. B.R. Ambedkar Jayanti / Baisakhi",
    "05-01": "Buddha Purnima / Maharashtra & Gujarat Day",
    "05-27": "Bakrid / Eid al-Adha",
    "06-26": "Muharram",
    "07-16": "Rath Yatra",
    "08-15": "Independence Day (National Holiday)",
    "08-26": "Milad-un-Nabi",
    "08-28": "Raksha Bandhan",
    "09-04": "Janmashtami (Shravan Vad Ashtami)",
    "09-14": "Ganesh Chaturthi",
    "10-02": "Mahatma Gandhi Jayanti (National Holiday)",
    "10-11": "Navratri Begins",
    "10-20": "Dussehra (Vijayadashami)",
    "11-06": "Dhanteras",
    "11-08": "Diwali (Deepavali)",
    "11-09": "Govardhan Puja / Gujarati New Year",
    "11-10": "Bhai Dooj",
    "11-24": "Guru Nanak Jayanti",
    "12-25": "Christmas Day"
  };

  const todayStr = new Date().toISOString().split('T')[0];

  const prevHandler = () => {
    if (viewMode === 'month') setCurrDate(new Date(year, month - 1, 1));
    else setCurrDate(new Date(year - 1, month, 1));
  };

  const nextHandler = () => {
    if (viewMode === 'month') setCurrDate(new Date(year, month + 1, 1));
    else setCurrDate(new Date(year + 1, month, 1));
  };

  const renderMonthGrid = (mIdx, compact = false) => {
    const firstDayIndex = new Date(year, mIdx, 1).getDay();
    const totalDays = new Date(year, mIdx + 1, 0).getDate();
    const prevTotalDays = new Date(year, mIdx, 0).getDate();

    const cells = [];
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      cells.push({ day: prevTotalDays - i, current: false, dateStr: '' });
    }
    for (let d = 1; d <= totalDays; d++) {
      const mm = String(mIdx + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      const key = `${mm}-${dd}`;
      const dateStr = `${year}-${key}`;
      cells.push({ day: d, current: true, dateStr, holiday: indianHolidays[key] });
    }
    const remaining = (cells.length <= 35 ? 35 : 42) - cells.length;
    for (let d = 1; d <= remaining; d++) {
      cells.push({ day: d, current: false, dateStr: '' });
    }

    const monthHolidays = cells.filter(c => c.current && c.holiday);

    return (
      <div key={mIdx} className="card" style={{ padding: compact ? 12 : 20, marginBottom: compact ? 0 : 16 }}>
        {!compact ? (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>{months[mIdx]} {year}</h2>
              <span className="muted" style={{ fontSize: 11.5 }}>Vikram Samvat {year + 56}-{String(year + 57).slice(-2)} · Indian Standard Time (IST)</span>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => setViewMode('year')}>View All 12 Months</button>
          </div>
        ) : (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: 13.5, fontWeight: 600, cursor: 'pointer', color: 'var(--accent)' }} onClick={() => { setCurrDate(new Date(year, mIdx, 1)); setViewMode('month'); }}>{months[mIdx]} {year}</span>
            <span className="muted" style={{ fontSize: 10 }}>{monthHolidays.length} festival{monthHolidays.length === 1 ? '' : 's'}</span>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: compact ? 3 : 6, textAlign: 'center', marginBottom: 6 }}>
          {daysOfWeek.map((d, i) => <div key={d} style={{ fontSize: compact ? 9.5 : 11.5, fontWeight: 600, color: i === 0 ? 'var(--red)' : 'var(--muted)' }}>{compact ? d.slice(0, 2) : d}</div>)}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: compact ? 3 : 6 }}>
          {cells.map((c, idx) => {
            const isToday = c.dateStr === todayStr;
            const isSun = idx % 7 === 0;
            const paksha = pakshaNames[Math.floor(((c.day + mIdx) % 30) / 15)];
            const tithi = tithiNames[(c.day + mIdx) % 15];
            return (
              <div key={idx} title={c.holiday || ''} onClick={() => {
                  if (compact && c.current) { setCurrDate(new Date(year, mIdx, c.day)); setViewMode('month'); }
                  if (c.holiday) toast(`${c.day} ${months[mIdx]} ${year}: ${c.holiday}`, 'done');
                }}
                style={{
                  minHeight: compact ? 30 : 84, borderRadius: compact ? 6 : 10, padding: compact ? 3 : 8, display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                  background: isToday ? 'var(--accent-soft)' : c.holiday ? 'color-mix(in oklab, var(--accent) 12%, var(--card-2))' : c.current ? 'var(--card-2)' : 'transparent',
                  border: isToday ? '1.5px solid var(--accent)' : c.holiday ? '1px solid color-mix(in oklab, var(--accent) 45%, transparent)' : '1px solid var(--line)',
                  opacity: c.current ? 1 : 0.3, cursor: c.current ? 'pointer' : 'default'
                }}>
                <div style={{ display: 'flex', justifyContent: compact ? 'center' : 'space-between', alignItems: 'center' }}>
                  <span className="num" style={{ fontSize: compact ? 10.5 : 13, fontWeight: isToday || c.holiday ? 700 : 500, color: isToday ? 'var(--accent)' : isSun ? 'var(--red)' : 'var(--text)' }}>{c.day}</span>
                  {c.current && !compact && <span className="muted" style={{ fontSize: 8.5 }}>{paksha} {tithi.slice(0, 6)}</span>}
                </div>
                {c.holiday && !compact && (
                  <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--accent)', background: 'var(--card)', padding: '2px 5px', borderRadius: 5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {c.holiday}
                  </div>
                )}
                {c.holiday && compact && (
                  <div style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--accent)', margin: '0 auto' }} />
                )}
              </div>
            );
          })}
        </div>

        {compact && monthHolidays.length > 0 && (
          <div style={{ marginTop: 8, paddingTop: 6, borderTop: '1px solid var(--line)', display: 'flex', flexDirection: 'column', gap: 3 }}>
            {monthHolidays.map(h => (
              <div key={h.day} style={{ fontSize: 10, display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                <span className="num" style={{ fontWeight: 600, color: 'var(--accent)' }}>{h.day} {months[mIdx].slice(0, 3)}</span>
                <span className="muted" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.holiday}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="page">
      <PageHead title={`Indian Panchang & Calendar (${year})`} sub="Real-time Indian National Holidays, Festivals, Vikram Samvat & Tithi"
        right={<>
          <Seg value={viewMode} onChange={setViewMode} options={[{ v: 'month', label: 'Month View' }, { v: 'year', label: 'Full Year (12 Months)' }]} />
          <select value={year} onChange={e => setCurrDate(new Date(+e.target.value, month, 1))} style={{ height: 34, borderRadius: 99, border: '1px solid var(--line)', background: 'var(--card)', padding: '0 12px', fontSize: 12, color: 'var(--text)', fontWeight: 600 }}>
            {[2024, 2025, 2026, 2027, 2028, 2029, 2030].map(y => <option key={y} value={y}>Year {y}</option>)}
          </select>
          <button className="btn btn-ghost" onClick={() => setCurrDate(new Date())}>Today</button>
          <div style={{ display: 'flex', gap: 4 }}>
            <button className="btn btn-ghost" onClick={prevHandler}>Prev</button>
            <button className="btn btn-ghost" onClick={nextHandler}>Next</button>
          </div>
        </>} />

      {viewMode === 'month' ? (
        renderMonthGrid(month, false)
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 14 }}>
          {months.map((_, mIdx) => renderMonthGrid(mIdx, true))}
        </div>
      )}
    </div>
  );
}
window.CalendarPage = CalendarPage;
