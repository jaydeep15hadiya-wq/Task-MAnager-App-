const { useState, useEffect, useRef, useMemo, useCallback } = React;

const fmt = (n, d = 2) => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

function Avatar({ who = 'lin', size = 24, label }) {
  const p = (window.PEOPLE && PEOPLE[who]) || { name: label || '?', c: '#888' };
  const initials = p.name.split(' ').map(s => s[0]).join('').slice(0, 2);
  return (
    <div className="avatar" title={p.name}
      style={{ width: size, height: size, fontSize: size * 0.4,
        background: `radial-gradient(circle at 35% 30%, ${p.c}, color-mix(in oklab, ${p.c} 55%, #000))` }}>
      {initials}
    </div>
  );
}

function ProjectChip({ id, label, short }) {
  const p = (window.PROJECTS && PROJECTS[id]) || { name: label || id || 'General', color: '#3b82f6' };
  let name = label || p.name;
  if (short && name.length > 12) name = name.slice(0, 11) + '...';
  return <span className="chip"><span className="d" style={{ background: p.color }} />{name}</span>;
}

function PriChip({ pri, short }) {
  if (!pri) return null;
  if (pri === 'Urgent') return <span className="chip urgent"><I.flag size={11} />{short ? '' : 'Urgent'}</span>;
  return <span className="chip high">{pri}</span>;
}

function CountUp({ value, decimals = 0, prefix = '', suffix = '', duration = 900 }) {
  const [v, setV] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const target = Number(value) || 0;
    const start = performance.now(); const a = from.current; let raf;
    const tick = t => {
      const k = Math.min(1, (t - start) / duration); const e = 1 - Math.pow(1 - k, 3);
      const cur = a + (target - a) * e; setV(cur);
      if (k < 1) raf = requestAnimationFrame(tick); else from.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <span className="num">{prefix}{fmt(v, decimals)}{suffix}</span>;
}

function Rings({ size = 120, values = [0.375, 0.55, 0.25] }) {
  const colors = ['#ff375f', '#30d158', '#40c8e0'];
  const sw = size * 0.1;
  const [on, setOn] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOn(true), 80); return () => clearTimeout(t); }, []);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
      {values.map((v, i) => {
        const r = size / 2 - sw / 2 - i * (sw + 3);
        const c = 2 * Math.PI * r;
        return (
          <g key={i}>
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={colors[i]} strokeOpacity=".2" strokeWidth={sw} />
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={colors[i]} strokeWidth={sw} strokeLinecap="round"
              strokeDasharray={c} strokeDashoffset={on ? c * (1 - v) : c}
              style={{ transition: `stroke-dashoffset 1.4s cubic-bezier(.2,.8,.2,1) ${i * 0.12}s` }} />
          </g>
        );
      })}
    </svg>
  );
}

function Donut({ size = 120, sw = 12, items, center, sub }) {
  const total = Math.max(1, items.reduce((s, x) => s + x.v, 0));
  const r = size / 2 - sw / 2; const c = 2 * Math.PI * r;
  const gap = 6;
  let acc = 0;
  const [on, setOn] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOn(true), 60); return () => clearTimeout(t); }, []);
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--card-3)" strokeWidth={sw} />
        {items.map((it, i) => {
          const len = Math.max(0.001, (it.v / total) * c - gap);
          const off = -acc; acc += (it.v / total) * c;
          return <circle key={i} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={it.c} strokeWidth={sw} strokeLinecap="round"
            strokeDasharray={`${on ? len : 0} ${c}`} strokeDashoffset={off}
            style={{ transition: `stroke-dasharray 1s cubic-bezier(.2,.8,.2,1) ${i * .08}s` }} />;
        })}
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center' }}>
        <div><div className="num" style={{ fontSize: size * 0.14, fontWeight: 600 }}>{center}</div>
          <div className="muted" style={{ fontSize: size * 0.075 }}>{sub}</div></div>
      </div>
    </div>
  );
}

function TimerRing({ size = 92, progress = 0.98, label, sub }) {
  const sw = 3; const r = size / 2 - 6; const c = 2 * Math.PI * r;
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--card-3)" strokeWidth={sw} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--accent)" strokeWidth={sw} strokeLinecap="round"
          strokeDasharray={`${c * (1 - progress)} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: 'stroke-dasharray 1s linear' }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center' }}>
        <div><div className="num" style={{ fontSize: 20, fontWeight: 600, color: 'var(--accent-2)', fontFamily: 'var(--mono)' }}>{label}</div>
          <div className="muted" style={{ fontSize: 10.5 }}>{sub}</div></div>
      </div>
    </div>
  );
}

function LineChart({ data, height = 150, color = 'var(--blue)', labels, max, yTicks = [0, 5, 10] }) {
  const w = 600; const h = height; const pad = { l: 22, r: 6, t: 8, b: 22 };
  const mx = max || Math.max(...data, 1);
  const pts = data.map((v, i) => [pad.l + (i / (data.length - 1)) * (w - pad.l - pad.r), pad.t + (1 - v / mx) * (h - pad.t - pad.b)]);
  const path = pts.reduce((acc, p, i, a) => {
    if (i === 0) return `M${p[0]},${p[1]}`;
    const prev = a[i - 1]; const cx = (prev[0] + p[0]) / 2;
    return acc + ` C${cx},${prev[1]} ${cx},${p[1]} ${p[0]},${p[1]}`;
  }, '');
  const area = path + ` L${pts[pts.length - 1][0]},${h - pad.b} L${pts[0][0]},${h - pad.b} Z`;
  const id = useMemo(() => 'g' + Math.random().toString(36).slice(2, 8), []);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} preserveAspectRatio="none" style={{ overflow: 'visible' }}>
      <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".35" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      {yTicks.map(t => {
        const y = pad.t + (1 - t / mx) * (h - pad.t - pad.b);
        return <g key={t}><line x1={pad.l} x2={w - pad.r} y1={y} y2={y} stroke="var(--line)" strokeDasharray="3 4" />
          <text x="0" y={y + 3} fontSize="9" fill="var(--muted)">{t}</text></g>;
      })}
      <path d={area} fill={`url(#${id})`} />
      <path d={path} fill="none" stroke={color} strokeWidth="2" className="draw-line" pathLength="1" />
      {labels && labels.map((l, i) => (
        <text key={i} x={pad.l + (i / (labels.length - 1)) * (w - pad.l - pad.r)} y={h - 4} fontSize="9.5" fill="var(--muted)" textAnchor={i === 0 ? 'start' : i === labels.length - 1 ? 'end' : 'middle'}>{l}</text>
      ))}
    </svg>
  );
}

