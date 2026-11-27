/* ============================================================
   SchedPath 序途 — 状态 / 持久化 / 分享编码 / 日期
   ============================================================ */

/* ---------- 本地化取值 ---------- */
function SPL(v, lang) {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'object') {
    if (lang === 'en') return v.en || v.zh || '';
    return v.zh || v.en || '';
  }
  return String(v);
}
function SPLang(city, key, lang) {
  const v = city && city[key];
  if (!v) return '—';
  return SPL(v, lang) || '—';
}

/* ---------- 日期 ---------- */
const SPDate = (() => {
  const WD_ZH = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const WD_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MON_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const CN_NUM = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

  function parse(iso) {
    if (!iso) return { y: 2026, m: 1, d: 1 };
    const p = String(iso).split('-').map(Number);
    return { y: p[0] || 2026, m: p[1] || 1, d: p[2] || 1 };
  }
  function pad(n) { return String(n).padStart(2, '0'); }
  function dow(iso) {
    const { y, m, d } = parse(iso);
    return new Date(y, m - 1, d).getDay();
  }
  function short(iso) {
    const { m, d } = parse(iso);
    return `${pad(m)}.${pad(d)}`;
  }
  function fmt(iso, lang, opts = {}) {
    const { y, m, d } = parse(iso);
    if (lang === 'en') {
      const s = `${MON_EN[m - 1]} ${d}`;
      return opts.year ? `${s}, ${y}` : s;
    }
    return `${opts.year ? y + '年' : ''}${m}月${d}日`;
  }
  function withDow(iso, lang) {
    const w = dow(iso);
    return lang === 'en' ? `${WD_EN[w]} · ${fmt(iso, lang)}` : `${fmt(iso, lang)} · ${WD_ZH[w]}`;
  }
  function range(start, end, lang) {
    const a = parse(start), b = parse(end);
    if (lang === 'en') {
      if (a.y !== b.y) return `${fmt(start, 'en', { year: 1 })} — ${fmt(end, 'en', { year: 1 })}`;
      if (a.m !== b.m) return `${MON_EN[a.m - 1]} ${a.d} — ${MON_EN[b.m - 1]} ${b.d}, ${b.y}`;
      if (a.d !== b.d) return `${MON_EN[a.m - 1]} ${a.d} — ${b.d}, ${b.y}`;
      return `${MON_EN[a.m - 1]} ${a.d}, ${b.y}`;
    }
    if (a.y !== b.y) return `${a.y}.${pad(a.m)}.${pad(a.d)} — ${b.y}.${pad(b.m)}.${pad(b.d)}`;
    if (a.m !== b.m) return `${a.y}.${pad(a.m)}.${pad(a.d)} — ${pad(b.m)}.${pad(b.d)}`;
    if (a.d !== b.d) return `${a.y}.${pad(a.m)}.${pad(a.d)} — ${pad(b.m)}.${pad(b.d)}`;
    return `${a.y}.${pad(a.m)}.${pad(a.d)}`;
  }
  function numCn(n, kind) {
    const digits = String(n).split('').map(x => CN_NUM[+x]);
    if (n <= 10) return n === 10 ? '十' : CN_NUM[n];
    if (n < 20) return '十' + CN_NUM[n - 10];
    if (n % 10 === 0) return CN_NUM[Math.floor(n / 10)] + '十';
    return CN_NUM[Math.floor(n / 10)] + '十' + CN_NUM[n % 10];
  }
  function cn(iso, withYear) {
    const { y, m, d } = parse(iso);
    const ys = String(y).split('').map(x => CN_NUM[+x]).join('');
    return `${withYear ? ys + '年 ' : ''}${numCn(m)}月${numCn(d)}日`;
  }
  function addDays(iso, n) {
    const { y, m, d } = parse(iso);
    const dt = new Date(y, m - 1, d + n);
    return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
  }
  function today() {
    const d = new Date();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }
  function daysBetween(start, end) {
    const a = parse(start), b = parse(end);
    const da = new Date(a.y, a.m - 1, a.d), db = new Date(b.y, b.m - 1, b.d);
    return Math.round((db - da) / 86400000);
  }
  function listDays(start, end) {
    const n = daysBetween(start, end);
    const out = [];
    if (n < 0) return [start];
    for (let i = 0; i <= Math.min(n, 60); i++) out.push(addDays(start, i));
    return out;
  }
  return { parse, short, fmt, withDow, range, cn, addDays, today, daysBetween, listDays, dow };
})();

