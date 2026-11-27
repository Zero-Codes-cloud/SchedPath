/* ============================================================
   SchedPath 序途 — 程序化插画 (Procedural SVG posters)
   每个城市亮点对应一张 400x500 的扁平旅行海报
   无外部图片依赖，离线 / 打印 / 分享链接均可渲染
   ============================================================ */

const SP_ART = (() => {
  const G = 392; // 地平线

  const PALETTES = {
    dusk: { id: 'dusk', sky: ['#221F3B', '#5A4A6B', '#C77B62'], sun: '#F5C27A', cloud: '#6F5C78', far: '#4C3F5E', mid: '#372E4A', fg: '#241E36', ground: '#1B1629', accent: '#F2B37C', ink: '#120E1E', light: '#F6E9D8' },
    jade: { id: 'jade', sky: ['#0F3B33', '#2C6D59', '#9EC3A4'], sun: '#F1D49A', cloud: '#3E7F6D', far: '#2A6252', mid: '#1C4A3E', fg: '#123A31', ground: '#0B2721', accent: '#E7C98F', ink: '#071A16', light: '#F4EFE0' },
    sand: { id: 'sand', sky: ['#C97B4A', '#E3A76B', '#F3D3A1'], sun: '#FFF1CE', cloud: '#E8B27D', far: '#C08959', mid: '#9C6A44', fg: '#6B4530', ground: '#4E3223', accent: '#F6E3B8', ink: '#33200F', light: '#FFF6E4' },
    ink: { id: 'ink', sky: ['#0B1622', '#17304A', '#3B6C86'], sun: '#DCE8E4', cloud: '#20415B', far: '#163247', mid: '#0F2536', fg: '#081521', ground: '#050E17', accent: '#9BC4D0', ink: '#03090F', light: '#E6F0F0' },
    rose: { id: 'rose', sky: ['#3A1F3B', '#8B4A5E', '#E39A86'], sun: '#FBD9B4', cloud: '#9B5A6A', far: '#713C50', mid: '#522B3C', fg: '#361C2A', ground: '#26121C', accent: '#F5C6A5', ink: '#1A0A12', light: '#FBEDE3' },
    amber: { id: 'amber', sky: ['#4A2A16', '#A15A24', '#E8A34C'], sun: '#FFE6A9', cloud: '#B4702F', far: '#8A4E22', mid: '#653716', fg: '#43240F', ground: '#2E1708', accent: '#FFD08A', ink: '#241005', light: '#FFF3D6' },
    sea: { id: 'sea', sky: ['#0B2B42', '#1D5B74', '#7FB6BC'], sun: '#EAF2E4', cloud: '#2B6B7E', far: '#1E5265', mid: '#143A4B', fg: '#0C2836', ground: '#071B25', water: '#123A4D', accent: '#A9D8D4', ink: '#041016', light: '#EAF6F4' },
    plum: { id: 'plum', sky: ['#1C1730', '#443566', '#9A6E9C'], sun: '#F0D3D8', cloud: '#55427A', far: '#3C2F5B', mid: '#2A2043', fg: '#1A142C', ground: '#100C1C', accent: '#D9AFCB', ink: '#08040F', light: '#F6E9F1' },
    brick: { id: 'brick', sky: ['#3C1712', '#8A3624', '#D98254'], sun: '#FCD9A8', cloud: '#9C452B', far: '#77301F', mid: '#542113', fg: '#36150C', ground: '#240D06', accent: '#F0B183', ink: '#180704', light: '#FBEBDD' },
  };

  const FOOD = new Set(['bowl', 'dumpling', 'skewer', 'tea', 'crab', 'sushi', 'bakery', 'burger']);

  const MOTIF_INFO = [
    { id: 'towers', zh: '三塔空中花园', en: 'Sky park towers' },
    { id: 'talltower', zh: '高塔', en: 'Tall tower' },
    { id: 'pearl', zh: '球体塔', en: 'Sphere tower' },
    { id: 'eiffel', zh: '铁塔', en: 'Lattice tower' },
    { id: 'gate', zh: '城门 / 牌楼', en: 'Gate' },
    { id: 'temple', zh: '庙宇', en: 'Temple' },
    { id: 'pagoda', zh: '塔楼', en: 'Pagoda' },
    { id: 'dome', zh: '穹顶建筑', en: 'Dome' },
    { id: 'wall', zh: '城墙', en: 'City wall' },
    { id: 'bridge', zh: '大桥', en: 'Bridge' },
    { id: 'wheel', zh: '摩天轮', en: 'Ferris wheel' },
    { id: 'peak', zh: '山峦', en: 'Mountains' },
    { id: 'garden', zh: '花园', en: 'Garden' },
    { id: 'skyline', zh: '天际线', en: 'Skyline' },
    { id: 'market', zh: '市集', en: 'Market' },
    { id: 'statue', zh: '雕像', en: 'Statue' },
    { id: 'opera', zh: '贝壳建筑', en: 'Shell building' },
    { id: 'boat', zh: '船', en: 'Boat' },
    { id: 'palm', zh: '海滩', en: 'Beach' },
    { id: 'panda', zh: '熊猫', en: 'Panda' },
    { id: 'bowl', zh: '面食 / 汤', en: 'Bowl' },
    { id: 'dumpling', zh: '点心', en: 'Dumplings' },
    { id: 'skewer', zh: '烧烤', en: 'Skewers' },
    { id: 'tea', zh: '茶', en: 'Tea' },
    { id: 'crab', zh: '海鲜', en: 'Seafood' },
    { id: 'sushi', zh: '寿司', en: 'Sushi' },
    { id: 'bakery', zh: '烘焙', en: 'Bakery' },
    { id: 'burger', zh: '汉堡', en: 'Burger' },
  ];

  /* ---------- 小工具 ---------- */
  const r = (x, y, w, h, fill, extra = '') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
  const c = (x, y, rad, fill, extra = '') =>
    `<circle cx="${x}" cy="${y}" r="${rad}" fill="${fill}" ${extra}/>`;
  const e = (x, y, rx, ry, fill, extra = '') =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;

  function windows(x, y, cols, rows, w, h, gapX, gapY, fill, op = 0.5) {
    let s = '';
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        s += `<rect x="${x + i * (w + gapX)}" y="${y + j * (h + gapY)}" width="${w}" height="${h}" fill="${fill}"/>`;
      }
    }
    return `<g opacity="${op}">${s}</g>`;
  }

  function steam(x, y, color, op = 0.55, scale = 1) {
    return `<g transform="translate(${x} ${y}) scale(${scale}) translate(${-x} ${-y})" stroke="${color}" stroke-width="3.4" fill="none" stroke-linecap="round" opacity="${op}">
      <path d="M${x} ${y} c-11 -13 10 -22 1 -36 c-8 -12 8 -20 3 -30"/>
      <path d="M${x + 22} ${y + 4} c-9 -12 9 -20 1 -33" opacity=".65"/>
    </g>`;
  }

  function birds(p, op = 0.45) {
    return `<g stroke="${p.ink}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="${op}">
      <path d="M84 108 q7 -7 14 0 q7 -7 14 0"/>
      <path d="M118 92 q5 -5 10 0 q5 -5 10 0" opacity=".8"/>
      <path d="M64 132 q4 -4 8 0 q4 -4 8 0" opacity=".6"/>
    </g>`;
  }

  function ground(p, water = false) {
    const base = water ? (p.water || p.ground) : p.ground;
    return `${r(0, G, 400, 500 - G, base)}
      <path d="M0 ${G} H400" stroke="${p.accent}" stroke-width="1.4" opacity=".28"/>
      ${water ? `<g opacity=".18" stroke="${p.light}" stroke-width="2">
        <path d="M30 ${G + 24} h90 M160 ${G + 46} h120 M60 ${G + 70} h60 M250 ${G + 88} h70"/>`
        : `<g opacity=".16" stroke="${p.light}" stroke-width="1.6">
        <path d="M20 ${G + 30} h70 M150 ${G + 55} h90 M60 ${G + 80} h50"/>`}</g>}`;
  }

  /* ---------- 动机（motif）---------- */
  const MOTIFS = {
    towers(p) {
      const t = (x, top, w) => `
        <path d="M${x} ${G} L${x + 4} ${top} L${x + w - 4} ${top} L${x + w} ${G} Z" fill="${p.fg}"/>
        ${windows(x + 12, top + 26, 3, 9, 7, 5, 6, 22, p.accent, 0.45)}
        <path d="M${x + 4} ${top} L${x + w - 4} ${top}" stroke="${p.accent}" stroke-width="2" opacity=".5"/>`;
      return `<g>
        ${t(90, 184, 54)}${t(168, 158, 54)}${t(246, 178, 54)}
        <path d="M82 180 Q200 140 310 180 L310 196 Q200 156 82 196 Z" fill="${p.fg}"/>
        <path d="M82 178 Q200 138 310 178" stroke="${p.accent}" stroke-width="2.6" fill="none" opacity=".85"/>
        ${r(318, G - 6, 46, 9, p.fg, 'rx="4.5"')}
        ${r(336, G - 24, 12, 20, p.fg, 'rx="4"')}
      </g>`;
    },

    talltower(p) {
      return `<g>
        <path d="M170 ${G} L186 200 L194 116 L198 74 L202 74 L206 116 L214 200 L230 ${G} Z" fill="${p.fg}"/>
        <path d="M198 74 V52" stroke="${p.accent}" stroke-width="2.5"/>
        ${c(198, 49, 4, p.accent)}
        <g opacity=".5" stroke="${p.accent}" stroke-width="2">
          <path d="M181 260 h38 M178 300 h44 M175 340 h50"/>
        </g>
        <path d="M186 200 L214 200" stroke="${p.light}" stroke-width="2" opacity=".35"/>
        ${r(292, 260, 34, 132, p.fg)}
        ${windows(299, 274, 2, 5, 6, 8, 8, 14, p.accent, .35)}
        ${r(60, 310, 42, 82, p.fg)}
        ${windows(68, 322, 2, 3, 6, 7, 10, 14, p.accent, .3)}
      </g>`;
    },

    pearl(p) {
      return `<g>
        <path d="M196 150 h8 V${G} h-8 Z" fill="${p.fg}"/>
        <path d="M200 150 V104" stroke="${p.fg}" stroke-width="4"/>
        ${c(200, 100, 4, p.accent)}
        ${c(200, 236, 33, p.fg)}${c(200, 236, 33, 'none', `stroke="${p.accent}" stroke-width="2" opacity=".55"`)}
        ${c(200, 314, 41, p.fg)}${c(200, 314, 41, 'none', `stroke="${p.accent}" stroke-width="2" opacity=".55"`)}
        <path d="M196 236 h8 M196 314 h8" stroke="${p.accent}" stroke-width="2" opacity=".6"/>
        <path d="M196 ${G} L150 ${G} M204 ${G} L250 ${G}" stroke="${p.fg}" stroke-width="7" opacity=".9"/>
        <path d="M170 ${G - 40} L196 ${G - 60} M230 ${G - 40} L204 ${G - 60}" stroke="${p.fg}" stroke-width="4" opacity=".55"/>
        ${c(200, 236, 8, p.accent, 'opacity=".5"')}
      </g>`;
    },

    eiffel(p) {
      return `<g>
        <g fill="none" stroke="${p.fg}" stroke-width="7" stroke-linecap="round">
          <path d="M150 ${G} Q184 300 192 176 L208 176 Q216 300 250 ${G}"/>
          <path d="M192 176 Q200 132 200 96 Q200 132 208 176"/>
          <path d="M200 96 V64"/>
        </g>
        <g stroke="${p.fg}" stroke-width="4" fill="none" opacity=".95">
          <path d="M164 ${G - 6} L236 ${G - 6}"/>
          <path d="M172 320 H228 M179 268 H221 M186 222 H214"/>
          <path d="M170 340 L228 300 M230 340 L172 300 M180 290 L218 258 M220 290 L182 258"/>
        </g>
        <path d="M156 ${G} Q190 300 196 190 L204 190 Q210 300 244 ${G}" fill="${p.ink}" opacity=".28"/>
        ${r(176, 172, 48, 8, p.fg, 'rx="2"')}
        ${r(184, 344, 32, 7, p.fg, 'rx="2"')}
        ${c(200, 60, 3.5, p.accent)}
        ${windows(120, G - 60, 2, 2, 5, 6, 8, 12, p.accent, .4)}
        ${r(286, 300, 26, 92, p.fg)}${r(318, 336, 34, 56, p.fg)}
        ${windows(292, 312, 2, 3, 5, 6, 8, 12, p.accent, .3)}
      </g>`;
    },

    gate(p) {
      return `<g>
        ${r(62, 300, 276, 92, p.fg)}
        <path d="M46 300 Q200 244 354 300 L334 316 Q200 268 66 316 Z" fill="${p.mid}"/>
        <path d="M46 300 Q200 244 354 300" stroke="${p.accent}" stroke-width="2.4" fill="none" opacity=".75"/>
        <path d="M96 258 Q200 216 304 258 L296 268 Q200 230 104 268 Z" fill="${p.mid}"/>
        <path d="M96 258 Q200 216 304 258" stroke="${p.accent}" stroke-width="2" fill="none" opacity=".65"/>
        ${r(168, 250, 64, 10, p.fg)}
        ${r(178, 336, 44, 56, p.ground, 'rx="22"')}
        ${r(128, 352, 34, 40, p.ground, 'rx="17"')}
        ${r(238, 352, 34, 40, p.ground, 'rx="17"')}
        ${c(200, 322, 7, p.accent, 'opacity=".8"')}
        ${c(144, 322, 5, p.accent, 'opacity=".7"')}
        ${c(256, 322, 5, p.accent, 'opacity=".7"')}
        ${r(60, 292, 280, 6, p.accent, 'opacity=".35"')}
      </g>`;
    },

    temple(p) {
      return `<g>
        <path d="M200 152 V132" stroke="${p.accent}" stroke-width="3"/>
        ${c(200, 128, 6, p.accent)}
        ${e(200, 162, 22, 7, p.accent)}
        ${e(200, 186, 66, 20, p.mid)}
        ${e(200, 182, 66, 17, p.fg)}
        ${r(158, 186, 84, 30, p.fg)}
        ${e(200, 226, 92, 24, p.mid)}
        ${e(200, 222, 92, 21, p.fg)}
        ${r(138, 226, 124, 42, p.fg)}
        ${e(200, 278, 120, 28, p.mid)}
        ${e(200, 274, 120, 25, p.fg)}
        ${r(108, 278, 184, 60, p.fg)}
        <path d="M124 290 h152 M124 306 h152" stroke="${p.accent}" stroke-width="1.5" opacity=".35"/>
        ${r(76, 338, 248, 14, p.mid)}
        ${r(96, 352, 208, 12, p.mid, 'opacity=".8"')}
        ${r(116, 364, 168, 12, p.mid, 'opacity=".6"')}
        ${r(176, 300, 48, 38, p.ground, 'rx="4"')}
        ${c(148, 302, 5, p.accent, 'opacity=".7"')}
        ${c(252, 302, 5, p.accent, 'opacity=".7"')}
        <path d="M108 278 Q200 248 292 278" stroke="${p.accent}" stroke-width="2" fill="none" opacity=".6"/>
      </g>`;
    },

    pagoda(p) {
      let tiers = '';
      for (let i = 0; i < 5; i++) {
        const y = 330 - i * 44;
        const half = 102 - i * 13;
        const bodyW = half * 1.15;
        tiers += `
          ${r(200 - bodyW / 2, y - 30, bodyW, 32, p.fg)}
          <path d="M${200 - half} ${y} Q200 ${y - 30} ${200 + half} ${y} L${200 + half - 16} ${y + 9} Q200 ${y - 12} ${200 - half + 16} ${y + 9} Z" fill="${p.mid}"/>
          <path d="M${200 - half} ${y} Q200 ${y - 30} ${200 + half} ${y}" stroke="${p.accent}" stroke-width="2" fill="none" opacity=".6"/>`;
      }
      return `<g>
        ${tiers}
        <path d="M200 122 V86" stroke="${p.fg}" stroke-width="4"/>
        ${c(200, 82, 5, p.accent)}
        ${r(154, 330, 92, 12, p.mid)}
        ${r(176, 342, 48, 10, p.mid, 'opacity=".8"')}
        ${r(90, 360, 220, 32, p.fg, 'opacity=".85"')}
        ${windows(110, 370, 6, 1, 14, 12, 18, 0, p.accent, .35)}
      </g>`;
    },

    dome(p) {
      return `<g>
        ${r(72, 372, 256, 20, p.mid)}
        ${r(92, 356, 216, 16, p.mid, 'opacity=".85"')}
        ${r(116, 282, 168, 76, p.fg)}
        <path d="M120 282 Q120 208 200 186 Q280 208 280 282 Z" fill="${p.mid}"/>
        <path d="M200 186 Q200 208 200 282" stroke="${p.accent}" stroke-width="1.6" opacity=".4"/>
        <g stroke="${p.accent}" stroke-width="1.6" fill="none" opacity=".28">
          <path d="M128 270 Q130 216 200 194 Q270 216 272 270"/>
          <path d="M140 282 Q142 224 200 202 Q258 224 260 282"/>
        </g>
        ${r(192, 166, 16, 22, p.fg)}
        ${c(200, 160, 8, p.accent)}
        ${r(130, 296, 16, 60, p.light, 'opacity=".22"')}
        ${r(158, 296, 16, 60, p.light, 'opacity=".22"')}
        ${r(186, 296, 16, 60, p.light, 'opacity=".22"')}
        ${r(214, 296, 16, 60, p.light, 'opacity=".22"')}
        ${r(242, 296, 16, 60, p.light, 'opacity=".22"')}
        ${r(116, 282, 168, 6, p.accent, 'opacity=".35"')}
        ${r(176, 318, 48, 38, p.ground, 'rx="24"')}
      </g>`;
    },

    wall(p) {
      return `<g>
        <path d="M0 330 Q90 288 160 316 T320 300 T400 322 V392 H0 Z" fill="${p.far}" opacity=".7"/>
        <path d="M0 356 Q100 310 180 340 T400 336 V392 H0 Z" fill="${p.mid}" opacity=".9"/>
        <path d="M0 340 Q80 300 164 326 T400 318" fill="none" stroke="${p.fg}" stroke-width="16" stroke-linecap="round"/>
        <path d="M0 334 Q80 294 164 320 T400 312" fill="none" stroke="${p.accent}" stroke-width="2" opacity=".3"/>
        <g fill="${p.fg}">
          ${r(40, 310, 9, 16, p.fg)}${r(66, 303, 9, 16, p.fg)}${r(92, 299, 9, 16, p.fg)}
          ${r(118, 300, 9, 16, p.fg)}${r(144, 303, 9, 16, p.fg)}${r(170, 308, 9, 16, p.fg)}
          ${r(240, 303, 9, 16, p.fg)}${r(266, 300, 9, 16, p.fg)}${r(292, 300, 9, 16, p.fg)}
          ${r(318, 303, 9, 16, p.fg)}${r(344, 308, 9, 16, p.fg)}${r(370, 312, 9, 16, p.fg)}
        </g>
        ${r(196, 288, 26, 44, p.fg)}
        <path d="M188 288 h42 v-10 h-42 Z" fill="${p.mid}"/>
        <path d="M192 278 h34" stroke="${p.accent}" stroke-width="2" opacity=".5"/>
        ${r(202, 300, 14, 18, p.ground, 'rx="2"')}
        ${r(226, 296, 9, 16, p.fg)}
      </g>`;
    },

    bridge(p) {
      return `<g>
        <path d="M20 292 Q120 196 200 240 Q280 196 380 292" fill="none" stroke="${p.accent}" stroke-width="3" opacity=".8"/>
        <g stroke="${p.accent}" stroke-width="1.4" opacity=".35">
          <path d="M60 280 V340 M100 254 V340 M140 236 V340 M240 236 V340 M280 254 V340 M320 280 V340"/>
        </g>
        ${r(24, 338, 352, 10, p.fg)}
        <path d="M22 348 h358" stroke="${p.accent}" stroke-width="1.6" opacity=".35"/>
        <g fill="${p.fg}">
          ${r(120, 214, 14, 128, p.fg)}${r(266, 214, 14, 128, p.fg)}
          ${r(104, 206, 46, 10, p.fg, 'rx="2"')}${r(250, 206, 46, 10, p.fg, 'rx="2"')}
          ${r(114, 334, 34, 8, p.fg)}${r(252, 334, 34, 8, p.fg)}
        </g>
        ${r(160, 330, 26, 8, p.accent, 'opacity=".75"')}
        ${r(220, 330, 22, 8, p.accent, 'opacity=".6"')}
        ${c(127, 230, 3, p.sun)}${c(273, 230, 3, p.sun)}
      </g>`;
    },

    wheel(p) {
      const spokes = (() => {
        let s = '';
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2;
          const x = 200 + Math.cos(a) * 104, y = 250 + Math.sin(a) * 104;
          s += `<line x1="200" y1="250" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`;
          s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6.5" fill="${p.accent}" opacity=".8"/>`;
        }
        return s;
      })();
      return `<g>
        <circle cx="200" cy="250" r="104" fill="none" stroke="${p.fg}" stroke-width="5"/>
        <circle cx="200" cy="250" r="98" fill="none" stroke="${p.accent}" stroke-width="1.5" opacity=".4"/>
        <g stroke="${p.fg}" stroke-width="2" opacity=".8">${spokes}</g>
        ${c(200, 250, 11, p.fg)}${c(200, 250, 4, p.accent)}
        <path d="M200 250 L150 392 M200 250 L250 392 M164 392 L200 300 L236 392" stroke="${p.fg}" stroke-width="6" fill="none"/>
        ${r(140, 386, 120, 8, p.fg, 'rx="4"')}
        ${c(200, 146, 2.6, p.light)}
        ${c(200, 354, 2.6, p.light)}
      </g>`;
    },

    peak(p) {
      return `<g>
        <path d="M-10 392 L96 214 L162 310 L214 236 L300 392 Z" fill="${p.far}"/>
        <path d="M120 392 L240 190 L360 392 Z" fill="${p.mid}"/>
        <path d="M240 190 L266 236 L252 232 L240 246 L228 230 L214 236 Z" fill="${p.light}" opacity=".75"/>
        <path d="M-10 392 L74 292 L150 392 Z" fill="${p.fg}"/>
        <path d="M290 392 L344 300 L400 392 Z" fill="${p.fg}"/>
        <path d="M120 392 L240 190 L250 208 L140 392 Z" fill="${p.ink}" opacity=".25"/>
        <g opacity=".28" stroke="${p.light}" stroke-width="2">
          <path d="M176 320 L200 290 M206 330 L226 302"/>
        </g>
        ${r(0, 384, 400, 8, p.ground, 'opacity=".9"')}
      </g>`;
    },

    garden(p) {
      const tree = (x, h, w, i) => {
        const topY = G - h;
        return `<g>
          <path d="M${x} ${G} C${x - 3} ${G - h * .4} ${x + 5} ${G - h * .7} ${x} ${topY + 26}" stroke="${p.fg}" stroke-width="${7 - i}" fill="none"/>
          <path d="M${x - w} ${topY + 34} Q${x - w * .9} ${topY} ${x} ${topY} Q${x + w * .9} ${topY} ${x + w} ${topY + 34} Q${x} ${topY + 56} ${x - w} ${topY + 34} Z" fill="${p.mid}"/>
          <path d="M${x - w} ${topY + 34} Q${x} ${topY + 12} ${x + w} ${topY + 34}" stroke="${p.accent}" stroke-width="2" fill="none" opacity=".7"/>
          <g fill="${p.sun}" opacity=".9">
            ${c(x - w * .55, topY + 38, 2.4)}${c(x - w * .2, topY + 46, 2.4)}${c(x + w * .18, topY + 43, 2.4)}${c(x + w * .52, topY + 34, 2.4)}
          </g>
        </g>`;
      };
      return `<g>
        ${tree(96, 190, 54, 0)}
        ${tree(200, 250, 66, 1)}
        ${tree(304, 170, 46, 2)}
        <path d="M0 372 Q120 352 200 366 T400 360" stroke="${p.mid}" stroke-width="8" fill="none" opacity=".8"/>
        <g fill="${p.fg}" opacity=".9">
          ${c(40, 380, 12)}${c(62, 388, 9)}${c(346, 380, 14)}${c(372, 388, 9)}
        </g>
        <path d="M28 392 q10 -26 22 0 M340 392 q12 -30 26 0" stroke="${p.fg}" stroke-width="5" fill="none"/>
      </g>`;
    },

    skyline(p) {
      const b = [
        [18, 120, 34], [58, 196, 30], [94, 150, 40], [140, 250, 34], [180, 180, 46],
        [232, 292, 40], [278, 206, 32], [316, 160, 28], [350, 120, 34],
      ];
      let build = '';
      b.forEach(([x, h, w], i) => {
        build += r(x, G - h, w, h, i % 3 === 0 ? p.fg : p.mid);
        build += windows(x + 6, G - h + 12, Math.max(2, Math.floor(w / 12)), Math.max(3, Math.floor(h / 30)), 4, 5, 5, 12, p.accent, 0.4);
      });
      return `<g>
        ${build}
        <path d="M200 100 V72" stroke="${p.fg}" stroke-width="3"/>
        ${c(200, 68, 3.5, p.accent)}
        <path d="M250 140 V118" stroke="${p.fg}" stroke-width="2.4"/>
        ${r(0, G - 4, 400, 4, p.accent, 'opacity=".25"')}
      </g>`;
    },

    market(p) {
      const stall = (x, w, c1, c2) => `
        <g>
          ${r(x, 306, w, 86, p.fg)}
          <path d="M${x - 6} 306 L${x + w + 6} 306 L${x + w - 4} 280 L${x + 8} 280 Z" fill="${c1}"/>
          <g fill="${c2}" opacity=".85">
            ${r(x + 8, 282, (w - 12) / 4, 22, c2)}${r(x + 8 + (w - 12) / 2, 282, (w - 12) / 4, 22, c2)}
          </g>
          ${r(x + 8, 330, w - 16, 6, p.accent, 'opacity=".55"')}
          ${r(x + 10, 344, w - 20, 34, p.ground, 'opacity=".5"')}
          ${c(x + w / 2, 320, 6, p.sun, 'opacity=".85"')}
        </g>`;
      return `<g>
        <path d="M0 292 Q100 274 200 288 T400 280" stroke="${p.mid}" stroke-width="2" fill="none" opacity=".6"/>
        <g fill="${p.sun}" opacity=".9">
          ${c(66, 288, 4)}${c(126, 292, 3.4)}${c(196, 287, 4)}${c(262, 288, 3.4)}${c(330, 284, 4)}
        </g>
        ${stall(34, 100, p.accent, p.light)}
        ${stall(152, 94, p.light, p.mid)}
        ${stall(264, 106, p.accent, p.fg)}
        ${r(0, 388, 400, 12, p.ground)}
      </g>`;
    },

    statue(p) {
      return `<g>
        ${r(154, 392, 92, 8, p.mid)}
        ${r(162, 360, 76, 32, p.fg)}
        ${r(150, 352, 100, 10, p.fg)}
        ${r(170, 320, 60, 32, p.fg)}
        <path d="M180 320 Q180 236 200 214 Q220 236 220 320 Z" fill="${p.mid}"/>
        <path d="M198 214 Q198 250 196 320" stroke="${p.accent}" stroke-width="1.4" opacity=".4"/>
        ${c(200, 202, 13, p.mid)}
        <path d="M188 186 L200 168 L212 186 L206 184 L212 196 L200 188 L188 196 L194 184 Z" fill="${p.fg}"/>
        <path d="M216 244 L238 208 L246 214 L224 252 Z" fill="${p.mid}"/>
        <path d="M238 208 L244 182 L250 208 Z" fill="${p.accent}"/>
        ${c(244, 176, 6, p.sun)}
        <path d="M182 250 Q170 280 176 318" stroke="${p.fg}" stroke-width="7" fill="none"/>
        <g stroke="${p.accent}" stroke-width="1.4" opacity=".35">
          <path d="M184 270 h32 M186 292 h30 M186 306 h30"/>
        </g>
      </g>`;
    },

    opera(p) {
      return `<g>
        <path d="M60 392 Q22 296 118 236 Q164 300 150 392 Z" fill="${p.mid}"/>
        <path d="M132 392 Q100 270 208 208 Q252 300 232 392 Z" fill="${p.light}" opacity=".9"/>
        <path d="M216 392 Q200 286 296 252 Q326 330 310 392 Z" fill="${p.mid}"/>
        <g fill="none" stroke="${p.accent}" stroke-width="2" opacity=".45">
          <path d="M74 372 Q56 300 118 252"/>
          <path d="M148 372 Q126 286 202 226"/>
          <path d="M238 372 Q226 306 288 266"/>
        </g>
        ${r(0, 386, 400, 14, p.ground)}
        <path d="M0 386 H400" stroke="${p.accent}" stroke-width="1.4" opacity=".3"/>
        ${c(340, 352, 2.4, p.light)}
      </g>`;
    },

    boat(p) {
      return `<g>
        <path d="M0 392 H400" stroke="${p.accent}" stroke-width="1.6" opacity=".3"/>
        <g fill="none" stroke="${p.fg}" stroke-width="5" stroke-linecap="round">
          <path d="M200 388 V236"/>
        </g>
        <path d="M206 246 Q290 260 300 330 L206 330 Z" fill="${p.light}" opacity=".92"/>
        <path d="M194 250 Q120 268 112 330 L194 330 Z" fill="${p.mid}"/>
        <path d="M118 392 Q200 366 292 392 Q200 404 118 392 Z" fill="${p.fg}"/>
        <path d="M128 392 Q200 376 282 392" stroke="${p.accent}" stroke-width="2" fill="none" opacity=".5"/>
        ${c(206, 246, 3, p.accent)}
        <g opacity=".22" stroke="${p.light}" stroke-width="2" fill="none">
          <path d="M60 410 q20 -8 40 0 t40 0 M250 420 q20 -8 40 0 t40 0 M120 436 q20 -8 40 0 t40 0"/>
        </g>
        ${birds(p, .3)}
      </g>`;
    },

    palm(p) {
      const palm = (x, h, flip) => {
        const topX = x + (flip ? -26 : 26), topY = G - h;
        const frond = (a, len, o) =>
          `<path d="M${topX} ${topY} q${Math.cos(a) * len * .6} ${Math.sin(a) * len * .5 - 14} ${Math.cos(a) * len} ${Math.sin(a) * len * .7}" fill="none" stroke="${p.fg}" stroke-width="4.5" stroke-linecap="round" opacity="${o}"/>`;
        return `<g>
          <path d="M${x} ${G} Q${x + (flip ? 18 : -18)} ${G - h * .55} ${topX} ${topY}" stroke="${p.fg}" stroke-width="7" fill="none" stroke-linecap="round"/>
          ${frond(-2.7, 54, .95)}${frond(-2.1, 62, 1)}${frond(-1.2, 58, 1)}${frond(0.4, 60, .95)}${frond(1.2, 48, .85)}
          ${c(topX - 10, topY + 18, 4, p.fg)}${c(topX + 12, topY + 22, 4, p.fg)}
        </g>`;
      };
      return `<g>
        <rect x="0" y="330" width="400" height="62" fill="${p.water || p.mid}" opacity=".85"/>
        <path d="M0 330 H400" stroke="${p.accent}" stroke-width="1.6" opacity=".35"/>
        <path d="M0 392 Q120 360 240 384 T400 372 V500 H0 Z" fill="${p.ground}"/>
        <path d="M0 392 Q120 366 240 388" stroke="${p.accent}" stroke-width="2" fill="none" opacity=".3"/>
        ${palm(92, 168, false)}
        ${palm(316, 132, true)}
        <g opacity=".25" stroke="${p.light}" stroke-width="2">
          <path d="M40 350 h70 M250 356 h60 M150 344 h40"/>
        </g>
      </g>`;
    },

    panda(p) {
      return `<g>
        ${r(0, 368, 400, 24, p.ground, 'opacity=".85"')}
        <g fill="${p.mid}" opacity=".55">
          ${c(84, 348, 20)}${c(322, 352, 16)}${c(60, 372, 10)}
        </g>
        <ellipse cx="200" cy="330" rx="76" ry="58" fill="${p.light}"/>
        <ellipse cx="152" cy="318" rx="24" ry="34" fill="${p.ink}" transform="rotate(-18 152 318)"/>
        <ellipse cx="248" cy="318" rx="24" ry="34" fill="${p.ink}" transform="rotate(18 248 318)"/>
        <ellipse cx="200" cy="344" rx="46" ry="40" fill="${p.ink}" opacity=".12"/>
        <circle cx="200" cy="258" r="54" fill="${p.light}"/>
        <circle cx="152" cy="216" r="19" fill="${p.ink}"/>
        <circle cx="248" cy="216" r="19" fill="${p.ink}"/>
        <ellipse cx="178" cy="252" rx="13" ry="16" fill="${p.ink}" transform="rotate(18 178 252)"/>
        <ellipse cx="222" cy="252" rx="13" ry="16" fill="${p.ink}" transform="rotate(-18 222 252)"/>
        ${c(180, 248, 4, p.light)}${c(224, 248, 4, p.light)}
        <ellipse cx="200" cy="276" rx="8" ry="6" fill="${p.ink}"/>
        <path d="M192 286 Q200 292 208 286" stroke="${p.ink}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <g stroke="${p.jade || p.accent}" stroke-width="5" stroke-linecap="round">
          <path d="M282 392 L268 250"/><path d="M286 330 L252 292"/><path d="M284 292 L318 262"/>
        </g>
        <g fill="${p.jade || p.accent}" opacity=".9">
          <ellipse cx="262" cy="278" rx="16" ry="5" transform="rotate(-40 262 278)"/>
          <ellipse cx="258" cy="300" rx="14" ry="5" transform="rotate(30 258 300)" />
        </g>
      </g>`;
    },

    bowl(p) {
      return `<g>
        ${e(200, 424, 128, 30, p.ink, 'opacity=".25"')}
        <path d="M92 356 Q200 470 308 356 Z" fill="${p.light}"/>
        <path d="M92 356 Q200 372 308 356" stroke="${p.accent}" stroke-width="6" fill="none"/>
        <path d="M112 386 Q200 452 288 386" stroke="${p.mid}" stroke-width="2" fill="none" opacity=".25"/>
        <ellipse cx="200" cy="354" rx="92" ry="20" fill="${p.accent}" opacity=".35"/>
        <g stroke="${p.light}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8">
          <path d="M140 348 q22 -18 44 -4 q22 14 44 -2 q16 -12 32 -2"/>
          <path d="M154 340 q18 -14 34 -4"/>
        </g>
        <g fill="${p.mid}">
          ${c(164, 344, 8)}${c(226, 346, 7)}${c(196, 338, 6)}
        </g>
        <path d="M168 330 Q200 300 232 330" stroke="${p.accent}" stroke-width="4" fill="none"/>
        <path d="M250 320 L310 250" stroke="${p.fg}" stroke-width="6" stroke-linecap="round"/>
        <path d="M262 332 L322 262" stroke="${p.fg}" stroke-width="6" stroke-linecap="round"/>
        ${steam(176, 300, p.light, .55)}
        ${c(120, 368, 3, p.accent)}
      </g>`;
    },

    dumpling(p) {
      return `<g>
        ${e(200, 424, 126, 28, p.ink, 'opacity=".25"')}
        <ellipse cx="200" cy="388" rx="118" ry="30" fill="${p.accent}"/>
        <ellipse cx="200" cy="382" rx="118" ry="28" fill="${p.mid}"/>
        <ellipse cx="200" cy="376" rx="108" ry="24" fill="${p.light}" opacity=".9"/>
        <g fill="${p.light}" stroke="${p.accent}" stroke-width="1.5">
          <path d="M136 372 q0 -34 32 -34 q32 0 32 34 q-32 12 -64 0 Z"/>
          <path d="M196 364 q0 -38 34 -38 q34 0 34 38 q-34 12 -68 0 Z"/>
          <path d="M262 374 q0 -30 26 -30 q26 0 26 30 q-26 10 -52 0 Z"/>
        </g>
        <g stroke="${p.mid}" stroke-width="1.4" opacity=".4" fill="none">
          <path d="M152 352 q16 -10 32 0 M212 342 q18 -11 36 0 M272 356 q13 -8 26 0"/>
        </g>
        ${steam(170, 318, p.light, .5, .9)}
        ${steam(240, 306, p.light, .4, .8)}
        <path d="M300 330 L344 286" stroke="${p.fg}" stroke-width="5" stroke-linecap="round"/>
        <path d="M308 342 L352 298" stroke="${p.fg}" stroke-width="5" stroke-linecap="round"/>
      </g>`;
    },

    skewer(p) {
      return `<g>
        ${r(56, 400, 288, 14, p.mid, 'rx="7"')}
        ${r(70, 392, 260, 10, p.fg, 'rx="5"')}
        <g stroke="${p.fg}" stroke-width="4" stroke-linecap="round">
          <path d="M100 392 L260 250"/><path d="M150 392 L300 260"/><path d="M200 392 L340 290"/>
        </g>
        <g fill="${p.accent}">
          <rect x="140" y="320" width="30" height="26" rx="5" transform="rotate(-38 155 333)"/>
          <rect x="170" y="292" width="30" height="26" rx="5" transform="rotate(-38 185 305)"/>
          <rect x="200" y="264" width="30" height="26" rx="5" transform="rotate(-38 215 277)"/>
        </g>
        <g fill="${p.mid}">
          <rect x="196" y="330" width="30" height="26" rx="5" transform="rotate(-38 211 343)"/>
          <rect x="226" y="302" width="30" height="26" rx="5" transform="rotate(-38 241 315)"/>
          <rect x="248" y="360" width="30" height="26" rx="5" transform="rotate(-24 263 373)"/>
        </g>
        <g fill="${p.light}" opacity=".7">
          <rect x="188" y="356" width="26" height="22" rx="5" transform="rotate(-30 201 367)"/>
          <rect x="276" y="326" width="26" height="22" rx="5" transform="rotate(-24 289 337)"/>
        </g>
        <g opacity=".55" fill="${p.sun}">
          <path d="M120 398 q6 -18 14 0 Z"/><path d="M160 398 q6 -22 14 0 Z"/><path d="M300 398 q6 -16 12 0 Z"/>
        </g>
        ${steam(250, 260, p.light, .35, .8)}
      </g>`;
    },

    tea(p) {
      return `<g>
        ${e(200, 416, 132, 30, p.ink, 'opacity=".22"')}
        ${e(210, 404, 108, 22, p.mid, 'opacity=".9"')}
        <path d="M92 392 Q92 300 174 300 L188 300 Q264 300 264 392 Z" fill="${p.light}"/>
        <path d="M92 366 Q176 380 264 366" stroke="${p.accent}" stroke-width="5" fill="none"/>
        <path d="M264 336 Q306 330 314 356 Q318 378 286 384" stroke="${p.light}" stroke-width="12" fill="none" stroke-linecap="round"/>
        <path d="M188 300 Q206 276 232 286" stroke="${p.accent}" stroke-width="6" fill="none" stroke-linecap="round"/>
        <path d="M162 300 Q200 284 238 300" stroke="${p.light}" stroke-width="9" fill="none"/>
        ${c(176, 296, 5, p.accent)}
        ${steam(200, 276, p.light, .5)}
        ${r(296, 352, 44, 40, p.light, 'rx="8"')}
        <path d="M300 362 h36" stroke="${p.mid}" stroke-width="6" opacity=".5"/>
        <path d="M336 360 q14 -2 12 14" stroke="${p.light}" stroke-width="6" fill="none"/>
        ${r(74, 392, 252, 8, p.accent, 'opacity=".35" rx="4"')}
      </g>`;
    },

    crab(p) {
      return `<g>
        ${e(200, 430, 132, 26, p.ink, 'opacity=".25"')}
        <ellipse cx="200" cy="412" rx="126" ry="28" fill="${p.light}"/>
        <ellipse cx="200" cy="406" rx="112" ry="22" fill="${p.accent}" opacity=".55"/>
        <g fill="${p.fg}">
          <ellipse cx="200" cy="372" rx="64" ry="36"/>
          <path d="M250 358 q34 -26 44 -4 q8 20 -18 26 q-16 4 -26 -6 Z"/>
          <path d="M150 358 q-34 -26 -44 -4 q-8 20 18 26 q16 4 26 -6 Z"/>
          <path d="M250 358 q30 -34 50 -20 q16 12 -10 30" fill="none" stroke="${p.fg}" stroke-width="9" stroke-linecap="round"/>
        </g>
        <g stroke="${p.fg}" stroke-width="7" fill="none" stroke-linecap="round">
          <path d="M262 386 q34 4 44 22"/><path d="M258 398 q30 12 34 30"/>
          <path d="M138 386 q-34 4 -44 22"/><path d="M142 398 q-30 12 -34 30"/>
        </g>
        <g fill="${p.light}">
          <circle cx="182" cy="350" r="6"/><circle cx="218" cy="350" r="6"/>
        </g>
        <g fill="${p.ink}"><circle cx="182" cy="350" r="2.6"/><circle cx="218" cy="350" r="2.6"/></g>
        <path d="M186 380 q14 10 28 0" stroke="${p.accent}" stroke-width="3" fill="none"/>
        ${c(300, 398, 16, p.sun)}${c(300, 398, 16, 'none', `stroke="${p.light}" stroke-width="2" opacity=".5"`)}
        ${steam(170, 324, p.light, .35, .8)}
      </g>`;
    },

    sushi(p) {
      return `<g>
        ${ellipseShadow(200, 424, 128, 26, p)}
        <ellipse cx="200" cy="402" rx="124" ry="28" fill="${p.light}" opacity=".9"/>
        <g>
          <path d="M120 400 q-8 -26 26 -28 l40 -2 q26 0 24 22 q-2 20 -30 22 l-42 0 q-18 -2 -18 -14 Z" fill="${p.light}"/>
          <path d="M118 384 q20 -10 44 -8 l32 4" stroke="${p.light}" stroke-width="8" fill="none"/>
          <path d="M144 372 q22 -14 48 -7 q18 5 14 16 q-30 10 -62 -9 Z" fill="${p.accent}"/>
          <g stroke="${p.mid}" stroke-width="1.4" opacity=".4"><path d="M150 366 l10 8 M164 362 l10 8 M180 362 l8 8"/></g>
        </g>
        <g>
          <path d="M218 384 q-6 -24 28 -25 l34 -1 q26 1 22 20 q-4 18 -30 19 l-38 0 q-14 -2 -16 -13 Z" fill="${p.light}"/>
          <path d="M228 362 q24 -10 46 -4 q16 4 10 14 q-28 8 -56 -10 Z" fill="${p.mid}"/>
          <g stroke="${p.accent}" stroke-width="1.4" opacity=".5"><path d="M236 358 l8 7 M250 354 l8 7 M264 354 l8 7"/></g>
        </g>
        <g fill="${p.fg}">
          <path d="M96 350 L176 296" stroke="${p.fg}" stroke-width="5" stroke-linecap="round"/>
          <path d="M112 362 L192 308" stroke="${p.fg}" stroke-width="5" stroke-linecap="round"/>
        </g>
        <ellipse cx="316" cy="376" rx="28" ry="10" fill="${p.fg}" opacity=".8"/>
        <ellipse cx="316" cy="373" rx="21" ry="7" fill="${p.ink}"/>
        ${steam(200, 320, p.light, .25, .7)}
      </g>`;
    },

    bakery(p) {
      return `<g>
        ${ellipseShadow(200, 424, 128, 26, p)}
        <path d="M96 392 Q96 344 156 344 Q206 344 214 384 Q218 404 196 404 L118 404 Q98 404 96 392 Z" fill="${p.accent}"/>
        <path d="M104 380 Q128 354 168 358 Q198 361 204 388" stroke="${p.mid}" stroke-width="2" fill="none" opacity=".35"/>
        <path d="M118 372 q20 -10 44 -4 M110 386 q26 -12 52 -4" stroke="${p.mid}" stroke-width="2" fill="none" opacity=".25"/>
        <g transform="rotate(-18 282 372)">
          <rect x="252" y="330" width="60" height="22" rx="11" fill="${p.light}"/>
          <path d="M256 336 h52 M256 342 h52 M256 348 h52" stroke="${p.accent}" stroke-width="1.6" opacity=".5"/>
        </g>
        <path d="M178 318 Q230 268 258 322 Q262 340 240 344 L196 344 Q174 340 178 318 Z" fill="${p.light}"/>
        <path d="M198 318 q16 -14 36 -4" stroke="${p.accent}" stroke-width="2" fill="none" opacity=".6"/>
        <path d="M84 356 q-14 -8 -6 -20 q8 -12 18 -2" stroke="${p.light}" stroke-width="4" fill="none" opacity=".5"/>
        ${r(286, 356, 42, 48, p.light, 'rx="6"')}
        <path d="M294 372 h26 M294 380 h26" stroke="${p.mid}" stroke-width="2" opacity=".35"/>
        <path d="M328 364 q16 -2 13 16" stroke="${p.light}" stroke-width="5" fill="none"/>
        ${steam(232, 306, p.light, .35, .7)}
      </g>`;
    },

    burger(p) {
      return `<g>
        ${ellipseShadow(200, 426, 124, 24, p)}
        <path d="M104 372 Q104 306 200 306 Q296 306 296 372 Z" fill="${p.accent}"/>
        <g fill="${p.light}" opacity=".85">
          <circle cx="160" cy="336" r="3.4"/><circle cx="186" cy="326" r="3.4"/><circle cx="214" cy="330" r="3.4"/>
          <circle cx="242" cy="340" r="3.4"/><circle cx="176" cy="352" r="3"/><circle cx="228" cy="352" r="3"/>
        </g>
        <path d="M96 374 Q200 394 304 374 L300 386 Q200 406 100 386 Z" fill="${p.jade || p.jade || '#6f9b4f'}"/>
        <rect x="100" y="386" width="200" height="16" rx="8" fill="${p.mid}"/>
        <path d="M100 402 Q140 416 180 404 Q220 392 260 404 Q286 412 300 404" stroke="${p.sun}" stroke-width="9" fill="none" stroke-linecap="round"/>
        <path d="M104 414 Q200 438 296 414 Q296 446 200 452 Q104 446 104 414 Z" fill="${p.accent}"/>
        <path d="M150 318 L250 292" stroke="${p.fg}" stroke-width="4" stroke-linecap="round"/>
        <circle cx="252" cy="290" r="5" fill="${p.fg}"/>
        <g fill="${p.ink}" opacity=".15">
          <ellipse cx="200" cy="448" rx="88" ry="8"/>
        </g>
      </g>`;
    },
  };

  function ellipseShadow(x, y, rx, ry, p) {
    return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${p.ink}" opacity=".22"/>`;
  }

  /* ---------- 海报 ---------- */
  function poster(motif, paletteId) {
    const p = PALETTES[paletteId] || PALETTES.dusk;
    const m = MOTIFS[motif] || MOTIFS.skyline;
    const isFood = FOOD.has(motif);
    const water = ['boat', 'palm', 'bridge', 'skyline'].includes(motif);
    const sunX = 292, sunY = isFood ? 150 : 142;
    const gl = `<defs>
      <linearGradient id="spSky-${p.id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${p.sky[0]}"/>
        <stop offset=".55" stop-color="${p.sky[1]}"/>
        <stop offset="1" stop-color="${p.sky[2]}"/>
      </linearGradient>
      <radialGradient id="spGlow-${p.id}" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="${p.sun}" stop-opacity=".5"/>
        <stop offset="1" stop-color="${p.sun}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="spVig-${p.id}" cx="50%" cy="46%" r="72%">
        <stop offset="52%" stop-color="#000" stop-opacity="0"/>
        <stop offset="100%" stop-color="${p.ink}" stop-opacity=".34"/>
      </radialGradient>
    </defs>`;

    const sky = `
      <rect width="400" height="500" fill="url(#spSky-${p.id})"/>
      <circle cx="${sunX}" cy="${sunY}" r="140" fill="url(#spGlow-${p.id})"/>
      <circle cx="${sunX}" cy="${sunY}" r="${isFood ? 40 : 46}" fill="${p.sun}" opacity=".92"/>
      <g fill="${p.cloud}" opacity=".3">
        <ellipse cx="96" cy="126" rx="72" ry="9"/>
        <ellipse cx="148" cy="112" rx="42" ry="7"/>
        <ellipse cx="318" cy="196" rx="58" ry="7"/>
      </g>
      ${birds(p)}`;

    const hills = isFood ? `
      <circle cx="200" cy="300" r="168" fill="${p.light}" opacity=".05"/>
      <circle cx="200" cy="300" r="168" fill="none" stroke="${p.accent}" stroke-width="1" opacity=".12"/>
      <path d="M0 344 H400" stroke="${p.accent}" stroke-width="1.4" opacity=".24"/>` : `
      <path d="M0 320 Q90 284 180 312 T400 294 V392 H0 Z" fill="${p.far}" opacity=".6"/>
      <path d="M0 352 Q120 316 220 344 T400 330 V392 H0 Z" fill="${p.mid}" opacity=".55"/>`;

    return `<svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" role="img">
      ${gl}${sky}${hills}
      ${m(p)}
      ${isFood ? '' : ground(p, water)}
      <rect width="400" height="500" fill="url(#spVig-${p.id})"/>
    </svg>`;
  }

  function palettes() { return Object.keys(PALETTES); }
  function palette(id) { return PALETTES[id] || PALETTES.dusk; }

  return { poster, palettes, palette, motifs: MOTIF_INFO, FOOD };
})();
