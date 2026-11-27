/* ============================================================
   SchedPath 序途 V2 — 动画分享页
   自动精选 1 个地标 + 1 个当地美食，全部作为背景融入
   ============================================================ */

(() => {
  if (window.SP_PAGE_MODE !== 'deck') return;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const stage = $('#stage');
  const deckEl = $('#deck');
  const dotsEl = $('#dots');
  const counterEl = $('#counter');
  const progressEl = $('#progress');
  const bootEl = $('#boot');
  const toastRoot = $('#deckToastRoot') || $('#toastRoot');
  const previewBadge = $('#previewBadge');
  const wipeEl = $('#wipe');

  const hash = location.hash.replace(/^#/, '');
  const params = new URLSearchParams(hash);
  const dParam = params.get('d') || window.SP_SHARE_CODE || null;
  const previewParam = params.get('preview') || '';
  const viewParam = params.get('view') || '';
  let code = dParam;
  let isPreview = previewParam === '1';
  const instant = params.get('instant') === '1';
  const isExported = window.SP_EXPORTED === true;

  let state = null;
  let city = null;
  let lang = 'zh';
  let deck = [];
  let index = 0;
  let demo = false;
  let wipeTimer = null;

  const esc = (v) => String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  const T = () => SPT(lang);
  const L = (v) => SPL(v, lang);
  const PAD = (n) => String(n).padStart(2, '0');

  function cityName() { return lang === 'en' ? (city.en || city.zh || '') : (city.zh || city.en || ''); }
  function altCity() { return lang === 'en' ? (city.zh || '') : (city.en || ''); }
  function docTitle() { return L(state.meta.title) || cityName() || (lang === 'zh' ? '商务行程' : 'Business Itinerary'); }
  function meeting() { return L(state.meta.meeting) || docTitle(); }
  function company() { return L(state.meta.company) || ''; }
  function contact() { return L(state.meta.contact) || ''; }
  function dateRange() { return SPDate.range(state.start, state.end, lang); }
  function itemsCount() { return state.days.reduce((n, d) => n + d.items.length, 0); }
  function meetingsCount() { return state.days.reduce((n, d) => n + d.items.filter(i => i.type === 'meeting').length, 0); }

  function features() { return (state.highlights || []).slice(0, 2); }
  function fallbackPoi() {
    return {
      motif: 'skyline', palette: 'dusk', cat: 'landmark',
      zh: city.zh, en: city.en, desc: { zh: '', en: '' },
    };
  }
  function heroPoi() { return features()[0] || fallbackPoi(); }
  function dayBg(i) {
    const f = features();
    return f[0] || fallbackPoi();
  }
  function poiCat(p) { return SPCat(p.cat)[lang === 'zh' ? 'zh' : 'en']; }
  function poiName(p) { return SPPoiText(p, lang); }
  function dayTitleOf(day, i) {
    return L(day.title) || (day.items[0] ? L(day.items[0].title) : (lang === 'zh' ? `第 ${i + 1} 天` : `Day ${i + 1}`));
  }
  function weekday(iso) {
    const w = SPDate.dow(iso);
    return lang === 'en'
      ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][w]
      : ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][w];
  }
  function sparks(n) {
    let out = '';
    for (let i = 0; i < n; i++) {
      const x = (i * 37 + 11) % 100;
      const y = 8 + ((i * 53 + 7) % 76);
      const s = (i % 3) + 2;
      out += `<span style="--x:${x}%;--y:${y}%;--s:${s}px;--t:${7 + (i % 5) * 1.6}s;--d:${(i % 7) * -0.9}s;--o:${(0.12 + (i % 4) * 0.09).toFixed(2)}"></span>`;
    }
    return out;
  }

  /* ---------- 启动 ---------- */
  async function init() {
    hydrateIcons();
    await loadState();
    lang = state.meta.lang === 'en' ? 'en' : 'zh';
    state.highlights = (state.highlights || []).slice(0, 2);
    applyTheme();
    bind();
    render(false);
    updateChrome();
    if (isPreview) {
      previewBadge.hidden = false;
      const txt = $('.pb-text');
      if (txt) txt.textContent = T().previewWatermark;
    } else if (demo) {
      previewBadge.hidden = false;
      const ic = previewBadge.querySelector('[data-ico]');
      if (ic) { ic.dataset.ico = 'sparkle'; hydrateIcons(previewBadge); }
      const txt = $('.pb-text');
      if (txt) txt.textContent = lang === 'zh' ? '示例行程 · 由 SchedPath 序途 生成' : 'Demo itinerary · made with SchedPath';
    } else if (!isExported && !SPStore.isMember()) {
      previewBadge.hidden = false;
      const txt = $('.pb-text');
      if (txt) txt.textContent = T().viewOnly;
    }
    if (window.SP_SINGLE_FILE) {
      const brand = $('.deck-brand');
      if (brand) brand.href = location.href.split('#')[0];
    }
    if (isExported) {
      const brand = $('.deck-brand');
      if (brand) { brand.removeAttribute('href'); brand.style.cursor = 'default'; }
      if (previewBadge) previewBadge.hidden = true;
    }
    const startAt = Math.max(0, (parseInt(params.get('s'), 10) || 1) - 1);
    if (instant) deckEl.classList.add('no-anim');
    const target = Math.min(startAt, deck.length - 1);
    requestAnimationFrame(() => {
      bootEl.classList.add('is-off');
      if (instant) activate(target, true);
      else setTimeout(() => { activate(target, true); }, 140);
    });
  }

  async function loadState() {
    let loadedCode = code;
    if (viewParam) {
      try {
        const raw = sessionStorage.getItem('schedpath.view.' + viewParam);
        if (raw) {
          const rec = JSON.parse(raw);
          loadedCode = rec.code;
          isPreview = !!rec.preview;
        }
      } catch (e) { }
    } else if (!loadedCode && previewParam && previewParam !== '1') {
      try {
        const raw = localStorage.getItem('schedpath.preview.' + previewParam);
        if (raw) {
          loadedCode = raw;
          isPreview = true;
          try { localStorage.removeItem('schedpath.preview.' + previewParam); } catch (e) { }
        }
      } catch (e) { }
    }
    code = loadedCode;

    if (code) {
      try {
        const res = await SPStore.decodeShare(code);
        state = res.state;
        city = res.city || SPStore.cityOf(state);
        if (!viewParam && !isExported) {
          const vt = SPStore.uid('v') + Date.now().toString(36);
          try {
            sessionStorage.setItem('schedpath.view.' + vt, JSON.stringify({ code, preview: isPreview }));
          } catch (e) { }
          try {
            history.replaceState(null, '', location.pathname + location.search + '#view=' + vt);
          } catch (e) { }
        }
        return;
      } catch (e) { }
    }

    demo = true;
    state = SPDemoState();
    city = SPStore.cityOf(state);
    if (dParam || previewParam || viewParam) setTimeout(() => toast(T().shareInvalid), 700);
  }

  function applyTheme() {
    const hero = heroPoi();
    const pal = SP_ART.palette(hero.palette || 'dusk');
    const root = document.documentElement;
    root.style.setProperty('--accent', state.meta.accent || pal.accent);
    root.style.setProperty('--glow', pal.sun);
    root.style.setProperty('--tint-1', pal.sky[0]);
    root.style.setProperty('--tint-2', pal.sky[1]);
    root.style.setProperty('--paper', pal.light);
  }

  function hydrateIcons(root = document) {
    $$('[data-ico]', root).forEach(el => { el.innerHTML = SPIcon(el.dataset.ico); });
  }

  /* ---------- 幻灯片 ---------- */
  function coverSlide() {
    const t = T();
    const hero = heroPoi();
    const year = SPDate.parse(state.start).y;
    return {
      kind: 'cover', label: t.coverTag,
      html: `<section class="slide slide-cover">
        <div class="cover-art"><div class="parallax bg-art">${SP_ART.poster(hero.motif || 'skyline', hero.palette || 'dusk')}</div></div>
        <div class="cover-veil"></div>
        <div class="sparks" aria-hidden="true">${sparks(18)}</div>
        <div class="cover-inner">
          <div class="cover-top rv" style="--i:0">
            <span class="eyebrow">${esc(t.coverTag)}</span>
            <span class="cover-year">${year}</span>
          </div>
          <div class="cover-main">
            <div class="cover-kicker rv" style="--i:1">${esc(t.destinationLabel)} / ${esc(city.en || '')}</div>
            <h1 class="rv" style="--i:2">${esc(cityName())}</h1>
            <div class="cover-latin rv" style="--i:3">${esc(altCity())}</div>
            <div class="cover-rule rv" style="--i:4"><i></i></div>
            <div class="cover-facts rv" style="--i:5">
              <div><b>${esc(dateRange())}</b><span>${esc(t.dateLabel)}</span></div>
              <div><b>${state.days.length}</b><span>${esc(t.daysCount)}</span></div>
            </div>
          </div>
          <div class="cover-bottom">
            <div class="cover-event rv" style="--i:7">
              ${state.meta.client ? `<span class="ce-client">TO · ${esc(state.meta.client)}</span>` : ''}
              ${(L(state.meta.meeting) || L(state.meta.title)) ? `<span class="ce-name">${esc(L(state.meta.meeting) || L(state.meta.title))}</span>` : ''}
              ${company() ? `<span class="ce-company">${esc(company())}</span>` : ''}
            </div>
            <div class="cover-cta rv" style="--i:8">${esc(t.clickNext)}<i></i></div>
          </div>
        </div>
      </section>`,
    };
  }

  function overviewSlide() {
    const t = T();
    const f = features();
    const hero = heroPoi();
    return {
      kind: 'overview', label: t.overviewTag,
      html: `<section class="slide slide-overview">
        <div class="ov-bg"><div class="parallax bg-art">${SP_ART.poster(hero.motif || 'skyline', hero.palette || 'dusk')}</div></div>
        <div class="ov-veil"></div>
        <div class="slide-pad ov-grid">
          <div class="ov-left">
            <span class="eyebrow rv" style="--i:0">OVERVIEW <i>/</i> ${esc(t.overview)}</span>
            <h2 class="slide-title rv" style="--i:1">${lang === 'zh' ? `${state.days.length} 天，<em>一条清晰的路线</em>` : `${state.days.length} days, <em>one clear route</em>`}</h2>
            <div class="ov-stats">
              <div class="stat rv" style="--i:2"><b data-count="${state.days.length}">${state.days.length}</b><span>${lang === 'zh' ? '天行程' : 'days'}</span></div>
              <div class="stat rv" style="--i:3"><b data-count="${itemsCount()}">${itemsCount()}</b><span>${lang === 'zh' ? '项安排' : 'entries'}</span></div>
              <div class="stat rv" style="--i:4"><b data-count="${meetingsCount()}">${meetingsCount()}</b><span>${lang === 'zh' ? '场会议' : 'sessions'}</span></div>
              <div class="stat rv" style="--i:5"><b data-count="${f.length}">${f.length}</b><span>${lang === 'zh' ? '个城市亮点' : 'highlights'}</span></div>
            </div>
          </div>
          <ol class="ov-days">
            ${state.days.map((d, i) => `<li class="rv" style="--i:${i + 2}">
              <span class="ov-num">${PAD(i + 1)}</span>
              <span class="ov-date">${esc(SPDate.short(d.date))} ${esc(weekday(d.date))}</span>
              <span class="ov-theme">${esc(dayTitleOf(d, i))}</span>
              <span class="ov-count">${d.items.length} ${esc(t.items)}</span>
            </li>`).join('')}
          </ol>
        </div>
      </section>`,
    };
  }

  function daySlide(day, i) {
    const t = T();
    const dense = day.items.length >= 6;
    const bg = dayBg(i);
    return {
      kind: 'day', label: `${t.day} ${PAD(i + 1)}`,
      html: `<section class="slide slide-day ${dense ? 'dense' : ''}">
        <div class="day-bg"><div class="parallax bg-art">${SP_ART.poster(bg.motif || 'skyline', bg.palette || 'dusk')}</div></div>
        <div class="day-veil"></div>
        <div class="slide-pad day-grid">
          <div class="day-main">
            <div class="day-head">
              <span class="eyebrow rv" style="--i:0">${esc(t.day)} ${PAD(i + 1)} <i>/</i> ${esc(SPDate.short(day.date))} · ${esc(weekday(day.date))}</span>
              <h2 class="slide-title rv" style="--i:1">${esc(dayTitleOf(day, i))}</h2>
            </div>
            <div class="timeline">
              ${day.items.length ? day.items.map((it, j) => `<div class="ti rv" style="--i:${j + 2}">
                <div class="ti-time">${esc(it.time || '')}${it.end ? `<i>–</i>${esc(it.end)}` : ''}</div>
                <div class="ti-rail"><i></i></div>
                <div class="ti-body">
                  <div class="ti-top">
                    <span class="ti-type">${esc(SPTypeLabel(it.type, lang))}</span>
                    <h3>${esc(L(it.title))}</h3>
                  </div>
                  ${L(it.place) ? `<p class="ti-place">${esc(L(it.place))}${it.ref ? ' · ' + esc(it.ref) : ''}</p>` : (it.ref ? `<p class="ti-place">${esc(it.ref)}</p>` : '')}
                  ${L(it.note) ? `<p class="ti-note">${esc(L(it.note))}</p>` : ''}
                </div>
              </div>`).join('') : `<p class="ti-note">${esc(t.noItems)}</p>`}
            </div>
          </div>
          <aside class="day-side">
            <div class="day-ghost rv" style="--i:0">${PAD(i + 1)}</div>
            <div class="day-side-city rv" style="--i:3">${esc(cityName())} · ${esc(SPDate.fmt(day.date, lang))}</div>
          </aside>
        </div>
      </section>`,
    };
  }

  function picksSlide() {
    const t = T();
    const f = features();
    if (!f.length) return null;
    return {
      kind: 'picks', label: t.localPick,
      html: `<section class="slide slide-picks">
        <div class="picks-head">
          <span class="eyebrow rv" style="--i:0">LOCAL PICKS <i>/</i> ${esc(t.localPick)}</span>
          <h2 class="slide-title rv" style="--i:1">${lang === 'zh' ? '地标与风味，<em>一座城市的两种打开方式</em>' : 'Landmark &amp; flavour, <em>two ways into the city</em>'}</h2>
          <p class="picks-sub rv" style="--i:2">${lang === 'zh' ? '一个地标，一道当地美食，由目的地自动精选。' : 'One landmark and one local dish, curated from the destination.'}</p>
        </div>
        <div class="picks-grid n-${f.length}">
          ${f.map((poi, i) => {
            const alt = lang === 'zh' ? (poi.en || '') : (poi.zh || '');
            return `<article class="pick">
              <div class="pick-bg"><div class="parallax bg-art">${SP_ART.poster(poi.motif || 'skyline', poi.palette || 'dusk')}</div></div>
              <div class="pick-veil"></div>
              <div class="pick-copy">
                <span class="pick-index rv" style="--i:0">${PAD(i + 1)}</span>
                <div class="pick-body">
                  <span class="pick-cat rv" style="--i:1">${esc(poiCat(poi))} <b>·</b> ${esc(t.autoPick)}</span>
                  <h3 class="rv" style="--i:2">${esc(poiName(poi))}</h3>
                  <div class="pick-alt rv" style="--i:3">${esc(alt)}</div>
                  <p class="rv" style="--i:4">${esc(SPPoiDesc(poi, lang) || '—')}</p>
                </div>
              </div>
            </article>`;
          }).join('')}
        </div>
      </section>`,
    };
  }

  function infoSlide() {
    const t = T();
    const hero = heroPoi();
    const pairs = [
      ['clock', t.timezone, city.tz],
      ['coin', t.currency, SPL(city.currency, lang)],
      ['plug', t.power, SPL(city.plug, lang)],
      ['phone', t.emergency, city.emergency],
      ['globe', t.language, SPL(city.language, lang)],
      ['sun', t.climate, SPL(city.climate, lang)],
      ['plane', t.airport, SPL(city.airport, lang)],
    ].filter(x => x[2] && x[2] !== '—');
    const notes = L(state.meta.notes);
    return {
      kind: 'info', label: t.infoTag,
      html: `<section class="slide slide-info">
        <div class="info-bg"><div class="parallax bg-art">${SP_ART.poster(hero.motif || 'skyline', hero.palette || 'dusk')}</div></div>
        <div class="info-veil"></div>
        <div class="slide-pad info-inner">
          <span class="eyebrow rv" style="--i:0">PRACTICAL <i>/</i> ${esc(t.practical)}</span>
          <h2 class="slide-title rv" style="--i:1">${lang === 'zh' ? '抵达之前，<em>先知道这些</em>' : 'Before you arrive'}</h2>
          <div class="info-grid">
            ${pairs.map(([ic, k, v], i) => `<div class="info-cell rv" style="--i:${i + 2}">
              <span class="info-ico">${SPIcon(ic)}</span>
              <span class="info-k">${esc(k)}</span>
              <b>${esc(v)}</b>
            </div>`).join('')}
          </div>
          <div class="info-bottom">
            ${notes ? `<div class="info-note rv" style="--i:${pairs.length + 2}">
              <span>“</span><p>${esc(notes)}</p>
            </div>` : '<div></div>'}
            <div class="info-side rv" style="--i:${pairs.length + 3}">
              ${(function () {
                const side = [];
                if (state.meta.client) side.push(['TO', state.meta.client]);
                if (L(state.meta.meeting)) side.push([t.meetingLabel, L(state.meta.meeting)]);
                if (contact()) side.push([t.contactLabel, contact()]);
                if (company()) side.push([t.preparedBy, company()]);
                if (!side.length) side.push([t.destinationLabel, cityName()]);
                return side.map(([k, v]) => `<span>${esc(k)}</span><b>${esc(v)}</b>`).join('');
              })()}
            </div>
          </div>
        </div>
      </section>`,
    };
  }

  function endSlide() {
    const t = T();
    const hero = heroPoi();
    return {
      kind: 'end', label: t.closingTag,
      html: `<section class="slide slide-end">
        <div class="end-bg"><div class="parallax bg-art">${SP_ART.poster(hero.motif || 'skyline', hero.palette || 'dusk')}</div></div>
        <div class="end-veil"></div>
        <div class="end-ring" aria-hidden="true"></div>
        <div class="end-inner">
          <span class="eyebrow rv" style="--i:0">${esc(t.closingTag)}</span>
          <h2 class="rv" style="--i:1">${esc(t.closingTitle)}</h2>
          <div class="end-en rv" style="--i:2">${esc(t.closingEn)}</div>
          ${(L(state.meta.meeting) || L(state.meta.title)) ? `<p class="rv" style="--i:3">${esc(L(state.meta.meeting) || L(state.meta.title))}</p>` : ''}
          ${(contact() || company() || state.meta.client) ? `<div class="end-contact rv" style="--i:4">${esc(contact() || company() || ('TO · ' + state.meta.client))}</div>` : ''}
          <button class="replay rv" data-act="restart" style="--i:5" type="button">↺ ${esc(t.replay)}</button>
        </div>
        <div class="end-brand rv" style="--i:6">${esc(t.poweredBy)}</div>
      </section>`,
    };
  }

  function buildSlides() {
    const f = features();
    const out = [coverSlide(), overviewSlide()];
    state.days.forEach((d, i) => out.push(daySlide(d, i)));
    const picks = picksSlide();
    if (picks) out.push(picks);
    out.push(infoSlide(), endSlide());
    return out;
  }

  /* ---------- 渲染与切换 ---------- */
  function render(keep) {
    const prev = index;
    deck = buildSlides();
    stage.innerHTML = deck.map(s => s.html).join('');
    hydrateIcons(stage);
    buildDots();
    index = keep ? Math.min(prev, deck.length - 1) : 0;
    $$('.slide', stage).forEach((el, i) => el.classList.toggle('is-active', i === index));
    updateChrome();
    document.title = `${cityName()} · ${docTitle()}`;
  }

  function buildDots() {
    dotsEl.innerHTML = deck.map((s, i) =>
      `<button class="dot ${i === index ? 'on' : ''}" data-act="dot" data-index="${i}" title="${esc(s.label)}" aria-label="${esc(s.label)}"></button>`
    ).join('');
  }

  function activate(i, silent) {
    if (!deck.length) return;
    i = Math.max(0, Math.min(deck.length - 1, i));
    const els = $$('.slide', stage);
    els.forEach((el, j) => {
      el.classList.toggle('is-active', j === i);
      el.classList.toggle('is-past', j < i);
      if (j === i) el.scrollTop = 0;
    });
    index = i;
    if (!silent) triggerWipe();
    countUp(els[i]);
    updateChrome();
  }

  function next() { if (index < deck.length - 1) activate(index + 1); }
  function prev() { if (index > 0) activate(index - 1); }

  function triggerWipe() {
    if (!wipeEl || instant) return;
    clearTimeout(wipeTimer);
    wipeEl.classList.remove('run');
    void wipeEl.offsetWidth;
    wipeEl.classList.add('run');
    wipeTimer = setTimeout(() => wipeEl.classList.remove('run'), 1050);
  }

  function countUp(slide) {
    if (!slide) return;
    slide.querySelectorAll('[data-count]').forEach(el => {
      const target = +el.dataset.count || 0;
      if (instant) { el.textContent = String(target); return; }
      const t0 = performance.now();
      const dur = 900;
      const step = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(step);
      };
      el.textContent = '0';
      requestAnimationFrame(step);
    });
  }

  function updateChrome() {
    const t = T();
    counterEl.textContent = `${PAD(index + 1)} / ${PAD(deck.length)}`;
    progressEl.style.width = `${((index + 1) / Math.max(1, deck.length)) * 100}%`;
    $$('.dot', dotsEl).forEach((d, i) => d.classList.toggle('on', i === index));
    const label = deck[index] ? deck[index].label : '';
    $('#footLabel').textContent = `${label} · ${cityName()}`;
    $$('.lang-switch [data-lang]').forEach(b => b.classList.toggle('is-on', b.dataset.lang === lang));
    deckEl.classList.toggle('is-moved', index > 0);
    deckEl.classList.toggle('at-cover', index === 0);
    const hint = $('#hint');
    if (hint) {
      const lab = hint.querySelector('span');
      if (lab) lab.textContent = t.deckHint;
      hint.style.display = index === 0 ? 'none' : '';
    }
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
    if (previewBadge && !previewBadge.hidden) {
      const txt = $('.pb-text');
      if (txt && isPreview) txt.textContent = t.previewWatermark;
      if (txt && demo && !isPreview) {
        txt.textContent = lang === 'zh' ? '示例行程 · 由 SchedPath 序途 生成' : 'Demo itinerary · made with SchedPath';
      }
      if (txt && !demo && !isPreview && !SPStore.isMember()) txt.textContent = t.viewOnly;
    }
  }

  function setLang(l) {
    if (l === lang) return;
    lang = l;
    state.meta.lang = l;
    applyTheme();
    const keep = index;
    render(true);
    index = Math.min(keep, deck.length - 1);
    activate(index, true);
  }

  /* ---------- 事件 ---------- */
  function bind() {
    document.addEventListener('click', (e) => {
      const actEl = e.target.closest('[data-act]');
      if (actEl) {
        e.stopPropagation();
        const act = actEl.dataset.act;
        if (act === 'next') next();
        else if (act === 'prev') prev();
        else if (act === 'dot') activate(+actEl.dataset.index);
        else if (act === 'restart') activate(0);
        else if (act === 'lang') setLang(actEl.dataset.lang);
        else if (act === 'fullscreen') toggleFullscreen();
        else if (act === 'upgrade') location.href = window.SP_SINGLE_FILE ? location.href.split('#')[0] : 'index.html';
        return;
      }
      if (e.target.closest('#stage')) {
        const sel = window.getSelection ? String(window.getSelection()) : '';
        if (sel && sel.length > 2) return;
        next();
      }
    }, true);

    document.addEventListener('keydown', (e) => {
      const onControl = e.target.closest('button, a, input, textarea');
      if (onControl && (e.key === ' ' || e.key === 'Enter')) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ' || e.key === 'PageDown' || e.key === 'Enter') {
        e.preventDefault();
        next();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        prev();
      } else if (e.key === 'Home') {
        e.preventDefault(); activate(0);
      } else if (e.key === 'End') {
        e.preventDefault(); activate(deck.length - 1);
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen();
      }
    });

    let tx = 0, ty = 0, tActive = false;
    stage.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      tx = e.touches[0].clientX;
      ty = e.touches[0].clientY;
      tActive = true;
    }, { passive: true });
    stage.addEventListener('touchend', (e) => {
      if (!tActive) return;
      tActive = false;
      const tc = e.changedTouches[0];
      const dx = tc.clientX - tx;
      const dy = tc.clientY - ty;
      if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) next(); else prev();
      }
    }, { passive: true });

    deckEl.addEventListener('mousemove', (e) => {
      const r = deckEl.getBoundingClientRect();
      const mx = ((e.clientX - r.left) / r.width - .5) * 2;
      const my = ((e.clientY - r.top) / r.height - .5) * 2;
      deckEl.style.setProperty('--mx', mx.toFixed(3));
      deckEl.style.setProperty('--my', my.toFixed(3));
    });
    deckEl.addEventListener('mouseleave', () => {
      deckEl.style.setProperty('--mx', '0');
      deckEl.style.setProperty('--my', '0');
    });

    document.addEventListener('fullscreenchange', () => {
      deckEl.classList.toggle('is-fullscreen', !!document.fullscreenElement);
    });
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      const el = document.documentElement;
      if (el.requestFullscreen) el.requestFullscreen().catch(() => { });
    } else {
      if (document.exitFullscreen) document.exitFullscreen();
    }
  }

  function toast(msg) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `${SPIcon('sparkle')}<span>${esc(msg)}</span>`;
    toastRoot.appendChild(el);
    requestAnimationFrame(() => el.classList.add('in'));
    setTimeout(() => { el.classList.remove('in'); setTimeout(() => el.remove(), 300); }, 3200);
  }

  init();
})();