/* ---------- 示例状态 ---------- */
function SPBlankState() {
  const start = SPDate.today();
  return {
    v: 1,
    meta: {
      setupDone: false,
      lang: 'zh',
      template: 'classic',
      accent: '#1E6B57',
      client: '',
      title: { zh: '', en: '' },
      meeting: { zh: '', en: '' },
      company: { zh: '', en: '' },
      travelers: { zh: '', en: '' },
      contact: { zh: '', en: '' },
      ref: '',
      notes: { zh: '', en: '' },
    },
    destination: '',
    customCity: { zh: '', en: '' },
    start,
    end: SPDate.addDays(start, 4),
    days: [],
    highlights: [],
    customPois: [],
  };
}

function SPDemoState() {
  const city = SPCity('singapore');
  const pick = ['sg-mbs', 'sg-crab'];
  const highlights = city.pois.filter(p => pick.includes(p.id));
  const B = (zh, en) => ({ zh, en });

  return {
    v: 1,
    meta: {
      setupDone: true,
      lang: 'zh',
      template: 'classic',
      accent: '#1E6B57',
      client: '',
      title: B('新加坡商务考察行程', 'Singapore Business Delegation Itinerary'),
      meeting: B('2026 亚太供应链峰会', 'APAC Supply Chain Summit 2026'),
      company: B('远洋科技股份有限公司', 'Oceanic Technology Ltd.'),
      travelers: B('张明、李思远、王琳', 'Zhang Ming, Li Siyuan, Wang Lin'),
      contact: B('王琳 · +86 138 0000 0000', 'Wang Lin · +86 138 0000 0000'),
      ref: 'SP-2026-1208',
      notes: B('请随身携带护照、会议胸卡与名片；新加坡室内冷气较强，建议携带薄外套。返程航班起飞前 3 小时抵达樟宜机场。',
        'Carry your passport, conference badge and business cards. Indoor air-conditioning is strong — bring a light jacket. Please arrive at Changi Airport 3 hours before departure.'),
    },
    destination: 'singapore',
    customCity: { zh: '', en: '' },
    start: '2026-12-08',
    end: '2026-12-12',
    days: [
      {
        id: 'd1', date: '2026-12-08', title: B('抵达与报到', 'Arrival & check-in'),
        items: [
          { id: 'i1', time: '07:30', type: 'flight', title: B('上海浦东 → 新加坡樟宜', 'Shanghai Pudong → Singapore Changi'), place: B('浦东机场 T2 · 樟宜机场 T3', 'Pudong T2 · Changi T3'), ref: 'SQ831', note: B('新加坡航空 SQ831 · 13:05 抵达', 'Singapore Airlines SQ831 · arrives 13:05') },
          { id: 'i2', time: '14:00', type: 'transfer', title: B('专车接机 · 送往酒店', 'Private transfer to hotel'), place: B('樟宜机场 T3 到达大厅', 'Changi T3 arrival hall'), ref: '', note: B('司机将在出口举牌等候，车牌尾号 8821', 'The driver will wait at the exit, plate ending 8821') },
          { id: 'i3', time: '15:30', type: 'hotel', title: B('入住滨海湾金沙', 'Check in at Marina Bay Sands'), place: B('10 Bayfront Ave · Tower 1', '10 Bayfront Ave · Tower 1'), ref: 'MBS-88214', note: B('预订确认号 MBS-88214 · 含双早', 'Confirmation MBS-88214 · breakfast included') },
          { id: 'i4', time: '18:30', type: 'meal', title: B('欢迎晚宴', 'Welcome dinner'), place: B('珍宝海鲜楼（河畔店）', 'Jumbo Seafood, Riverside'), ref: '', note: B('团队破冰 · 辣椒螃蟹与黑胡椒蟹', 'Team introductions · chilli & black pepper crab') },
        ],
      },
      {
        id: 'd2', date: '2026-12-09', title: B('峰会第一天', 'Summit day one'),
        items: [
          { id: 'i5', time: '08:30', type: 'transfer', title: B('酒店大堂集合', 'Meet in the hotel lobby'), place: B('Tower 1 大堂', 'Tower 1 lobby'), ref: '', note: B('步行 8 分钟至金沙会议中心', 'An 8-minute walk to Sands Expo') },
          { id: 'i6', time: '09:00', type: 'meeting', title: B('峰会开幕 · 主旨演讲', 'Opening keynote'), place: B('金沙会议中心 B1 · Hall A', 'Sands Expo B1 · Hall A'), ref: '', note: B('主讲：全球供应链研究院 Dr. Alan Reed', 'Speaker: Dr. Alan Reed, Global Supply Chain Institute') },
          { id: 'i7', time: '12:00', type: 'meal', title: B('商务自助午餐', 'Business buffet lunch'), place: B('会议中心 2F 宴会厅', 'Sands Expo 2F ballroom'), ref: '', note: B('凭胸卡入场', 'Entry with conference badge') },
          { id: 'i8', time: '13:30', type: 'meeting', title: B('分论坛：跨境物流与合规', 'Panel: Cross-border logistics & compliance'), place: B('Hall B · 3 号厅', 'Hall B · Room 3'), ref: '', note: B('15:00 茶歇 · 会后交换名片', 'Tea break at 15:00 · bring business cards') },
          { id: 'i9', time: '18:00', type: 'free', title: B('滨海湾花园散步', 'Evening at Gardens by the Bay'), place: B('Supertree Grove', 'Supertree Grove'), ref: '', note: B('19:45 免费灯光秀 Garden Rhapsody', 'Garden Rhapsody light show at 19:45') },
        ],
      },
      {
        id: 'd3', date: '2026-12-10', title: B('峰会第二天', 'Summit day two'),
        items: [
          { id: 'i10', time: '09:00', type: 'meeting', title: B('圆桌对话与一对一洽谈', 'Roundtable & 1:1 meetings'), place: B('金沙会议中心 4F · Meeting Room 401', 'Sands Expo 4F · Meeting Room 401'), ref: '', note: B('请提前 10 分钟到场，准备公司简介', 'Arrive 10 minutes early with your company deck') },
          { id: 'i11', time: '12:30', type: 'meal', title: B('海南鸡饭 · 本地风味', 'Hainanese chicken rice'), place: B('麦士威熟食中心 Maxwell Food Centre', 'Maxwell Food Centre'), ref: '', note: B('12:15 出发，步行约 12 分钟', 'Depart 12:15, roughly a 12-minute walk') },
          { id: 'i12', time: '14:30', type: 'visit', title: B('新加坡国立大学 创新中心', 'NUS Innovation Centre'), place: B('NUS Kent Ridge Campus', 'NUS Kent Ridge Campus'), ref: '', note: B('与 NUS Enterprise 团队交流', 'Meeting with the NUS Enterprise team') },
          { id: 'i13', time: '19:00', type: 'meal', title: B('团队晚餐', 'Team dinner'), place: B('滨海湾观景餐厅 Ce La Vi', 'Ce La Vi, Marina Bay'), ref: '', note: B('着装：商务休闲', 'Dress code: smart casual') },
        ],
      },
      {
        id: 'd4', date: '2026-12-11', title: B('城市探索', 'City exploration'),
        items: [
          { id: 'i14', time: '09:30', type: 'visit', title: B('牛车水与佛牙寺', 'Chinatown & Buddha Tooth Relic Temple'), place: B('288 South Bridge Rd', '288 South Bridge Rd'), ref: '', note: B('可安排 1 小时自由采购', 'Allow an hour for browsing the shops') },
          { id: 'i15', time: '12:00', type: 'meal', title: B('松发肉骨茶', 'Song Fa Bak Kut Teh'), place: B('11 New Bridge Rd', '11 New Bridge Rd'), ref: '', note: B('胡椒风味，配油条与时蔬', 'Peppery broth with dough sticks and greens') },
          { id: 'i16', time: '14:00', type: 'free', title: B('乌节路购物 / 酒店休整', 'Orchard Road or rest at the hotel'), place: B('Orchard Road', 'Orchard Road'), ref: '', note: B('18:00 前返回酒店', 'Back at the hotel by 18:00') },
          { id: 'i17', time: '20:00', type: 'note', title: B('整理会议纪要与返程材料', 'Prepare meeting notes & return documents'), place: B('酒店商务中心', 'Hotel business centre'), ref: '', note: B('打印登机牌与报销凭证', 'Print boarding passes and expense receipts') },
        ],
      },
      {
        id: 'd5', date: '2026-12-12', title: B('返程', 'Departure'),
        items: [
          { id: 'i18', time: '08:00', type: 'meal', title: B('酒店早餐', 'Breakfast at the hotel'), place: B('Tower 1 · Rise Restaurant', 'Tower 1 · Rise Restaurant'), ref: '', note: B('', '') },
          { id: 'i19', time: '09:30', type: 'transfer', title: B('退房 · 专车送往机场', 'Check out & transfer to the airport'), place: B('酒店大堂', 'Hotel lobby'), ref: '', note: B('行李寄存礼宾部，09:15 集合', 'Leave luggage with the concierge, meet at 09:15') },
          { id: 'i20', time: '12:10', type: 'flight', title: B('新加坡樟宜 → 上海浦东', 'Singapore Changi → Shanghai Pudong'), place: B('樟宜机场 T3', 'Changi T3'), ref: 'SQ836', note: B('新加坡航空 SQ836 · 17:30 抵达', 'Singapore Airlines SQ836 · arrives 17:30') },
        ],
      },
    ],
    highlights,
    customPois: [],
  };
}

