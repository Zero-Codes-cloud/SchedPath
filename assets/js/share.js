/* ============================================================
   SchedPath 序途 — 分享页：手动翻页的动画行程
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

  const hash = location.hash.replace(/^#/, '');
  const params = new URLSearchParams(hash);
  let code = params.get('d') || window.SP_SHARE_CODE || null;
  const isPreview = params.get('preview') === '1';
  const isExported = window.SP_EXPORTED === true;
  const instant = params.get('instant') === '1';

  let state = null;
  let city = null;
  let lang = 'zh';
  let deck = [];
  let index = 0;
  let demo = false;

  const esc = (v) => String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  const T = () => SPT(lang);
  const L = (v) => SPL(v, lang);
  const PAD = (n) => String(n).padStart(2, '0');

  function cityName() { return lang === 'en' ? (city.en || city.zh || '') : (city.zh || city.en || ''); }
  function altCity() { return lang === 'en' ? (city.zh || '') : (city.en || ''); }
  function docTitle() { return L(state.meta.title) || cityName(); }
  function meeting() { return L(state.meta.meeting) || docTitle(); }
  function company() { return L(state.meta.company) || ''; }
  function contact() { return L(state.meta.contact) || ''; }
  function dateRange() { return SPDate.range(state.start, state.end, lang); }
  function heroPoi() {
    return (state.highlights && state.highlights[0]) || {
      motif: 'skyline', palette: 'dusk', cat: 'landmark',
      zh: city.zh, en: city.en, desc: { zh: '', en: '' },
    };
  }
  function weekday(iso) {
    const w = SPDate.dow(iso);
    if (lang === 'en') return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][w];
    return ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][w];
  }
  function itemsCount() {
    return state.days.reduce((n, d) => n + d.items.length, 0);
  }
  function dayTitleOf(day, i) {
    return L(day.title) || (day.items[0] ? L(day.items[0].title) : (lang === 'zh' ? `第 ${i + 1} 天` : `Day ${i + 1}`));
  }
  function meetingsCount() {
    return state.days.reduce((n, d) => n + d.items.filter(i => i.type === 'meeting').length, 0);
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
    applyTheme();
    bind();
    render(false);
    updateChrome();
    if (window.SP_SINGLE_FILE) {
      const brand = $('.deck-brand');
      if (brand) brand.href = location.href.split('#')[0];
    }
    if (isExported) {
      const brand = $('.deck-brand');
      if (brand) { brand.removeAttribute('href'); brand.style.cursor = 'default'; }
      if (previewBadge) previewBadge.hidden = true;
    }
    if (isPreview) {
      previewBadge.hidden = false;
      const txt = $('.pb-text');
      if (txt) txt.textContent = T().previewWatermark;
      previewBadge.dataset.act = 'upgrade';
    } else if (demo) {
      previewBadge.hidden = false;
      const ic = previewBadge.querySelector('[data-ico]');
      if (ic) { ic.dataset.ico = 'sparkle'; hydrateIcons(previewBadge); }
      const txt = $('.pb-text');
      if (txt) txt.textContent = lang === 'zh' ? '示例行程 · 由 SchedPath 序途 生成' : 'Demo itinerary · made with SchedPath';
    }
    const startAt = Math.max(0, (parseInt(params.get('s'), 10) || 1) - 1);
    if (instant) deckEl.classList.add('no-anim');
    const target = Math.min(startAt, deck.length - 1);
    requestAnimationFrame(() => {
      bootEl.classList.add('is-off');
      if (instant) activate(target, true);
      else setTimeout(() => { activate(target, true); }, 120);
    });
  }

  async function loadState() {
    if (code) {
      try {
        const res = await SPStore.decodeShare(code);
        state = res.state;
        city = res.city || SPStore.cityOf(state);
        return;
      } catch (e) {
        demo = true;
      }
    } else {
      demo = true;
    }
    state = SPDemoState();
    city = SPStore.cityOf(state);
    if (demo && code) {
      setTimeout(() => toast(T().shareInvalid), 700);
    }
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
        <div class="cover-art" aria-hidden="true">${SP_ART.poster(hero.motif || 'skyline', hero.palette || 'dusk')}</div>
        <div class="cover-blend"></div>
        <div class="sparks" aria-hidden="true">${sparks(18)}</div>
        <div class="cover-inner">
          <div class="cover-top rv" style="--i:0">
            <span class="eyebrow">${esc(t.coverTag)}</span>
            <span class="cover-year">${year}</span>
          </div>
          <div class="cover-main">
            <div class="cover-kicker rv" style="--i:1">${esc(t.destinationLabel)} / ${esc(city.en || '')}</div>
            <h1 class="rv" style="--i:2">${esc(cityName())}</h1>
            <div class="cover-latin rv" style="--i:3">${esc(lang === 'en' ? (city.zh || city.en || '') : (city.en || city.zh || ''))}</div>
            <div class="cover-rule rv" style="--i:4"><i></i></div>
            <div class="cover-facts rv" style="--i:5">
              <div><b>${esc(dateRange())}</b><span>${esc(t.dateLabel)}</span></div>
              <div><b>${state.days.length}</b><span>${lang === 'zh' ? '天行程' : 'days'}</span></div>
              <div><b>${state.highlights.length}</b><span>${lang === 'zh' ? '个城市亮点' : 'highlights'}</span></div>
            </div>
          </div>
          <div class="cover-bottom">
            <div class="cover-event rv" style="--i:6">
              <span class="ce-name">${esc(meeting())}</span>
              <span class="ce-company">${esc(company())}</span>
            </div>
            <div class="cover-cta rv" style="--i:7">${esc(t.clickNext)}<i></i></div>
          </div>
        </div>
      </section>`,
    };
  }

  function overviewSlide() {
    const t = T();
    const hn = state.highlights;
    return {
      kind: 'overview', label: t.overviewTag,
      html: `<section class="slide slide-overview">
        <div class="slide-pad ov-grid">
          <div class="ov-left">
            <span class="eyebrow rv" style="--i:0">OVERVIEW <i>/</i> ${esc(t.overview)}</span>
            <h2 class="slide-title ov-title rv" style="--i:1">${lang === 'zh' ? `${state.days.length} 天，<em>一条清晰的路线</em>` : `${state.days.length} days, <em>one clear route</em>`}</h2>
            <div class="ov-stats">
              <div class="stat rv" style="--i:2"><b>${state.days.length}</b><span>${lang === 'zh' ? '天行程' : 'days'}</span></div>
              <div class="stat rv" style="--i:3"><b>${itemsCount()}</b><span>${lang === 'zh' ? '项安排' : 'entries'}</span></div>
              <div class="stat rv" style="--i:4"><b>${meetingsCount()}</b><span>${lang === 'zh' ? '场会议' : 'sessions'}</span></div>
              <div class="stat rv" style="--i:5"><b>${hn.length}</b><span>${lang === 'zh' ? '个城市亮点' : 'highlights'}</span></div>
            </div>
            <div class="ov-art-strip rv" style="--i:6">
              ${hn.slice(0, 3).map(p => `<div class="ov-thumb">${SP_ART.poster(p.motif || 'skyline', p.palette || 'dusk')}</div>`).join('')}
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
    const hero = state.highlights.length ? state.highlights[i % state.highlights.length] : heroPoi();
    return {
      kind: 'day', label: `${t.day} ${PAD(i + 1)}`,
      html: `<section class="slide slide-day ${dense ? 'dense' : ''}">
        <div class="slide-pad day-grid">
          <div class="day-main">
            <div class="day-head">
              <span class="eyebrow rv" style="--i:0">${esc(t.day)} ${PAD(i + 1)} <i>/</i> ${esc(SPDate.short(day.date))} · ${esc(weekday(day.date))}</span>
              <h2 class="slide-title rv" style="--i:1">${esc(dayTitleOf(day, i))}</h2>
            </div>
            <div class="timeline">
              ${day.items.length ? day.items.map((it, j) => {
                const tp = SPType(it.type);
                return `<div class="ti rv" style="--i:${j + 2}">
                  <div class="ti-time">${esc(it.time || '')}</div>
                  <div class="ti-rail"><i></i></div>
                  <div class="ti-body">
                    <div class="ti-top">
                      <span class="ti-type">${esc(SPTypeLabel(it.type, lang))}</span>
                      <h3>${esc(L(it.title))}</h3>
                    </div>
                    ${L(it.place) ? `<p class="ti-place">${esc(L(it.place))}${it.ref ? ' · ' + esc(it.ref) : ''}</p>` : (it.ref ? `<p class="ti-place">${esc(it.ref)}</p>` : '')}
                    ${L(it.note) ? `<p class="ti-note">${esc(L(it.note))}</p>` : ''}
                  </div>
                </div>`;
              }).join('') : `<p class="ti-note">${esc(t.noItems)}</p>`}
            </div>
          </div>
          <aside class="day-art rv" style="--i:1">
            <div class="poster-frame">${SP_ART.poster(hero.motif || 'skyline', hero.palette || 'dusk')}</div>
            <div class="poster-label">
              <span>${esc(SPPoiText(hero, lang))}</span>
              <em>${esc(SPCat(hero.cat)[lang === 'zh' ? 'zh' : 'en'])}</em>
            </div>
          </aside>
        </div>
      </section>`,
    };
  }

  function poiSlide(poi, i) {
    const t = T();
    const flip = i % 2 === 1;
    const alt = lang === 'zh' ? (poi.en || '') : (poi.zh || '');
    return {
      kind: 'poi', label: SPPoiText(poi, lang),
      html: `<section class="slide slide-poi ${flip ? 'flip' : ''}">
        <div class="poi-art" aria-hidden="true">
          ${SP_ART.poster(poi.motif || 'skyline', poi.palette || 'dusk')}
          <div class="poi-art-veil"></div>
          <span class="poi-big-index">${PAD(i + 1)}</span>
        </div>
        <div class="poi-copy">
          <span class="eyebrow rv" style="--i:0">LOCAL HIGHLIGHT <i>/</i> ${esc(city.en || '')}</span>
          <div class="poi-cat rv" style="--i:1">${esc(SPCat(poi.cat)[lang === 'zh' ? 'zh' : 'en'])}</div>
          <h2 class="rv" style="--i:2">${esc(SPPoiText(poi, lang))}</h2>
          <div class="poi-alt rv" style="--i:3">${esc(alt)}</div>
          <div class="poi-rule rv" style="--i:4"></div>
          <p class="rv" style="--i:5">${esc(SPPoiDesc(poi, lang) || '—')}</p>
          <div class="poi-foot rv" style="--i:6">
            <span>${esc(cityName())}</span>
            <span>${PAD(i + 1)} / ${PAD(state.highlights.length)}</span>
          </div>
        </div>
      </section>`,
    };
  }

  function infoSlide() {
    const t = T();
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
        <div class="slide-pad info-wrap">
          <span class="eyebrow rv" style="--i:0">PRACTICAL <i>/</i> ${esc(t.practical)}</span>
          <h2 class="slide-title rv" style="--i:1">${lang === 'zh' ? '抵达之前，<em>先知道这些</em>' : 'Before you arrive'}</h2>
          <div class="info-cards">
            ${pairs.map(([ic, k, v], i) => `<div class="info-card rv" style="--i:${i + 2}">
              <span class="info-ico">${SPIcon(ic)}</span>
              <div><span>${esc(k)}</span><b>${esc(v)}</b></div>
            </div>`).join('')}
          </div>
          <div class="info-bottom">
            ${notes ? `<div class="info-note rv" style="--i:${pairs.length + 2}">
              <span>“</span><p>${esc(notes)}</p>
            </div>` : `<div></div>`}
            <div class="info-side rv" style="--i:${pairs.length + 3}">
              <span>${esc(t.contactLabel)}</span>
              <b>${esc(contact() || company())}</b>
              <span>${esc(t.preparedBy)}</span>
              <b>${esc(company() || meeting())}</b>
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
        <div class="end-art" aria-hidden="true">${SP_ART.poster(hero.motif || 'skyline', hero.palette || 'dusk')}</div>
        <div class="end-veil"></div>
        <div class="end-inner">
          <span class="eyebrow rv" style="--i:0">${esc(t.closingTag)}</span>
          <h2 class="rv" style="--i:1">${esc(t.closingTitle)}</h2>
          <div class="end-en rv" style="--i:2">${esc(t.closingEn)}</div>
          <p class="rv" style="--i:3">${esc(meeting())}</p>
          <div class="end-contact rv" style="--i:4">${esc(contact() || company())}</div>
          <button class="replay rv" data-act="restart" style="--i:5" type="button">↺ ${esc(t.replay)}</button>
        </div>
        <div class="end-brand">${esc(t.poweredBy)}</div>
      </section>`,
    };
  }

  function buildSlides() {
    const out = [coverSlide(), overviewSlide()];
    state.days.forEach((d, i) => out.push(daySlide(d, i)));
    state.highlights.forEach((p, i) => out.push(poiSlide(p, i)));
    out.push(infoSlide());
    out.push(endSlide());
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

  function activate(i, instant) {
    if (!deck.length) return;
    i = Math.max(0, Math.min(deck.length - 1, i));
    const els = $$('.slide', stage);
    els.forEach((el, j) => {
      el.classList.toggle('is-active', j === i);
      el.classList.toggle('is-past', j < i);
      if (j === i) el.scrollTop = 0;
    });
    index = i;
    if (i > 0) deckEl.classList.add('is-moved');
    updateChrome();
  }

  function next() { if (index < deck.length - 1) activate(index + 1); }
  function prev() { if (index > 0) activate(index - 1); }

  function updateChrome() {
    const t = T();
    counterEl.textContent = `${PAD(index + 1)} / ${PAD(deck.length)}`;
    progressEl.style.width = `${((index + 1) / Math.max(1, deck.length)) * 100}%`;
    $$('.dot', dotsEl).forEach((d, i) => d.classList.toggle('on', i === index));
    $('#footLabel').textContent = `${cityName()} · ${docTitle()}`;
    $$('.lang-switch [data-lang]').forEach(b => b.classList.toggle('is-on', b.dataset.lang === lang));
    deckEl.classList.toggle('is-moved', index > 0);
    deckEl.classList.toggle('at-cover', index === 0);
    const hint = $('#hint');
    if (hint) {
      const lab = hint.querySelector('span');
      if (lab) lab.textContent = T().deckHint;
      hint.style.display = index === 0 ? 'none' : '';
    }
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
    if (previewBadge && !previewBadge.hidden) {
      const txt = $('.pb-text');
      if (txt && isPreview) txt.textContent = t.previewWatermark;
      if (txt && demo && !isPreview) {
        txt.textContent = lang === 'zh' ? '示例行程 · 由 SchedPath 序途 生成' : 'Demo itinerary · made with SchedPath';
      }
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
      if (e.target.closest('button, a, input, textarea')) return;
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
      const t = e.changedTouches[0];
      const dx = t.clientX - tx;
      const dy = t.clientY - ty;
      if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) next(); else prev();
      }
    }, { passive: true });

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