function Seg({ options, value, onChange }) {
  return (
    <div className="seg">
      {options.map(o => {
        const v = typeof o === 'string' ? o : o.v;
        return <button type="button" key={v} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>
          {o.icon}{typeof o === 'string' ? o : o.label}</button>;
      })}
    </div>
  );
}

function Toggle({ on, onChange }) {
  return <button type="button" className={'toggle' + (on ? ' on' : '')} onClick={() => onChange(!on)} aria-pressed={on} />;
}

function Card({ title, sub, right, children, style, className = '' }) {
  return (
    <div className={'card ' + className} style={style}>
      {(title || right) && (
        <div className="card-h">
          <div><h3>{title}</h3>{sub && <p>{sub}</p>}</div>
          {right}
        </div>
      )}
      {children}
    </div>
  );
}

function StatTile({ label, value, unit, style }) {
  return <div className="stat-tile" style={style}><small>{label}</small><b className="num">{value}{unit && <i> {unit}</i>}</b></div>;
}

function PageHead({ title, sub, right }) {
  return (
    <div className="page-head">
      <div><h1>{title}</h1><p>{sub}</p></div>
      {right && <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>{right}</div>}
    </div>
  );
}

function Flag({ code }) {
  const map = {
    US: <svg viewBox="0 0 20 20"><clipPath id="fus"><circle cx="10" cy="10" r="10"/></clipPath><g clipPath="url(#fus)"><rect width="20" height="20" fill="#fff"/>{[0,1,2,3,4,5,6].map(i=><rect key={i} y={i*3} width="20" height="1.5" fill="#d22"/>)}<rect width="10" height="10" fill="#2a4aa8"/></g></svg>,
    IN: <svg viewBox="0 0 20 20"><clipPath id="fin"><circle cx="10" cy="10" r="10"/></clipPath><g clipPath="url(#fin)"><rect width="20" height="7" fill="#ff9933"/><rect y="7" width="20" height="6" fill="#fff"/><rect y="13" width="20" height="7" fill="#138808"/><circle cx="10" cy="10" r="2.2" fill="none" stroke="#000080" strokeWidth="1"/></g></svg>,
    EU: <svg viewBox="0 0 20 20"><clipPath id="fde"><circle cx="10" cy="10" r="10"/></clipPath><g clipPath="url(#fde)"><rect width="20" height="7" fill="#111"/><rect y="7" width="20" height="6" fill="#d00"/><rect y="13" width="20" height="7" fill="#fc0"/></g></svg>,
    GB: <svg viewBox="0 0 20 20"><clipPath id="fgb"><circle cx="10" cy="10" r="10"/></clipPath><g clipPath="url(#fgb)"><rect width="20" height="20" fill="#1f3a8a"/><path d="M0 0L20 20M20 0L0 20" stroke="#fff" strokeWidth="4"/><path d="M0 0L20 20M20 0L0 20" stroke="#d22" strokeWidth="1.4"/><path d="M10 0V20M0 10H20" stroke="#fff" strokeWidth="5"/><path d="M10 0V20M0 10H20" stroke="#d22" strokeWidth="3"/></g></svg>,
    JP: <svg viewBox="0 0 20 20"><clipPath id="fjp"><circle cx="10" cy="10" r="10"/></clipPath><g clipPath="url(#fjp)"><rect width="20" height="20" fill="#fff"/><circle cx="10" cy="10" r="5" fill="#bc002d"/></g></svg>,
    AE: <svg viewBox="0 0 20 20"><clipPath id="fae"><circle cx="10" cy="10" r="10"/></clipPath><g clipPath="url(#fae)"><rect width="20" height="7" fill="#00732f"/><rect y="7" width="20" height="6" fill="#fff"/><rect y="13" width="20" height="7" fill="#000"/><rect width="6" height="20" fill="#f00"/></g></svg>,
  };
  return <span style={{ width: 16, height: 16, display: 'inline-block', flex: 'none' }}>{map[code] || map.IN}</span>;
}

Object.assign(window, { fmt, Avatar, ProjectChip, PriChip, CountUp, Rings, Donut, TimerRing, LineChart, Seg, Toggle, Card, StatTile, PageHead, Flag });
