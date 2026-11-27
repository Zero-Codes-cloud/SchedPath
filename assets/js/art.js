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

  const FOOD = new Set(['bowl', 'dumpling', 'skewer', 'tea', 'crab', 'sushi', 'bakery', 'burger', 'duck', 'pork', 'hotpot', 'shengjian', 'dimsum', 'roujiamo', 'noodle', 'bbq', 'tomyum', 'chowder', 'fishchips', 'sausage', 'oyster', 'wrap']);
  const FOODCOL = {
    roast: '#8A3C1E', roastHi: '#D08A4A', pancake: '#F5E7CB', scallion: '#5E8C4A', sauce: '#4A2414',
    pork: '#6B2A18', porkHi: '#A9583A', fat: '#C98A62', greens: '#5E8C4A',
    hotpotRed: '#A62B18', hotpotDark: '#6E1A10', chili: '#D9412A', oil: '#E07B3A',
    bun: '#F2DFC0', bunGold: '#D89A4A', pan: '#2A2522',
    dimPink: '#F2C7B8', dimYellow: '#E8B24A', bamboo: '#C9A46B',
    bread: '#E3C08A', breadDark: '#C79B57', meat: '#6B3A22', tomato: '#C24A2E', paper: '#F2EEE4',
    broth: '#7A2A1C', noodle: '#E8C87A', beef: '#6B3020',
    fire: '#E07B3A', tomYum: '#D86A2A', shrimp: '#E88A5A', lemongrass: '#C9C46A',
    chowder: '#F2E6CE', clam: '#E7C9A0', bacon: '#8A3A22',
    batter: '#D99A45', chips: '#E8C36A', lemon: '#F2D14E', peas: '#6E9B4F',
    sausage: '#A9502E', curry: '#B33A22', powder: '#C9A24A',
    oyster: '#D9C7A8', shell: '#8A8577',
  };

  function plate(p, y = 428, rx = 130, ry = 30) {
    return `${e(200, y + 14, rx - 4, ry - 3, p.ink, 'opacity=".22"')}
      ${e(200, y, rx, ry, p.light, 'opacity=".94"')}
      ${e(200, y - 1, rx - 12, ry - 6, 'none', `stroke="${p.accent}" stroke-width="1.4" opacity=".45"`)}`;
  }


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
    { id: 'duck', zh: '烤鸭', en: 'Roast duck' },
    { id: 'pork', zh: '东坡肉', en: 'Braised pork' },
    { id: 'hotpot', zh: '火锅', en: 'Hot pot' },
    { id: 'shengjian', zh: '生煎', en: 'Pan-fried buns' },
    { id: 'dimsum', zh: '点心', en: 'Dim sum' },
    { id: 'roujiamo', zh: '肉夹馍', en: 'Flatbread sandwich' },
    { id: 'noodle', zh: '牛肉面', en: 'Beef noodles' },
    { id: 'bbq', zh: '烤肉', en: 'Grill' },
    { id: 'tomyum', zh: '冬阴功', en: 'Tom yum' },
    { id: 'chowder', zh: '浓汤面包碗', en: 'Bread bowl' },
    { id: 'fishchips', zh: '炸鱼薯条', en: 'Fish & chips' },
    { id: 'sausage', zh: '咖喱香肠', en: 'Currywurst' },
    { id: 'oyster', zh: '生蚝', en: 'Oysters' },
    { id: 'wrap', zh: '卷饼', en: 'Wrap' },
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

    duck(p) {
      return `<g>
        ${plate(p)}
        <g>
          ${e(112, 404, 44, 24, '#D9C7A0')}
          ${e(112, 396, 42, 22, FOODCOL.pancake)}
          ${e(112, 388, 40, 20, FOODCOL.pancake)}
          ${e(112, 380, 38, 18, '#FBF0D8')}
          <path d="M76 380 Q112 368 148 380" stroke="#C9A46B" stroke-width="1.4" fill="none" opacity=".6"/>
          <path d="M78 394 Q112 384 146 394 M82 408 Q112 398 142 408" stroke="#C9A46B" stroke-width="1.2" fill="none" opacity=".5"/>
          <path d="M86 388 q20 -10 44 -2" stroke="${FOODCOL.sauce}" stroke-width="1.2" fill="none" opacity=".35"/>
        </g>
        <path d="M128 370 Q130 314 190 306 Q242 300 266 332 Q278 352 262 374 Q210 400 150 390 Z" fill="${FOODCOL.roast}"/>
        <path d="M142 344 Q176 318 232 322" stroke="${FOODCOL.roastHi}" stroke-width="9" fill="none" stroke-linecap="round" opacity=".5"/>
        <path d="M158 332 Q196 314 238 326" stroke="#5A2414" stroke-width="2" fill="none" opacity=".5"/>
        <path d="M198 350 Q238 340 256 356 Q240 374 210 372 Z" fill="${FOODCOL.roast}" stroke="#5A2414" stroke-width="1.5"/>
        <path d="M152 338 Q124 314 108 290 Q100 278 110 274 Q122 276 134 294 Q144 312 162 324 Z" fill="${FOODCOL.roast}"/>
        ${c(104, 280, 13, FOODCOL.roast)}
        <path d="M92 278 l-14 -2 l12 -8 Z" fill="${FOODCOL.roastHi}"/>
        ${c(101, 275, 2.2, p.ink)}
        ${c(104, 280, 1.6, p.light, 'opacity=".6"')}
        <g>
          <ellipse cx="284" cy="410" rx="54" ry="17" fill="${p.light}" opacity=".9"/>
          ${[0, 1, 2, 3].map(i => `<g transform="translate(${250 + i * 17} ${404 - i * 3}) rotate(${-8 + i * 4})">
            <rect x="-18" y="-10" width="36" height="20" rx="6" fill="${FOODCOL.roast}" stroke="${FOODCOL.roastHi}" stroke-width="1.2"/>
            <path d="M-18 -6 Q0 -10 18 -6" stroke="${FOODCOL.roastHi}" stroke-width="3" fill="none"/>
            <path d="M-14 2 Q0 -1 14 2" stroke="#5A2414" stroke-width="1.2" fill="none" opacity=".5"/>
          </g>`).join('')}
        </g>
        <g stroke="${FOODCOL.scallion}" stroke-width="4.5" stroke-linecap="round">
          <path d="M170 402 L218 384"/><path d="M176 412 L224 394"/><path d="M160 410 L204 396"/>
        </g>
        ${e(318, 366, 22, 8, '#3A1B10', 'opacity=".9"')}
        ${e(318, 364, 16, 5, '#2A0F08')}
        ${steam(170, 276, p.light, .38, .8)}
      </g>`;
    },

    pork(p) {
      return `<g>
        ${plate(p)}
        <g fill="${FOODCOL.greens}">
          <path d="M92 386 Q64 334 100 318 Q128 338 120 390 Z"/>
          <path d="M116 394 Q98 346 128 332 Q152 352 140 398 Z"/>
          <path d="M82 396 Q56 360 82 344 Q104 360 100 400 Z" opacity=".8"/>
        </g>
        ${e(214, 400, 96, 22, FOODCOL.sauce, 'opacity=".85"')}
        <path d="M138 328 Q202 300 266 328 L266 392 Q202 422 138 392 Z" fill="${FOODCOL.pork}"/>
        <path d="M138 338 Q202 310 266 338 L266 354 Q202 326 138 354 Z" fill="${FOODCOL.porkHi}" opacity=".8"/>
        <path d="M138 364 Q202 338 266 364 L266 376 Q202 352 138 376 Z" fill="${FOODCOL.fat}" opacity=".85"/>
        <path d="M138 386 Q202 360 266 386 L266 392 Q202 422 138 392 Z" fill="${FOODCOL.porkHi}" opacity=".55"/>
        <path d="M154 332 Q192 318 228 324" stroke="#E8A678" stroke-width="4" fill="none" opacity=".55"/>
        <path d="M170 316 Q160 362 174 414 M234 316 Q242 362 228 414" stroke="#E8D9BC" stroke-width="2" fill="none" opacity=".5"/>
        ${c(182, 352, 2.2, p.light)}${c(216, 370, 2.2, p.light)}${c(204, 340, 2, p.light)}
        ${steam(206, 296, p.light, .4, .9)}
      </g>`;
    },

    hotpot(p) {
      return `<g>
        <path d="M108 426 Q200 444 292 426 L282 452 Q200 470 118 452 Z" fill="#241F1D"/>
        ${e(200, 426, 92, 16, '#2E2825')}
        <path d="M90 388 Q90 338 200 332 Q310 338 310 388 Q310 424 200 434 Q90 424 90 388 Z" fill="#3B3430"/>
        <ellipse cx="200" cy="380" rx="108" ry="30" fill="#241210"/>
        <ellipse cx="200" cy="376" rx="98" ry="25" fill="${FOODCOL.hotpotRed}"/>
        <path d="M104 376 Q200 350 296 376" stroke="${FOODCOL.hotpotDark}" stroke-width="4" fill="none" opacity=".5"/>
        <g fill="${FOODCOL.chili}">
          <path d="M128 376 q16 -14 32 -2 q-12 14 -32 2 Z"/>
          <path d="M222 390 q18 -10 34 4 q-16 12 -34 -4 Z"/>
          <path d="M180 384 q14 -10 26 0 q-12 10 -26 0 Z" opacity=".9"/>
        </g>
        <g stroke="${FOODCOL.scallion}" stroke-width="2" fill="none">
          <path d="M158 366 q14 -8 28 0 M244 370 q10 -6 20 0"/>
        </g>
        <g fill="${FOODCOL.oil}" opacity=".55">
          <circle cx="150" cy="386" r="5"/><circle cx="248" cy="382" r="4"/><circle cx="206" cy="366" r="3"/>
        </g>
        <g fill="${p.light}" opacity=".8">
          <rect x="196" y="380" width="14" height="12" rx="2"/>
          <rect x="166" y="390" width="12" height="10" rx="2"/>
        </g>
        <path d="M92 350 q-24 -2 -24 16 q0 16 24 14" stroke="#3B3430" stroke-width="10" fill="none"/>
        <path d="M308 350 q24 -2 24 16 q0 16 -24 14" stroke="#3B3430" stroke-width="10" fill="none"/>
        ${e(320, 416, 26, 10, p.light, 'opacity=".9"')}
        ${e(320, 414, 19, 7, '#3A1B10')}
        ${steam(160, 320, p.light, .4, .9)}
        ${steam(238, 312, p.light, .35, .8)}
      </g>`;
    },

    shengjian(p) {
      const buns = [[158, 388], [204, 380], [250, 390], [176, 414], [226, 414], [200, 398]];
      return `<g>
        ${e(200, 444, 132, 24, p.ink, 'opacity=".22"')}
        <ellipse cx="200" cy="408" rx="126" ry="42" fill="#2A2522"/>
        <ellipse cx="200" cy="404" rx="114" ry="34" fill="#3A3330"/>
        <path d="M316 404 h46 q12 0 12 9 t-12 9 h-46" fill="#2A2522"/>
        ${buns.map(([x, y]) => `<g>
          <circle cx="${x}" cy="${y}" r="24" fill="${FOODCOL.bun}"/>
          <path d="M${x - 22} ${y + 4} a22 22 0 0 0 44 0" fill="${FOODCOL.bunGold}" opacity=".9"/>
          <path d="M${x - 14} ${y - 12} q14 -10 28 0" stroke="${p.light}" stroke-width="2" fill="none" opacity=".5"/>
          <g fill="${p.ink}" opacity=".5">
            <circle cx="${x - 8}" cy="${y - 8}" r="1.5"/><circle cx="${x}" cy="${y - 12}" r="1.5"/><circle cx="${x + 9}" cy="${y - 7}" r="1.5"/>
          </g>
          <g stroke="${FOODCOL.scallion}" stroke-width="1.5">
            <path d="M${x - 12} ${y + 10} l16 -6 M${x - 6} ${y + 14} l14 -5"/>
          </g>
        </g>`).join('')}
        ${e(338, 442, 22, 9, '#3A3330')}
        ${e(338, 440, 16, 6, '#6B4A2A')}
        ${steam(170, 330, p.light, .35, .8)}
        ${steam(240, 320, p.light, .3, .75)}
      </g>`;
    },

    dimsum(p) {
      return `<g>
        ${e(200, 444, 130, 24, p.ink, 'opacity=".22"')}
        <ellipse cx="200" cy="410" rx="128" ry="38" fill="${FOODCOL.bamboo}"/>
        <ellipse cx="200" cy="404" rx="120" ry="32" fill="#E3C68F"/>
        <ellipse cx="200" cy="400" rx="108" ry="26" fill="#F0DEB6"/>
        <g stroke="#C39A5C" stroke-width="1.6" opacity=".55">
          <path d="M100 400 h200 M110 390 h180 M110 410 h180"/>
        </g>
        <g>
          <path d="M128 398 q0 -30 32 -30 q32 0 32 30 q-32 14 -64 0 Z" fill="${FOODCOL.dimPink}" stroke="#E8B4A4" stroke-width="2"/>
          <path d="M140 384 q10 -10 20 0 M158 380 q10 -10 20 0" stroke="#E8B4A4" stroke-width="1.4" fill="none"/>
          <path d="M196 396 q0 -28 30 -28 q30 0 30 28 q-30 12 -60 0 Z" fill="${FOODCOL.dimPink}" stroke="#E8B4A4" stroke-width="2"/>
          <path d="M208 382 q10 -9 18 0 M226 378 q9 -9 18 0" stroke="#E8B4A4" stroke-width="1.4" fill="none"/>
        </g>
        <g>
          <path d="M136 378 l-6 -26 l26 6 l-4 24 Z" fill="${FOODCOL.dimYellow}" stroke="#C9942E" stroke-width="1.5"/>
          <path d="M250 378 l6 -26 l-26 6 l4 24 Z" fill="${FOODCOL.dimYellow}" stroke="#C9942E" stroke-width="1.5"/>
          <circle cx="158" cy="358" r="4" fill="#E07A2A"/>
          <circle cx="236" cy="358" r="4" fill="#E07A2A"/>
        </g>
        <g stroke="${p.ink}" stroke-width="4" stroke-linecap="round">
          <path d="M306 344 L356 286"/><path d="M316 352 L366 294"/>
        </g>
        ${r(292, 414, 34, 24, p.light, 'rx="6"')}
        <path d="M326 420 q12 -2 9 12" stroke="${p.light}" stroke-width="5" fill="none"/>
        ${steam(160, 310, p.light, .35, .8)}
      </g>`;
    },

    roujiamo(p) {
      return `<g>
        ${plate(p)}
        <path d="M118 414 Q200 438 282 414 L272 448 Q200 468 128 448 Z" fill="${FOODCOL.paper}" opacity=".88"/>
        <g transform="translate(6 -8)">
          <ellipse cx="196" cy="378" rx="70" ry="42" fill="${FOODCOL.breadDark}" transform="rotate(-6 196 378)"/>
          <ellipse cx="196" cy="374" rx="64" ry="36" fill="${FOODCOL.bread}" transform="rotate(-6 196 374)"/>
          <path d="M142 370 Q196 356 250 370 Q200 390 142 370 Z" fill="${FOODCOL.meat}"/>
          <g fill="${FOODCOL.scallion}" opacity=".8"><circle cx="172" cy="370" r="3"/><circle cx="210" cy="374" r="3"/></g>
        </g>
        <g transform="rotate(-16 158 396)">
          <ellipse cx="158" cy="396" rx="58" ry="34" fill="${FOODCOL.breadDark}"/>
          <ellipse cx="158" cy="392" rx="52" ry="28" fill="${FOODCOL.bread}"/>
          <path d="M112 388 Q158 374 204 388 Q158 404 112 388 Z" fill="${FOODCOL.meat}"/>
          <g fill="${FOODCOL.scallion}" opacity=".8"><circle cx="136" cy="388" r="3"/><circle cx="176" cy="392" r="3"/></g>
          <g fill="${p.light}" opacity=".6"><circle cx="126" cy="382" r="1.5"/><circle cx="190" cy="384" r="1.5"/></g>
        </g>
        ${e(300, 414, 22, 8, FOODCOL.sauce)}
        ${steam(170, 322, p.light, .3, .7)}
      </g>`;
    },

    noodle(p) {
      return `<g>
        ${e(200, 436, 120, 24, p.ink, 'opacity=".22"')}
        <path d="M88 366 Q200 470 312 366 Z" fill="${p.light}"/>
        <path d="M88 366 Q200 384 312 366" stroke="${FOODCOL.broth}" stroke-width="7" fill="none"/>
        <ellipse cx="200" cy="366" rx="110" ry="26" fill="${FOODCOL.broth}"/>
        <ellipse cx="200" cy="366" rx="100" ry="22" fill="${FOODCOL.oil}" opacity=".22"/>
        <g stroke="${FOODCOL.noodle}" stroke-width="5" fill="none" opacity=".95" stroke-linecap="round">
          <path d="M126 366 q22 -14 44 -4 q22 10 44 -2 q20 -10 42 2"/>
          <path d="M134 376 q22 -12 44 -2 q22 10 44 -2 q16 -8 34 0"/>
          <path d="M146 356 q20 -10 38 -2"/>
        </g>
        <g fill="${FOODCOL.beef}" stroke="#8E4A32" stroke-width="1.2">
          <ellipse cx="158" cy="360" rx="24" ry="11" transform="rotate(-12 158 360)"/>
          <ellipse cx="226" cy="368" rx="24" ry="11" transform="rotate(10 226 368)"/>
          <ellipse cx="196" cy="352" rx="22" ry="10" transform="rotate(-4 196 352)"/>
        </g>
        <g fill="${FOODCOL.greens}">
          <path d="M246 346 q14 -18 30 -6 q-4 16 -20 18 Z"/>
          <path d="M132 348 q-2 -18 16 -20 q10 14 0 22 Z"/>
        </g>
        <g stroke="${FOODCOL.scallion}" stroke-width="2"><path d="M170 340 l18 -6 M206 340 l18 -6"/></g>
        <g stroke="${p.ink}" stroke-width="4" stroke-linecap="round">
          <path d="M270 330 L342 262"/><path d="M280 340 L352 272"/>
        </g>
        ${steam(170, 312, p.light, .45, .85)}
      </g>`;
    },

    bbq(p) {
      return `<g>
        <ellipse cx="200" cy="414" rx="128" ry="42" fill="#2A2522"/>
        <ellipse cx="200" cy="406" rx="114" ry="32" fill="#1D1A18"/>
        <g stroke="#4A423C" stroke-width="2.5" opacity=".7">
          <path d="M96 400 h208 M100 412 h200 M116 384 h168"/>
          <path d="M140 380 v50 M180 376 v58 M220 376 v58 M260 380 v50"/>
        </g>
        <g fill="${FOODCOL.fire}" opacity=".7">
          <path d="M140 396 q6 -24 16 -6 q6 -18 14 0 q6 -20 14 2 Z"/>
          <path d="M216 402 q6 -22 16 -4 q6 -16 14 0 q6 -18 12 2 Z"/>
        </g>
        <g fill="#A85C34" stroke="#5A2A18" stroke-width="1.5">
          <path d="M130 380 q34 -18 62 -4 q10 10 -6 18 q-30 8 -56 -4 Z"/>
          <path d="M208 372 q34 -16 60 2 q10 10 -8 18 q-28 6 -52 -4 Z"/>
          <path d="M160 402 q32 -12 58 0 q8 10 -8 16 q-26 4 -50 -2 Z"/>
          <path d="M144 380 q14 -6 28 -2" stroke="#E0A070" stroke-width="3" fill="none" opacity=".6"/>
          <path d="M224 380 q14 -4 26 2" stroke="#E0A070" stroke-width="3" fill="none" opacity=".6"/>
        </g>
        <g stroke="${p.light}" stroke-width="1.4" opacity=".35">
          <path d="M144 382 q20 -8 40 -2 M220 376 q20 -6 38 4"/>
        </g>
        <g fill="${FOODCOL.greens}">
          <path d="M72 408 Q48 350 96 330 Q132 352 116 414 Z"/>
          <path d="M92 414 Q78 368 108 352 Q132 370 124 416 Z" opacity=".85"/>
        </g>
        <g fill="${p.light}" opacity=".85">
          <ellipse cx="300" cy="414" rx="22" ry="8"/>
          <circle cx="292" cy="412" r="3"/><circle cx="302" cy="416" r="3"/>
        </g>
        ${steam(170, 300, p.light, .35, .8)}
      </g>`;
    },

    tomyum(p) {
      return `<g>
        ${e(200, 438, 120, 24, p.ink, 'opacity=".22"')}
        <path d="M90 366 Q200 472 310 366 Z" fill="${p.light}"/>
        <ellipse cx="200" cy="366" rx="108" ry="26" fill="${FOODCOL.tomYum}"/>
        <ellipse cx="200" cy="366" rx="98" ry="21" fill="${FOODCOL.tomYum}" stroke="#B84A18" stroke-width="2"/>
        <path d="M142 366 q24 -34 56 -16 q24 12 11 28 q-18 -18 -34 -10 q-18 8 -33 -2 Z" fill="${FOODCOL.shrimp}" stroke="#C96B3E" stroke-width="1.5"/>
        <path d="M209 380 q18 -6 27 3 q-13 8 -27 -3 Z" fill="${FOODCOL.shrimp}"/>
        <g fill="#C96B3E" opacity=".6"><path d="M160 354 q14 -4 24 2 M170 362 q10 -3 20 2"/></g>
        <g stroke="${FOODCOL.lemongrass}" stroke-width="5" stroke-linecap="round">
          <path d="M244 352 L292 320"/><path d="M252 362 L300 332"/>
        </g>
        <g fill="${FOODCOL.chili}">
          <path d="M118 356 q14 -12 28 -2 q-10 12 -28 2 Z"/>
          <path d="M232 384 q16 -8 28 4 q-14 10 -28 -4 Z"/>
        </g>
        <g fill="${p.light}" opacity=".85">
          <ellipse cx="180" cy="348" rx="12" ry="7"/><ellipse cx="196" cy="352" rx="9" ry="5"/>
        </g>
        <g fill="${p.light}" opacity=".6"><circle cx="150" cy="380" r="3"/><circle cx="220" cy="350" r="2.5"/></g>
        ${steam(170, 306, p.light, .4, .9)}
      </g>`;
    },

    chowder(p) {
      return `<g>
        ${plate(p)}
        <ellipse cx="200" cy="404" rx="92" ry="52" fill="${FOODCOL.breadDark}"/>
        <ellipse cx="200" cy="394" rx="82" ry="44" fill="${FOODCOL.bread}"/>
        <ellipse cx="200" cy="388" rx="72" ry="34" fill="${FOODCOL.chowder}"/>
        <g fill="${FOODCOL.clam}">
          <ellipse cx="170" cy="384" rx="12" ry="7"/><ellipse cx="226" cy="392" rx="13" ry="7"/><ellipse cx="198" cy="398" rx="11" ry="6"/>
        </g>
        <g fill="#F0D9A8">
          <ellipse cx="208" cy="380" rx="8" ry="5"/><ellipse cx="160" cy="396" rx="8" ry="5"/>
        </g>
        <g fill="${FOODCOL.bacon}"><rect x="180" y="378" width="10" height="5" rx="2"/><rect x="236" y="382" width="8" height="5" rx="2"/></g>
        <g fill="${FOODCOL.greens}"><circle cx="190" cy="374" r="2"/><circle cx="216" cy="386" r="2"/></g>
        <ellipse cx="294" cy="380" rx="42" ry="20" fill="${FOODCOL.bread}" transform="rotate(-18 294 380)"/>
        <ellipse cx="294" cy="374" rx="34" ry="14" fill="${FOODCOL.breadDark}" transform="rotate(-18 294 374)" opacity=".6"/>
        <path d="M300 418 q18 -18 30 -4 q10 12 -8 16 q-12 2 -22 -12 Z" fill="${p.light}" opacity=".9"/>
        <path d="M300 430 L330 458" stroke="${p.light}" stroke-width="4" opacity=".8"/>
        ${steam(190, 320, p.light, .4, .85)}
      </g>`;
    },

    fishchips(p) {
      return `<g>
        ${plate(p)}
        <g fill="${FOODCOL.chips}" stroke="#C99A40" stroke-width="1">
          ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${94 + (i % 3) * 16}" y="${372 + Math.floor(i / 3) * 20}" width="${50 - i * 2}" height="13" rx="4" transform="rotate(${-8 + i * 6} ${118 + i * 10} ${378 + i * 8})"/>`).join('')}
        </g>
        <path d="M132 392 Q126 334 196 326 Q250 322 276 348 Q300 372 266 392 Q216 412 164 404 Q138 400 132 392 Z" fill="${FOODCOL.batter}"/>
        <path d="M148 350 Q196 332 242 344" stroke="#F2CA7A" stroke-width="6" fill="none" opacity=".5"/>
        <path d="M248 334 q22 -6 30 8 q-12 10 -30 -8 Z" fill="${FOODCOL.batter}"/>
        <path d="M292 372 a24 24 0 0 1 0 38 l-10 -18 Z" fill="${FOODCOL.lemon}" stroke="#D6B62E" stroke-width="1"/>
        <g fill="${FOODCOL.peas}">
          <circle cx="316" cy="416" r="5"/><circle cx="306" cy="420" r="5"/><circle cx="322" cy="422" r="4"/><circle cx="312" cy="410" r="4"/>
        </g>
        ${e(252, 414, 22, 9, '#F6F1E0')}
        ${steam(190, 300, p.light, .3, .8)}
      </g>`;
    },

    sausage(p) {
      return `<g>
        <path d="M70 402 Q200 442 330 402 L318 456 Q200 486 82 456 Z" fill="${FOODCOL.paper}" opacity=".92"/>
        <g fill="${FOODCOL.chips}">
          ${[0, 1, 2, 3].map(i => `<rect x="${92 + i * 12}" y="${392 + (i % 2) * 8}" width="12" height="40" rx="3" transform="rotate(${-16 + i * 12} ${100 + i * 12} 410)"/>`).join('')}
        </g>
        <path d="M118 390 Q200 370 292 390 L286 416 Q200 438 124 416 Z" fill="${FOODCOL.curry}" opacity=".9"/>
        <g>
          ${[0, 1, 2, 3, 4, 5].map(i => `<g transform="rotate(${-10 + i * 4} ${150 + i * 24} ${396 + (i % 3) * 4})">
            <ellipse cx="${150 + i * 24}" cy="${396 + (i % 3) * 4}" rx="13" ry="20" fill="${FOODCOL.sausage}" stroke="#6B2A12" stroke-width="1.4"/>
            <ellipse cx="${150 + i * 24}" cy="${396 + (i % 3) * 4}" rx="6" ry="12" fill="#C97A4E" opacity=".55"/>
          </g>`).join('')}
        </g>
        <path d="M132 406 Q200 392 280 408" stroke="${FOODCOL.curry}" stroke-width="3" fill="none" opacity=".6"/>
        <g fill="${FOODCOL.powder}">
          <circle cx="160" cy="386" r="1.6"/><circle cx="196" cy="380" r="1.6"/><circle cx="228" cy="386" r="1.6"/><circle cx="252" cy="392" r="1.6"/>
        </g>
        <g stroke="${p.light}" stroke-width="4" stroke-linecap="round">
          <path d="M300 430 L330 470"/><path d="M296 426 L306 416 M302 432 L312 422 M308 438 L318 428"/>
        </g>
        ${steam(200, 330, p.light, .3, .8)}
      </g>`;
    },

    oyster(p) {
      const shells = [[148, 404], [204, 392], [260, 404]];
      return `<g>
        ${plate(p)}
        <g fill="${p.light}" opacity=".35">
          <circle cx="120" cy="420" r="10"/><circle cx="286" cy="424" r="12"/><circle cx="98" cy="402" r="7"/>
        </g>
        ${shells.map(([x, y], i) => `<g transform="rotate(${-12 + i * 12} ${x} ${y})">
          <ellipse cx="${x}" cy="${y}" rx="40" ry="22" fill="${FOODCOL.shell}" stroke="#5F5A50" stroke-width="2"/>
          <ellipse cx="${x}" cy="${y - 2}" rx="33" ry="17" fill="#A39A88" stroke="#6F695C" stroke-width="1.2"/>
          <ellipse cx="${x}" cy="${y - 2}" rx="25" ry="12" fill="${FOODCOL.oyster}" stroke="#C9B89A" stroke-width="1.2"/>
          <path d="M${x - 20} ${y + 10} q20 8 40 0" stroke="#6F695C" stroke-width="1.4" fill="none" opacity=".6"/>
        </g>`).join('')}
        <path d="M300 372 a26 26 0 0 1 0 42 l-10 -20 Z" fill="${FOODCOL.lemon}" stroke="#D6B62E" stroke-width="1"/>
        <path d="M304 380 l-8 12 M308 390 l-8 10" stroke="#E8D14A" stroke-width="1.2"/>
        <g fill="${FOODCOL.greens}"><circle cx="120" cy="382" r="4"/><circle cx="130" cy="376" r="3"/><circle cx="112" cy="374" r="3"/></g>
      </g>`;
    },

    wrap(p) {
      return `<g>
        ${plate(p)}
        <path d="M120 424 Q200 448 282 424 L272 456 Q200 476 130 456 Z" fill="${FOODCOL.paper}" opacity=".9"/>
        <g transform="rotate(-8 188 370)">
          <path d="M150 420 L150 296 Q188 276 220 296 L220 420 Z" fill="${FOODCOL.bread}"/>
          <path d="M150 330 Q186 316 220 330 L220 346 Q186 332 150 346 Z" fill="${FOODCOL.meat}"/>
          <path d="M150 348 Q186 334 220 348 L220 362 Q186 348 150 362 Z" fill="${FOODCOL.greens}"/>
          <path d="M150 364 Q186 350 220 364 L220 376 Q186 362 150 376 Z" fill="${FOODCOL.tomato}"/>
          <path d="M164 300 Q158 360 164 420" stroke="#F6F0E4" stroke-width="3" fill="none" opacity=".7"/>
        </g>
        <g transform="rotate(-22 134 388)">
          <path d="M108 412 L108 320 Q134 304 158 320 L158 412 Z" fill="${FOODCOL.bread}"/>
          <path d="M108 344 Q134 332 158 344 L158 356 Q134 344 108 356 Z" fill="${FOODCOL.meat}"/>
          <path d="M108 358 Q134 346 158 358 L158 370 Q134 358 108 370 Z" fill="${FOODCOL.greens}"/>
          <path d="M108 372 Q134 360 158 372 L158 382 Q134 370 108 382 Z" fill="${FOODCOL.tomato}"/>
          <path d="M118 322 Q112 370 118 412" stroke="#F6F0E4" stroke-width="2.5" fill="none" opacity=".7"/>
        </g>
        <g fill="#7A9B4A"><ellipse cx="286" cy="398" rx="12" ry="20" transform="rotate(20 286 398)"/></g>
        ${steam(190, 318, p.light, .25, .7)}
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
