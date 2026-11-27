/* ============================================================
   SchedPath 序途 — 简洁版 A4 行程单
   模板背景 + TO + 日期 + 时间 + 安排
   ============================================================ */

const SPDoc = (() => {
  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;')
    .replace(/\n/g, '<br>');

  const MARK = `<svg class="mark" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
    <path d="M5 24c0-8.5 6.5-8.5 11-8.5S27 15.5 27 7"/>
    <circle cx="5" cy="24" r="2.8" fill="currentColor" stroke="none"/>
    <circle cx="27" cy="7" r="2.8" fill="currentColor" stroke="none"/>
    <circle cx="16" cy="15.5" r="1.6" fill="currentColor" stroke="none" opacity=".55"/>
  </svg>`;

  function weekday(iso, lang) {
    const w = SPDate.dow(iso);
    return lang === 'en'
      ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][w]
      : ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][w];
  }

  function setup(state) {
    const lang = state.meta.lang === 'en' ? 'en' : 'zh';
    const t = SPT(lang);
    const tpl = SPTemplate(state.meta.template);
    const city = SPStore.cityOf(state);
    const L = (v) => SPL(v, lang);
    const cityName = lang === 'en' ? (city.en || city.zh || '') : (city.zh || city.en || '');
    const title = L(state.meta.title) || L(state.meta.meeting) ||
      (cityName ? (lang === 'zh' ? `${cityName}行程` : `${cityName} Itinerary`) : (lang === 'zh' ? '商务行程' : 'Business Itinerary'));
    const client = state.meta.client || '';
    const range = SPDate.range(state.start, state.end, lang);
    const itemsCount = state.days.reduce((n, d) => n + d.items.length, 0);
    return { state, lang, t, tpl, city, cityName, title, client, range, itemsCount, L };
  }

  function fullHead(c) {
    return `<header class="doc-head full">
      <div class="dh-top">
        <span class="dh-brand">${MARK}<b>SCHEDPATH</b><i>序途</i></span>
        <span class="dh-kind">${esc(c.t.docType)} <em>/</em> ${c.lang === 'zh' ? 'ITINERARY' : '行程单'}</span>
      </div>
      <div class="dh-main">
        <h1 class="dh-title">${esc(c.title)}</h1>
        <div class="dh-meta">${c.cityName ? `<span>${esc(c.cityName)}</span><i>·</i>` : ''}<span>${esc(c.range)}</span></div>
        <div class="dh-to"><span>TO:</span><b>${c.client ? esc(c.client) : '—'}</b></div>
      </div>
    </header>`;
  }

  function miniHead(c) {
    return `<header class="doc-head mini">
      <span class="dh-brand">${MARK}<b>SCHEDPATH</b><i>序途</i></span>
      <span class="dh-mini-title">${esc(c.title)}</span>
      <span class="dh-mini-to">TO: ${c.client ? esc(c.client) : '—'}</span>
    </header>`;
  }

  function dateLabel(c, iso) {
    if (c.lang === 'zh') {
      const date = c.tpl.id === 'oriental' ? SPDate.cn(iso) : SPDate.fmt(iso, 'zh');
      return `${date} · ${weekday(iso, 'zh')}`;
    }
    return `${weekday(iso, 'en')} · ${SPDate.fmt(iso, 'en')}`;
  }

  function entryHTML(c, it) {
    const start = it.time || '';
    const end = it.end || '';
    const time = start || end;
    const timeText = time
      ? (start && end ? `${esc(start)}<i>–</i>${esc(end)}` : esc(time))
      : '—';
    const title = c.L(it.title);
    const place = c.L(it.place);
    const note = c.L(it.note);
    const meta = [place, it.ref || ''].filter(Boolean).join(' · ');
    return `<div class="entry">
      <div class="e-time">${timeText}</div>
      <div class="e-main">
        <div class="e-title">${esc(title) || '—'}</div>
        ${meta ? `<div class="e-meta">${esc(meta)}</div>` : ''}
        ${note ? `<div class="e-note">${esc(note)}</div>` : ''}
      </div>
    </div>`;
  }

  function dayBlock(c, day, cont, items) {
    const list = items || day.items;
    const el = document.createElement('div');
    el.className = 'day-block' + (cont ? ' is-cont' : '');
    el.__day = day;
    el.innerHTML = `<div class="day-head">
        <span class="day-date">${esc(dateLabel(c, day.date))}</span>
        ${cont ? `<span class="day-cont">${esc(c.t.continued)}</span>` : ''}
      </div>
      <div class="day-entries"></div>`;
    const wrap = el.querySelector('.day-entries');
    wrap.innerHTML = list.length
      ? list.map(it => entryHTML(c, it)).join('')
      : `<div class="day-empty">—</div>`;
    return el;
  }

  function makeSheet(c, first) {
    const sheet = document.createElement('section');
    sheet.className = `sheet tpl-${c.tpl.id}`;
    sheet.style.setProperty('--acc', c.state.meta.accent);
    sheet.innerHTML = `
      ${first ? fullHead(c) : miniHead(c)}
      <div class="doc-body"></div>
      <footer class="doc-foot">
        <span class="df-brand">SCHEDPATH · 序途</span>
        <span class="df-client">${c.client ? 'TO: ' + esc(c.client) : ''}</span>
        <span class="pg-no"></span>
      </footer>`;
    return sheet;
  }

  function fits(body) { return body.scrollHeight <= body.clientHeight + 2; }

  function render(state, mount) {
    const c = setup(state);
    const stage = document.createElement('div');
    stage.className = 'doc-stage';
    document.body.appendChild(stage);
    const pages = [];
    let body = null;

    function newPage(first) {
      const sheet = makeSheet(c, first);
      stage.appendChild(sheet);
      pages.push(sheet);
      body = sheet.querySelector('.doc-body');
    }

    function maxFittingPrefix(day, cont, items) {
      for (let n = items.length - 1; n >= 1; n--) {
        const b = dayBlock(c, day, cont, items.slice(0, n));
        body.appendChild(b);
        const ok = fits(body);
        body.removeChild(b);
        if (ok) return n;
      }
      return 0;
    }

    newPage(true);

    const daysWithItems = state.days.filter(d => d.items.length);
    if (!daysWithItems.length) {
      body.innerHTML = `<div class="doc-empty">${esc(c.lang === 'zh' ? '还没有行程安排' : 'No entries yet')}</div>`;
    } else {
      const units = daysWithItems.map(d => ({ day: d, cont: false, items: d.items.slice() }));
      for (let i = 0; i < units.length; i++) {
        const u = units[i];
        let block = dayBlock(c, u.day, u.cont, u.items);
        body.appendChild(block);
        if (fits(body)) continue;
        body.removeChild(block);

        if (body.children.length) {
          newPage(false);
          i--;
          continue;
        }

        if (pages.length === 1) {
          newPage(false);
          i--;
          continue;
        }

        if (u.items.length > 1) {
          const n = maxFittingPrefix(u.day, u.cont, u.items);
          if (n > 0) {
            body.appendChild(dayBlock(c, u.day, u.cont, u.items.slice(0, n)));
            units.splice(i + 1, 0, { day: u.day, cont: true, items: u.items.slice(n) });
            newPage(false);
            continue;
          }
        }
        body.appendChild(dayBlock(c, u.day, u.cont, u.items));
      }
    }

    const total = pages.length;
    pages.forEach((sheet, i) => {
      const no = sheet.querySelector('.pg-no');
      if (no) no.textContent = `${String(i + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    });

    mount.innerHTML = '';
    while (stage.firstChild) mount.appendChild(stage.firstChild);
    stage.remove();
    return { pages: total, c };
  }

  function fillPrint(mount) {
    let root = document.getElementById('printRoot');
    if (!root) {
      root = document.createElement('div');
      root.id = 'printRoot';
      document.body.appendChild(root);
    }
    root.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'pages print-pages';
    mount.querySelectorAll('.sheet').forEach(s => wrap.appendChild(s.cloneNode(true)));
    root.appendChild(wrap);
    return root;
  }

  function print(mount) {
    fillPrint(mount);
    document.documentElement.classList.add('is-printing');
    const done = () => {
      document.documentElement.classList.remove('is-printing');
      window.removeEventListener('afterprint', done);
    };
    window.addEventListener('afterprint', done);
    setTimeout(() => { window.print(); }, 120);
  }

  return { render, print, fillPrint };
})();