/* ---------- Store ---------- */
const SPStore = (() => {
  const KEY = 'schedpath.state.v2.1';
  const MEMBER_KEY = 'schedpath.member.v1';
  const CODES = ['XUTU-360'];
  let state = null;
  let timer = null;
  let memberCache = null;
  const listeners = new Set();

  function uid(prefix = 'x') {
    return prefix + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
  }

  function B(v) {
    if (v == null) return { zh: '', en: '' };
    if (typeof v === 'string') return { zh: v, en: '' };
    return { zh: v.zh || '', en: v.en || '' };
  }
  function normalizeItem(it) {
    return {
      id: it.id || uid('i'),
      time: it.time || '',
      end: it.end || '',
      type: it.type || 'meeting',
      title: B(it.title),
      place: B(it.place),
      ref: it.ref || '',
      note: B(it.note),
    };
  }
  function normalizeDay(d) {
    return {
      id: d.id || uid('d'),
      date: d.date || '2026-01-01',
      title: B(d.title),
      items: (d.items || []).map(normalizeItem),
    };
  }
  function normalize(s) {
    const def = SPBlankState();
    if (!s || typeof s !== 'object') return def;
    const m = s.meta || {};
    const hasContent = !!(s.destination || (Array.isArray(s.days) && s.days.length) || m.client || (m.title && (m.title.zh || m.title.en)));
    const out = {
      v: 1,
      meta: {
        setupDone: m.setupDone === true ? true : (m.setupDone === false ? false : hasContent),
        lang: m.lang === 'en' ? 'en' : 'zh',
        template: SP_TEMPLATES.some(t => t.id === m.template) ? m.template : 'classic',
        accent: m.accent || '#1E6B57',
        client: m.client || '',
        title: B(m.title || def.meta.title),
        meeting: B(m.meeting || def.meta.meeting),
        company: B(m.company || def.meta.company),
        travelers: B(m.travelers || def.meta.travelers),
        contact: B(m.contact || def.meta.contact),
        ref: m.ref || '',
        notes: B(m.notes || def.meta.notes),
      },
      destination: s.destination || '',
      customCity: { zh: (s.customCity && s.customCity.zh) || '', en: (s.customCity && s.customCity.en) || '' },
      start: s.start || def.start,
      end: s.end || def.end,
      days: Array.isArray(s.days) ? s.days.map(normalizeDay) : [],
      highlights: [],
      customPois: Array.isArray(s.customPois) ? s.customPois : [],
    };
    out.highlights = featuredFor(out);
    return out;
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) state = normalize(JSON.parse(raw));
    } catch (e) { state = null; }
    if (!state) state = SPBlankState();
    return state;
  }
  function get() { return state || load(); }
  function set(next) {
    state = next;
    scheduleSave();
    listeners.forEach(fn => { try { fn(state); } catch (e) { } });
  }
  function scheduleSave() {
    clearTimeout(timer);
    timer = setTimeout(persist, 260);
  }
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { }
    const lbl = document.getElementById('saveState');
    if (lbl) {
      lbl.dataset.on = '1';
      setTimeout(() => { lbl.dataset.on = '0'; }, 900);
    }
  }
  function onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }
  function reset() { state = SPBlankState(); persist(); listeners.forEach(fn => fn(state)); }
  function cityOf(s) {
    const st = s || get();
    const c = SPCity(st.destination);
    if (c) return c;
    const cu = st.customCity || {};
    return {
      id: 'custom', zh: cu.zh || cu.en || '—', en: cu.en || cu.zh || '—',
      country: { zh: '', en: '' },
      tz: '—', currency: { zh: '—', en: '—' }, plug: { zh: '—', en: '—' },
      emergency: '—', language: { zh: '—', en: '—' }, climate: { zh: '—', en: '—' },
      airport: { zh: '—', en: '—' }, pois: [],
    };
  }

  function matchCity(st) {
    const src = st || get();
    const direct = SPCity(src.destination);
    if (direct) return direct;
    if (src.destination !== 'custom') return null;
    const zh = ((src.customCity && src.customCity.zh) || '').trim().toLowerCase();
    const en = ((src.customCity && src.customCity.en) || '').trim().toLowerCase();
    if (!zh && !en) return null;
    return SP_CITIES.find(c => {
      const cz = c.zh.toLowerCase();
      const ce = c.en.toLowerCase();
      return (zh && (cz === zh || cz.includes(zh) || zh.includes(cz))) ||
        (en && (ce === en || ce.includes(en) || en.includes(ce)));
    }) || null;
  }

  function featuredFor(st) {
    const city = matchCity(st);
    if (!city) return [];
    const landmark = city.pois.find(p => p.cat === 'landmark') || city.pois[0];
    const food = city.pois.find(p => p.cat === 'food');
    const out = [landmark, food].filter(Boolean);
    for (const p of city.pois) {
      if (out.length >= 2) break;
      if (!out.some(x => x.id === p.id)) out.push(p);
    }
    return out.slice(0, 2);
  }

  /* --- 会员（原型：本地模拟） --- */
  function isMember() {
    if (memberCache !== null) return memberCache;
    try { return localStorage.getItem(MEMBER_KEY) === '1'; } catch (e) { return false; }
  }
  function activate(code) {
    const c = String(code || '').trim().toUpperCase();
    if (CODES.includes(c)) {
      memberCache = true;
      try { localStorage.setItem(MEMBER_KEY, '1'); } catch (e) { }
      return true;
    }
    return false;
  }
  function deactivate() {
    memberCache = false;
    try { localStorage.removeItem(MEMBER_KEY); } catch (e) { }
  }

  /* --- 分享编码 --- */
  function b64url(bytes) {
    let s = '';
    for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function unb64url(str) {
    const s = str.replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(s + '==='.slice((s.length + 3) % 4));
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  async function gzip(bytes) {
    if (typeof CompressionStream === 'undefined') return null;
    const cs = new CompressionStream('gzip');
    const w = cs.writable.getWriter();
    w.write(bytes); w.close();
    return new Uint8Array(await new Response(cs.readable).arrayBuffer());
  }
  async function gunzip(bytes) {
    if (typeof DecompressionStream === 'undefined') return null;
    const ds = new DecompressionStream('gzip');
    const w = ds.writable.getWriter();
    w.write(bytes); w.close();
    return new Uint8Array(await new Response(ds.readable).arrayBuffer());
  }
  async function encodeShare(st) {
    const city = cityOf(st);
    const payload = {
      v: 1,
      state: {
        meta: st.meta, destination: st.destination, customCity: st.customCity,
        start: st.start, end: st.end, days: st.days, highlights: st.highlights,
      },
      city: { id: city.id, zh: city.zh, en: city.en, tz: city.tz, currency: city.currency, plug: city.plug, emergency: city.emergency, language: city.language, climate: city.climate, airport: city.airport, country: city.country },
    };
    const json = JSON.stringify(payload);
    const bytes = new TextEncoder().encode(json);
    const z = await gzip(bytes);
    if (z) return 'z' + b64url(z);
    return 'u' + b64url(bytes);
  }
  async function decodeShare(code) {
    if (!code) throw new Error('empty');
    const kind = code[0];
    const body = code.slice(1);
    const bytes = unb64url(body);
    let raw = bytes;
    if (kind === 'z') {
      raw = await gunzip(bytes);
      if (!raw) throw new Error('no gunzip');
    }
    const json = new TextDecoder().decode(raw);
    const payload = JSON.parse(json);
    if (!payload || !payload.state) throw new Error('bad payload');
    const st = normalize(payload.state);
    if (payload.city && payload.city.id === 'custom') {
      st.customCity = { zh: payload.city.zh, en: payload.city.en };
    }
    return { state: st, city: payload.city };
  }

  function exportJSON(st) {
    const s = st || get();
    const blob = new Blob([JSON.stringify({ app: 'SchedPath', v: 1, state: s }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `schedpath-${s.meta.ref || 'itinerary'}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  return { load, get, set, reset, onChange, cityOf, matchCity, featuredFor, isMember, activate, deactivate, encodeShare, decodeShare, exportJSON, normalize, uid, B };
})();
