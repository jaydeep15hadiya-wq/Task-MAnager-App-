const INDIAN_CARD_CATEGORIES = [
  { label: 'Debit Card',       financial: true,  color: '#1e293b' },
  { label: 'Credit Card',      financial: true,  color: '#f0561d' },
  { label: 'Bank Account',     financial: true,  color: '#16a34a' },
  { label: 'UPI / RuPay Card', financial: true,  color: '#2563eb' },
  { label: 'Aadhaar Card',     financial: false, color: '#dc2626' },
  { label: 'PAN Card',         financial: false, color: '#7c3aed' },
  { label: 'Driving License',  financial: false, color: '#ca8a04' },
  { label: 'Voter ID (EPIC)',  financial: false, color: '#db2777' },
  { label: 'Passport',         financial: false, color: '#1e3a8a' },
  { label: 'Vehicle RC',       financial: false, color: '#4b5563' },
];

function maskCardNumber(raw) {
  const s = String(raw || '').trim();
  if (!s) return '**** **** ****';
  const clean = s.replace(/\s+/g, '');
  if (clean.length <= 4) return '**** ' + clean;
  return '**** **** **** ' + clean.slice(-4);
}

function BankCard({ card, active, flipped, onFlip, showNum }) {
  const bg = card.color
    ? `linear-gradient(145deg, ${card.color}, color-mix(in oklab, ${card.color} 45%, #09090d))`
    : 'linear-gradient(145deg,#2a2a2e,#0d0d10)';
  const dispNum = showNum ? card.number : maskCardNumber(card.number);
  const dispExp = showNum ? (card.exp || '--/--') : '**/**';
  const dispCvv = showNum ? (card.cvv || '***') : '***';

  return (
    <div className={'flip' + (flipped ? ' flipped' : '')} onClick={onFlip}>
      <div className="flip-in">
        <div className="face" style={{ background: bg, boxShadow: '0 24px 40px -18px rgba(0,0,0,.55)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <I.wifi size={14} style={{ transform: 'rotate(90deg)' }} />
              {active ? (
                <span style={{ background: '#fff', color: '#111', fontSize: 10, padding: '2px 8px', borderRadius: 99, fontWeight: 600 }}>Active</span>
              ) : (
                <span style={{ background: 'rgba(255,255,255,.22)', fontSize: 10, padding: '2px 8px', borderRadius: 99, fontWeight: 600 }}>Frozen</span>
              )}
              <span style={{ background: 'rgba(0,0,0,.28)', fontSize: 10, padding: '2px 8px', borderRadius: 99 }}>{card.type}</span>
            </span>
            <span style={{ display: 'flex', alignItems: 'center' }}>
              <i style={{ width: 18, height: 18, borderRadius: 9, background: '#eb001b' }} />
              <i style={{ width: 18, height: 18, borderRadius: 9, background: '#f79e1b', marginLeft: -7, mixBlendMode: 'screen' }} />
            </span>
          </div>
          <div style={{ marginTop: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <div style={{ fontSize: 12, fontWeight: 600, opacity: .92 }}>{card.bank}</div>
            {card.isFinancial !== false && (
              <div className="num" style={{ fontSize: 13.5, fontWeight: 700 }}>
                {showNum ? `₹${fmt(card.balance, 2)}` : '₹ ****'}
              </div>
            )}
          </div>
          <div style={{ position: 'absolute', left: 18, right: 18, bottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <div>
              <div style={{ fontSize: 9.5, opacity: .7 }}>{card.name || 'Cardholder'}</div>
              <div className="num" style={{ fontFamily: 'var(--mono)', fontSize: 13, letterSpacing: '.08em', marginTop: 3 }}>{dispNum}</div>
            </div>
            <div style={{ display: 'flex', gap: 14 }}>
              <div><div style={{ fontSize: 9.5, opacity: .7 }}>EXP</div><div className="num" style={{ fontSize: 12, marginTop: 3 }}>{dispExp}</div></div>
              <div><div style={{ fontSize: 9.5, opacity: .7 }}>CVV</div><div className="num" style={{ fontSize: 12, marginTop: 3 }}>{dispCvv}</div></div>
            </div>
          </div>
        </div>
        <div className="face back" style={{ background: bg }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 24, height: 34, background: '#000' }} />
          <div style={{ position: 'absolute', left: 18, right: 18, top: 74, display: 'flex', gap: 10, alignItems: 'center' }}>
            <div style={{ flex: 1, height: 28, borderRadius: 4, background: 'repeating-linear-gradient(90deg,#eee 0 6px,#ddd 6px 12px)', color: '#111', display: 'flex', alignItems: 'center', padding: '0 8px', fontSize: 10.5, fontWeight: 600 }}>
              {card.name}
            </div>
            <div style={{ background: '#fff', color: '#111', fontFamily: 'var(--mono)', padding: '5px 10px', borderRadius: 4, fontSize: 12.5, fontWeight: 700 }}>
              {card.cvv || '***'}
            </div>
          </div>
          <div style={{ position: 'absolute', left: 18, right: 18, bottom: 16, display: 'flex', justifyContent: 'space-between', fontSize: 10, opacity: .82 }}>
            <span>{card.bank} · {card.type}</span>
            <span className="num">IFSC/Ref: {card.ifsc || '---'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ManagePage({ toast, cards = [], setCards, go }) {
  const [cur, setCur] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [frozen, setFrozen] = useState({});
  const [showNum, setShowNum] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [balInput, setBalInput] = useState('');

  const [cardType, setCardType] = useState('Debit Card');
  const [bankName, setBankName] = useState('');
  const [branchIfsc, setBranchIfsc] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardNum, setCardNum] = useState('');
  const [cardBal, setCardBal] = useState('');
  const [cardExp, setCardExp] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const activeCard = cards[cur] || cards[0] || null;
  const catMeta = INDIAN_CARD_CATEGORIES.find(x => x.label === cardType) || INDIAN_CARD_CATEGORIES[0];

  useEffect(() => {
    if (activeCard) setBalInput(String(activeCard.balance ?? 0));
  }, [cur, activeCard?.id]);

  const handleAddCard = e => {
    e.preventDefault();
    const isFin = catMeta.financial;
    const newCard = {
      id: Date.now().toString(),
      type: cardType,
      isFinancial: isFin,
      bank: bankName.trim() || (isFin ? 'Indian Bank' : 'Govt of India'),
      ifsc: branchIfsc.trim() || (isFin ? 'SBIN0000001' : 'Verified ID'),
      name: cardHolder.trim() || 'Cardholder',
      number: cardNum.trim() || '0000',
      balance: isFin ? (Number(cardBal) || 0) : 0,
      exp: cardExp.trim() || '12/30',
      cvv: cardCvv.trim() || '000',
      color: catMeta.color,
    };
    const nextList = [...cards, newCard];
    setCards(nextList);
    setCur(nextList.length - 1);
    setFlipped(false);
    setShowAddModal(false);
    setBankName(''); setBranchIfsc(''); setCardHolder(''); setCardNum(''); setCardBal(''); setCardExp(''); setCardCvv('');
    toast(`Added ${cardType} (${newCard.bank})`, 'done');
  };

  const handleUpdateBalance = e => {
    e.preventDefault();
    if (!activeCard) return;
    const val = Number(balInput);
    if (isNaN(val)) return;
    setCards(prev => prev.map(c => c.id === activeCard.id ? { ...c, balance: val } : c));
    toast(`Balance updated to ₹${fmt(val, 2)} (Synced with Overview)`, 'done');
  };

  const handleDeleteCard = id => {
    setCards(prev => prev.filter(c => c.id !== id));
    setCur(0);
    setFlipped(false);
    toast('Card removed', 'done');
  };

  const totalCombinedBalance = cards.filter(c => c.isFinancial !== false).reduce((s, c) => s + (Number(c.balance) || 0), 0);

  return (
    <div className="page">
      <PageHead title="Manage Cards, Bank Accounts & Indian IDs"
        sub="Confidential vault with 3D flip, freeze control, and live balance sync with Overview."
        right={<button className="btn btn-ink" onClick={() => setShowAddModal(true)}><I.plus size={14} />Add Card / ID</button>} />

      {cards.length === 0 ? (
        <Card style={{ padding: 40, textAlign: 'center' }}>
          <h3 style={{ margin: '0 0 8px', fontSize: 18 }}>Your Confidential Card Vault is Empty</h3>
          <p className="muted" style={{ fontSize: 13, marginBottom: 18 }}>
            Add your Credit Card, Debit Card, Bank Account, UPI/RuPay Card, Driving License, PAN, or Aadhaar Card manually. All card numbers and CVVs stay hidden by default.
          </p>
          <button className="btn btn-accent" onClick={() => setShowAddModal(true)}><I.plus size={14} />Add Your First Card / ID</button>
        </Card>
      ) : (
        <div className="grid" style={{ gridTemplateColumns: '1fr 1.15fr', marginBottom: 14 }}>
          <Card title="Your cards" right={<span className="muted" style={{ fontSize: 11.5 }}>{cards.length} card{cards.length === 1 ? '' : 's'}</span>}>
            <div className="sub" style={{ display: 'grid', placeItems: 'center', padding: '30px 0 14px', background: 'repeating-linear-gradient(0deg, transparent 0 22px, var(--line) 22px 23px), repeating-linear-gradient(90deg, transparent 0 22px, var(--line) 22px 23px), var(--card-2)' }}>
              {activeCard && (
                <div style={{ filter: frozen[activeCard.id] ? 'grayscale(1) brightness(.8)' : 'none', transition: 'filter .4s' }}>
                  <BankCard
                    key={activeCard.id}
                    card={activeCard}
                    active={!frozen[activeCard.id]}
                    flipped={flipped}
                    showNum={showNum}
                    onFlip={() => setFlipped(f => !f)}
                  />
                </div>
              )}
              <div className="muted" style={{ fontSize: 10.5, marginTop: 12 }}>
                Tap the card to flip it · Details are {showNum ? 'visible' : 'hidden for privacy'}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', margin: '12px 0' }}>
              {cards.map((k, i) => {
                const last4 = String(k.number || '').replace(/\s+/g, '').slice(-4) || '****';
                return (
                  <button key={k.id} onClick={() => { setCur(i); setFlipped(false); }} className="pill"
                    style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 10px', fontSize: 11.5, cursor: 'pointer', boxShadow: cur === i ? '0 0 0 1.5px var(--text)' : 'none' }}>
                    <i style={{ width: 14, height: 10, borderRadius: 3, background: k.color || 'var(--accent)' }} />
                    {k.bank} ·· {last4}
                  </button>
                );
              })}
              <button className="ibtn" title="Add new card" style={{ width: 28, height: 28 }} onClick={() => setShowAddModal(true)}><I.plus size={13} /></button>
            </div>

            {activeCard && (
              <div className="grid" style={{ gridTemplateColumns: 'repeat(4,1fr)', gap: 8 }}>
                {[
                  ['snow', frozen[activeCard.id] ? 'Unfreeze' : 'Freeze', () => {
                    setFrozen(f => ({ ...f, [activeCard.id]: !f[activeCard.id] }));
                    toast(frozen[activeCard.id] ? `${activeCard.bank} unfrozen` : `${activeCard.bank} frozen`, 'done');
                  }],
                  ['eye', showNum ? 'Hide details' : 'Show details', () => setShowNum(s => !s)],
                  ['copy', 'Copy number', () => {
                    navigator.clipboard?.writeText(String(activeCard.number || ''));
                    toast('Card / ID number copied to clipboard', 'done');
                  }],
                  ['rotate', 'Flip card', () => setFlipped(f => !f)]
                ].map(([ic, l, fn]) => {
                  const Ico = I[ic];
                  return (
                    <button key={ic} type="button" onClick={fn} className="sub"
                      style={{ padding: '14px 6px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, fontSize: 11.5, cursor: 'pointer', transition: 'transform .15s' }}
                      onMouseDown={e => e.currentTarget.style.transform = 'scale(.96)'}
                      onMouseUp={e => e.currentTarget.style.transform = ''}>
                      <Ico size={15} />{l}
                    </button>
                  );
                })}
              </div>
            )}
          </Card>

          {activeCard && (
            <Card title="Balance & Bank Details" sub="Confidential account & card information"
              right={
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <span className="badge green">{frozen[activeCard.id] ? 'Frozen' : 'Active'}</span>
                  <button className="btn btn-sm btn-ghost" style={{ color: 'var(--red)', height: 26, padding: '0 8px', fontSize: 11 }} onClick={() => handleDeleteCard(activeCard.id)}>Delete</button>
                </div>
              }>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {activeCard.isFinancial !== false ? (
                  <form onSubmit={handleUpdateBalance} className="sub" style={{ padding: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <div>
                        <div className="muted" style={{ fontSize: 11 }}>Available Card / Account Balance</div>
                        <div className="num" style={{ fontSize: 26, fontWeight: 700, color: 'var(--accent)', marginTop: 2 }}>
                          ₹{fmt(activeCard.balance, 2)}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div className="muted" style={{ fontSize: 10.5 }}>Total Overview Balance</div>
                        <div className="num" style={{ fontSize: 13.5, fontWeight: 600 }}>₹{fmt(totalCombinedBalance, 2)}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                      <input type="number" step="any" className="field" placeholder="Enter new balance (INR)" value={balInput} onChange={e => setBalInput(e.target.value)} style={{ flex: 1, height: 36 }} />
                      <button type="submit" className="btn btn-ink" style={{ height: 36 }}>Update Balance</button>
                    </div>
                    <div className="muted" style={{ fontSize: 10.5, marginTop: 6 }}>
                      Changes to this balance automatically update Total Balance in the Overview section.
                    </div>
                  </form>
                ) : (
                  <div className="sub" style={{ padding: 14 }}>
                    <div className="muted" style={{ fontSize: 11 }}>Document Category</div>
                    <div style={{ fontSize: 18, fontWeight: 700, marginTop: 2 }}>{activeCard.type}</div>
                    <div className="muted" style={{ fontSize: 11, marginTop: 4 }}>Official Indian Identity / Document Record</div>
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div className="sub" style={{ padding: 12 }}>
                    <div className="muted" style={{ fontSize: 10.5 }}>Bank / Issuing Authority</div>
                    <div style={{ fontSize: 13, fontWeight: 600, marginTop: 3 }}>{activeCard.bank}</div>
                  </div>
                  <div className="sub" style={{ padding: 12 }}>
                    <div className="muted" style={{ fontSize: 10.5 }}>Card / ID Category</div>
                    <div style={{ fontSize: 13, fontWeight: 600, marginTop: 3 }}>{activeCard.type}</div>
                  </div>
                  <div className="sub" style={{ padding: 12 }}>
                    <div className="muted" style={{ fontSize: 10.5 }}>Card / Account / ID Number</div>
                    <div className="num" style={{ fontSize: 13, fontWeight: 600, marginTop: 3, fontFamily: 'var(--mono)' }}>
                      {showNum ? activeCard.number : maskCardNumber(activeCard.number)}
                    </div>
                  </div>
                  <div className="sub" style={{ padding: 12 }}>
                    <div className="muted" style={{ fontSize: 10.5 }}>IFSC / Branch / Reference</div>
                    <div className="num" style={{ fontSize: 13, fontWeight: 600, marginTop: 3 }}>
                      {showNum ? (activeCard.ifsc || '---') : '****' + String(activeCard.ifsc || '').slice(-3)}
                    </div>
                  </div>
                  <div className="sub" style={{ padding: 12 }}>
                    <div className="muted" style={{ fontSize: 10.5 }}>Cardholder Name</div>
                    <div style={{ fontSize: 13, fontWeight: 600, marginTop: 3 }}>{activeCard.name}</div>
                  </div>
                  <div className="sub" style={{ padding: 12 }}>
                    <div className="muted" style={{ fontSize: 10.5 }}>Expiry & CVV</div>
                    <div className="num" style={{ fontSize: 13, fontWeight: 600, marginTop: 3 }}>
                      {showNum ? `${activeCard.exp} · CVV: ${activeCard.cvv}` : '**/** · CVV: ***'}
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>
      )}

      {showAddModal && (
        <div className="modal-bg" onClick={() => setShowAddModal(false)}>
          <form className="modal" onClick={e => e.stopPropagation()} onSubmit={handleAddCard}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ margin: 0, fontSize: 17 }}>Add Card / Indian Document</h3>
              <button type="button" className="ibtn" onClick={() => setShowAddModal(false)}><I.x size={15} /></button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--muted)', display: 'block', marginBottom: 4 }}>Card Category</label>
                <select value={cardType} onChange={e => setCardType(e.target.value)} style={{ width: '100%', height: 38, borderRadius: 8, border: '1px solid var(--line)', background: 'var(--card-2)', padding: '0 8px', color: 'var(--text)', fontSize: 12 }}>
                  {INDIAN_CARD_CATEGORIES.map(c => <option key={c.label} value={c.label}>{c.label}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--muted)', display: 'block', marginBottom: 4 }}>{catMeta.financial ? 'Bank Name' : 'Issuing Authority'}</label>
                <input className="field" placeholder={catMeta.financial ? 'e.g. SBI, HDFC, ICICI, Axis' : 'e.g. Govt of India / RTO'} value={bankName} onChange={e => setBankName(e.target.value)} required />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--muted)', display: 'block', marginBottom: 4 }}>Name on Card</label>
                <input className="field" placeholder="Full Name" value={cardHolder} onChange={e => setCardHolder(e.target.value)} required />
              </div>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--muted)', display: 'block', marginBottom: 4 }}>{catMeta.financial ? 'IFSC Code / Branch' : 'State / Zone'}</label>
                <input className="field" placeholder={catMeta.financial ? 'e.g. HDFC0001234' : 'e.g. Gujarat (GJ)'} value={branchIfsc} onChange={e => setBranchIfsc(e.target.value)} />
              </div>
            </div>
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--muted)', display: 'block', marginBottom: 4 }}>Card / Account / ID Number</label>
              <input className="field" placeholder="Enter number manually" value={cardNum} onChange={e => setCardNum(e.target.value)} required />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: catMeta.financial ? '1fr 1fr 1fr' : '1fr 1fr', gap: 10, marginBottom: 16 }}>
              {catMeta.financial && (
                <div>
                  <label style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--muted)', display: 'block', marginBottom: 4 }}>Balance (₹)</label>
                  <input type="number" step="any" className="field" placeholder="0.00" value={cardBal} onChange={e => setCardBal(e.target.value)} required />
                </div>
              )}
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--muted)', display: 'block', marginBottom: 4 }}>Expiry / Valid Till</label>
                <input className="field" placeholder="MM/YY or Lifetime" value={cardExp} onChange={e => setCardExp(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--muted)', display: 'block', marginBottom: 4 }}>CVV / Code</label>
                <input className="field" placeholder="123" value={cardCvv} onChange={e => setCardCvv(e.target.value)} />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn btn-ghost" onClick={() => setShowAddModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-accent"><I.plus size={14} />Save Card</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// Helpers for Spend Page date parsing & formatting
const SPEND_CAT_COLORS = {
  'Food & Drinks': '#f97316',
  'Education / Fees': '#3b82f6',
  'Shopping / Accessories': '#8b5cf6',
  'Other': '#14b8a6',
  'Subscription / Entertainment': '#ec4899',
  'Transport': '#22c55e',
  'Personal Care': '#eab308',
};

function parseExpIso(dStr) {
  if (!dStr) return '2026-10-18';
  if (/^\d{4}-\d{2}-\d{2}$/.test(dStr)) return dStr;
  const months = { Jan:'01', Feb:'02', Mar:'03', Apr:'04', May:'05', Jun:'06', Jul:'07', Aug:'08', Sep:'09', Oct:'10', Nov:'11', Dec:'12' };
  const parts = String(dStr).trim().split(/\s+/);
  if (parts.length === 3 && months[parts[1]]) {
    return `${parts[2]}-${months[parts[1]]}-${String(parts[0]).padStart(2, '0')}`;
  }
  const d = new Date(dStr);
  if (!isNaN(d)) return d.toISOString().split('T')[0];
  return '2026-10-18';
}

function formatExpDate(isoStr) {
  const mNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const iso = parseExpIso(isoStr);
  const [y, m, d] = iso.split('-');
  return `${String(parseInt(d, 10)).padStart(2, '0')} ${mNames[parseInt(m, 10) - 1] || 'Oct'} ${y}`;
}

const DEFAULT_SUBSCRIPTIONS = [
  { id: 'sub_1', name: 'Apple Music', price: 100, cycle: 'Monthly', nextDate: '20 Nov 2026', autoPay: true, icon: 'play' },
  { id: 'sub_2', name: 'Lenskart Gold Membership', price: 49, cycle: 'Yearly', nextDate: '24 Sep 2027', autoPay: true, icon: 'star' },
];

function ProgramPage({ toast, expenses = SYNCSPEND_EXPENSES, setExpenses }) {
  const list = expenses && expenses.length ? expenses : SYNCSPEND_EXPENSES;

  // Filter states: 'all' | 'monthly' | 'yearly' | 'custom'
  const [filterMode, setFilterMode] = useState('all');
  const [selMonth, setSelMonth] = useState('2026-10');
  const [selYear, setSelYear] = useState('2026');
  const [fromDate, setFromDate] = useState('2026-04-14');
  const [toDate, setToDate] = useState('2026-10-18');
  const [searchQ, setSearchQ] = useState('');

  // Modals
  const [showSpendModal, setShowSpendModal] = useState(false);
  const [showSubModal, setShowSubModal] = useState(false);

  // New Spend Form
  const [spDesc, setSpDesc] = useState('');
  const [spAmt, setSpAmt] = useState('');
  const [spCat, setSpCat] = useState('Food & Drinks');
  const [spDate, setSpDate] = useState(new Date().toISOString().split('T')[0]);

  // Subscriptions with Auto-Pay state
  const [subs, setSubs] = useState(() => {
    try {
      const s = JSON.parse(localStorage.getItem('vertix:subscriptions_clean'));
      if (s) return s;
    } catch {}
    return DEFAULT_SUBSCRIPTIONS;
  });
  useEffect(() => {
    localStorage.setItem('vertix:subscriptions_clean', JSON.stringify(subs));
  }, [subs]);

  // New Subscription Form
  const [subName, setSubName] = useState('');
  const [subPrice, setSubPrice] = useState('');
  const [subCycle, setSubCycle] = useState('Monthly');
  const [subNext, setSubNext] = useState('2026-11-19');

  // Normalize all expenses with ISO dates
  const normalized = useMemo(() => list.map(item => ({
    ...item,
    iso: parseExpIso(item.date),
    amount: Number(item.amount) || 0,
  })), [list]);

  // Filtered expenses by selected mode
  const filteredExpenses = useMemo(() => {
    return normalized.filter(item => {
      if (filterMode === 'monthly') return item.iso.slice(0, 7) === selMonth;
      if (filterMode === 'yearly') return item.iso.slice(0, 4) === selYear;
      if (filterMode === 'custom') return item.iso >= fromDate && item.iso <= toDate;
      return true;
    });
  }, [normalized, filterMode, selMonth, selYear, fromDate, toDate]);

  const totalFiltered = filteredExpenses.reduce((s, x) => s + x.amount, 0);
  const allTimeTotal = normalized.reduce((s, x) => s + x.amount, 0);

  // Date range label from Overview Spend data
  const sortedIsos = useMemo(() => [...normalized].map(x => x.iso).sort(), [normalized]);
  const overviewDateSpan = sortedIsos.length
    ? `${formatExpDate(sortedIsos[0])} - ${formatExpDate(sortedIsos[sortedIsos.length - 1])}`
    : '14 Apr 2026 - 18 Oct 2026';

  // Top Spend Categories (Ranked highest to lowest amount spent)
  const rankedCategories = useMemo(() => {
    const map = {};
    filteredExpenses.forEach(item => {
      if (!map[item.cat]) map[item.cat] = { name: item.cat, sum: 0, count: 0, c: SPEND_CAT_COLORS[item.cat] || '#6366f1' };
      map[item.cat].sum += item.amount;
      map[item.cat].count += 1;
    });
    return Object.values(map).sort((a, b) => b.sum - a.sum);
  }, [filteredExpenses]);

  const topCat = rankedCategories[0] || { name: 'None', sum: 0 };

  const handleAddSpend = e => {
    e.preventDefault();
    const amt = Number(spAmt);
    if (!spDesc.trim() || isNaN(amt) || amt <= 0) return;
    const newExp = {
      id: 'EXP_' + Date.now(),
      date: formatExpDate(spDate),
      desc: spDesc.trim(),
      amount: amt,
      cat: spCat,
    };
    if (setExpenses) setExpenses(prev => [newExp, ...(prev || list)]);
    setSpDesc(''); setSpAmt('');
    setShowSpendModal(false);
    toast(`Added spend: ${newExp.desc} (₹${fmt(amt, 0)})`, 'done');
  };

  const handleDeleteSpend = id => {
    if (!setExpenses) return;
    const prev = list;
    setExpenses( prev.filter(x => x.id !== id) );
    toast('Spend entry removed', 'done', () => setExpenses(prev));
  };

  const handleAddSub = e => {
    e.preventDefault();
    const p = Number(subPrice);
    if (!subName.trim() || isNaN(p) || p <= 0) return;
    const newSub = {
      id: 'sub_' + Date.now(),
      name: subName.trim(),
      price: p,
      cycle: subCycle,
      nextDate: formatExpDate(subNext),
      autoPay: true,
      icon: 'star',
    };
    setSubs(prev => [...prev, newSub]);
    setSubName(''); setSubPrice('');
    setShowSubModal(false);
    toast(`Added subscription: ${newSub.name} (Auto-Pay ON)`, 'done');
  };

  const toggleSubAutoPay = id => {
    setSubs(prev => prev.map(s => s.id === id ? { ...s, autoPay: !s.autoPay } : s));
  };

  const removeSub = id => {
    setSubs(prev => prev.filter(s => s.id !== id));
    toast('Subscription plan removed', 'done');
  };

  const historyList = filteredExpenses.filter(x =>
    !searchQ || (x.desc + x.cat + x.date).toLowerCase().includes(searchQ.toLowerCase())
  );

  const availableMonths = [
    ['2026-10', 'October 2026'],
    ['2026-09', 'September 2026'],
    ['2026-08', 'August 2026'],
    ['2026-07', 'July 2026'],
    ['2026-06', 'June 2026'],
    ['2026-05', 'May 2026'],
    ['2026-04', 'April 2026'],
    ['2026-11', 'November 2026'],
    ['2026-12', 'December 2026'],
  ];

  const periodLabel = filterMode === 'all'
    ? `All Time (${overviewDateSpan})`
    : filterMode === 'monthly'
    ? `Monthly · ${availableMonths.find(m => m[0] === selMonth)?.[1] || selMonth}`
    : filterMode === 'yearly'
    ? `Yearly · ${selYear}`
    : `Interval · ${formatExpDate(fromDate)} to ${formatExpDate(toDate)}`;

  return (
    <div className="page">
      <PageHead
        title="Spend & Subscriptions"
        sub={`Synced with Overview Spend · ${overviewDateSpan}`}
        right={
          <>
            <Seg
              value={filterMode}
              onChange={setFilterMode}
              options={[
                { v: 'all', label: 'All Time' },
                { v: 'monthly', label: 'Monthly' },
                { v: 'yearly', label: 'Yearly' },
                { v: 'custom', label: 'Date Interval' },
              ]}
            />
            <button className="btn btn-accent" onClick={() => setShowSpendModal(true)}>
              <I.plus size={14} />Add New Spend
            </button>
          </>
        }
      />

      {/* Dynamic Period Filter Controls */}
      {filterMode !== 'all' && (
        <div className="pill" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 14px', marginBottom: 14, borderRadius: 14 }}>
          <span style={{ fontSize: 12, fontWeight: 600 }}>Filter Period:</span>
          {filterMode === 'monthly' && (
            <select value={selMonth} onChange={e => setSelMonth(e.target.value)} style={{ height: 32, borderRadius: 8, border: '1px solid var(--line)', background: 'var(--card-2)', padding: '0 10px', color: 'var(--text)', fontSize: 12 }}>
              {availableMonths.map(([val, lbl]) => <option key={val} value={val}>{lbl}</option>)}
            </select>
          )}
          {filterMode === 'yearly' && (
            <select value={selYear} onChange={e => setSelYear(e.target.value)} style={{ height: 32, borderRadius: 8, border: '1px solid var(--line)', background: 'var(--card-2)', padding: '0 10px', color: 'var(--text)', fontSize: 12 }}>
              {['2025', '2026', '2027'].map(y => <option key={y} value={y}>Year {y}</option>)}
            </select>
          )}
          {filterMode === 'custom' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="muted" style={{ fontSize: 11.5 }}>From</span>
              <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} style={{ height: 32, borderRadius: 8, border: '1px solid var(--line)', background: 'var(--card-2)', padding: '0 8px', color: 'var(--text)', fontSize: 12 }} />
              <span className="muted" style={{ fontSize: 11.5 }}>To</span>
              <input type="date" value={toDate} onChange={e => setToDate(e.target.value)} style={{ height: 32, borderRadius: 8, border: '1px solid var(--line)', background: 'var(--card-2)', padding: '0 8px', color: 'var(--text)', fontSize: 12 }} />
            </div>
          )}
          <span className="muted" style={{ marginLeft: 'auto', fontSize: 11.5 }}>
            Showing {filteredExpenses.length} transactions (₹{fmt(totalFiltered, 0)})
          </span>
        </div>
      )}

      {/* Top Row: Spend Summary Hero Card + Top Categories */}
      <div className="grid" style={{ gridTemplateColumns: '1.35fr 1.1fr', marginBottom: 14 }}>
        <div className="card" style={{ background: 'radial-gradient(80% 120% at 85% 10%, color-mix(in oklab, var(--accent-2) 80%, #fff) 0%, transparent 55%), linear-gradient(150deg, var(--accent-2), var(--accent) 60%, color-mix(in oklab, var(--accent) 80%, #000))', color: '#fff', border: 0, padding: 22, minHeight: 255, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 24px 50px -24px var(--accent)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ background: 'rgba(255,255,255,.18)', padding: '5px 11px', borderRadius: 99, fontSize: 11.5, display: 'flex', gap: 6, alignItems: 'center' }}>
              <I.wallet size={12} />{periodLabel}
            </span>
            <span style={{ fontSize: 11.5, opacity: .9 }}>{filteredExpenses.length} Transactions</span>
          </div>

          <div style={{ margin: '22px 0 12px' }}>
            <div style={{ fontSize: 12, opacity: .85, marginBottom: 4 }}>Total Spend in Selected Period</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
              <span style={{ fontSize: 46, fontWeight: 700, letterSpacing: '-.04em' }}>
                <CountUp value={totalFiltered} prefix="₹" decimals={0} />
              </span>
              <span style={{ fontSize: 13, opacity: .9 }}>INR</span>
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, opacity: .9, marginBottom: 6 }}>
              <span>Highest Category: <b>{topCat.name}</b> (₹{fmt(topCat.sum, 0)})</span>
              <span className="num">All-Time Total: ₹{fmt(allTimeTotal, 0)}</span>
            </div>
            <div style={{ width: '100%', height: 6, background: 'rgba(255,255,255,.28)', borderRadius: 99, overflow: 'hidden' }}>
              <div style={{ width: `${Math.min(100, (totalFiltered / Math.max(1, allTimeTotal)) * 100)}%`, height: '100%', background: '#fff', borderRadius: 99, transition: 'width .6s' }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 16 }}>
              <button className="btn btn-white" onClick={() => setShowSpendModal(true)}>
                <I.plus size={14} />Add New Spend
              </button>
              <span style={{ fontSize: 11.5, opacity: .9 }}>
                Avg ₹{fmt(totalFiltered / Math.max(1, filteredExpenses.length), 0)} per spend
              </span>
            </div>
          </div>
        </div>

        {/* Replaced Tier Benefits with Top Spend Categories */}
        <Card title="Top Spend Categories" sub="Categories where the highest amount is spent">
          {rankedCategories.length === 0 ? (
            <div className="muted" style={{ padding: '30px 0', textAlign: 'center', fontSize: 12 }}>No spend recorded in this period.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 4 }}>
              {rankedCategories.map(cat => {
                const pct = ((cat.sum / Math.max(1, totalFiltered)) * 100).toFixed(1);
                return (
                  <div key={cat.name} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 550 }}>
                        <i style={{ width: 8, height: 8, borderRadius: 9, background: cat.c }} />
                        {cat.name} <span className="muted" style={{ fontSize: 10.5, fontWeight: 400 }}>({cat.count} txns)</span>
                      </span>
                      <span className="num" style={{ fontWeight: 600 }}>
                        ₹{fmt(cat.sum, 0)} <span className="muted" style={{ fontSize: 10.5, fontWeight: 400 }}>({pct}%)</span>
                      </span>
                    </div>
                    <div className="progress" style={{ height: 5 }}>
                      <i style={{ width: `${pct}%`, background: cat.c }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      {/* Bottom Row: Active Subscriptions (Auto-Pay) + All-Time Spend History */}
      <div className="grid" style={{ gridTemplateColumns: '1.25fr 1.2fr', marginBottom: 14, alignItems: 'start' }}>
        <Card
          title="Active Subscriptions (Auto-Pay)"
          sub="Manage your recurring subscription plans and auto-pay status"
          right={
            <button className="btn btn-sm btn-accent" onClick={() => setShowSubModal(true)}>
              <I.plus size={13} />Add Subscription
            </button>
          }
        >
          {subs.length === 0 ? (
            <div className="muted" style={{ padding: '28px 0', textAlign: 'center', fontSize: 12 }}>
              No active subscriptions. Click <b>+ Add Subscription</b> to add a plan.
            </div>
          ) : (
            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 10 }}>
              {subs.map(s => {
                const Ico = I[s.icon] || I.star;
                return (
                  <div key={s.id} className="sub" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8, border: s.autoPay ? '1px solid color-mix(in oklab, var(--accent) 45%, transparent)' : '1px solid var(--line)', background: s.autoPay ? 'color-mix(in oklab, var(--accent) 7%, var(--card))' : 'var(--card-2)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ width: 28, height: 28, borderRadius: 8, background: s.autoPay ? 'var(--accent-soft)' : 'var(--card)', color: s.autoPay ? 'var(--accent)' : 'var(--muted)', display: 'grid', placeItems: 'center' }}>
                        <Ico size={13} />
                      </span>
                      <span className="badge" style={{ background: s.autoPay ? '#16a34a22' : 'var(--card-3)', color: s.autoPay ? '#16a34a' : 'var(--muted)', fontSize: 10 }}>
                        {s.autoPay ? 'Auto-Pay ON' : 'Auto-Pay Paused'}
                      </span>
                    </div>
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 600 }}>{s.name}</div>
                      <div className="num" style={{ fontSize: 16, fontWeight: 700, color: 'var(--accent)', marginTop: 2 }}>
                        ₹{fmt(s.price, 0)} <span className="muted" style={{ fontSize: 11, fontWeight: 400 }}>/ {s.cycle}</span>
                      </div>
                    </div>
                    <div className="muted" style={{ fontSize: 11 }}>Next renewal: {s.nextDate}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4, paddingTop: 8, borderTop: '1px solid var(--line)' }}>
                      <button type="button" className="btn btn-sm btn-ghost" style={{ height: 24, fontSize: 11, padding: '0 8px' }} onClick={() => toggleSubAutoPay(s.id)}>
                        {s.autoPay ? 'Pause Auto-Pay' : 'Enable Auto-Pay'}
                      </button>
                      <button type="button" className="btn btn-sm btn-ghost" style={{ height: 24, fontSize: 11, padding: '0 8px', color: 'var(--red)' }} onClick={() => removeSub(s.id)}>
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Replaced Points History with All-Time Spend History */}
        <Card
          title="All-Time Spend History"
          sub={`${historyList.length} transactions shown · Total ₹${fmt(totalFiltered, 0)}`}
          right={
            <label className="pill" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '0 10px', height: 28, boxShadow: 'none' }}>
              <I.search size={12} />
              <input value={searchQ} onChange={e => setSearchQ(e.target.value)} placeholder="Search spend..." style={{ border: 0, outline: 0, background: 'none', fontSize: 11.5, width: 105 }} />
            </label>
          }
        >
          <div style={{ maxHeight: 310, overflowY: 'auto', paddingRight: 4 }}>
            {historyList.map((exp, i) => {
              const cColor = SPEND_CAT_COLORS[exp.cat] || 'var(--accent)';
              return (
                <div key={exp.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderTop: i ? '1px solid var(--line)' : 0 }}>
                  <span style={{ width: 26, height: 26, borderRadius: 8, background: `color-mix(in oklab, ${cColor} 16%, transparent)`, color: cColor, display: 'grid', placeItems: 'center', flex: 'none' }}>
                    <I.wallet size={12} />
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 550, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{exp.desc}</div>
                    <div className="muted" style={{ fontSize: 10.5 }}>{exp.cat} · {exp.date}</div>
                  </div>
                  <span className="num" style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text)' }}>
                    ₹{fmt(exp.amount, 0)}
                  </span>
                  <button className="ibtn" title="Delete spend" style={{ width: 22, height: 22, color: 'var(--muted)' }} onClick={() => handleDeleteSpend(exp.id)}>
                    <I.x size={12} />
                  </button>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Add New Spend Modal */}
      {showSpendModal && (
        <div className="modal-bg" onClick={() => setShowSpendModal(false)}>
          <form className="modal" onClick={e => e.stopPropagation()} onSubmit={handleAddSpend}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ margin: 0, fontSize: 17 }}>Add New Spend</h3>
              <button type="button" className="ibtn" onClick={() => setShowSpendModal(false)}><I.x size={15} /></button>
            </div>
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--muted)', display: 'block', marginBottom: 4 }}>Expense Description</label>
              <input autoFocus className="field" placeholder="e.g. Snacks, Petrol, Movie, Dosa..." value={spDesc} onChange={e => setSpDesc(e.target.value)} required />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--muted)', display: 'block', marginBottom: 4 }}>Amount (₹ INR)</label>
                <input type="number" step="any" className="field" placeholder="e.g. 150" value={spAmt} onChange={e => setSpAmt(e.target.value)} required />
              </div>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--muted)', display: 'block', marginBottom: 4 }}>Date</label>
                <input type="date" className="field" value={spDate} onChange={e => setSpDate(e.target.value)} required />
              </div>
            </div>
            <div style={{ marginBottom: 18 }}>
              <label style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--muted)', display: 'block', marginBottom: 4 }}>Spend Category</label>
              <select value={spCat} onChange={e => setSpCat(e.target.value)} style={{ width: '100%', height: 38, borderRadius: 8, border: '1px solid var(--line)', background: 'var(--card-2)', padding: '0 8px', color: 'var(--text)', fontSize: 12 }}>
                {Object.keys(SPEND_CAT_COLORS).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn btn-ghost" onClick={() => setShowSpendModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-accent"><I.plus size={14} />Save Spend</button>
            </div>
          </form>
        </div>
      )}

      {/* Add Subscription Modal */}
      {showSubModal && (
        <div className="modal-bg" onClick={() => setShowSubModal(false)}>
          <form className="modal" onClick={e => e.stopPropagation()} onSubmit={handleAddSub}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ margin: 0, fontSize: 17 }}>Add Auto-Pay Subscription</h3>
              <button type="button" className="ibtn" onClick={() => setShowSubModal(false)}><I.x size={15} /></button>
            </div>
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--muted)', display: 'block', marginBottom: 4 }}>Subscription Service Name</label>
              <input autoFocus className="field" placeholder="e.g. Apple Music, Netflix, Spotify, iCloud..." value={subName} onChange={e => setSubName(e.target.value)} required />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--muted)', display: 'block', marginBottom: 4 }}>Amount (₹ INR)</label>
                <input type="number" step="any" className="field" placeholder="e.g. 149" value={subPrice} onChange={e => setSubPrice(e.target.value)} required />
              </div>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--muted)', display: 'block', marginBottom: 4 }}>Billing Cycle</label>
                <select value={subCycle} onChange={e => setSubCycle(e.target.value)} style={{ width: '100%', height: 38, borderRadius: 8, border: '1px solid var(--line)', background: 'var(--card-2)', padding: '0 8px', color: 'var(--text)', fontSize: 12 }}>
                  <option value="Monthly">Monthly</option>
                  <option value="Quarterly">Quarterly</option>
                  <option value="Yearly">Yearly</option>
                </select>
              </div>
            </div>
            <div style={{ marginBottom: 18 }}>
              <label style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--muted)', display: 'block', marginBottom: 4 }}>Next Auto-Pay Date</label>
              <input type="date" className="field" value={subNext} onChange={e => setSubNext(e.target.value)} required />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn btn-ghost" onClick={() => setShowSubModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-accent"><I.plus size={14} />Add Subscription</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

Object.assign(window, { ManagePage, ProgramPage });
