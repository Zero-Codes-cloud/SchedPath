/* ============================================================
   SchedPath 序途 — 编辑器 / 预览 / 导出 / 分享
   ============================================================ */

(() => {
  if (window.SP_PAGE_MODE === 'deck') return;
  let state = null;
  let docTimer = null;
  let lastDoc = null;
  let zoom = 1;
  let currentShareUrl = '';
  let currentShareCode = '';
  let setupLang = 'zh';
  let escBound = false;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const editorEl = $('#editor');
  const pagesEl = $('#pages');
  const pagesWrap = $('#pagesWrap');
  const previewScroll = $('#previewScroll');
  const modalRoot = $('#modalRoot');
  const toastRoot = $('#toastRoot');

  const PALETTE_LABEL = {
    dusk: { zh: '暮色', en: 'Dusk' }, jade: { zh: '青玉', en: 'Jade' }, sand: { zh: '沙丘', en: 'Sand' },
    ink: { zh: '墨夜', en: 'Ink' }, rose: { zh: '玫瑰', en: 'Rose' }, amber: { zh: '琥珀', en: 'Amber' },
    sea: { zh: '海雾', en: 'Sea' }, plum: { zh: '暮紫', en: 'Plum' }, brick: { zh: '砖红', en: 'Brick' },
  };

  const lang = () => state.meta.lang;
  const t = () => SPT(lang());
  const esc = (v) => String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  /* ================= 初始化 ================= */
  function init() {
    state = SPStore.load();
    hydrateIcons();
    applyChrome();
    renderEditor();
    renderDoc(true);
    bind();
    if (!state.meta.setupDone) setTimeout(() => openSetup(true), 60);
    window.addEventListener('resize', () => { clearTimeout(init._rz); init._rz = setTimeout(fitPages, 120); });
    window.addEventListener('beforeprint', () => {
      if (pagesEl && pagesEl.querySelector('.sheet')) SPDoc.fillPrint(pagesEl);
    });
  }

  function hydrateIcons(root = document) {
    $$('[data-ico]', root).forEach(el => {
      el.innerHTML = SPIcon(el.dataset.ico);
    });
  }

  function applyChrome() {
    document.documentElement.lang = lang() === 'en' ? 'en' : 'zh-CN';
    $$('[data-t]').forEach(el => { el.textContent = t()[el.dataset.t] || el.dataset.t; });
    $$('.lang-switch [data-lang]').forEach(b => b.classList.toggle('is-on', b.dataset.lang === lang()));
    const member = SPStore.isMember();
    const ml = $('.member-label');
    if (ml) ml.textContent = member ? t().member : t().free;
    const mb = $('#memberBtn');
    if (mb) mb.classList.toggle('is-member', member);
    const tag = $('.logo-tag');
    if (tag) tag.textContent = t().tagline;
    $('#saveState').textContent = t().save;
    document.title = lang() === 'zh'
      ? 'SchedPath 序途 · 商务会务行程单生成器'
      : 'SchedPath · Business itinerary builder';
    if (lastDoc) $('#pageCount').textContent = `${lastDoc.pages} ${lang() === 'zh' ? '页' : 'pages'}`;
  }

  /* ================= 编辑器 ================= */
  function bv(field) { return SPL(state.meta[field], lang()); }
  function metaBind(field) { return `meta.${field}.${lang()}`; }

  function field(label, inner, cls = '') {
    return `<label class="fld ${cls}"><span class="fld-l">${esc(label)}</span>${inner}</label>`;
  }
  function input(bind, val, ph = '', type = 'text', cls = '') {
    return `<input class="ipt ${cls}" type="${type}" data-bind="${bind}" value="${esc(val)}" placeholder="${esc(ph)}">`;
  }
  function textarea(bind, val, ph = '', rows = 2, cls = '') {
    return `<textarea class="ipt ${cls}" rows="${rows}" data-bind="${bind}" placeholder="${esc(ph)}">${esc(val)}</textarea>`;
  }

  function renderEditor() {
    const prevTop = editorEl.scrollTop;
    const mm = state.meta;
    const city = SPStore.cityOf(state);
    const isCustomCity = state.destination === 'custom';

    editorEl.innerHTML = `
      <div class="ed-head">
        <div>
          <h1>${esc(t().panelTitle)}</h1>
          <p>${esc(t().editingHint)}</p>
        </div>
        <span class="ed-badge">${state.days.length} ${t().days} · ${state.days.reduce((n, d) => n + d.items.length, 0)} ${t().items}</span>
      </div>

      <section class="ed-sec">
        <div class="ed-sec-head"><h2><b>01</b> ${esc(t().secBasic)}</h2><em>BASICS</em></div>

        ${field(t().docTitle, input(metaBind('title'), bv('title'), t().docTitlePh, 'text', 'lg'), 'full')}
        ${field(t().client, input('meta.client', state.meta.client, t().clientPh, 'text', 'lg'), 'full')}

        <div class="ed-grid">
          ${field(t().meeting, input(metaBind('meeting'), bv('meeting'), t().meetingPh))}
          ${field(t().company, input(metaBind('company'), bv('company'), t().companyPh))}
          ${field(t().travelers, input(metaBind('travelers'), bv('travelers'), t().travelersPh))}
          ${field(t().contact, input(metaBind('contact'), bv('contact'), t().contactPh))}
          ${field(t().ref, input('meta.ref', mm.ref, t().refPh))}
          ${field(t().destination, `
            <select class="ipt" data-bind="destination">
              ${SP_CITIES.map(c => `<option value="${c.id}" ${state.destination === c.id ? 'selected' : ''}>${esc(lang() === 'zh' ? c.zh : c.en)} · ${esc(lang() === 'zh' ? c.en : c.zh)}</option>`).join('')}
              <option value="custom" ${isCustomCity ? 'selected' : ''}>${esc(t().cityCustom)}</option>
            </select>`)}
          ${isCustomCity ? `
            ${field(t().cityNameZh, input('customCity.zh', state.customCity.zh, '例如：里斯本'))}
            ${field(t().cityNameEn, input('customCity.en', state.customCity.en, 'e.g. Lisbon'))}
          ` : ''}
          ${field(t().startDate, input('start', state.start, '', 'date'))}
          ${field(t().endDate, input('end', state.end, '', 'date'))}
        </div>

        ${field(t().notes, textarea(metaBind('notes'), bv('notes'), t().notesPh, 3), 'full')}
        <p class="pdf-scope">${SPIcon('file')}${esc(t().pdfScopeHint)}</p>

        <div class="ed-hintline">
          <span>${SPIcon('globe')} ${lang() === 'zh' ? '当前语言：中文 · 切换 EN 可填写英文版本' : 'Language: English · switch to 中文 to add Chinese'}</span>
          <span class="muted">${esc(lang() === 'zh' ? city.zh : city.en)} · ${esc(city.tz)}</span>
        </div>
      </section>

      <section class="ed-sec">
        <div class="ed-sec-head">
          <h2><b>02</b> ${esc(t().secContent)}</h2>
          <em>${state.days.length} ${esc(t().days)}</em>
        </div>
        <div class="sec-toolbar">
          <button class="btn btn-sm" data-act="add-day" type="button">${SPIcon('plus')}${esc(t().addDay)}</button>
          <button class="btn btn-sm btn-ghost" data-act="auto-days" type="button">${SPIcon('calendar')}${esc(t().autoDays)}</button>
          <span class="toolbar-hint">${esc(t().editingHint)}</span>
        </div>
        <div class="day-list" id="dayList">
          ${state.days.length ? state.days.map((d, i) => dayEditorHTML(d, i)).join('') : `<p class="empty">${esc(t().noDays)}</p>`}
        </div>
      </section>

      <section class="ed-sec" id="hlSection">
        <div class="ed-sec-head"><h2><b>03</b> ${esc(t().secHighlights)}</h2><em>${state.highlights.length} ${esc(t().highlightUnit)}</em></div>
        <p class="sec-sub">${esc(t().maxPoiHint)} · ${esc(t().hlDeckHint)}</p>
        ${!isCustomCity ? `
          <div class="hl-picker">
            ${(city.pois || []).map(poi => poiPickerHTML(poi)).join('')}
          </div>` : `<p class="empty">${esc(t().noPoi)}</p>`}
        ${state.customPois.length ? `
          <div class="hl-picker custom">
            ${state.customPois.map(poi => poiPickerHTML(poi, true)).join('')}
          </div>` : ''}
        <details class="custom-form">
          <summary>${SPIcon('plus')}${esc(t().addCustomPoi)}</summary>
          <div class="ed-grid">
            ${field(t().poiNameZh, input('', '', '例如：贝伦塔', 'text', 'js-poi-zh'))}
            ${field(t().poiNameEn, input('', '', 'e.g. Belém Tower', 'text', 'js-poi-en'))}
            ${field(t().poiDesc + ' (中文)', input('', '', '', 'text', 'js-poi-desc-zh'), 'full')}
            ${field(t().poiDesc + ' (EN)', input('', '', '', 'text', 'js-poi-desc-en'), 'full')}
            ${field(t().poiCat, `<select class="ipt js-poi-cat">${SP_CATS.map(c => `<option value="${c.id}">${esc(lang() === 'zh' ? c.zh : c.en)}</option>`).join('')}</select>`)}
            ${field(t().poiMotif, `<select class="ipt js-poi-motif">${SP_ART.motifs.map(m => `<option value="${m.id}">${esc(lang() === 'zh' ? m.zh : m.en)}</option>`).join('')}</select>`)}
            ${field(lang() === 'zh' ? '配色' : 'Palette', `<select class="ipt js-poi-pal">${SP_ART.palettes().map(p => `<option value="${p}">${esc(PALETTE_LABEL[p] ? (lang() === 'zh' ? PALETTE_LABEL[p].zh : PALETTE_LABEL[p].en) : p)}</option>`).join('')}</select>`)}
          </div>
          <button class="btn btn-sm btn-primary" data-act="add-custom-poi" type="button">${SPIcon('plus')}${esc(t().add)}</button>
        </details>
      </section>

      <section class="ed-sec">
        <div class="ed-sec-head"><h2><b>04</b> ${esc(t().secStyle)}</h2><em>STYLE</em></div>
        <div class="tpl-gallery">
          ${SP_TEMPLATES.map(tp => `
            <button class="tpl-card ${state.meta.template === tp.id ? 'is-on' : ''}" data-act="tpl" data-id="${tp.id}" type="button">
              <span class="tpl-thumb" data-tpl="${tp.id}" style="--m-bg:${tp.bg};--m-ink:${tp.ink};--m-acc:${tp.accent}">
                <i class="m-a"></i><i class="m-b"></i><i class="m-c"></i><i class="m-d"></i>
              </span>
              <span class="tpl-name">${esc(lang() === 'zh' ? tp.zh : tp.en)}</span>
              <span class="tpl-note">${esc(t()[tp.note] || '')}</span>
            </button>`).join('')}
        </div>
        <div class="accent-row">
          <span class="fld-l">${esc(t().accent)}</span>
          <div class="swatches">
            ${SP_ACCENTS.map(a => `<button class="swatch ${state.meta.accent.toLowerCase() === a.hex.toLowerCase() ? 'is-on' : ''}" style="--sw:${a.hex}" data-act="accent" data-hex="${a.hex}" title="${esc(lang() === 'zh' ? a.zh : a.en)}" type="button"></button>`).join('')}
          </div>
        </div>
      </section>

      <section class="ed-sec ed-foot">
        <div class="ed-sec-head"><h2>${esc(t().dataExportTitle)}</h2><em>DATA</em></div>
        <div class="foot-actions">
          <button class="btn btn-sm btn-ghost" data-act="export" type="button">${SPIcon('download')}${esc(t().export)}</button>
          <button class="btn btn-sm btn-ghost" data-act="import" type="button">${SPIcon('upload')}${esc(t().import)}</button>
          <button class="btn btn-sm btn-ghost" data-act="new" type="button">${SPIcon('plus')}${esc(t().newTrip)}</button>
        </div>
        <div class="foot-member">
          <div>
            <b>${SPStore.isMember() ? esc(t().member) : esc(t().free)}</b>
            <span>${esc(t().memberSubtitle)}</span>
          </div>
          <button class="btn btn-sm" data-act="member" type="button">${SPStore.isMember() ? esc(t().previewDeck) : esc(t().upgrade)}</button>
        </div>
        <p class="proto-note">${esc(t().protoNote)}</p>
      </section>
    `;
    hydrateIcons(editorEl);
    editorEl.scrollTop = prevTop;
  }

  function dayEditorHTML(d, i) {
    return `<div class="day-card" data-day="${d.id}">
      <div class="day-card-head">
        <span class="day-no">${String(i + 1).padStart(2, '0')}</span>
        <input class="ipt date" type="date" data-day-date="${d.id}" value="${esc(d.date)}">
        <input class="ipt day-title" data-day-title="${d.id}" value="${esc(SPL(d.title, lang()))}" placeholder="${esc(t().dayTitlePh)}">
        <div class="mini-tools">
          <button class="icon-btn sm" data-act="day-up" data-id="${d.id}" title="${esc(t().up)}" type="button">${SPIcon('up')}</button>
          <button class="icon-btn sm" data-act="day-down" data-id="${d.id}" title="${esc(t().down)}" type="button">${SPIcon('down')}</button>
          <button class="icon-btn sm danger" data-act="day-del" data-id="${d.id}" title="${esc(t().delete)}" type="button">${SPIcon('trash')}</button>
        </div>
      </div>
      <div class="item-list">
        ${d.items.length ? d.items.map(it => itemEditorHTML(it)).join('') : `<p class="empty sm">${esc(t().noItems)}</p>`}
      </div>
      <button class="add-item" data-act="add-item" data-id="${d.id}" type="button">${SPIcon('plus')}${esc(t().addItem)}</button>
    </div>`;
  }

  function itemEditorHTML(it) {
    return `<div class="item-card" data-item="${it.id}">
      <div class="item-head">
        <input class="ipt time" data-item-id="${it.id}" data-field="time" value="${esc(it.time)}" placeholder="09:00">
        <span class="time-dash">–</span>
        <input class="ipt time" data-item-id="${it.id}" data-field="end" value="${esc(it.end || '')}" placeholder="${esc(t().endPh)}">
        <select class="ipt type" data-item-id="${it.id}" data-field="type">
          ${SP_TYPES.map(tp => `<option value="${tp.id}" ${it.type === tp.id ? 'selected' : ''}>${esc(lang() === 'zh' ? tp.zh : tp.en)}</option>`).join('')}
        </select>
        <div class="mini-tools">
          <button class="icon-btn sm" data-act="item-up" data-id="${it.id}" title="${esc(t().up)}" type="button">${SPIcon('up')}</button>
          <button class="icon-btn sm" data-act="item-down" data-id="${it.id}" title="${esc(t().down)}" type="button">${SPIcon('down')}</button>
          <button class="icon-btn sm danger" data-act="item-del" data-id="${it.id}" title="${esc(t().delete)}" type="button">${SPIcon('trash')}</button>
        </div>
      </div>
      <input class="ipt title" data-item-id="${it.id}" data-field="title" value="${esc(SPL(it.title, lang()))}" placeholder="${esc(t().itemNamePh)}">
      <div class="item-sub">
        <input class="ipt" data-item-id="${it.id}" data-field="place" value="${esc(SPL(it.place, lang()))}" placeholder="${esc(t().itemPlacePh)}">
        <input class="ipt ref" data-item-id="${it.id}" data-field="ref" value="${esc(it.ref || '')}" placeholder="${esc(t().itemRefPh)}">
      </div>
      <textarea class="ipt note" rows="2" data-item-id="${it.id}" data-field="note" placeholder="${esc(t().itemNotePh)}">${esc(SPL(it.note, lang()))}</textarea>
    </div>`;
  }

  function poiPickerHTML(poi, isCustom = false) {
    const on = state.highlights.some(h => h.id === poi.id);
    return `<button class="poi-card ${on ? 'is-on' : ''}" data-act="poi-toggle" data-id="${poi.id}" type="button">
      <span class="poi-art">${SP_ART.poster(poi.motif || 'skyline', poi.palette || 'dusk')}</span>
      <span class="poi-meta">
        <b>${esc(SPPoiText(poi, lang()))}</b>
        <span>${esc(SPCat(poi.cat)[lang() === 'zh' ? 'zh' : 'en'])}${isCustom ? ' · ' + esc(t().custom) : ''}</span>
      </span>
      <span class="poi-check">${SPIcon('check')}</span>
      ${isCustom ? `<span class="poi-del" data-act="del-custom-poi" data-id="${poi.id}" role="button" title="${esc(t().delete)}">${SPIcon('x')}</span>` : ''}
    </button>`;
  }

  /* ================= 文档预览 ================= */
  function scheduleDoc(immediate = false) {
    clearTimeout(docTimer);
    docTimer = setTimeout(renderDoc, immediate ? 0 : 260);
  }

  function renderDoc(first) {
    if (!state) return;
    const scroll = previewScroll.scrollTop;
    lastDoc = SPDoc.render(state, pagesEl);
    $('#pageCount').textContent = `${lastDoc.pages} ${lang() === 'zh' ? '页' : 'pages'}`;
    fitPages();
    if (!first) previewScroll.scrollTop = Math.min(scroll, previewScroll.scrollHeight);
  }

  function fitPages() {
    if (!pagesEl || !pagesWrap) return;
    const avail = Math.max(240, pagesWrap.clientWidth - 8);
    const natural = pagesEl.offsetWidth || 794;
    const base = avail / natural;
    const scale = Math.max(0.18, Math.min(1.6, base * zoom));
    pagesEl.style.transform = `scale(${scale})`;
    pagesWrap.style.height = `${pagesEl.offsetHeight * scale}px`;
    const lbl = $('#zoomLabel');
    if (lbl) lbl.textContent = `${Math.round(base * zoom * 100)}%`;
  }

  /* ================= 事件 ================= */
  function bind() {
    editorEl.addEventListener('input', onField);
    editorEl.addEventListener('change', onField);

    document.addEventListener('click', (e) => {
      const actEl = e.target.closest('[data-act]');
      if (!actEl) return;
      if (actEl.classList.contains('modal-backdrop') && e.target !== actEl) return;
      const act = actEl.dataset.act;
      if (act === 'poi-toggle' && e.target.closest('[data-act="del-custom-poi"]')) return;
      handleAct(act, actEl, e);
    });

    $('#importFile').addEventListener('change', onImportFile);
    modalRoot.addEventListener('change', (e) => {
      if (e.target.id === 'setupDest') updateSetupDest();
      if (e.target.id === 'setupLang') setupLang = e.target.value === 'en' ? 'en' : 'zh';
    });
    if (!escBound) {
      escBound = true;
      document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (document.querySelector('.modal.setup.first')) return;
        closeModal();
      });
    }
  }

  function onField(e) {
    const el = e.target;
    if (!el.matches('input, textarea, select')) return;
    if (el.dataset.bind) {
      const structural = el.dataset.bind === 'destination';
      setPath(state, el.dataset.bind, el.value);
      touch(structural);
      if (structural) { syncHighlightsToCity(true); renderEditor(); scheduleDoc(true); applyChrome(); }
      return;
    }
    if (el.dataset.dayDate) {
      const d = state.days.find(x => x.id === el.dataset.dayDate);
      if (d) { d.date = el.value; touch(false); }
      return;
    }
    if (el.dataset.dayTitle) {
      const d = state.days.find(x => x.id === el.dataset.dayTitle);
      if (d) { d.title[lang()] = el.value; touch(false); }
      return;
    }
    if (el.dataset.itemId) {
      const it = findItem(el.dataset.itemId);
      if (!it) return;
      const f = el.dataset.field;
      if (f === 'time' || f === 'end' || f === 'type' || f === 'ref') it[f] = el.value;
      else if (it[f] && typeof it[f] === 'object') it[f][lang()] = el.value;
      else it[f] = el.value;
      touch(false);
    }
  }

  function findItem(id) {
    for (const d of state.days) {
      const it = d.items.find(x => x.id === id);
      if (it) return it;
    }
    return null;
  }
  function findDayOfItem(id) {
    return state.days.find(d => d.items.some(x => x.id === id)) || null;
  }

  function setPath(obj, path, val) {
    const parts = path.split('.');
    let o = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      if (typeof o[parts[i]] !== 'object' || o[parts[i]] == null) o[parts[i]] = {};
      o = o[parts[i]];
    }
    o[parts[parts.length - 1]] = val;
  }

  function touch(structural) {
    SPStore.set(state);
    scheduleDoc(false);
    if (structural) renderEditor();
  }

  function handleAct(act, el) {
    const id = el.dataset.id;
    switch (act) {
      case 'lang': {
        if (state.meta.lang === el.dataset.lang) return;
        state.meta.lang = el.dataset.lang;
        SPStore.set(state);
        applyChrome();
        renderEditor();
        scheduleDoc(true);
        break;
      }
      case 'tpl': {
        state.meta.template = el.dataset.id;
        touch(true);
        scheduleDoc(true);
        break;
      }
      case 'accent': {
        state.meta.accent = el.dataset.hex;
        touch(true);
        scheduleDoc(true);
        break;
      }
      case 'add-day': {
        const last = state.days[state.days.length - 1];
        const date = last ? SPDate.addDays(last.date, 1) : state.start;
        state.days.push({ id: SPStore.uid('d'), date, title: { zh: '', en: '' }, items: [] });
        if (date > state.end) state.end = date;
        touch(true); scheduleDoc(true);
        setTimeout(() => { const list = $('#dayList'); if (list) list.lastElementChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 60);
        break;
      }
      case 'auto-days': {
        const dates = SPDate.listDays(state.start, state.end);
        const byDate = {};
        state.days.forEach(d => { if (!byDate[d.date]) byDate[d.date] = d; });
        state.days = dates.map(date => byDate[date] || { id: SPStore.uid('d'), date, title: { zh: '', en: '' }, items: [] });
        state.end = dates[dates.length - 1];
        touch(true); scheduleDoc(true);
        toast(lang() === 'zh' ? `已按日期生成 ${dates.length} 天` : `Built ${dates.length} days from dates`);
        break;
      }
      case 'day-up': case 'day-down': {
        const i = state.days.findIndex(d => d.id === id);
        const j = act === 'day-up' ? i - 1 : i + 1;
        if (i < 0 || j < 0 || j >= state.days.length) return;
        const tmp = state.days[i]; state.days[i] = state.days[j]; state.days[j] = tmp;
        touch(true); scheduleDoc(true);
        break;
      }
      case 'day-del': {
        const d = state.days.find(x => x.id === id);
        if (!d) return;
        confirmModal(t().delete, t().deleteDayConfirm, () => {
          state.days = state.days.filter(x => x.id !== id);
          touch(true); scheduleDoc(true);
        });
        break;
      }
      case 'add-item': {
        const d = state.days.find(x => x.id === id);
        if (!d) return;
        const startT = nextTime(d);
        d.items.push({ id: SPStore.uid('i'), time: startT, end: addMinutes(startT, 90), type: 'meeting', title: { zh: '', en: '' }, place: { zh: '', en: '' }, ref: '', note: { zh: '', en: '' } });
        touch(true); scheduleDoc(true);
        setTimeout(() => {
          const cards = editorEl.querySelectorAll(`[data-day="${id}"] .item-card`);
          const last = cards[cards.length - 1];
          if (last) { last.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); const ti = last.querySelector('.title'); if (ti) ti.focus(); }
        }, 60);
        break;
      }
      case 'item-up': case 'item-down': {
        const d = findDayOfItem(id);
        if (!d) return;
        const i = d.items.findIndex(x => x.id === id);
        const j = act === 'item-up' ? i - 1 : i + 1;
        if (i < 0 || j < 0 || j >= d.items.length) return;
        const tmp = d.items[i]; d.items[i] = d.items[j]; d.items[j] = tmp;
        touch(true); scheduleDoc(true);
        break;
      }
      case 'item-del': {
        const d = findDayOfItem(id);
        if (!d) return;
        d.items = d.items.filter(x => x.id !== id);
        touch(true); scheduleDoc(true);
        break;
      }
      case 'poi-toggle': {
        const city = SPStore.cityOf(state);
        const all = [...(city.pois || []), ...state.customPois];
        const poi = all.find(p => p.id === id);
        if (!poi) return;
        const i = state.highlights.findIndex(p => p.id === id);
        if (i >= 0) state.highlights.splice(i, 1);
        else state.highlights.push(poi);
        touch(true); scheduleDoc(false);
        break;
      }
      case 'del-custom-poi': {
        state.customPois = state.customPois.filter(p => p.id !== id);
        state.highlights = state.highlights.filter(p => p.id !== id);
        touch(true); scheduleDoc(true);
        break;
      }
      case 'add-custom-poi': {
        const zh = $('#hlSection .js-poi-zh').value.trim();
        const en = $('#hlSection .js-poi-en').value.trim();
        if (!zh && !en) { toast(lang() === 'zh' ? '请先填写名称' : 'Please enter a name'); return; }
        const descZh = $('#hlSection .js-poi-desc-zh').value.trim();
        const descEn = $('#hlSection .js-poi-desc-en').value.trim();
        const poi = {
          id: SPStore.uid('cp'), zh, en,
          cat: $('#hlSection .js-poi-cat').value,
          motif: $('#hlSection .js-poi-motif').value,
          palette: $('#hlSection .js-poi-pal').value,
          desc: { zh: descZh, en: descEn },
        };
        state.customPois.push(poi);
        state.highlights.push(poi);
        touch(true); scheduleDoc(true);
        toast(lang() === 'zh' ? '已添加自定义亮点' : 'Custom highlight added');
        break;
      }
      case 'export': SPStore.exportJSON(state); break;
      case 'import': $('#importFile').click(); break;
      case 'new': {
        if (hasContent()) confirmModal(t().newTrip, t().resetConfirm, () => openSetup(false));
        else openSetup(false);
        break;
      }
      case 'setup-create': createFromSetup(); break;
      case 'setup-import': $('#importFile').click(); break;
      case 'print': openPrintModal(); break;
      case 'do-print': {
        closeModal();
        setTimeout(() => SPDoc.print(pagesEl), 60);
        break;
      }
      case 'member': openMemberModal(); break;
      case 'activate': doActivate(); break;
      case 'member-off': SPStore.deactivate(); openMemberModal(); applyChrome(); renderEditor(); break;
      case 'preview-deck': openShare(true); break;
      case 'share': openShare(false); break;
      case 'copy-link': copyLink(); break;
      case 'open-link': if (currentShareUrl) window.open(currentShareUrl, '_blank', 'noopener'); break;
      case 'download-deck': downloadDeck(); break;
      case 'zoom-in': zoom = Math.min(1.6, zoom + 0.1); fitPages(); break;
      case 'zoom-out': zoom = Math.max(0.4, zoom - 0.1); fitPages(); break;
      case 'zoom-fit': zoom = 1; fitPages(); break;
      case 'modal-close': {
        if (modalRoot.querySelector('.modal.setup.first')) return;
        closeModal();
        break;
      }
      case 'confirm-ok': {
        const fn = closeModal._ok;
        closeModal();
        if (fn) fn();
        break;
      }
      case 'confirm-cancel': closeModal(); break;
      case 'toggle-hl': {
        const sec = $('#hlSection');
        if (sec) sec.classList.toggle('collapsed');
        break;
      }
      default: break;
    }
  }

  function addMinutes(hhmm, mins) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm || '');
    if (!m) return '';
    let total = (+m[1]) * 60 + (+m[2]) + mins;
    total = Math.min(total, 23 * 60 + 59);
    return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  }

  function nextTime(day) {
    if (!day.items.length) return '09:00';
    const last = day.items[day.items.length - 1].time;
    const m = /^(\d{1,2}):(\d{2})$/.exec(last);
    if (!m) return '09:00';
    let mins = (+m[1]) * 60 + (+m[2]) + 90;
    mins = Math.min(mins, 23 * 60 + 30);
    return `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
  }

  function syncHighlightsToCity(reset) {
    if (!reset) return;
    const city = SPStore.cityOf(state);
    if (!city.pois || !city.pois.length) { state.highlights = []; return; }
    state.highlights = city.pois.slice(0, Math.min(4, city.pois.length));
  }

  /* ================= 导入 ================= */
  function onImportFile(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        const s = data.state || data;
        state = SPStore.normalize(s);
        SPStore.set(state);
        closeModal();
        applyChrome(); renderEditor(); scheduleDoc(true);
        toast(t().importOk);
      } catch (err) {
        toast(t().importFail, 'err');
      }
      e.target.value = '';
    };
    reader.readAsText(file, 'utf-8');
  }

  /* ================= 弹窗 ================= */
  function openModal(html, cls = '') {
    modalRoot.innerHTML = `<div class="modal-backdrop" data-act="modal-close">
      <div class="modal ${cls}" role="dialog" aria-modal="true">
        <button class="modal-x" data-act="modal-close" aria-label="close">${SPIcon('x')}</button>
        ${html}
      </div>
    </div>`;
    hydrateIcons(modalRoot);
    document.body.classList.add('has-modal');
    const input = modalRoot.querySelector('input');
    if (input) setTimeout(() => input.focus(), 80);
  }
  function closeModal() {
    modalRoot.innerHTML = '';
    document.body.classList.remove('has-modal');
  }
  function confirmModal(title, desc, onOk) {
    closeModal._ok = onOk;
    openModal(`
      <div class="m-eyebrow">CONFIRM</div>
      <h3 class="m-title">${esc(title)}</h3>
      <p class="m-sub">${esc(desc)}</p>
      <div class="m-actions">
        <button class="btn btn-ghost" data-act="confirm-cancel" type="button">${esc(t().cancel)}</button>
        <button class="btn btn-primary" data-act="confirm-ok" type="button">${esc(t().confirm)}</button>
      </div>`, 'sm');
  }

  function hasContent() {
    return !!((state.days || []).some(d => d.items.length) || (state.highlights || []).length ||
      state.meta.client || state.destination || SPL(state.meta.title, lang()));
  }

  function openSetup(first) {
    setupLang = state.meta.lang === 'en' ? 'en' : 'zh';
    const tS = t();
    const dest = '';
    const start = SPDate.today();
    const end = SPDate.addDays(start, 4);
    const customZh = '';
    const customEn = '';
    const client = '';
    const title = '';
    openModal(`
      <div class="setup">
        <div class="setup-form">
          <div class="m-eyebrow">SCHEDPATH · 序途</div>
          <h3 class="m-title">${esc(tS.setupTitle)}</h3>
          <p class="m-sub">${esc(tS.setupSubtitle)}</p>
          <div class="setup-grid">
            <label class="setup-field full"><span>${esc(tS.setupClient)}</span>
              <input class="ipt lg" id="setupClient" value="${esc(client)}" placeholder="${esc(tS.setupClientPh)}" autocomplete="off">
            </label>
            <label class="setup-field full"><span>${esc(tS.setupDocTitle)}</span>
              <input class="ipt" id="setupTitle" value="${esc(title)}" placeholder="${esc(tS.setupDocTitlePh)}" autocomplete="off">
            </label>
            <label class="setup-field full"><span>${esc(tS.setupDestination)}</span>
              <select class="ipt" id="setupDest">
                <option value="">${esc(tS.setupDestinationPh)}</option>
                ${SP_CITIES.map(c => `<option value="${c.id}" ${dest === c.id ? 'selected' : ''}>${esc(lang() === 'zh' ? c.zh : c.en)} · ${esc(lang() === 'zh' ? c.en : c.zh)}</option>`).join('')}
                <option value="custom" ${dest === 'custom' ? 'selected' : ''}>${esc(tS.cityCustom)}</option>
              </select>
            </label>
            <div class="setup-custom full" id="setupCustom" ${dest === 'custom' ? '' : 'hidden'}>
              <label class="setup-field"><span>${esc(tS.cityNameZh)}</span>
                <input class="ipt" id="setupCustomZh" value="${esc(customZh)}" placeholder="例如：里斯本" autocomplete="off">
              </label>
              <label class="setup-field"><span>${esc(tS.cityNameEn)}</span>
                <input class="ipt" id="setupCustomEn" value="${esc(customEn)}" placeholder="e.g. Lisbon" autocomplete="off">
              </label>
            </div>
            <label class="setup-field"><span>${esc(tS.setupStart)}</span>
              <input class="ipt" type="date" id="setupStart" value="${esc(start)}">
            </label>
            <label class="setup-field"><span>${esc(tS.setupEnd)}</span>
              <input class="ipt" type="date" id="setupEnd" value="${esc(end)}">
            </label>
            <label class="setup-field"><span>${esc(tS.setupLang)}</span>
              <select class="ipt" id="setupLang">
                <option value="zh" ${setupLang === 'zh' ? 'selected' : ''}>中文</option>
                <option value="en" ${setupLang === 'en' ? 'selected' : ''}>English</option>
              </select>
            </label>
          </div>
          <div class="setup-prep" id="setupPrep"></div>
          <div class="setup-actions">
            <button class="btn btn-primary" data-act="setup-create" type="button">${SPIcon('sparkle')}${esc(tS.setupCreate)}</button>
            <button class="btn btn-quiet btn-sm" data-act="setup-import" type="button">${SPIcon('upload')}${esc(tS.setupImport)}</button>
          </div>
          <p class="m-note">${esc(tS.setupNote)}</p>
          <p class="m-note">${esc(tS.setupFirst)}</p>
        </div>
        <aside class="setup-aside">
          <div class="sa-top">
            <span class="sa-mark">${SPIcon('route')}</span>
            <span class="sa-word">序途 <em>SCHEDPATH</em></span>
          </div>
          <div class="sa-mid">
            <div class="sa-eyebrow">START BLANK</div>
            <h4>${lang() === 'zh' ? '从一张空白行程开始' : 'Start from a blank page'}</h4>
            <ol class="sa-steps">
              <li><b>01</b><span>${lang() === 'zh' ? '填写客户与目的地' : 'Client and destination'}</span></li>
              <li><b>02</b><span>${lang() === 'zh' ? '按日期添加时间安排' : 'Add timed entries by day'}</span></li>
              <li><b>03</b><span>${lang() === 'zh' ? '导出 PDF / 生成动画' : 'Export PDF / animated deck'}</span></li>
            </ol>
          </div>
          <div class="sa-foot">${lang() === 'zh' ? 'PDF：TO + 日期 + 时间 + 安排。模板只作为背景。' : 'PDF: TO + dates + times + entries. Templates are backgrounds only.'}</div>
        </aside>
      </div>`, 'setup' + (first ? ' first' : ''));
    updateSetupDest();
    updateSetupPrep();
  }

  function updateSetupDest() {
    const dest = $('#setupDest');
    const box = $('#setupCustom');
    if (box) box.hidden = !dest || dest.value !== 'custom';
    updateSetupPrep();
  }

  function updateSetupPrep() {
    const prep = $('#setupPrep');
    const destEl = $('#setupDest');
    if (!prep || !destEl) return;
    const dest = destEl.value;
    let msg = t().setupPrepNone;
    let city = null;
    if (dest && dest !== 'custom') {
      city = SPCity(dest);
      msg = t().setupPrepKnown.replace('{n}', city ? city.pois.length : 0);
    } else if (dest === 'custom') {
      msg = t().setupPrepCustom;
    }
    prep.innerHTML = `<span class="prep-ico">${SPIcon('sparkle')}</span>
      <div><b>${esc(t().setupPrep)}</b><span>${esc(msg)}</span></div>
      ${city ? `<em>${esc(lang() === 'zh' ? city.zh : city.en)}</em>` : ''}`;
  }

  function createFromSetup() {
    const val = (id) => { const el = document.getElementById(id); return el ? el.value.trim() : ''; };
    const client = val('setupClient');
    const title = val('setupTitle');
    const dest = val('setupDest');
    const customZh = val('setupCustomZh');
    const customEn = val('setupCustomEn');
    const start = val('setupStart');
    const end = val('setupEnd');
    const sLang = val('setupLang') === 'en' ? 'en' : 'zh';
    if (!dest) { toast(t().setupNeedDest, 'err'); return; }
    if (dest === 'custom' && !customZh && !customEn) { toast(t().setupNeedCustom, 'err'); return; }
    if (!start || !end || end < start) { toast(t().setupNeedDates, 'err'); return; }

    const next = SPBlankState();
    next.meta.setupDone = true;
    next.meta.lang = sLang;
    next.meta.client = client;
    if (title) next.meta.title[sLang] = title;
    next.destination = dest;
    if (dest === 'custom') next.customCity = { zh: customZh, en: customEn };
    next.start = start;
    next.end = end;
    next.days = SPDate.listDays(start, end).map(date => ({
      id: SPStore.uid('d'), date, title: { zh: '', en: '' }, items: [],
    }));
    const city = SPStore.cityOf(next);
    next.highlights = (city.pois || []).slice(0, 4);

    state = next;
    SPStore.set(state);
    closeModal();
    applyChrome();
    renderEditor();
    scheduleDoc(true);
    toast(sLang === 'zh' ? `已创建 ${next.days.length} 天空白行程` : `${next.days.length} blank days created`);
  }

  function openMemberModal(afterShare) {
    const member = SPStore.isMember();
    const feats = [
      ['sparkle', t().memberF1, t().memberF1d],
      ['landmark', t().memberF2, t().memberF2d],
      ['globe', t().memberF3, t().memberF3d],
      ['refresh', t().memberF4, t().memberF4d],
    ];
    openModal(`
      <div class="m-eyebrow">SCHEDPATH · 序途</div>
      <h3 class="m-title">${esc(t().memberTitle)}</h3>
      <p class="m-sub">${esc(t().memberSubtitle)}</p>
      <ul class="m-feats">
        ${feats.map(([ic, ti, de]) => `<li><span class="m-fi">${SPIcon(ic)}</span><div><b>${esc(ti)}</b><span>${esc(de)}</span></div></li>`).join('')}
      </ul>
      ${member ? `
        <div class="m-active">${SPIcon('check')}<span>${esc(t().memberActive)}</span></div>
        <div class="m-actions">
          <button class="btn btn-primary" data-act="${afterShare ? 'share' : 'preview-deck'}" type="button">${esc(afterShare ? t().shareLink : t().previewDeck)}</button>
          <button class="btn btn-quiet btn-xs" data-act="member-off" type="button">${esc(t().memberLogout)}</button>
        </div>` : `
        <div class="m-activate">
          <input class="ipt" id="codeInput" placeholder="${esc(t().codePh)}" autocomplete="off">
          <button class="btn btn-primary" data-act="activate" type="button">${esc(t().activate)}</button>
        </div>
        <p class="m-note">${esc(t().demoCode)} · ${esc(t().protoNote)}</p>
        <div class="m-actions between">
          <button class="btn btn-ghost" data-act="preview-deck" type="button">${esc(t().previewFree)}</button>
          <button class="btn btn-quiet btn-xs" data-act="modal-close" type="button">${esc(t().close)}</button>
        </div>`}
    `, 'member');
  }

  function doActivate() {
    const input = $('#codeInput');
    if (!input) return;
    if (SPStore.activate(input.value)) {
      toast(t().codeOk);
      closeModal();
      applyChrome();
      renderEditor();
    } else {
      input.classList.add('shake');
      input.value = '';
      input.placeholder = t().codeErr;
      setTimeout(() => input.classList.remove('shake'), 500);
    }
  }

  function openPrintModal() {
    const pages = lastDoc ? lastDoc.pages : 1;
    openModal(`
      <div class="m-eyebrow">PDF · A4</div>
      <h3 class="m-title">${esc(t().pdfTitle)}</h3>
      <p class="m-sub">${pages} ${lang() === 'zh' ? '页' : 'pages'} · ${esc(t().pdfHint)}</p>
      <ol class="print-steps">
        <li><b>1</b><span>${esc(lang() === 'zh' ? '点击下方按钮，打开打印窗口' : 'Open the print dialog below')}</span></li>
        <li><b>2</b><span>${esc(lang() === 'zh' ? '目标 / Destination 选择「另存为 PDF」' : 'Choose “Save as PDF” as the destination')}</span></li>
        <li><b>3</b><span>${esc(lang() === 'zh' ? '边距选「无」，勾选「背景图形」' : 'Set margins to “None” and enable “Background graphics”')}</span></li>
      </ol>
      <div class="m-actions">
        <button class="btn btn-ghost" data-act="modal-close" type="button">${esc(t().cancel)}</button>
        <button class="btn btn-primary" data-act="do-print" type="button">${SPIcon('download')}${esc(t().print)}</button>
      </div>
      <p class="m-note">${esc(lang() === 'zh' ? '免费版即可无限次导出，无 SchedPath 水印。' : 'Unlimited exports, no watermark, free forever.')}</p>
    `, 'print');
  }

  async function openShare(preview) {
    const member = SPStore.isMember();
    if (!member && !preview) {
      openMemberModal(true);
      return;
    }
    openModal(`
      <div class="m-eyebrow">${preview ? 'LIVE PREVIEW' : 'SHARE LINK'}</div>
      <h3 class="m-title">${esc(lang() === 'zh' ? '正在生成…' : 'Generating…')}</h3>
      <div class="m-loading"><span></span></div>
      <p class="m-note">${esc(lang() === 'zh' ? '把行程、双语亮点与城市插画打包进一条链接。' : 'Packaging the itinerary, bilingual highlights and city art into one link.')}</p>
    `, 'share');
    try {
      const code = await SPStore.encodeShare(state);
      currentShareCode = code;
      const baseHref = window.SP_SINGLE_FILE
        ? location.href.split('#')[0]
        : new URL('share.html', location.href).href;
      const url = new URL(baseHref);
      url.hash = `d=${code}${!member ? '&preview=1' : ''}`;
      currentShareUrl = url.href;
      const long = currentShareUrl.length > 7000;
      const isLocalFile = location.protocol === 'file:';
      const linkHintText = isLocalFile
        ? (lang() === 'zh'
          ? '当前为本地文件模式：链接只在这台电脑有效。下载动画 HTML 可直接发给客户；或把 SchedPath.html 上传到任意静态网站后，用链接分享。'
          : 'Local file mode: the link only works on this computer. Download the animated HTML to send it, or upload SchedPath.html to any static host and share the link.')
        : t().linkHint;
      openModal(`
        <div class="m-eyebrow">${preview ? 'LIVE PREVIEW' : 'SHARE LINK'}</div>
        <h3 class="m-title">${esc(preview ? t().previewDeck : t().linkReady)}</h3>
        <p class="m-sub">${esc(linkHintText)}</p>
        <div class="link-box">
          <input class="ipt" readonly value="${esc(currentShareUrl)}" onclick="this.select()">
          <button class="btn btn-primary btn-sm" data-act="copy-link" type="button">${SPIcon('copy')}${esc(t().copy)}</button>
        </div>
        <div class="m-actions between">
          <button class="btn btn-ghost" data-act="open-link" type="button">${SPIcon('external')}${esc(t().open)}</button>
          <span class="m-note inline">${currentShareUrl.length.toLocaleString()} ${esc(lang() === 'zh' ? '字符' : 'chars')}${long ? (lang() === 'zh' ? ' · 建议部署后使用' : ' · deploy for shorter links') : ''}</span>
        </div>
        ${window.SP_SINGLE_FILE && member && !preview ? `<div class="m-actions">
          <button class="btn btn-primary btn-sm" data-act="download-deck" type="button">${SPIcon('download')}${esc(lang() === 'zh' ? '下载动画 HTML · 可直接发给客户' : 'Download animated HTML')}</button>
        </div>` : ''}
        ${preview && !member ? `<div class="m-active warn">${SPIcon('lock')}<span>${esc(t().previewWatermark)}</span></div>` : ''}
        ${preview && !member ? `<div class="m-actions"><button class="btn btn-primary" data-act="member" type="button">${esc(t().upgrade)}</button></div>` : ''}
      `, 'share');
    } catch (err) {
      openModal(`<h3 class="m-title">${esc(t().linkFail)}</h3><div class="m-actions"><button class="btn btn-primary" data-act="member" type="button">${esc(t().close)}</button></div>`, 'sm');
    }
  }

  function buildDeckFile(code) {
    const base = (document.getElementById('baseStyles') || {}).textContent || '';
    const deckCss = (document.getElementById('deckStyles') || {}).textContent || '';
    const shell = (document.getElementById('deckRoot') || {}).innerHTML || '';
    const js = ['js-data', 'js-art', 'js-store', 'js-share']
      .map(id => { const el = document.getElementById(id); return el ? el.textContent : ''; })
      .join('\n');
    const openTag = '<' + 'script>';
    const closeTag = '<' + '/script>';
    const title = `${SPL(state.meta.title, lang()) || 'SchedPath'} · ${SPL(state.meta.meeting, lang()) || ''}`;
    return `<!doctype html>
<html lang="${lang() === 'en' ? 'en' : 'zh-CN'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>${esc(title)}</title>
<style>${base}
${deckCss}</style>
</head>
<body class="deck-body">
${shell}
${openTag}window.SP_PAGE_MODE='deck';window.SP_EXPORTED=true;window.SP_SHARE_CODE=${JSON.stringify(code)};window.SP_SINGLE_FILE=false;${closeTag}
${openTag}${js.replace(/<\/script/gi, '<\/script')}${closeTag}
</body>
</html>`;
  }

  function downloadDeck() {
    if (!currentShareCode) return;
    const html = buildDeckFile(currentShareCode);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SchedPath-${state.meta.ref || 'itinerary'}-deck.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    toast(lang() === 'zh' ? '动画 HTML 已下载，可直接发给客户' : 'Animated HTML downloaded');
  }

  function copyLink() {
    if (!currentShareUrl) return;
    const done = () => toast(t().copied);
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(currentShareUrl).then(done).catch(() => fallbackCopy(done));
    } else {
      fallbackCopy(done);
    }
  }
  function fallbackCopy(done) {
    const input = modalRoot.querySelector('.link-box input');
    if (input) { input.select(); try { document.execCommand('copy'); } catch (e) { } }
    done();
  }

  function toast(msg, kind = 'ok') {
    const el = document.createElement('div');
    el.className = `toast ${kind}`;
    el.innerHTML = `${kind === 'err' ? SPIcon('x') : SPIcon('check')}<span>${esc(msg)}</span>`;
    toastRoot.appendChild(el);
    requestAnimationFrame(() => el.classList.add('in'));
    setTimeout(() => { el.classList.remove('in'); setTimeout(() => el.remove(), 300); }, 2800);
  }

  init();
})();
