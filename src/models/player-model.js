/* ==========================================================================
   Модель главного героя «Угленосец» (Runner · Пепельная гильдия) в плаще,
   мини-модели получаемого оружия (Огненные шары, Орбитальные клинки «Осколки Хранителя»,
   Ударная волна), 3D-модели и эффекты 4 Томов (Жизни, Скорости, Силы, Притяжения),
   3D-модели 6 реликвий (Угольный сапог, Ледяная подошва, Громовой пояс,
   Лавовое сердце, Поясной Компас высоты, Плавильный кристалл) и окружение башни
   ========================================================================== */

const playerMesh = new THREE.Group();
playerMesh.scale.setScalar(typeof PLAYER_MODEL_SCALE === 'number' ? PLAYER_MODEL_SCALE : 0.91);
scene.add(playerMesh);

/* ---------- 0. Детализированная 3D-модель героя, плаща, мини-оружия, томов и реликвий ---------- */

const heroRig = (function buildCoalbearerHero() {
  const T = THREE;
  const PI = Math.PI;
  const L = (color, opts) =>
    new T.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.2, ...opts });

  // Палитра базового героя «Искатель» по концепт-арту: стёганый шалфейно-стальной гамбезон,
  // графитово-синий походный плащ и капюшон, потёртая сталь и тёплая походная кожа
  const cu = L(0x5e747c, { roughness: 0.82, metalness: 0.08 });
  const cuD = L(0x3b4d55, { roughness: 0.84, metalness: 0.1 });
  const pantsMat = L(0x3d464f, { roughness: 0.88, metalness: 0.05 });
  const cloakMat = L(0x242c38, { roughness: 0.9, metalness: 0.06, side: T.DoubleSide });
  const cloakTrimMat = L(0x323b48, { roughness: 0.85, metalness: 0.1, side: T.DoubleSide });
  const scarfMat = L(0x2b3442, { roughness: 0.9, metalness: 0.05 });
  const lea = L(0x6b442a, { roughness: 0.86, metalness: 0.04 });
  const leaD = L(0x3a2416, { roughness: 0.92, metalness: 0.02 });
  const st = L(0x7c8690, { roughness: 0.34, metalness: 0.72 });
  const stLight = L(0xa8b2bc, { roughness: 0.26, metalness: 0.8 });
  const stD = L(0x464f59, { roughness: 0.4, metalness: 0.64 });
  const brassMat = L(0xc89a4e, {
    emissive: 0x4a3006,
    emissiveIntensity: 0.38,
    roughness: 0.3,
    metalness: 0.8
  });
  const relicCoreMat = L(0xd8fbff, {
    emissive: 0x5aeaff,
    emissiveIntensity: 2.2,
    roughness: 0.12,
    metalness: 0.25,
    transparent: true,
    opacity: 0.92
  });

  // Материалы лавовой корки и раскалённого ядра (для Угольного сапога, Лавового сердца и мини-Огненного шара)
  const lavaCrustMat = L(0xffffff, {
    map: TEXTURES.crackedLavaCrust,
    bumpMap: TEXTURES.crackedLavaCrust,
    bumpScale: 0.08,
    emissive: 0xff5808,
    emissiveMap: TEXTURES.crackedLavaCrust,
    emissiveIntensity: 1.65,
    roughness: 0.65,
    metalness: 0.18
  });
  const coal = L(0x2a1008, {
    emissive: 0xff4a10,
    emissiveIntensity: 1.35,
    flatShading: true
  });
  const magmaHot = L(0xffe078, {
    emissive: 0xff6a00,
    emissiveIntensity: 2.3,
    roughness: 0.16,
    flatShading: true
  });

  // Материал ледяной пластины с внутренними трещинами (для Ледяной подошвы)
  const iceCrackMat = L(0xd8f6ff, {
    map: TEXTURES.iceSoleCrack,
    emissive: 0x38b8ff,
    emissiveMap: TEXTURES.iceSoleCrack,
    emissiveIntensity: 1.55,
    roughness: 0.1,
    metalness: 0.35,
    transparent: true,
    opacity: 0.92,
    flatShading: true
  });
  const frostMat = L(0xc8f4ff, {
    emissive: 0x38b8ff,
    emissiveIntensity: 1.5,
    roughness: 0.12,
    metalness: 0.4,
    flatShading: true
  });

  // Материалы жил грозового элементаля (для Громового пояса)
  const stormVeinMat = L(0xfff6b8, {
    emissive: 0xffd848,
    emissiveIntensity: 1.4,
    roughness: 0.18,
    metalness: 0.35
  });
  const stormGemMat = L(0xe8f8ff, {
    emissive: 0x70d8ff,
    emissiveIntensity: 2.0,
    roughness: 0.1,
    metalness: 0.5,
    flatShading: true
  });

  // Материалы для Плавильного кристалла и Компаса высоты
  const smeltAmberMat = L(0xffb840, {
    emissive: 0xff6200,
    emissiveIntensity: 1.85,
    roughness: 0.14,
    metalness: 0.25,
    transparent: true,
    opacity: 0.94,
    flatShading: true
  });
  const compassTurquoiseMat = L(0x98fff8, {
    emissive: 0x18f0dc,
    emissiveIntensity: 2.2,
    roughness: 0.12,
    metalness: 0.3,
    flatShading: true
  });

  const vis = new T.MeshBasicMaterial({ color: 0x4dfff0 });

  const makeGroup = (pos, parent) => {
    const g = new T.Group();
    g.position.set(pos[0], pos[1], pos[2]);
    parent.add(g);
    return g;
  };
  const makeMesh = (geo, mat, pos, parent, scale) => {
    const m = new T.Mesh(geo, mat);
    m.position.set(pos[0], pos[1], pos[2]);
    if (scale) m.scale.set(scale[0], scale[1], scale[2]);
    parent.add(m);
    return m;
  };
  const cy = (a, b, h, n = 10) => new T.CylinderGeometry(a, b, h, n);
  const sp = (r, w = 12, h = 9) => new T.SphereGeometry(r, w, h);
  const bx = (w, h, d) => new T.BoxGeometry(w, h, d);
  const cn = (r, h, n = 5) => new T.ConeGeometry(r, h, n);
  const ico = (r, d = 0) => new T.IcosahedronGeometry(r, d);
  const oct = (r) => new T.OctahedronGeometry(r, 0);

  // Вспомогательная фабрика мини-модели «Осколка Хранителя» (по мудборду 1: узкий сплюснутый парящий клинок-осколок)
  function createGuardianShardMesh(scaleMul, coreMat) {
    const shardGroup = new T.Group();
    // Внешние скошенные серебристо-стальные грани лезвия
    const bladeBody = makeMesh(
      cn(0.044, 0.56, 4),
      st,
      [0, 0.08, 0],
      shardGroup,
      [0.95, 1.0, 0.24]
    );
    bladeBody.rotation.y = PI / 4;
    // Нижний хвостовик-осколок
    const bladeTail = makeMesh(
      cn(0.036, 0.22, 4),
      stD,
      [0, -0.26, 0],
      shardGroup,
      [0.85, 1.0, 0.26]
    );
    bladeTail.rotation.set(PI, PI / 4, 0);
    // Парные боковые крылья-зубцы у основания лезвия (как на чертеже «Осколки Хранителя»)
    [-1, 1].forEach((s) => {
      const wing = makeMesh(
        cn(0.022, 0.18, 4),
        st,
        [s * 0.042, -0.08, 0],
        shardGroup,
        [0.7, 1.0, 0.25]
      );
      wing.rotation.z = s * 0.42;
      const notch = makeMesh(
        cn(0.016, 0.12, 4),
        coreMat,
        [s * 0.032, -0.15, 0],
        shardGroup,
        [0.6, 1.0, 0.25]
      );
      notch.rotation.z = -s * 2.45;
    });
    // Светящийся кристаллический дол-сердцевина вдоль оси клинка
    makeMesh(oct(0.034), coreMat, [0, 0.02, 0], shardGroup, [0.55, 5.2, 0.36]);
    shardGroup.scale.setScalar(scaleMul);
    return shardGroup;
  }

  // Вспомогательная фабрика 3D-фолианта (Тома) по мудборду 3
  function createTome3DModel(tomeKey) {
    const g = new T.Group();
    const isOpen = tomeKey === 'spd';
    const coverColors = {
      hp: 0x7c151d,
      spd: 0x125e3e,
      dmg: 0xa84212,
      mag: 0x11586e
    };
    const glowColors = {
      hp: 0xff2840,
      spd: 0x45ff88,
      dmg: 0xff8818,
      mag: 0x38f0ff
    };
    const trimMat = tomeKey === 'mag' || tomeKey === 'hp' ? st : brassMat;
    const coverMat = L(coverColors[tomeKey], { roughness: 0.65, metalness: 0.18 });
    const pageMat = L(0xf4ead2, {
      emissive: glowColors[tomeKey],
      emissiveIntensity: 0.45,
      roughness: 0.5
    });
    const emblemGlowMat = L(0xffffff, {
      color: glowColors[tomeKey],
      emissive: glowColors[tomeKey],
      emissiveIntensity: 2.1,
      roughness: 0.15,
      flatShading: true
    });

    if (isOpen) {
      // Раскрытый Том Скорости со светящимися зелёными страницами и пером ветра
      makeMesh(cy(0.016, 0.016, 0.17, 8), coverMat, [0, 0, 0], g);
      [-1, 1].forEach((s) => {
        const wing = makeGroup([0, 0, 0], g);
        wing.rotation.y = s * 0.32;
        makeMesh(bx(0.11, 0.165, 0.012), coverMat, [s * 0.058, 0, 0], wing);
        makeMesh(bx(0.098, 0.152, 0.016), pageMat, [s * 0.054, 0, 0.01], wing);
        // Золотая окантовка углов
        [-1, 1].forEach((cySign) => {
          makeMesh(
            bx(0.026, 0.026, 0.016),
            brassMat,
            [s * 0.102, cySign * 0.072, 0.002],
            wing
          );
        });
      });
      // Светящиеся рунные строки и символ пера/ветра над раскрытыми страницами
      for (let r = -2; r <= 2; r++) {
        makeMesh(
          bx(0.065, 0.006, 0.004),
          emblemGlowMat,
          [0.052, r * 0.022, 0.022],
          g
        );
      }
      const feather = makeMesh(oct(0.028), emblemGlowMat, [-0.052, 0, 0.022], g, [0.55, 1.85, 0.25]);
      feather.rotation.z = 0.35;
    } else {
      // Закрытый массивный фолиант в кожаном переплёте с коваными наугольниками
      makeMesh(bx(0.135, 0.175, 0.044), pageMat, [0.004, 0, 0], g);
      makeMesh(bx(0.142, 0.185, 0.01), coverMat, [0, 0, 0.022], g);
      makeMesh(bx(0.142, 0.185, 0.01), coverMat, [0, 0, -0.022], g);
      makeMesh(cy(0.026, 0.026, 0.186, 8), coverMat, [-0.068, 0, 0], g);
      // Бинты на корешке
      [-0.06, 0, 0.06].forEach((by) => {
        makeMesh(cy(0.029, 0.029, 0.012, 8), trimMat, [-0.068, by, 0], g);
      });
      // 4 кованых наугольника на лицевой обложке
      [-1, 1].forEach((sx) => {
        [-1, 1].forEach((sy) => {
          makeMesh(
            bx(0.036, 0.036, 0.014),
            trimMat,
            [sx * 0.054, sy * 0.075, 0.025],
            g
          );
        });
      });

      if (tomeKey === 'hp') {
        // Том Жизни: рубиновое сердце в стальной оправе на обложке + кровавая закладка
        makeMesh(oct(0.036), emblemGlowMat, [0.005, -0.006, 0.03], g, [1.0, 1.15, 0.45]);
        makeMesh(sp(0.022, 8, 6), emblemGlowMat, [-0.012, 0.014, 0.03], g, [1, 1, 0.5]);
        makeMesh(sp(0.022, 8, 6), emblemGlowMat, [0.022, 0.014, 0.03], g, [1, 1, 0.5]);
        makeMesh(bx(0.016, 0.045, 0.006), emblemGlowMat, [0.02, -0.105, 0], g);
      } else if (tomeKey === 'dmg') {
        // Том Силы: рельефный кованый боевой молот кузнеца на обложке
        makeMesh(cy(0.009, 0.011, 0.095, 6), st, [0.005, -0.012, 0.03], g);
        makeMesh(bx(0.068, 0.036, 0.022), st, [0.005, 0.028, 0.032], g);
        makeMesh(bx(0.074, 0.012, 0.024), emblemGlowMat, [0.005, 0.028, 0.033], g);
      } else if (tomeKey === 'mag') {
        // Том Притяжения: светящаяся бирюзовая спираль-галактика на обложке
        makeMesh(
          new T.TorusGeometry(0.038, 0.006, 6, 18),
          emblemGlowMat,
          [0.005, 0, 0.03],
          g
        );
        makeMesh(
          new T.TorusGeometry(0.022, 0.005, 6, 14),
          emblemGlowMat,
          [0.005, 0, 0.032],
          g
        );
        makeMesh(oct(0.016), emblemGlowMat, [0.005, 0, 0.034], g);
      }
    }

    const halo = new T.Sprite(
      new T.SpriteMaterial({
        map: TEXTURES.glowWhite,
        color: glowColors[tomeKey],
        transparent: true,
        opacity: 0.55,
        blending: T.AdditiveBlending,
        depthWrite: false
      })
    );
    halo.scale.setScalar(0.34);
    g.add(halo);
    g.userData = { halo, emblemGlowMat };
    return g;
  }

  const hero = makeGroup([0, 0, 0], playerMesh);
  const lean = makeGroup([0, 0.95, 0], hero);
  const up = makeGroup([0, -0.95, 0], lean);

  const coalBootMods = [];
  const iceSoleMods = [];

  // Ноги Искателя: походные штаны с ремнями, гранёные стальные наколенники, высокие сапоги с обмотками
  const legs = [1, -1].map((s) => {
    const h = makeGroup([s * 0.105, 0.95, 0], hero);
    // Походные штаны (бедро)
    makeMesh(cy(0.092, 0.07, 0.46, 12), pantsMat, [0, -0.23, 0], h);
    // Диагональный кожаный бедренный ремень с бронзовой пряжкой
    const thighStrap = makeMesh(cy(0.094, 0.091, 0.032, 12), lea, [0, -0.18, 0], h);
    thighStrap.rotation.z = s * 0.14;
    makeMesh(bx(0.02, 0.036, 0.028), brassMat, [s * 0.088, -0.18, 0.025], h);

    const k = makeGroup([0, -0.46, 0], h);
    // Гранёный стальной наколенник с центральным ребром и крепёжным ремнём
    makeMesh(cy(0.072, 0.07, 0.028, 10), leaD, [0, 0.0, -0.005], k);
    const kneePlate = makeMesh(oct(0.068), st, [0, 0.005, 0.042], k, [0.98, 1.18, 0.56]);
    kneePlate.rotation.x = -0.12;
    makeMesh(bx(0.016, 0.105, 0.024), stLight, [0, 0.005, 0.068], k);
    makeMesh(sp(0.01, 6, 5), brassMat, [s * 0.044, 0.015, 0.046], k);

    // Голень штанов + высокий походный сапог с мягким кожаным отворотом и обмотками
    makeMesh(cy(0.066, 0.052, 0.4, 10), pantsMat, [0, -0.2, 0], k);
    // Кожаное голенище сапога
    makeMesh(cy(0.068, 0.06, 0.26, 12), lea, [0, -0.28, 0], k);
    // Отворот-манжета сапога под коленом
    const bootCuff = makeMesh(cy(0.078, 0.071, 0.065, 12), lea, [0, -0.165, 0.004], k);
    bootCuff.rotation.x = 0.08;
    // Перекрёстные кожаные обмотки вокруг голени
    [-0.22, -0.275, -0.33].forEach((wy, idx) => {
      const wrap = makeMesh(cy(0.072 - idx * 0.002, 0.07 - idx * 0.002, 0.024, 12), leaD, [0, wy, 0.003], k);
      wrap.rotation.z = (idx % 2 === 0 ? 1 : -1) * 0.16;
      wrap.rotation.x = 0.06;
    });
    makeMesh(bx(0.018, 0.032, 0.024), brassMat, [s * 0.066, -0.275, 0.02], k);

    // Стопа походного сапога с укреплённым мыском и рельефной подошвой
    makeMesh(bx(0.118, 0.086, 0.224), lea, [0, -0.442, 0.046], k);
    makeMesh(bx(0.126, 0.024, 0.24), leaD, [0, -0.482, 0.048], k);
    makeMesh(sp(0.059, 10, 8), leaD, [0, -0.448, 0.154], k, [1.03, 0.82, 1.08]);
    const instepStrap = makeMesh(bx(0.122, 0.028, 0.065), leaD, [0, -0.402, 0.072], k);
    instepStrap.rotation.x = 0.34;
    makeMesh(bx(0.022, 0.022, 0.024), st, [s * 0.058, -0.406, 0.08], k);

    // 1. Экипировка «УГОЛЬНЫЙ САПОГ» (по мудборду 4: массивный ботинок из потрескавшейся лавовой корки,
    // 3 бронзовых ремня с пряжками и заклёпками, вечно раскалённая протекторная подошва)
    const coalBoot = makeGroup([0, 0, 0], k);
    // Голенище и стопа из потрескавшейся лавовой корки
    makeMesh(cy(0.084, 0.076, 0.22, 8), lavaCrustMat, [0, -0.31, 0.015], coalBoot);
    makeMesh(bx(0.136, 0.096, 0.245), lavaCrustMat, [0, -0.435, 0.055], coalBoot);
    makeMesh(sp(0.068, 10, 8), lavaCrustMat, [0, -0.438, 0.168], coalBoot, [1.08, 0.88, 1.12]);
    // 3 кованых бронзовых ремня-перехвата с пряжками (как на мудборде «Угольный сапог»)
    [-0.23, -0.31, -0.385].forEach((strapY, idx) => {
      const strap = makeMesh(
        cy(0.088 - idx * 0.003, 0.088 - idx * 0.003, 0.028, 10),
        brassMat,
        [0, strapY, 0.018 + idx * 0.008],
        coalBoot
      );
      strap.rotation.x = idx === 2 ? 0.28 : 0.05;
      // Пряжка сбоку
      makeMesh(
        bx(0.022, 0.036, 0.032),
        st,
        [s * 0.086, strapY, 0.025 + idx * 0.01],
        coalBoot
      );
    });
    // Кованая бронзовая накладка на подъёме стопы
    const instepPlate = makeMesh(
      bx(0.138, 0.028, 0.11),
      brassMat,
      [0, -0.395, 0.095],
      coalBoot
    );
    instepPlate.rotation.x = 0.38;
    // Вечно горячая массивная подошва с раскалённым шевронным протектором
    makeMesh(bx(0.148, 0.028, 0.272), coal, [0, -0.482, 0.056], coalBoot);
    makeMesh(bx(0.154, 0.016, 0.278), magmaHot, [0, -0.492, 0.056], coalBoot);
    for (let tr = -2; tr <= 2; tr++) {
      makeMesh(
        bx(0.158, 0.012, 0.024),
        magmaHot,
        [0, -0.498, 0.055 + tr * 0.046],
        coalBoot
      );
    }
    const bootGlow = new T.Sprite(
      new T.SpriteMaterial({
        map: TEXTURES.coal,
        color: 0xff6a18,
        transparent: true,
        opacity: 0.72,
        blending: T.AdditiveBlending,
        depthWrite: false
      })
    );
    bootGlow.position.set(0, -0.44, 0.06);
    bootGlow.scale.setScalar(0.54);
    coalBoot.add(bootGlow);
    coalBoot.visible = false;
    coalBootMods.push({ group: coalBoot, glow: bootGlow });

    // 2. Экипировка «ЛЕДЯНАЯ ПОДОШВА» (по мудборду 2: тонкая пластина бледно-голубого льда под подошвой
    // + массивный ледяной панцирь-мысок с внутренними трещинами и сосульками по ранту)
    const iceSole = makeGroup([0, 0, 0], k);
    // Ледяная пластина-подошва с внутренними трещинами и протектором
    makeMesh(bx(0.146, 0.028, 0.276), iceCrackMat, [0, -0.492, 0.058], iceSole);
    // Гранёный ледяной мысок, закрывающий переднюю часть ботинка (как на крупном плане мудборда)
    const iceToeCap = makeMesh(
      ico(0.078, 1),
      iceCrackMat,
      [0, -0.435, 0.145],
      iceSole,
      [1.06, 0.78, 1.28]
    );
    iceToeCap.rotation.x = 0.18;
    // Кожаный ремень поверх ледяного панциря и мелкие сосульки по нижнему ранту
    const iceStrap = makeMesh(bx(0.138, 0.024, 0.042), leaD, [0, -0.405, 0.085], iceSole);
    iceStrap.rotation.x = 0.35;
    for (let ic = -2; ic <= 2; ic++) {
      const icicle = makeMesh(
        cn(0.01, 0.036, 4),
        frostMat,
        [ic * 0.03, -0.485, 0.215 - Math.abs(ic) * 0.018],
        iceSole
      );
      icicle.rotation.x = PI;
    }
    const iceBootGlow = new T.Sprite(
      new T.SpriteMaterial({
        map: TEXTURES.glowIce,
        color: 0x80ecff,
        transparent: true,
        opacity: 0.68,
        blending: T.AdditiveBlending,
        depthWrite: false
      })
    );
    iceBootGlow.position.set(0, -0.45, 0.09);
    iceBootGlow.scale.setScalar(0.52);
    iceSole.add(iceBootGlow);
    iceSole.visible = false;
    iceSoleMods.push({ group: iceSole, glow: iceBootGlow });

    return { h, k };
  });

  // Торс Искателя: стёганый походный гамбезон, разрезные полы, перекрёстная разгрузка, подсумки, фляга и ножны
  makeMesh(cy(0.205, 0.188, 0.16, 14), cu, [0, 0.93, 0], up, [1, 1, 0.74]);
  makeMesh(cy(0.242, 0.195, 0.56, 16), cu, [0, 1.24, 0], up, [1, 1, 0.72]);
  makeMesh(sp(0.242, 16, 8), cu, [0, 1.51, 0], up, [1, 0.35, 0.72]);

  // Вертикальная рельефная простёжка гамбезона на груди и центральный кожаный разрез с завязками
  [-0.12, -0.06, 0.06, 0.12].forEach((qx) => {
    makeMesh(bx(0.038, 0.44, 0.018), cu, [qx, 1.24, 0.158 - Math.abs(qx) * 0.24], up);
    makeMesh(bx(0.008, 0.44, 0.02), cuD, [qx + 0.02, 1.24, 0.156 - Math.abs(qx) * 0.24], up);
  });
  makeMesh(bx(0.022, 0.46, 0.022), leaD, [0, 1.24, 0.162], up);

  // Разрезные полы стёганого гамбезона (до середины бедра, с кожаной окантовкой)
  [-1, 1].forEach((s) => {
    const frontTasset = makeGroup([s * 0.115, 0.84, 0.135], up);
    frontTasset.rotation.set(-0.08, s * 0.24, s * 0.05);
    makeMesh(bx(0.165, 0.26, 0.024), cu, [0, 0, 0], frontTasset);
    makeMesh(bx(0.172, 0.024, 0.028), leaD, [0, -0.125, 0], frontTasset);
    makeMesh(bx(0.014, 0.25, 0.027), cuD, [-s * 0.03, 0, 0.002], frontTasset);
    makeMesh(bx(0.014, 0.25, 0.027), cuD, [s * 0.03, 0, 0.002], frontTasset);

    const sideTasset = makeGroup([s * 0.215, 0.84, -0.01], up);
    sideTasset.rotation.set(0, s * PI / 2, s * 0.08);
    makeMesh(bx(0.19, 0.25, 0.022), cu, [0, 0, 0], sideTasset);
    makeMesh(bx(0.196, 0.022, 0.026), leaD, [0, -0.12, 0], sideTasset);
  });

  // Широкий кожаный походный пояс
  makeMesh(cy(0.24, 0.242, 0.115, 18), lea, [0, 0.99, 0], up, [1, 1, 0.78]);
  makeMesh(cy(0.244, 0.244, 0.018, 18), leaD, [0, 1.045, 0], up, [1, 1, 0.78]);
  makeMesh(cy(0.244, 0.244, 0.018, 18), leaD, [0, 0.935, 0], up, [1, 1, 0.78]);

  // Шея и многослойный тёмный обмотанный шарф-воротник (как на концепте)
  makeMesh(cy(0.072, 0.088, 0.14, 12), cuD, [0, 1.57, 0], up);
  makeMesh(new T.TorusGeometry(0.135, 0.044, 8, 18), scarfMat, [0, 1.54, 0.01], up, [1.05, 0.92, 1]).rotation.x = PI / 2;
  makeMesh(new T.TorusGeometry(0.122, 0.036, 8, 18), cloakTrimMat, [0, 1.585, 0.015], up, [1.02, 0.95, 1]).rotation.set(PI / 2 + 0.1, 0, 0.08);

  // Тёмный походный плащ с рваным зубчатым подолом (по концепту Искателя)
  const cloakGroup = makeGroup([0, 1.53, -0.11], up);
  // Оплечье-пелерина, мягко переходящее от шарфа за плечи
  makeMesh(
    cy(0.23, 0.32, 0.21, 16, 1, true, -PI * 0.72, PI * 1.44),
    cloakMat,
    [0, -0.04, 0.075],
    cloakGroup,
    [1.1, 1, 0.82]
  );
  // Бронзовая круглая застёжка-фибула на правом плече/груди (как на концепте)
  const brooch = makeMesh(cy(0.032, 0.032, 0.016, 12), brassMat, [-0.115, -0.055, 0.275], cloakGroup);
  brooch.rotation.set(PI / 2 - 0.15, 0, 0.2);
  makeMesh(sp(0.015, 8, 6), stLight, [-0.115, -0.055, 0.283], cloakGroup);

  // Articulated шарнир полотна плаща за спиной (развевается при беге, прыжках и рывке)
  const cloakSwingPivot = makeGroup([0, -0.05, -0.085], cloakGroup);
  // Верхняя секция плаща с вертикальными складками
  makeMesh(bx(0.46, 0.5, 0.022), cloakMat, [0, -0.25, -0.02], cloakSwingPivot);
  [-0.14, 0, 0.14].forEach((fx) => {
    makeMesh(cy(0.024, 0.036, 0.5, 6), cloakTrimMat, [fx, -0.25, -0.032], cloakSwingPivot, [1, 1, 0.45]);
  });
  [-1, 1].forEach((s) => {
    const sideFold = makeMesh(
      bx(0.16, 0.54, 0.02),
      cloakMat,
      [s * 0.23, -0.26, 0.022],
      cloakSwingPivot
    );
    sideFold.rotation.y = -s * 0.32;
  });

  // Нижняя секция плаща с характерным асимметричным рваным подолом (7 рваных языков ткани)
  const cloakLowerPivot = makeGroup([0, -0.48, -0.02], cloakSwingPivot);
  makeMesh(bx(0.56, 0.48, 0.018), cloakMat, [0, -0.23, -0.01], cloakLowerPivot);
  [-1, 1].forEach((s) => {
    const lowerSide = makeMesh(
      bx(0.15, 0.46, 0.016),
      cloakTrimMat,
      [s * 0.28, -0.22, 0.032],
      cloakLowerPivot
    );
    lowerSide.rotation.set(0.04, -s * 0.38, s * 0.06);
  });
  const raggedTails = [
    [-0.27, 0.34, 0.09, 0.08],
    [-0.18, 0.25, 0.08, -0.04],
    [-0.09, 0.32, 0.095, 0.03],
    [0.0, 0.22, 0.085, 0.0],
    [0.095, 0.36, 0.09, -0.05],
    [0.19, 0.26, 0.085, 0.04],
    [0.275, 0.33, 0.09, -0.08]
  ];
  raggedTails.forEach(([tx, tLen, tRad, tiltZ], idx) => {
    const tail = makeMesh(
      cn(tRad, tLen, 4),
      idx % 2 === 0 ? cloakMat : cloakTrimMat,
      [tx, -0.45 - tLen * 0.42, -0.01],
      cloakLowerPivot,
      [1.05, 1, 0.16]
    );
    tail.rotation.set(PI, 0, tiltZ);
  });

  // Перекрёстная кожаная разгрузка (портупея) на груди с центральной пряжкой и нижним поперечным ремнём
  [1, -1].forEach((s) => {
    const g = makeGroup([0, 1.27, 0], up);
    g.rotation.z = s * 0.56;
    makeMesh(new T.TorusGeometry(0.264, 0.02, 6, 32), lea, [0, 0, 0], g, [1, 0.65, 1]).rotation.x =
      PI / 2;
  });
  // Центральная металлическая пряжка перекрёстья на груди
  makeMesh(bx(0.064, 0.064, 0.026), brassMat, [0, 1.25, 0.175], up);
  makeMesh(bx(0.038, 0.038, 0.029), leaD, [0, 1.25, 0.176], up);
  // Поперечный нагрудный ремень
  makeMesh(cy(0.236, 0.232, 0.028, 16), leaD, [0, 1.14, 0], up, [1, 1, 0.74]);

  // Массивная пряжка походного пояса и 4 кожаных подсумка + фляга/граната + ножны на левом бедре
  makeMesh(bx(0.092, 0.096, 0.032), brassMat, [0, 0.99, 0.198], up);
  makeMesh(bx(0.056, 0.06, 0.035), leaD, [0, 0.99, 0.2], up);
  [
    [0.14, 0.175, 0.52, 0.082],
    [-0.145, 0.172, -0.52, 0.088],
    [0.242, 0.055, 1.28, 0.092],
    [-0.245, 0.045, -1.28, 0.088]
  ].forEach(([x, z, r, pw]) => {
    const p = makeGroup([x, 0.96, z], up);
    p.rotation.y = r;
    makeMesh(bx(pw, 0.105, 0.056), lea, [0, 0, 0], p);
    makeMesh(bx(pw + 0.006, 0.036, 0.06), leaD, [0, 0.034, 0.002], p);
    makeMesh(bx(0.02, 0.022, 0.012), brassMat, [0, 0.016, 0.031], p);
  });
  // Походная металлическая фляга/граната на правом боку пояса
  const flask = makeGroup([-0.22, 0.87, 0.12], up);
  flask.rotation.z = 0.22;
  makeMesh(cy(0.032, 0.034, 0.088, 10), st, [0, 0, 0], flask);
  makeMesh(cy(0.016, 0.022, 0.026, 8), brassMat, [0, 0.054, 0], flask);
  // Кожаные ножны на левом бедре (как на ортографии концепта)
  const scabbard = makeGroup([0.23, 0.78, -0.05], up);
  scabbard.rotation.set(0.32, 0.18, 0.24);
  makeMesh(bx(0.048, 0.44, 0.026), leaD, [0, 0, 0], scabbard);
  makeMesh(bx(0.054, 0.045, 0.032), brassMat, [0, 0.205, 0], scabbard);
  makeMesh(cn(0.024, 0.065, 4), st, [0, -0.245, 0], scabbard, [1, 1, 0.6]).rotation.x = PI;

  const beltGlow = new T.Sprite(
    new T.SpriteMaterial({
      map: TEXTURES.glowWarm,
      color: 0xff6a20,
      transparent: true,
      opacity: 0.38,
      blending: T.AdditiveBlending,
      depthWrite: false
    })
  );
  beltGlow.position.set(0, 0.96, 0.28);
  beltGlow.scale.setScalar(0.55);
  up.add(beltGlow);

  // 3. Экипировка «ГРОМОВОЙ ПОЯС» (по мудборду 7: тёмный кожаный пояс с рунными пластинами,
  // оплетённый светящимися жёлто-белыми жилами грозового элементаля, с ромбовидным кристаллом в пряжке
  // и 4 стадиями накопления заряда: 1-го, 2-го, 3-го, 5-го удара)
  const thunderBeltGroup = makeGroup([0, 0.99, 0], up);
  // Основа тёмного кожаного пояса с рунными коваными накладками
  const beltBaseTorus = makeMesh(
    new T.TorusGeometry(0.246, 0.032, 8, 28),
    leaD,
    [0, 0, 0],
    thunderBeltGroup,
    [1.02, 0.78, 1]
  );
  beltBaseTorus.rotation.x = PI / 2;
  for (let cl = 0; cl < 8; cl++) {
    const a = (cl / 8) * PI * 2 + PI / 8;
    const clasp = makeMesh(
      bx(0.045, 0.072, 0.028),
      stD,
      [Math.cos(a) * 0.248, 0, Math.sin(a) * 0.194],
      thunderBeltGroup
    );
    clasp.rotation.y = -a + PI / 2;
  }
  // Плетёные светящиеся жёлто-белые жилы грозового элементаля (2 переплетающихся волнистых контура)
  const thunderBeltVeins = [];
  for (let strand = 0; strand < 2; strand++) {
    const strandSign = strand === 0 ? 1 : -1;
    for (let seg = 0; seg < 16; seg++) {
      const a = (seg / 16) * PI * 2;
      const waveY = Math.sin(a * 4 + strand * PI) * 0.028;
      const radOut = 1.03 + Math.cos(a * 4 + strand * PI) * 0.025;
      const veinSeg = makeMesh(
        cy(0.011, 0.011, 0.095, 6),
        stormVeinMat,
        [Math.cos(a) * 0.252 * radOut, waveY, Math.sin(a) * 0.198 * radOut],
        thunderBeltGroup
      );
      veinSeg.rotation.set(strandSign * 0.35, -a, PI / 2 + Math.cos(a * 4) * 0.32);
      thunderBeltVeins.push(veinSeg);
    }
  }
  // Центральный ромбовидный грозовой кристалл в кованой оправе пряжки
  makeMesh(oct(0.052), stD, [0, 0, 0.205], thunderBeltGroup, [0.95, 1.35, 0.55]);
  const thunderBeltCenterGem = makeMesh(
    oct(0.042),
    stormGemMat,
    [0, 0, 0.218],
    thunderBeltGroup,
    [0.82, 1.25, 0.55]
  );
  const thunderBeltGlow = new T.Sprite(
    new T.SpriteMaterial({
      map: TEXTURES.glowWarm,
      color: 0xfff298,
      transparent: true,
      opacity: 0.65,
      blending: T.AdditiveBlending,
      depthWrite: false
    })
  );
  thunderBeltGlow.position.set(0, 0, 0.25);
  thunderBeltGlow.scale.setScalar(0.58);
  thunderBeltGroup.add(thunderBeltGlow);
  thunderBeltGroup.visible = false;

  // 4. Экипировка «ЛАВОВОЕ СЕРДЦЕ» (по мудборду 5: тёмно-красное каменное сердце из застывшей лавы
  // с пылающим оранжево-золотым ядром в трещинах и огненными прожилками на груди)
  const lavaHeartGroup = makeGroup([0, 1.28, 0.175], up);
  const lavaHeartCore = makeGroup([0, 0, 0.02], lavaHeartGroup);
  // Внутреннее пылающее магматическое ядро
  makeMesh(ico(0.058, 1), magmaHot, [0, -0.004, 0], lavaHeartCore, [1.02, 1.22, 0.82]);
  // Асимметричные доли каменного сердца из расколотой лавовой корки
  makeMesh(ico(0.048, 0), lavaCrustMat, [-0.026, 0.032, 0.005], lavaHeartCore, [0.95, 1.15, 0.85]);
  makeMesh(ico(0.044, 0), lavaCrustMat, [0.028, 0.028, 0.005], lavaHeartCore, [0.92, 1.12, 0.85]);
  makeMesh(cn(0.046, 0.095, 5), lavaCrustMat, [0, -0.042, 0.004], lavaHeartCore).rotation.x = PI;
  // Огненные сосуды-прожилки, расходящиеся от Лавового сердца по груди
  for (let v = 0; v < 6; v++) {
    const va = (v / 6) * PI * 2 + 0.35;
    const vein = makeMesh(
      cy(0.005, 0.002, 0.09, 4),
      magmaHot,
      [Math.cos(va) * 0.068, Math.sin(va) * 0.068, 0.005],
      lavaHeartGroup
    );
    vein.rotation.z = va - PI / 2;
  }
  const lavaHeartGlow = new T.Sprite(
    new T.SpriteMaterial({
      map: TEXTURES.coal,
      color: 0xff5a10,
      transparent: true,
      opacity: 0.78,
      blending: T.AdditiveBlending,
      depthWrite: false
    })
  );
  lavaHeartGlow.position.set(0, 0, 0.06);
  lavaHeartGlow.scale.setScalar(0.52);
  lavaHeartGroup.add(lavaHeartGlow);
  lavaHeartGroup.visible = false;

  // 5. Экипировка «КОМПАС ВЫСОТЫ» (по мудборду 5: поясной латунный компас с рунами по ободу,
  // бирюзовая стрелка которого всегда указывает строго вверх и дрожит, разгораясь с высотой)
  const altCompassGroup = makeGroup([0.155, 0.95, 0.175], up);
  altCompassGroup.rotation.y = 0.42;
  // Кожаная петля крепления к поясу и латунное ушко
  makeMesh(bx(0.026, 0.055, 0.022), leaD, [0, 0.078, 0], altCompassGroup);
  makeMesh(new T.TorusGeometry(0.018, 0.005, 6, 12), brassMat, [0, 0.062, 0], altCompassGroup);
  // Массивный латунный корпус-диск с рунным ободом и тёмным циферблатом
  const compassCase = makeGroup([0, 0, 0], altCompassGroup);
  makeMesh(cy(0.062, 0.062, 0.022, 18), brassMat, [0, 0, 0], compassCase).rotation.x = PI / 2;
  const compassOuterRing = makeMesh(
    new T.TorusGeometry(0.062, 0.009, 8, 20),
    brassMat,
    [0, 0, 0.01],
    compassCase
  );
  makeMesh(
    cy(0.052, 0.052, 0.008, 16),
    L(0x0b2228, { roughness: 0.2, metalness: 0.6 }),
    [0, 0, 0.01],
    compassCase
  ).rotation.x = PI / 2;
  const compassInnerRing = makeMesh(
    new T.TorusGeometry(0.042, 0.0035, 6, 16),
    compassTurquoiseMat,
    [0, 0, 0.014],
    compassCase
  );
  // Стрелка компаса (всегда направлена вверх и дрожит)
  const compassNeedle = makeGroup([0, 0, 0.018], compassCase);
  makeMesh(cn(0.016, 0.056, 4), compassTurquoiseMat, [0, 0.018, 0], compassNeedle, [0.9, 1, 0.4]);
  makeMesh(
    cn(0.011, 0.036, 4),
    compassTurquoiseMat,
    [0, -0.014, 0],
    compassNeedle,
    [0.7, 1, 0.35]
  ).rotation.z = PI;
  const compassGlow = new T.Sprite(
    new T.SpriteMaterial({
      map: TEXTURES.glowIce,
      color: 0x25fff0,
      transparent: true,
      opacity: 0.72,
      blending: T.AdditiveBlending,
      depthWrite: false
    })
  );
  compassGlow.position.set(0, 0, 0.025);
  compassGlow.scale.setScalar(0.36);
  altCompassGroup.add(compassGlow);
  altCompassGroup.visible = false;

  // 6. Экипировка «ПЛАВИЛЬНЫЙ КРИСТАЛЛ» (по мудборду 5: острый асимметричный янтарно-огненный кристалл
  // в тёмно-стальной кованой готической оправе с зубцами)
  const smeltCrystalGroup = makeGroup([0, 1.42, 0], up);
  const smeltCrystalNodes = [];
  for (let i = 0; i < 3; i++) {
    const node = makeGroup([0, 0, 0], smeltCrystalGroup);
    // Главный острый кристалл с внутренним пламенем
    const mainShard = makeMesh(
      oct(0.056),
      smeltAmberMat,
      [0, 0.025, 0],
      node,
      [0.68, 1.95, 0.58]
    );
    mainShard.rotation.z = -0.08;
    makeMesh(ico(0.028, 0), magmaHot, [0, 0.015, 0], node, [0.55, 1.45, 0.5]);
    // Боковой отросток кристалла
    const sideShard = makeMesh(
      oct(0.032),
      smeltAmberMat,
      [0.024, -0.008, 0],
      node,
      [0.55, 1.4, 0.5]
    );
    sideShard.rotation.z = -0.38;
    // Кованая тёмно-стальная готическая оправа с 4 зубцами снизу
    makeMesh(cy(0.034, 0.022, 0.048, 6), stD, [0, -0.042, 0], node);
    for (let c = 0; c < 4; c++) {
      const ca = (c / 4) * PI * 2 + PI / 4;
      const prong = makeMesh(
        cn(0.012, 0.068, 4),
        stD,
        [Math.cos(ca) * 0.028, -0.012, Math.sin(ca) * 0.028],
        node
      );
      prong.rotation.set(-Math.sin(ca) * 0.22, 0, Math.cos(ca) * 0.22);
    }
    const crysGlow = new T.Sprite(
      new T.SpriteMaterial({
        map: TEXTURES.glowWarm,
        color: 0xff9420,
        transparent: true,
        opacity: 0.65,
        blending: T.AdditiveBlending,
        depthWrite: false
      })
    );
    crysGlow.scale.setScalar(0.32);
    node.add(crysGlow);
    smeltCrystalNodes.push(node);
  }
  smeltCrystalGroup.visible = false;

  // Руки Искателя: многослойные стальные паульдроны с заклёпками, стёганые рукава, кожаные наручи и перчатки
  const arms = [1, -1].map((s) => {
    const a = makeGroup([s * 0.295, 1.47, 0], up);
    // Многослойный стальной наплечник (3 перекрывающиеся пластины-ламели + заклёпки)
    const pauldronTop = makeMesh(sp(0.115, 12, 8, 0, PI * 2, 0, PI * 0.62), st, [s * 0.01, 0.025, 0], a, [1.08, 0.82, 1.12]);
    pauldronTop.rotation.z = -s * 0.28;
    const pauldronMid = makeMesh(cy(0.098, 0.106, 0.065, 10, 1, false), stD, [s * 0.022, -0.055, 0], a, [0.95, 1, 1.05]);
    pauldronMid.rotation.z = -s * 0.18;
    const pauldronLow = makeMesh(cy(0.088, 0.095, 0.052, 10, 1, false), st, [s * 0.025, -0.112, 0], a, [0.92, 1, 1.0]);
    pauldronLow.rotation.z = -s * 0.1;
    // Заклёпки и стальной кант наплечника
    [-0.045, 0.045].forEach((rz) => {
      makeMesh(sp(0.01, 6, 5), stLight, [s * 0.102, 0.018, rz], a);
      makeMesh(sp(0.009, 6, 5), brassMat, [s * 0.098, -0.058, rz * 0.9], a);
    });

    // Стёганый рукав выше локтя
    makeMesh(cy(0.064, 0.054, 0.33, 10), cu, [0, -0.175, 0], a);
    makeMesh(cy(0.067, 0.067, 0.016, 10), cuD, [0, -0.22, 0], a);

    const e = makeGroup([0, -0.34, 0], a);
    makeMesh(sp(0.054, 10, 8), cuD, [0, 0, 0], e);
    makeMesh(cy(0.052, 0.044, 0.3, 10), cu, [0, -0.16, 0], e);
    // Длинный коричневый кожаный наруч с отворотом, 2 ремешками и бронзовыми пряжками
    makeMesh(cy(0.066, 0.056, 0.185, 12), lea, [0, -0.195, 0], e);
    makeMesh(cy(0.071, 0.068, 0.028, 12), leaD, [0, -0.11, 0], e);
    [-0.16, -0.235].forEach((sy) => {
      makeMesh(cy(0.066, 0.064, 0.02, 12), leaD, [0, sy, 0], e);
      makeMesh(bx(0.018, 0.024, 0.024), brassMat, [s * 0.064, sy, 0.016], e);
    });
    // Перчатка со стальным щитком на тыльной стороне кисти
    makeMesh(sp(0.052, 10, 8), leaD, [0, -0.33, 0], e, [1, 1.12, 0.92]);
    makeMesh(bx(0.072, 0.036, 0.058), st, [0, -0.315, 0.026], e);
    return { a, e };
  });

  // Базовое снаряжение Искателя с концепта:
  // 1) Походный короткий меч в правой руке (arms[1], скрывается при экипировке Осколка/Ударной волны)
  const seekerSwordGroup = makeGroup([0, -0.34, 0.04], arms[1].e);
  seekerSwordGroup.rotation.set(PI * 0.44, 0, 0.08);
  // Рукоять с кожаной обмоткой и стальное навершие
  makeMesh(cy(0.015, 0.014, 0.14, 8), leaD, [0, -0.04, 0], seekerSwordGroup);
  makeMesh(oct(0.026), st, [0, -0.12, 0], seekerSwordGroup, [1, 0.9, 0.75]);
  // Стальная гарда с бронзовой вставкой
  makeMesh(bx(0.16, 0.024, 0.032), st, [0, 0.032, 0], seekerSwordGroup);
  makeMesh(bx(0.042, 0.03, 0.036), brassMat, [0, 0.032, 0], seekerSwordGroup);
  // Прямой обоюдоострый стальной клинок с долом и остриём
  makeMesh(bx(0.054, 0.44, 0.014), stLight, [0, 0.26, 0], seekerSwordGroup);
  makeMesh(bx(0.016, 0.36, 0.018), stD, [0, 0.23, 0], seekerSwordGroup);
  const swordTip = makeMesh(cn(0.038, 0.13, 4), stLight, [0, 0.545, 0], seekerSwordGroup, [1, 1, 0.26]);
  swordTip.rotation.y = PI / 4;

  // 2) Путеводный артефакт (Реликвия) над раскрытой левой ладонью (arms[0], скрывается при экипировке Огненных шаров)
  const seekerRelicGroup = makeGroup([0.02, -0.37, 0.135], arms[0].e);
  const seekerRelicCore = makeMesh(ico(0.056, 1), relicCoreMat, [0, 0, 0], seekerRelicGroup);
  const seekerRelicRingA = makeMesh(new T.TorusGeometry(0.072, 0.0085, 8, 22), brassMat, [0, 0, 0], seekerRelicGroup);
  const seekerRelicRingB = makeMesh(new T.TorusGeometry(0.076, 0.0075, 8, 22), brassMat, [0, 0, 0], seekerRelicGroup);
  seekerRelicRingB.rotation.set(PI / 2, 0.4, 0);
  const seekerRelicRingC = makeMesh(new T.TorusGeometry(0.066, 0.006, 6, 18), stLight, [0, 0, 0], seekerRelicGroup);
  seekerRelicRingC.rotation.set(0.75, -0.6, 0.5);
  const seekerRelicSparks = [];
  for (let rs = 0; rs < 3; rs++) {
    const spk = makeMesh(oct(0.014), relicCoreMat, [0, 0, 0], seekerRelicGroup);
    seekerRelicSparks.push(spk);
  }
  const seekerRelicGlow = new T.Sprite(
    new T.SpriteMaterial({
      map: TEXTURES.glowIce,
      color: 0x6ef4ff,
      transparent: true,
      opacity: 0.72,
      blending: T.AdditiveBlending,
      depthWrite: false
    })
  );
  seekerRelicGlow.scale.setScalar(0.36);
  seekerRelicGroup.add(seekerRelicGlow);

  // ==================== 7. МИНИ-МОДЕЛИ ПОЛУЧАЕМОГО ОРУЖИЯ НА ГЕРОЕ ====================

  // 7A. Мини-модель оружия «ОГНЕННЫЕ ШАРЫ — Искусство Лавы» (парящая раскалённая сфера с потрескавшейся
  // лавовой коркой и огненным кольцом над правой ладонью героя + орбитальные искры при прокачке)
  const miniFireWeaponGroup = makeGroup([0.02, -0.38, 0.14], arms[0].e);
  const miniFireCoreMesh = makeMesh(ico(0.062, 1), magmaHot, [0, 0, 0], miniFireWeaponGroup);
  const miniFireCrustGroup = makeGroup([0, 0, 0], miniFireWeaponGroup);
  for (let p = 0; p < 8; p++) {
    const phi = Math.acos(1 - (2 * (p + 0.5)) / 8);
    const theta = PI * (1 + Math.sqrt(5)) * p;
    const px = Math.sin(phi) * Math.cos(theta) * 0.064;
    const py = Math.cos(phi) * 0.064;
    const pz = Math.sin(phi) * Math.sin(theta) * 0.064;
    const plate = makeMesh(
       bx(0.038, 0.038, 0.014),
      lavaCrustMat,
      [px, py, pz],
      miniFireCrustGroup
    );
    plate.lookAt(0, 0, 0);
  }
  const miniFireSwirlRing = makeMesh(
    new T.TorusGeometry(0.095, 0.009, 6, 18),
    magmaHot,
    [0, 0, 0],
    miniFireWeaponGroup
  );
  miniFireSwirlRing.rotation.x = 0.85;
  const miniFireSatellites = [];
  for (let sat = 0; sat < 3; sat++) {
    const sMesh = makeMesh(oct(0.022), magmaHot, [0, 0, 0], miniFireWeaponGroup);
    miniFireSatellites.push(sMesh);
  }
  const miniFireGlow = new T.Sprite(
    new T.SpriteMaterial({
      map: TEXTURES.coal,
      color: 0xff7818,
      transparent: true,
      opacity: 0.82,
      blending: T.AdditiveBlending,
      depthWrite: false
    })
  );
  miniFireGlow.scale.setScalar(0.38);
  miniFireWeaponGroup.add(miniFireGlow);
  miniFireWeaponGroup.visible = false;

  // 7B. Мини-модели оружия «ОРБИТАЛЬНЫЕ КЛИНКИ — Осколки Хранителя»
  // Веер левитирующих мини-клинков за плечами героя + кинжал-осколок у левой руки/бедра
  const miniBladeCoreMat = L(0xe0fcff, {
    emissive: 0x45e8ff,
    emissiveIntensity: 2.1,
    roughness: 0.15,
    flatShading: true
  });
  const miniBladeWeaponGroup = makeGroup([0, 1.56, -0.27], up);
  const miniBladeFanNodes = [];
  for (let b = 0; b < 5; b++) {
    const shard = createGuardianShardMesh(0.86, miniBladeCoreMat);
    miniBladeWeaponGroup.add(shard);
    miniBladeFanNodes.push(shard);
  }
  // Тонкая светящаяся магическая дуга-нить за спиной, удерживающая мини-клинки
  const miniBladeArcThread = makeMesh(
    new T.TorusGeometry(0.46, 0.006, 6, 28, PI * 0.88),
    miniBladeCoreMat,
    [0, 0.06, 0],
    miniBladeWeaponGroup
  );
  miniBladeArcThread.rotation.z = PI * 0.075;
  // Дополнительный клинок-осколок в левой руке (как на боевом референсе)
  const miniBladeHandMesh = createGuardianShardMesh(0.55, miniBladeCoreMat);
  miniBladeHandMesh.position.set(-0.02, -0.35, 0.12);
  miniBladeHandMesh.rotation.x = PI * 0.42;
  arms[1].e.add(miniBladeHandMesh);
  miniBladeWeaponGroup.visible = false;
  miniBladeHandMesh.visible = false;

  // 7C. Мини-модель оружия «УДАРНАЯ ВОЛНА — Кузнечное дело»
  // Кинетический наруч-резонатор Кузни на левом предплечье с рунными кольцами и боевым молотом-фокусом
  const miniWaveCoreMat = L(0xe8fbff, {
    emissive: 0x48d8ff,
    emissiveIntensity: 2.0,
    roughness: 0.15,
    flatShading: true
  });
  const miniWaveWeaponGroup = makeGroup([-0.03, -0.22, 0.02], arms[1].e);
  // Кованый кинетический щиток на предплечье
  makeMesh(bx(0.082, 0.16, 0.082), stD, [0, 0, 0], miniWaveWeaponGroup);
  makeMesh(bx(0.088, 0.04, 0.088), st, [0, 0.04, 0], miniWaveWeaponGroup);
  // Мини-молот Кузни с кинетическим ядром и двумя полупрозрачными кольцами импульса
  makeMesh(cy(0.012, 0.014, 0.24, 6), st, [0, -0.11, 0.06], miniWaveWeaponGroup).rotation.x = 0.35;
  makeMesh(bx(0.11, 0.048, 0.056), stD, [0, -0.19, 0.11], miniWaveWeaponGroup);
  makeMesh(bx(0.116, 0.018, 0.062), miniWaveCoreMat, [0, -0.19, 0.11], miniWaveWeaponGroup);
  const miniWaveRingOuter = makeMesh(
    new T.TorusGeometry(0.095, 0.007, 6, 18),
    miniWaveCoreMat,
    [0, -0.14, 0.08],
    miniWaveWeaponGroup
  );
  const miniWaveRingInner = makeMesh(
    new T.TorusGeometry(0.065, 0.005, 6, 16),
    miniWaveCoreMat,
    [0, -0.14, 0.08],
    miniWaveWeaponGroup
  );
  const miniWaveGlow = new T.Sprite(
    new T.SpriteMaterial({
      map: TEXTURES.glowIce,
      color: 0x68e8ff,
      transparent: true,
      opacity: 0.72,
      blending: T.AdditiveBlending,
      depthWrite: false
    })
  );
  miniWaveGlow.position.set(0, -0.15, 0.08);
  miniWaveGlow.scale.setScalar(0.36);
  miniWaveWeaponGroup.add(miniWaveGlow);
  miniWaveWeaponGroup.visible = false;

  // ==================== 8. 3D-МОДЕЛИ И ЭФФЕКТЫ 4 ТОМОВ НА ГЕРОЕ (Мудборд 3) ====================
  const tomesRigGroup = makeGroup([0, 1.05, 0], up);
  const tomeModels = {
    hp: createTome3DModel('hp'),
    spd: createTome3DModel('spd'),
    dmg: createTome3DModel('dmg'),
    mag: createTome3DModel('mag')
  };
  Object.values(tomeModels).forEach((tm) => {
    tm.visible = false;
    tomesRigGroup.add(tm);
  });

  // Эффект 1: «Том Жизни» — Красная вспышка-звезда у груди
  const tomeHpChestFlash = new T.Sprite(
    new T.SpriteMaterial({
      map: TEXTURES.eliteHalo,
      color: 0xff2438,
      transparent: true,
      opacity: 0,
      blending: T.AdditiveBlending,
      depthWrite: false
    })
  );
  tomeHpChestFlash.position.set(0, 1.32, 0.24);
  tomeHpChestFlash.scale.setScalar(0.55);
  up.add(tomeHpChestFlash);

  // Эффект 2: «Том Скорости» — Зеленоватая вспышка у ног + смазанный скоростной след
  const tomeSpdFootFlashes = legs.map((legObj) => {
    const spr = new T.Sprite(
      new T.SpriteMaterial({
        map: TEXTURES.eliteHalo,
        color: 0x45ff88,
        transparent: true,
        opacity: 0,
        blending: T.AdditiveBlending,
        depthWrite: false
      })
    );
    spr.position.set(0, -0.46, 0.06);
    spr.scale.setScalar(0.45);
    legObj.k.add(spr);
    return spr;
  });

  // Эффект 3: «Том Силы» — Оранжевая вспышка в руках
  const tomeDmgHandFlashes = arms.map((armObj) => {
    const spr = new T.Sprite(
      new T.SpriteMaterial({
        map: TEXTURES.eliteHalo,
        color: 0xff9418,
        transparent: true,
        opacity: 0,
        blending: T.AdditiveBlending,
        depthWrite: false
      })
    );
    spr.position.set(0, -0.33, 0.05);
    spr.scale.setScalar(0.42);
    armObj.e.add(spr);
    return spr;
  });

  // Эффект 4: «Том Притяжения» — Бирюзовая аура и орбитальные частицы притяжения лута
  const tomeMagFieldGroup = makeGroup([0, 0.95, 0], hero);
  const tomeMagRingMat = new T.MeshBasicMaterial({
    color: 0x38f4ff,
    transparent: true,
    opacity: 0.35,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    depthWrite: false
  });
  const tomeMagRing = makeMesh(
    new T.RingGeometry(0.68, 0.78, 32),
    tomeMagRingMat,
    [0, -0.82, 0],
    tomeMagFieldGroup
  );
  tomeMagRing.rotation.x = -PI / 2;
  const tomeMagOrbitNodes = [];
  for (let m = 0; m < 6; m++) {
    const orb = makeMesh(
      oct(0.032),
      m % 2 === 0 ? brassMat : compassTurquoiseMat,
      [0, 0, 0],
      tomeMagFieldGroup
    );
    tomeMagOrbitNodes.push(orb);
  }
  tomeMagFieldGroup.visible = false;

  // Голова Искателя: закрытый стальной шлем-барбют с Т-образным бирюзовым визором и глубокий капюшон
  const hd = makeGroup([0, 1.66, 0], up);
  // Купол закрытого стального шлема
  makeMesh(sp(1, 16, 12), st, [0, 0.01, -0.005], hd, [0.165, 0.195, 0.19]);
  // Гранёное забрало-маска (сужается к подбородку, как на концепте)
  makeMesh(cy(0.158, 0.105, 0.21, 8), st, [0, -0.04, 0.035], hd, [0.95, 1, 0.96]);
  // Центральный вертикальный стальной гребень на лбу и подбородке шлема
  makeMesh(bx(0.02, 0.13, 0.04), stLight, [0, 0.08, 0.18], hd).rotation.x = -0.25;
  // Тёмная утопленная подложка Т-образной прорези визора
  makeMesh(
    new T.CylinderGeometry(0.168, 0.164, 0.046, 16, 1, true, -0.68, 1.36),
    stD,
    [0, 0.015, 0.032],
    hd,
    [0.95, 1, 0.98]
  );
  // Светящийся голубовато-бирюзовый Т-образный визор (горизонтальная щель глаз + вертикальная прорезь)
  makeMesh(
    new T.CylinderGeometry(0.172, 0.17, 0.024, 16, 1, true, -0.58, 1.16),
    vis,
    [0, 0.016, 0.034],
    hd,
    [0.95, 1, 0.98]
  );
  makeMesh(bx(0.018, 0.092, 0.02), vis, [0, -0.035, 0.196], hd);
  makeMesh(bx(0.026, 0.115, 0.014), stD, [0, -0.048, 0.19], hd);
  // Боковые щитки-скулы шлема и заклёпки
  [-1, 1].forEach((s) => {
    const cheek = makeMesh(bx(0.032, 0.12, 0.11), stD, [s * 0.138, -0.055, 0.06], hd);
    cheek.rotation.y = s * 0.28;
    makeMesh(sp(0.01, 6, 5), stLight, [s * 0.154, -0.02, 0.08], hd);
  });

  // Глубокий скульптурный тканевый капюшон поверх шлема (с нависающим козырьком и боковыми складками)
  makeMesh(
    sp(0.232, 16, 12, 0, PI * 2, 0, PI * 0.66),
    cloakMat,
    [0, 0.035, -0.02],
    hd,
    [1.0, 1.08, 1.14]
  );
  // Нависающий острый край-козырёк капюшона над лбом
  const hoodPeak = makeMesh(cn(0.17, 0.16, 5), cloakMat, [0, 0.17, 0.065], hd, [1.05, 0.55, 1.18]);
  hoodPeak.rotation.x = 0.52;
  // Задняя заострённая складка капюшона (как на виде сбоку и сзади)
  const hoodTail = makeMesh(cn(0.16, 0.24, 6), cloakTrimMat, [0, 0.06, -0.18], hd, [0.95, 1, 0.85]);
  hoodTail.rotation.x = -1.25;
  // Боковые тканевые борта капюшона, обрамляющие лицо-шлем
  [-1, 1].forEach((s) => {
    const hoodSide = makeMesh(bx(0.055, 0.26, 0.18), cloakMat, [s * 0.182, -0.025, 0.045], hd);
    hoodSide.rotation.set(0.12, s * 0.22, -s * 0.12);
  });

  const visorGlow = new T.Sprite(
    new T.SpriteMaterial({
      map: TEXTURES.glowIce,
      color: 0x62f4ff,
      transparent: true,
      opacity: 0.52,
      blending: T.AdditiveBlending,
      depthWrite: false
    })
  );
  visorGlow.position.set(0, 0.015, 0.25);
  visorGlow.scale.set(0.46, 0.24, 1);
  hd.add(visorGlow);

  return {
    hero,
    lean,
    up,
    legs,
    arms,
    hd,
    cloakSwingPivot,
    cloakLowerPivot,
    seekerSwordGroup,
    seekerRelicGroup,
    seekerRelicCore,
    seekerRelicRingA,
    seekerRelicRingB,
    seekerRelicRingC,
    seekerRelicSparks,
    seekerRelicGlow,
    coalBootMods,
    iceSoleMods,
    thunderBeltGroup,
    thunderBeltVeins,
    thunderBeltCenterGem,
    thunderBeltGlow,
    stormVeinMat,
    stormGemMat,
    lavaHeartGroup,
    lavaHeartCore,
    lavaHeartGlow,
    altCompassGroup,
    compassOuterRing,
    compassInnerRing,
    compassNeedle,
    compassGlow,
    compassTurquoiseMat,
    smeltCrystalGroup,
    smeltCrystalNodes,
    smeltAmberMat,
    miniFireWeaponGroup,
    miniFireCoreMesh,
    miniFireCrustGroup,
    miniFireSwirlRing,
    miniFireSatellites,
    miniFireGlow,
    miniBladeWeaponGroup,
    miniBladeFanNodes,
    miniBladeHandMesh,
    miniBladeCoreMat,
    miniWaveWeaponGroup,
    miniWaveRingOuter,
    miniWaveRingInner,
    miniWaveGlow,
    miniWaveCoreMat,
    tomesRigGroup,
    tomeModels,
    tomeHpChestFlash,
    tomeSpdFootFlashes,
    tomeDmgHandFlashes,
    tomeMagFieldGroup,
    tomeMagRing,
    tomeMagRingMat,
    tomeMagOrbitNodes,
    cu,
    cuD,
    coal,
    magmaHot,
    vis,
    visorGlow,
    beltGlow,
    runWeight: 0,
    runPhase: 0,
    airWeight: 0,
    slideWeight: 0,
    landSquash: 0,
    doubleJumpSpin: 0,
    wasGrounded: 1,
    prevDoubleJumps: 0,
    prevX: 0,
    prevZ: 0,
    prevFacing: 0,
    turnBank: 0,
    slideSparkAccum: 0,
    coalStepAccum: 0,
    iceSlideAccum: 0,
    spdTrailAccum: 0,
    appliedHeroId: ''
  };
})();

/**
 * Обновляет процедурную анимацию героя «Угленосец», его плаща, мини-моделей полученного оружия,
 * 4 Томов и 6 реликвий экипировки.
 * @param {number} dt
 */
function updatePlayerAnimation(dt) {
  if (!state || !state.player) return;
  const p = state.player;
  const owned = state.itemsOwned || {};
  const weapons = state.weaponLevels || {};
  const tomes = state.tomeLevels || { hp: 0, spd: 0, dmg: 0, mag: 0 };
  const time = state.elapsedTime;
  const rig = heroRig;

  // Цветовой акцент брони под выбранного героя гильдии
  if (rig.appliedHeroId !== state.heroId) {
    rig.appliedHeroId = state.heroId;
    if (state.heroId === 'pil') {
      rig.cu.color.setHex(0x467285);
      rig.cuD.color.setHex(0x2d4d5c);
    } else if (state.heroId === 'smi') {
      rig.cu.color.setHex(0x6e5842);
      rig.cuD.color.setHex(0x4a3928);
    } else if (state.heroId === 'ash') {
      rig.cu.color.setHex(0x6e3b38);
      rig.cuD.color.setHex(0x472321);
    } else if (state.heroId === 'hun') {
      rig.cu.color.setHex(0x426652);
      rig.cuD.color.setHex(0x294234);
    } else {
      rig.cu.color.setHex(0x5e747c);
      rig.cuD.color.setHex(0x3b4d55);
    }
  }

  const safeDt = Math.max(0.001, dt);
  const dx = p.x - rig.prevX;
  const dz = p.z - rig.prevZ;
  rig.prevX = p.x;
  rig.prevZ = p.z;

  const horizDist = Math.min(0.6, hypot2D(dx, dz));
  const horizSpeed = horizDist / safeDt;
  const isMovingHoriz = horizSpeed > 0.45 && state.slideTimer <= 0;

  const facingDelta = angleDiff(state.facingAngle, rig.prevFacing);
  rig.prevFacing = state.facingAngle;
  const targetBank = Math.max(-0.26, Math.min(0.26, (-facingDelta / safeDt) * 0.032));
  rig.turnBank += (targetBank - rig.turnBank) * Math.min(1, safeDt * 10);

  if (p.isGrounded && !rig.wasGrounded) {
    rig.landSquash = 1.0;
  }
  if (!p.isGrounded && p.doubleJumpsUsed > rig.prevDoubleJumps) {
    rig.doubleJumpSpin = 1.0;
    spawnSparkBurst(p.x, p.y + 0.3, p.z, 14, 'takeoff');
  }
  rig.wasGrounded = p.isGrounded;
  rig.prevDoubleJumps = p.doubleJumpsUsed;

  rig.landSquash = Math.max(0, rig.landSquash - safeDt * 4.2);
  rig.doubleJumpSpin = Math.max(0, rig.doubleJumpSpin - safeDt * 2.8);

  const targetRun = isMovingHoriz && p.isGrounded ? Math.min(1, horizSpeed / 5.5) : 0;
  rig.runWeight += (targetRun - rig.runWeight) * Math.min(1, safeDt * 10);

  const targetAir = p.isGrounded ? 0 : 1;
  rig.airWeight += (targetAir - rig.airWeight) * Math.min(1, safeDt * 14);

  const targetSlide = state.slideTimer > 0 ? 1 : 0;
  rig.slideWeight += (targetSlide - rig.slideWeight) * Math.min(1, safeDt * 16);

  const stepRate = 8.5 + Math.min(6, horizSpeed * 0.55);
  rig.runPhase += safeDt * stepRate * (0.25 + 0.75 * rig.runWeight);

  const wRun = rig.runWeight * (1 - rig.airWeight) * (1 - rig.slideWeight);
  const wAir = rig.airWeight * (1 - rig.slideWeight);
  const wSlide = rig.slideWeight;
  const ph = rig.runPhase;
  const br = Math.sin(time * 2.1);

  // 1. Базовая поза покоя + бега
  let heroY = Math.abs(Math.sin(ph)) * 0.085 * wRun;
  let leanX = 0.03 * br * (1 - wRun) + 0.24 * wRun;
  let leanY = Math.sin(ph) * 0.16 * wRun;
  let leanZ = rig.turnBank * (0.4 + 0.6 * wRun);

  let headX = -0.14 * wRun + 0.03 * Math.cos(time * 1.6) * (1 - wRun);
  let headY = Math.sin(time * 0.65) * 0.18 * (1 - wRun) - Math.sin(ph) * 0.15 * wRun;
  let headZ = -leanZ * 0.5;

  let leg0HipX = -0.92 * Math.sin(ph) * wRun;
  let leg1HipX = -0.92 * Math.sin(ph + Math.PI) * wRun;
  let leg0HipZ = 0;
  let leg1HipZ = 0;
  let leg0KneeX = 0.04 + (0.12 + 1.48 * Math.max(0, Math.cos(ph))) * wRun;
  let leg1KneeX = 0.04 + (0.12 + 1.48 * Math.max(0, Math.cos(ph + Math.PI))) * wRun;

  let arm0X = Math.sin(time * 1.8) * 0.04 * (1 - wRun) + 0.95 * Math.sin(ph) * wRun;
  let arm1X = Math.sin(time * 1.8 + 1) * 0.04 * (1 - wRun) + 0.95 * Math.sin(ph + Math.PI) * wRun;
  let arm0Z = 0.1 * (1 - wRun) + 0.07 * wRun;
  let arm1Z = -0.1 * (1 - wRun) - 0.07 * wRun;
  let elb0X = -0.22 * (1 - wRun) + (-1.18 + 0.36 * Math.sin(ph)) * wRun;
  let elb1X = -0.22 * (1 - wRun) + (-1.18 + 0.36 * Math.sin(ph + Math.PI)) * wRun;

  // Каст огненного шара правой рукой (как на мудборде 1 «Боевое применение»)
  const fireCast = state.fireMuzzleFlash || 0;
  if (state.fireMuzzleFlash > 0) {
    state.fireMuzzleFlash = Math.max(0, state.fireMuzzleFlash - safeDt * 6.5);
  }
  if (fireCast > 0.01 && wSlide < 0.5) {
    arm0X = lerp(arm0X, -1.25, fireCast * 0.85);
    elb0X = lerp(elb0X, -0.25, fireCast * 0.85);
  }

  // 2. Амортизация приземления
  if (rig.landSquash > 0 && wAir < 0.5) {
    const sq = Math.sin(rig.landSquash * Math.PI);
    heroY -= 0.18 * sq;
    leanX += 0.28 * sq;
    headX += 0.18 * sq;
    leg0HipX -= 0.45 * sq;
    leg1HipX -= 0.45 * sq;
    leg0KneeX += 0.95 * sq;
    leg1KneeX += 0.95 * sq;
    arm0X += 0.45 * sq;
    arm1X += 0.45 * sq;
    arm0Z += 0.18 * sq;
    arm1Z -= 0.18 * sq;
  }

  // 3. Поза прыжка и полёта в воздухе
  if (wAir > 0.001) {
    const vyFactor = Math.max(-1, Math.min(1, p.vy / 8.5));
    const riseBlend = (vyFactor + 1) * 0.5;

    const airLeanX = lerp(0.28, -0.14, riseBlend) + Math.sin(rig.doubleJumpSpin * Math.PI) * 0.55;
    const airLeanY = Math.sin(rig.doubleJumpSpin * TWO_PI) * 0.65;
    const airHeadX = lerp(0.26, -0.18, riseBlend);

    const airLeg0HipX = lerp(-0.55, -0.95, riseBlend);
    const airLeg0KneeX = lerp(0.85, 1.55, riseBlend);
    const airLeg1HipX = lerp(-0.35, 0.38, riseBlend);
    const airLeg1KneeX = lerp(0.65, 0.35, riseBlend);

    const airArm0X = lerp(-0.35, -1.25, riseBlend);
    const airArm1X = lerp(-0.2, -1.05, riseBlend);
    const airArm0Z = lerp(0.42, 0.22, riseBlend);
    const airArm1Z = lerp(-0.42, -0.22, riseBlend);
    const airElb0X = lerp(-0.55, -0.95, riseBlend);
    const airElb1X = lerp(-0.55, -0.85, riseBlend);

    heroY = lerp(heroY, 0.04, wAir);
    leanX = lerp(leanX, airLeanX, wAir);
    leanY = lerp(leanY, airLeanY, wAir);
    headX = lerp(headX, airHeadX, wAir);
    headY = lerp(headY, 0, wAir);
    leg0HipX = lerp(leg0HipX, airLeg0HipX, wAir);
    leg0KneeX = lerp(leg0KneeX, airLeg0KneeX, wAir);
    leg1HipX = lerp(leg1HipX, airLeg1HipX, wAir);
    leg1KneeX = lerp(leg1KneeX, airLeg1KneeX, wAir);
    arm0X = lerp(arm0X, airArm0X, wAir);
    arm1X = lerp(arm1X, airArm1X, wAir);
    arm0Z = lerp(arm0Z, airArm0Z, wAir);
    arm1Z = lerp(arm1Z, airArm1Z, wAir);
    elb0X = lerp(elb0X, airElb0X, wAir);
    elb1X = lerp(elb1X, airElb1X, wAir);
  }

  // 4. Поза низкого подката (Slide — Shift)
  if (wSlide > 0.001) {
    heroY = lerp(heroY, -0.52, wSlide);
    leanX = lerp(leanX, -0.68, wSlide);
    leanY = lerp(leanY, 0.36, wSlide);
    leanZ = lerp(leanZ, -0.2, wSlide);
    headX = lerp(headX, 0.56, wSlide);
    headY = lerp(headY, -0.34, wSlide);
    headZ = lerp(headZ, 0.14, wSlide);

    leg0HipX = lerp(leg0HipX, -1.22, wSlide);
    leg0HipZ = lerp(leg0HipZ, 0.14, wSlide);
    leg0KneeX = lerp(leg0KneeX, 0.18, wSlide);

    leg1HipX = lerp(leg1HipX, -0.32, wSlide);
    leg1HipZ = lerp(leg1HipZ, -0.34, wSlide);
    leg1KneeX = lerp(leg1KneeX, 2.08, wSlide);

    arm0X = lerp(arm0X, 0.72, wSlide);
    arm0Z = lerp(arm0Z, 0.46, wSlide);
    elb0X = lerp(elb0X, -0.32, wSlide);

    arm1X = lerp(arm1X, -0.88, wSlide);
    arm1Z = lerp(arm1Z, -0.32, wSlide);
    elb1X = lerp(elb1X, -1.25, wSlide);

    rig.slideSparkAccum += safeDt * 35;
    if (rig.slideSparkAccum >= 1) {
      rig.slideSparkAccum -= 1;
      spawnSparkBurst(p.x, p.y + 0.08, p.z, owned.coal ? 4 : 2, owned.ice ? 'steam' : 'land');
    }
    if (owned.ice && typeof spawnFrostSlideCrystal === 'function') {
      rig.iceSlideAccum += safeDt * 22;
      if (rig.iceSlideAccum >= 1) {
        rig.iceSlideAccum -= 1;
        spawnFrostSlideCrystal(p.x, p.y, p.z, state.facingAngle);
      }
    }
  } else {
    rig.slideSparkAccum = 0;
    rig.iceSlideAccum = 0;
  }

  // Применяем вычисленные углы к скелету героя
  rig.hero.position.y = heroY;
  rig.lean.rotation.set(leanX, leanY, leanZ);
  rig.lean.scale.y = 1 + 0.008 * br * (1 - wRun) * (1 - wSlide);
  rig.hd.rotation.set(headX, headY, headZ);

  rig.legs[0].h.rotation.set(leg0HipX, 0, leg0HipZ);
  rig.legs[0].k.rotation.x = leg0KneeX;
  rig.legs[1].h.rotation.set(leg1HipX, 0, leg1HipZ);
  rig.legs[1].k.rotation.x = leg1KneeX;

  rig.arms[0].a.rotation.set(arm0X, 0, arm0Z);
  rig.arms[0].e.rotation.x = elb0X;
  rig.arms[1].a.rotation.set(arm1X, 0, arm1Z);
  rig.arms[1].e.rotation.x = elb1X;

  // Динамика плаща (развевается назад от скорости бега, подката и падения)
  const fallBillow = wAir * Math.max(0, Math.min(0.65, -p.vy * 0.055));
  const cloakAngleX =
    0.08 +
    wRun * (0.48 + 0.14 * Math.sin(ph * 2)) +
    wSlide * 0.92 +
    fallBillow +
    Math.sin(time * 2.8) * 0.04;
  rig.cloakSwingPivot.rotation.x = cloakAngleX;
  rig.cloakSwingPivot.rotation.z = -rig.turnBank * 0.85 + Math.sin(ph) * 0.08 * wRun;
  rig.cloakLowerPivot.rotation.x = 0.12 + wRun * (0.28 + 0.18 * Math.cos(ph * 2)) + wSlide * 0.35;

  // ==================== 5. АНИМАЦИЯ МИНИ-МОДЕЛЕЙ ПОЛУЧЕННОГО ОРУЖИЯ ====================
  const dmgTomeStacks = tomes.dmg | 0;
  const weaponWhiteBoost = dmgTomeStacks > 0 ? Math.min(0.8, dmgTomeStacks * 0.16) : 0;

  // 5. Базовое снаряжение Искателя: походный меч (правая рука) и Путеводный артефакт (левая рука)
  const fireLv = weapons.fire | 0;
  const bladeLvPre = weapons.blade | 0;
  const waveLvPre = weapons.wave | 0;
  if (rig.seekerSwordGroup) {
    rig.seekerSwordGroup.visible = bladeLvPre <= 0 && waveLvPre <= 0;
  }
  if (rig.seekerRelicGroup) {
    const showRelic = fireLv <= 0;
    rig.seekerRelicGroup.visible = showRelic;
    if (showRelic) {
      rig.seekerRelicGroup.position.y = -0.37 + Math.sin(time * 3.4) * 0.018;
      rig.seekerRelicCore.rotation.set(time * 0.9, time * 1.4, 0);
      rig.seekerRelicRingA.rotation.set(time * 1.3, time * 0.8, 0.35);
      rig.seekerRelicRingB.rotation.set(Math.PI / 2 + Math.sin(time * 1.1) * 0.25, -time * 1.7, 0);
      rig.seekerRelicRingC.rotation.set(0.75 + time * 0.7, -time * 1.2, time * 1.5);
      rig.seekerRelicGlow.material.opacity = 0.62 + 0.18 * Math.sin(time * 4.2);
      for (let rs = 0; rs < rig.seekerRelicSparks.length; rs++) {
        const ra = time * 2.8 + (rs * TWO_PI) / 3;
        rig.seekerRelicSparks[rs].position.set(
          Math.cos(ra) * 0.098,
          Math.sin(ra * 1.4) * 0.048,
          Math.sin(ra) * 0.098
        );
        rig.seekerRelicSparks[rs].rotation.y = ra;
      }
    }
  }

  // 5A. Огненные шары (мини-сфера в левой руке)
  rig.miniFireWeaponGroup.visible = fireLv > 0;
  if (fireLv > 0) {
    const breathScale =
      (0.88 + Math.min(0.32, fireLv * 0.04)) *
      (1 + 0.14 * Math.sin(time * 8.5) + fireCast * 0.45);
    rig.miniFireCoreMesh.scale.setScalar(breathScale);
    rig.miniFireCrustGroup.scale.setScalar(breathScale * (1.02 + 0.06 * Math.cos(time * 8.5)));
    rig.miniFireCrustGroup.rotation.set(time * 2.8, -time * 3.6, time * 1.9);
    rig.miniFireSwirlRing.rotation.z = time * 6.5;
    rig.miniFireSwirlRing.rotation.y = Math.sin(time * 3.2) * 0.5;
    rig.miniFireGlow.scale.setScalar(0.34 + fireCast * 0.25 + Math.min(0.18, fireLv * 0.02));

    const satCount = Math.min(3, (fireLv / 3) | 0);
    for (let s = 0; s < 3; s++) {
      const satMesh = rig.miniFireSatellites[s];
      satMesh.visible = s < satCount;
      if (satMesh.visible) {
        const sa = time * 5.2 + (s * TWO_PI) / Math.max(1, satCount);
        satMesh.position.set(Math.cos(sa) * 0.12, Math.sin(sa * 1.3) * 0.05, Math.sin(sa) * 0.12);
        satMesh.rotation.y = sa;
      }
    }
  }

  // 5B. Орбитальные клинки («Осколки Хранителя» — веер мини-клинков за плечами + клинок в руке)
  const bladeLv = weapons.blade | 0;
  rig.miniBladeWeaponGroup.visible = bladeLv > 0;
  rig.miniBladeHandMesh.visible = bladeLv > 0;
  if (bladeLv > 0) {
    const tags = state.tagCounts || {};
    if (tags.fire > 0) {
      rig.miniBladeCoreMat.emissive.setHex(0xff6a15);
    } else if (tags.ice > 0) {
      rig.miniBladeCoreMat.emissive.setHex(0x40d8ff);
    } else if (tags.elec > 0) {
      rig.miniBladeCoreMat.emissive.setHex(0xd878ff);
    } else {
      rig.miniBladeCoreMat.emissive.setHex(0x45e8ff);
    }
    rig.miniBladeCoreMat.emissiveIntensity = 2.0 + weaponWhiteBoost + 0.35 * Math.sin(time * 7);

    const visibleShards = Math.min(5, 1 + Math.ceil(bladeLv * 0.5));
    for (let b = 0; b < 5; b++) {
      const shard = rig.miniBladeFanNodes[b];
      shard.visible = b < visibleShards;
      if (shard.visible) {
        const norm = visibleShards === 1 ? 0 : b / (visibleShards - 1) - 0.5;
        const fanAngle = norm * 1.48;
        const bob = Math.sin(time * 4.5 + b * 1.1) * 0.03;
        shard.position.set(
          Math.sin(fanAngle) * 0.48,
          Math.cos(fanAngle) * 0.24 + bob,
          -Math.abs(norm) * 0.05
        );
        shard.rotation.set(0.12, 0, -fanAngle * 0.88);
      }
    }
  }

  // 5C. Ударная волна (Кинетический наруч и молот-резонатор Кузни на левой руке)
  const waveLv = weapons.wave | 0;
  rig.miniWaveWeaponGroup.visible = waveLv > 0;
  if (waveLv > 0) {
    const waveCooldown = (state.weaponCooldowns && state.weaponCooldowns.wave) || 0;
    const wavePulse = waveCooldown < 0.35 ? 1.0 - waveCooldown / 0.35 : 0;
    rig.miniWaveCoreMat.emissiveIntensity = 1.85 + weaponWhiteBoost + wavePulse * 1.4;
    rig.miniWaveRingOuter.rotation.x = time * 3.4;
    rig.miniWaveRingOuter.rotation.y = time * 2.2;
    rig.miniWaveRingInner.rotation.y = -time * 4.5;
    rig.miniWaveRingInner.rotation.z = time * 2.8;
    const ringScale = 1 + wavePulse * 0.55 + Math.sin(time * 6) * 0.08;
    rig.miniWaveRingOuter.scale.setScalar(ringScale);
    rig.miniWaveGlow.scale.setScalar(0.32 + wavePulse * 0.28);
  }

  // ==================== 6. АНИМАЦИЯ 4 ТОМОВ И ИХ СПЕЦЭФФЕКТОВ (Мудборд 3) ====================
  if (state.tomeFlashTimer > 0) {
    state.tomeFlashTimer = Math.max(0, state.tomeFlashTimer - safeDt);
  }
  const activeTomeKeys = ['hp', 'spd', 'dmg', 'mag'].filter((tk) => (tomes[tk] | 0) > 0);
  for (let ti = 0; ti < 4; ti++) {
    const tk = ['hp', 'spd', 'dmg', 'mag'][ti];
    const lv = tomes[tk] | 0;
    const model = rig.tomeModels[tk];
    model.visible = lv > 0;
    if (lv > 0) {
      const idxInActive = activeTomeKeys.indexOf(tk);
      const countActive = Math.max(1, activeTomeKeys.length);
      const isFlashingThis = state.tomeFlashTimer > 0 && state.tomeFlashType === tk;
      if (isFlashingThis) {
        // При получении/прокачке Тома он всплывает перед героем и ярко светится (как на мудборде 3)
        model.position.set(-0.22, 0.26 + Math.sin(time * 8) * 0.03, 0.34);
        model.rotation.set(-0.35, 0.35 + Math.sin(time * 6) * 0.15, 0.1);
        model.scale.setScalar(1.15);
        model.userData.halo.scale.setScalar(0.58);
      } else {
        // В бою собранные Тома парят на магическом поясе-спутнице вокруг бёдер героя
        const orbitAng = time * 1.35 + (idxInActive * TWO_PI) / countActive;
        model.position.set(
          Math.cos(orbitAng) * 0.44,
          Math.sin(time * 3.2 + idxInActive * 1.7) * 0.035 - 0.02,
          Math.sin(orbitAng) * 0.38
        );
        model.rotation.set(0.22, -orbitAng + Math.PI / 2, Math.sin(time * 2.5 + idxInActive) * 0.12);
        model.scale.setScalar(0.76 + Math.min(0.24, lv * 0.05));
        model.userData.halo.scale.setScalar(0.32 + 0.05 * Math.sin(time * 5 + ti));
      }
    }
  }

  // Эффекты 4 Томов на герое:
  // 1) Том Жизни: красная вспышка у груди
  const hpTomeLv = tomes.hp | 0;
  const hpFlashBoost = state.tomeFlashTimer > 0 && state.tomeFlashType === 'hp' ? state.tomeFlashTimer : 0;
  rig.tomeHpChestFlash.visible = hpTomeLv > 0;
  if (hpTomeLv > 0) {
    const pulse = 0.38 + 0.22 * Math.pow(Math.max(0, Math.sin(time * 4.2)), 2) + hpFlashBoost * 0.45;
    rig.tomeHpChestFlash.material.opacity = Math.min(1, pulse);
    rig.tomeHpChestFlash.scale.setScalar(0.45 + Math.min(0.25, hpTomeLv * 0.05) + hpFlashBoost * 0.38);
    rig.tomeHpChestFlash.material.rotation = time * 0.8;
  }

  // 2) Том Скорости: зеленоватая вспышка у ног + изумрудные частицы смазанного следа при беге
  const spdTomeLv = tomes.spd | 0;
  const spdFlashBoost = state.tomeFlashTimer > 0 && state.tomeFlashType === 'spd' ? state.tomeFlashTimer : 0;
  for (let i = 0; i < rig.tomeSpdFootFlashes.length; i++) {
    const spr = rig.tomeSpdFootFlashes[i];
    spr.visible = spdTomeLv > 0 && (wRun > 0.2 || spdFlashBoost > 0);
    if (spr.visible) {
      spr.material.opacity = Math.min(0.95, 0.35 + wRun * 0.45 + spdFlashBoost * 0.4);
      spr.scale.setScalar(0.38 + 0.14 * Math.sin(time * 12 + i * PI) + spdFlashBoost * 0.25);
      spr.material.rotation = time * 3.5 * (i ? -1 : 1);
    }
  }
  if (spdTomeLv > 0 && (wRun > 0.35 || wSlide > 0.2) && typeof spawnSpeedTomeTrail === 'function') {
    rig.spdTrailAccum += safeDt * (12 + spdTomeLv * 3);
    if (rig.spdTrailAccum >= 1) {
      rig.spdTrailAccum -= 1;
      spawnSpeedTomeTrail(p.x, p.y, p.z, state.facingAngle);
    }
  }

  // 3) Том Силы: оранжевая вспышка в руках
  const dmgFlashBoost = state.tomeFlashTimer > 0 && state.tomeFlashType === 'dmg' ? state.tomeFlashTimer : 0;
  for (let i = 0; i < rig.tomeDmgHandFlashes.length; i++) {
    const spr = rig.tomeDmgHandFlashes[i];
    spr.visible = dmgTomeStacks > 0;
    if (spr.visible) {
      spr.material.opacity = Math.min(0.95, 0.36 + 0.2 * Math.sin(time * 8 + i) + fireCast * 0.35 + dmgFlashBoost * 0.4);
      spr.scale.setScalar(0.36 + Math.min(0.2, dmgTomeStacks * 0.04) + fireCast * 0.2 + dmgFlashBoost * 0.3);
      spr.material.rotation = -time * 2.2 * (i ? -1 : 1);
    }
  }

  // 4) Том Притяжения: бирюзовая сфера/кольцо и вращающиеся частицы притяжения
  const magTomeLv = tomes.mag | 0;
  const magFlashBoost = state.tomeFlashTimer > 0 && state.tomeFlashType === 'mag' ? state.tomeFlashTimer : 0;
  rig.tomeMagFieldGroup.visible = magTomeLv > 0;
  if (magTomeLv > 0) {
    const magScale = 1 + Math.min(0.6, magTomeLv * 0.14) + magFlashBoost * 0.35;
    rig.tomeMagRing.scale.setScalar(magScale);
    rig.tomeMagRing.rotation.z = time * 1.8;
    rig.tomeMagRingMat.opacity = 0.22 + 0.12 * Math.sin(time * 5) + magFlashBoost * 0.35;
    for (let m = 0; m < rig.tomeMagOrbitNodes.length; m++) {
      const orb = rig.tomeMagOrbitNodes[m];
      const ma = -time * (3.2 + (m % 2) * 1.1) + (m * TWO_PI) / 6;
      const rad = (0.52 + 0.18 * Math.sin(time * 4 + m)) * magScale;
      orb.position.set(
        Math.cos(ma) * rad,
        -0.65 + ((time * 0.8 + m * 0.17) % 1.0) * 0.95,
        Math.sin(ma) * rad
      );
      orb.rotation.set(time * 4, ma, 0);
    }
  }

  // ==================== 7. АНИМАЦИЯ 6 РЕЛИКВИЙ ЭКИПИРОВКИ (Мудборды 2, 4, 5, 7) ====================

  // 1) Угольный сапог
  const coalStacks = owned.coal | 0;
  for (let i = 0; i < rig.coalBootMods.length; i++) {
    const mod = rig.coalBootMods[i];
    mod.group.visible = coalStacks > 0;
    if (coalStacks > 0) {
      const bootPulse = 0.58 + 0.22 * Math.sin(time * 9 + i * 1.7) + Math.min(0.25, coalStacks * 0.05);
      mod.glow.material.opacity = bootPulse;
      mod.glow.scale.setScalar(0.5 + Math.min(0.24, coalStacks * 0.04));
    }
  }
  if (coalStacks > 0 && wRun > 0.35 && p.isGrounded) {
    rig.coalStepAccum += safeDt * (12 + coalStacks * 2.5);
    if (rig.coalStepAccum >= 1) {
      rig.coalStepAccum -= 1;
      spawnSparkBurst(p.x, p.y + 0.05, p.z, 3, 'fire');
    }
  }

  // 2) Ледяная подошва (морозный след при беге и подкате)
  const iceStacks = owned.ice | 0;
  for (let i = 0; i < rig.iceSoleMods.length; i++) {
    const mod = rig.iceSoleMods[i];
    mod.group.visible = iceStacks > 0;
    if (iceStacks > 0) {
      mod.glow.material.opacity = 0.54 + 0.2 * Math.sin(time * 6 + i);
    }
  }
  if (iceStacks > 0 && wRun > 0.45 && p.isGrounded && typeof spawnFrostSlideCrystal === 'function') {
    rig.iceSlideAccum += safeDt * (4.5 + iceStacks);
    if (rig.iceSlideAccum >= 1) {
      rig.iceSlideAccum -= 1;
      spawnFrostSlideCrystal(p.x, p.y, p.z, state.facingAngle);
    }
  }

  // 3) Громовой пояс — 4 стадии накопления заряда жил (1-го, 2-го, 3-го, 5-го удара)
  const beltStacks = owned.belt | 0;
  rig.thunderBeltGroup.visible = beltStacks > 0;
  if (beltStacks > 0) {
    const chargeStep = (state.totalHitCount || 0) % 5; // 0..4 (на 4 следующий удар — 5-й разряд!)
    const chargeRatio = (chargeStep + 1) / 5;
    const pulse = Math.sin(time * (6 + chargeStep * 5));
    // Цвет жил меняется от тёплого золотистого (1-й) к ослепительно жёлто-белому и голубому (5-й)
    if (chargeStep >= 4) {
      rig.stormVeinMat.emissive.setHex(0xffffff);
      rig.stormVeinMat.emissiveIntensity = 2.8 + 0.8 * pulse;
      rig.stormGemMat.emissive.setHex(0x88f8ff);
      rig.stormGemMat.emissiveIntensity = 3.2;
      rig.thunderBeltGlow.material.color.setHex(0xb8f8ff);
      rig.thunderBeltGlow.material.opacity = 0.88 + 0.12 * pulse;
      rig.thunderBeltGlow.scale.setScalar(0.76);
      // Микро-молнии вокруг пояса при максимальном заряде
      if (Math.random() < 0.35 && typeof spawnGlobalBolt === 'function') {
        const a0 = Math.random() * TWO_PI;
        const a1 = a0 + 0.8 + Math.random() * 0.9;
        spawnGlobalBolt(
          p.x + Math.cos(a0) * 0.34,
          p.y + 0.98,
          p.z + Math.sin(a0) * 0.34,
          p.x + Math.cos(a1) * 0.34,
          p.y + 1.02,
          p.z + Math.sin(a1) * 0.34,
          0.05,
          6,
          0xfff6a0
        );
      }
    } else {
      rig.stormVeinMat.emissive.setHex(chargeStep >= 2 ? 0xffe878 : 0xd89828);
      rig.stormVeinMat.emissiveIntensity = 0.65 + chargeRatio * 1.65 + 0.2 * pulse;
      rig.stormGemMat.emissive.setHex(0x68dcff);
      rig.stormGemMat.emissiveIntensity = 1.2 + chargeRatio * 1.4;
      rig.thunderBeltGlow.material.color.setHex(0xffe878);
      rig.thunderBeltGlow.material.opacity = 0.32 + chargeRatio * 0.45;
      rig.thunderBeltGlow.scale.setScalar(0.42 + chargeRatio * 0.24);
    }
    rig.thunderBeltCenterGem.rotation.z = time * (1.5 + chargeStep * 1.2);
  }

  // 4) Лавовое сердце (бьётся в такт пульсу лавы; ближе 6 м к лаве — яростное биение и свечение)
  const heartStacks = owned.heart | 0;
  rig.lavaHeartGroup.visible = heartStacks > 0;
  if (heartStacks > 0) {
    const distToLava = p.y - state.lavaY;
    const nearLava = distToLava < 6;
    const beatSpeed = nearLava ? 15 : 6.8;
    const beatWave = Math.pow(Math.max(0, Math.sin(time * beatSpeed)), 3);
    const beatScale = 1 + (nearLava ? 0.32 : 0.14) * beatWave;
    rig.lavaHeartCore.scale.setScalar(beatScale);
    rig.lavaHeartGlow.material.opacity = nearLava ? 0.82 + 0.18 * beatWave : 0.48 + 0.15 * beatWave;
    rig.lavaHeartGlow.scale.setScalar(nearLava ? 0.68 + 0.16 * beatWave : 0.46);
  }

  // 5) Поясной Компас высоты (стрелка всегда указывает вверх и дрожит, светится ярче с высотой)
  const compStacks = owned.comp | 0;
  rig.altCompassGroup.visible = compStacks > 0;
  if (compStacks > 0) {
    const heightAboveLava = Math.max(0, p.y - state.lavaY);
    const heightRatio = Math.min(1, heightAboveLava / 100);
    // Стрелка всегда указывает вверх + характерная дрожь из мудборда 5 («Стрелка дрожит»)
    const jitterAngle =
      Math.sin(time * 42) * (0.04 + heightRatio * 0.08) +
      Math.cos(time * 67) * 0.03 -
      leanZ * 0.9;
    rig.compassNeedle.rotation.z = jitterAngle;
    rig.compassInnerRing.rotation.z = -time * (1.2 + heightRatio * 3.0);
    rig.compassTurquoiseMat.emissiveIntensity = 1.4 + heightRatio * 2.4;
    rig.compassGlow.material.opacity = 0.45 + heightRatio * 0.5 + 0.08 * Math.sin(time * 16);
    rig.compassGlow.scale.setScalar(0.32 + heightRatio * 0.34);
  }

  // 6) Плавильный кристалл (у левого плеча + орбитальные кристаллы при стаках)
  const crysStacks = owned.crys | 0;
  rig.smeltCrystalGroup.visible = crysStacks > 0;
  if (crysStacks > 0) {
    const smeltFlash = state.smeltFlashTimer || 0;
    if (state.smeltFlashTimer > 0) {
      state.smeltFlashTimer = Math.max(0, state.smeltFlashTimer - safeDt * 3.5);
    }
    rig.smeltAmberMat.emissiveIntensity = 1.75 + smeltFlash * 2.2 + 0.3 * Math.sin(time * 6);
    const visibleNodes = Math.min(3, crysStacks);
    for (let i = 0; i < 3; i++) {
      const node = rig.smeltCrystalNodes[i];
      node.visible = i < visibleNodes;
      if (node.visible) {
        if (i === 0) {
          // Главный Плавильный кристалл закреплён над левым наплечником
          node.position.set(-0.28, 0.16 + Math.sin(time * 3.8) * 0.025, 0.08);
          node.rotation.set(0.15, time * 1.4, 0.22);
          node.scale.setScalar(1.0 + smeltFlash * 0.35);
        } else {
          const ang = time * 2.2 + i * 2.1;
          node.position.set(
            Math.cos(ang) * 0.38,
            0.08 + Math.sin(time * 4 + i) * 0.04,
            Math.sin(ang) * 0.26
          );
          node.rotation.set(0.1, -ang, 0.18);
          node.scale.setScalar(0.78 + smeltFlash * 0.25);
        }
      }
    }
  }

  rig.coal.emissiveIntensity = 1.25 + 0.42 * Math.sin(time * 7) * Math.sin(time * 3.1);
  rig.magmaHot.emissiveIntensity = 1.95 + 0.55 * Math.sin(time * 9.5) + fireCast * 0.85;

  const visorPulse = Math.sin(time * 2.5);
  rig.vis.color.setHSL(0.49, 1, 0.64 + 0.08 * visorPulse);
  rig.visorGlow.material.opacity = 0.48 + 0.14 * visorPulse;
  rig.beltGlow.material.opacity = 0.38 + 0.14 * Math.sin(time * 5.2);
}

/* ---------- 1. Поверхность и 3D-эффекты угрозы снизу (Лава / Метель / Бездна из 3D-макетов) ---------- */

// 1A. ПЕПЕЛЬНАЯ БАШНЯ — Кастомный GLSL шейдер моря магмы (из createLava в ash tower.html)
const ashLavaUniforms = {
  uTime: { value: 0 },
  uSpeed: { value: 2.25 },
  uFogColor: { value: new THREE.Color('#220707') },
  uFogDensity: { value: 0.0165 }
};
TOWER_SHADER_UNIFORMS.ashLavaSea = ashLavaUniforms;

const ashLavaShaderMaterial = new THREE.ShaderMaterial({
  uniforms: ashLavaUniforms,
  vertexShader: `
    uniform float uTime;
    uniform float uSpeed;
    varying vec2 vUv;
    varying float vElevation;
    varying vec3 vWorldPos;
    ${GLSL_SIMPLEX_NOISE}

    void main() {
      vUv = uv;
      vec3 pos = position;
      float t = uTime * 0.45 * uSpeed;

      float waveLarge = snoise(vec3(pos.xy * 0.045, t * 0.6)) * 1.05;
      float waveMedium = snoise(vec3(pos.xy * 0.12 - t * 0.35, t * 0.9)) * 0.42;
      float bubble = max(0.0, snoise(vec3(pos.xy * 0.28, t * 1.8))) * 0.32;

      float elevation = waveLarge + waveMedium + bubble;
      pos.z += elevation;
      vElevation = elevation;

      vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
      vWorldPos = worldPosition.xyz;
      gl_Position = projectionMatrix * viewMatrix * worldPosition;
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform float uSpeed;
    uniform vec3 uFogColor;
    uniform float uFogDensity;

    varying vec2 vUv;
    varying float vElevation;
    varying vec3 vWorldPos;
    ${GLSL_SIMPLEX_NOISE}

    void main() {
      float t = uTime * 0.35 * uSpeed;
      vec2 p = vWorldPos.xz * 0.065;

      float n1 = snoise(vec3(p * 1.4 + vec2(t * 0.25, -t * 0.15), t * 0.4));
      float n2 = snoise(vec3(p * 3.1 - vec2(t * 0.4, t * 0.2), t * 0.85));
      float n3 = snoise(vec3(p * 6.5, t * 1.6));

      float heat = (n1 * 0.5 + 0.5) * 0.55 + (n2 * 0.5 + 0.5) * 0.35 + (n3 * 0.5 + 0.5) * 0.2;
      heat += vElevation * 0.22;

      float bubblePop = smoothstep(0.72, 0.92, n3) * smoothstep(0.1, 0.6, n1);
      heat = clamp(heat + bubblePop * 0.45, 0.0, 1.25);

      vec3 colCrust    = vec3(0.11, 0.02, 0.01);
      vec3 colDarkRed  = vec3(0.58, 0.05, 0.01);
      vec3 colOrange   = vec3(1.00, 0.32, 0.00);
      vec3 colYellow   = vec3(1.00, 0.92, 0.38);

      vec3 lavaColor = mix(colCrust, colDarkRed, smoothstep(0.18, 0.42, heat));
      lavaColor = mix(lavaColor, colOrange, smoothstep(0.42, 0.70, heat));
      lavaColor = mix(lavaColor, colYellow, smoothstep(0.70, 0.98, heat));

      lavaColor *= (0.85 + pow(max(0.0, heat), 2.2) * 1.45);

      float dist = length(cameraPosition - vWorldPos);
      float fogFactor = 1.0 - exp(-(uFogDensity * dist) * (uFogDensity * dist));
      lavaColor = mix(lavaColor, uFogColor, clamp(fogFactor * 0.78, 0.0, 0.95));

      gl_FragColor = vec4(lavaColor, 1.0);
    }
  `
});

// 1B. БАШНЯ ПУСТОТЫ — Кастомный GLSL шейдер Бездны с глубоким параллаксом и далёкими огнями (из void tower.html)
const voidAbyssUniforms = {
  uTime: { value: 0 },
  uSurge: { value: 0 }
};
TOWER_SHADER_UNIFORMS.voidList.push(voidAbyssUniforms);

const voidAbyssShaderMaterial = new THREE.ShaderMaterial({
  uniforms: voidAbyssUniforms,
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vWorldPos;
    void main() {
      vUv = uv;
      vec4 worldPosition = modelMatrix * vec4(position, 1.0);
      vWorldPos = worldPosition.xyz;
      gl_Position = projectionMatrix * viewMatrix * worldPosition;
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform float uSurge;
    varying vec2 vUv;
    varying vec3 vWorldPos;
    ${GLSL_SIMPLEX_NOISE}

    float hash21(vec2 p) {
      p = fract(p * vec2(234.34, 435.345));
      p += dot(p, p + 34.23);
      return fract(p.x * p.y);
    }

    float starLayer(vec2 uv, float scale, float timeOffset) {
      vec2 gv = fract(uv * scale) - 0.5;
      vec2 id = floor(uv * scale);
      float n = hash21(id);
      if (n < 0.86) return 0.0;

      vec2 offset = (vec2(hash21(id + 1.7), hash21(id + 9.2)) - 0.5) * 0.65;
      float d = length(gv - offset);

      float pulse = sin(uTime * (0.35 + fract(n * 17.0) * 0.8) + n * 62.8 + timeOffset);
      pulse = smoothstep(0.15, 0.98, pulse);

      float star = smoothstep(0.09, 0.0, d) * pulse;
      star += smoothstep(0.24, 0.0, d) * 0.25 * pulse;
      return star;
    }

    void main() {
      vec2 centered = vWorldPos.xz * 0.022;
      float distFromCenter = length(vWorldPos.xz);

      vec3 viewDir = normalize(vWorldPos - cameraPosition);
      vec2 parallaxUv1 = centered + viewDir.xz * 0.22;
      vec2 parallaxUv2 = centered * 1.6 + viewDir.xz * 0.48;
      vec2 parallaxUv3 = centered * 2.5 + viewDir.xz * 0.82;

      vec3 baseAbyss = vec3(0.008, 0.002, 0.016);

      float nebula1 = snoise(vec3(parallaxUv1 * 2.2, uTime * 0.04)) * 0.5 + 0.5;
      float nebula2 = snoise(vec3(parallaxUv2 * 3.8, -uTime * 0.06)) * 0.5 + 0.5;
      float voidVortex = smoothstep(34.0, 2.0, distFromCenter);

      vec3 deepGlow = mix(vec3(0.02, 0.005, 0.05), vec3(0.14, 0.03, 0.26), nebula1 * nebula2);
      baseAbyss += deepGlow * 0.35 * (0.4 + 0.6 * voidVortex);

      float s1 = starLayer(parallaxUv1, 14.0, 0.0);
      float s2 = starLayer(parallaxUv2, 23.0, 12.4);
      float s3 = starLayer(parallaxUv3, 35.0, 29.1);

      vec3 starCol1 = vec3(0.66, 0.33, 0.97) * s1 * 0.95;
      vec3 starCol2 = vec3(0.55, 0.75, 1.00) * s2 * 0.75;
      vec3 starCol3 = vec3(0.85, 0.50, 1.00) * s3 * 0.55;

      float ring = smoothstep(0.32, 0.0, abs(length(parallaxUv2) - 0.19 - sin(uTime * 0.3) * 0.02));
      vec3 singularity = vec3(0.54, 0.17, 0.89) * ring * (0.32 + uSurge * 0.65);

      vec3 finalColor = baseAbyss + starCol1 + starCol2 + starCol3 + singularity;
      float radialFade = smoothstep(55.0, 22.0, distFromCenter);
      finalColor *= radialFade;

      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
});

// Подложка бездонной шахты для Ледяной башни
const iceAbyssBaseMaterial = new THREE.MeshBasicMaterial({ color: 0x06101e });

const LAVA_MATERIALS = {
  ash: ashLavaShaderMaterial,
  ice: iceAbyssBaseMaterial,
  void: voidAbyssShaderMaterial
};

const lavaMesh = new THREE.Mesh(new THREE.PlaneGeometry(140, 140, 96, 96), LAVA_MATERIALS.ash);
lavaMesh.rotation.x = -Math.PI / 2;
scene.add(lavaMesh);

const hazardEffectsGroup = new THREE.Group();
scene.add(hazardEffectsGroup);

const hazardAshGroup = new THREE.Group();
const hazardIceGroup = new THREE.Group();
const hazardVoidGroup = new THREE.Group();
hazardEffectsGroup.add(hazardAshGroup, hazardIceGroup, hazardVoidGroup);

// 1A. Детали моря магмы (Пепельная башня: обрушившиеся базальтовые глыбы и обугленный шлак в лаве, из ash tower.html)
(function buildAshHazardDetails() {
  const charredMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#18181b'),
    map: TOWER_FLOOR_TEXTURES.ash.map,
    normalMap: TOWER_FLOOR_TEXTURES.ash.normalMap,
    normalScale: new THREE.Vector2(2.6, 2.6),
    roughness: 0.95,
    metalness: 0.05
  });
  const basaltMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#585a60'),
    map: TOWER_FLOOR_TEXTURES.ash.map,
    normalMap: TOWER_FLOOR_TEXTURES.ash.normalMap,
    normalScale: new THREE.Vector2(2.4, 2.4),
    roughness: 0.9,
    metalness: 0.1,
    emissive: new THREE.Color('#ff3b00'),
    emissiveMap: TOWER_FLOOR_TEXTURES.ash.emissive,
    emissiveIntensity: 0.95
  });

  const crustRocks = [];
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * TWO_PI + texSeededRandom(i * 19) * 0.3;
    const radius = 5.5 + (i % 4) * 5.8 + texSeededRandom(i * 37) * 2.2;
    const rockSize = 0.9 + texSeededRandom(i * 91) * 1.4;
    const rockGeo = jitterGeometry(new THREE.DodecahedronGeometry(rockSize, 1), 0.18);
    const rock = new THREE.Mesh(rockGeo, i % 3 === 0 ? charredMat : basaltMat);
    rock.position.set(Math.cos(angle) * radius, 0.1, Math.sin(angle) * radius);
    rock.scale.set(1.3, 0.55, 1.2);
    rock.rotation.set(texSeededRandom(i) * 3, texSeededRandom(i + 1) * 3, texSeededRandom(i + 2) * 3);
    rock.userData = { baseAngle: angle, radius, phase: i * 0.7 };
    hazardAshGroup.add(rock);
    crustRocks.push(rock);
  }
  hazardAshGroup.userData.crustRocks = crustRocks;
})();

// 1B. 3-слойная GLSL воронка бездонной метели (Ледяная башня, из createBottomBlizzard в ice tower.html)
(function buildIceHazardDetails() {
  const BLIZZARD_VERTEX_SHADER = `
    uniform float uTime;
    uniform float uLayerIndex;
    varying vec2 vUv;
    varying float vRadialDist;
    varying float vElevation;
    varying vec3 vViewPosition;
    varying vec3 vNormalView;

    vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

    float snoise2D(vec2 v) {
      const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                         -0.577350269189626, 0.024390243902439);
      vec2 i  = floor(v + dot(v, C.yy));
      vec2 x0 = v - i + dot(i, C.xx);
      vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
      vec4 x12 = x0.xyxy + C.xxzz;
      x12.xy -= i1;
      i = mod289(i);
      vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
      vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
      m = m * m;
      m = m * m;
      vec3 x = 2.0 * fract(p * C.www) - 1.0;
      vec3 h = abs(x) - 0.5;
      vec3 ox = floor(x + 0.5);
      vec3 a0 = x - ox;
      m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
      vec3 g;
      g.x  = a0.x  * x0.x  + h.x  * x0.y;
      g.yz = a0.yz * x12.xz + h.yz * x12.yw;
      return 130.0 * dot(m, g);
    }

    void main() {
      vUv = uv;
      vec2 centered = (uv - 0.5) * 2.0;
      float r = length(centered);
      float theta = atan(centered.y, centered.x);
      vRadialDist = r;

      float spiralAngle = theta + (3.8 / (r + 0.28)) - uTime * (1.85 + uLayerIndex * 0.35);
      vec2 spiralCoord = vec2(cos(spiralAngle) * r, sin(spiralAngle) * r);

      float wave1 = snoise2D(spiralCoord * 2.5 + vec2(uTime * 0.4, -uTime * 0.6));
      float wave2 = snoise2D(spiralCoord * 5.5 - vec2(uTime * 0.9, uTime * 0.5)) * 0.5;

      float funnelDepth = -pow(1.0 - clamp(r, 0.0, 1.0), 1.85) * 4.5;
      float ridge = (wave1 + wave2) * smoothstep(0.08, 0.85, r) * (1.4 + uLayerIndex * 0.5);

      vec3 displaced = position;
      displaced.z += funnelDepth + ridge;
      vElevation = wave1 + wave2;

      vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
      vViewPosition = -mvPosition.xyz;
      vNormalView = normalize(normalMatrix * normal);
      gl_Position = projectionMatrix * mvPosition;
    }
  `;

  const BLIZZARD_FRAGMENT_SHADER = `
    uniform float uTime;
    uniform float uLayerIndex;
    uniform float uOpacity;
    varying vec2 vUv;
    varying float vRadialDist;
    varying float vElevation;
    varying vec3 vViewPosition;
    varying vec3 vNormalView;

    vec2 hash2(vec2 p) {
      p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
      return fract(sin(p) * 43758.5453);
    }

    float voronoi(vec2 x) {
      vec2 n = floor(x);
      vec2 f = fract(x);
      float md = 8.0;
      for (int j = -1; j <= 1; j++) {
        for (int i = -1; i <= 1; i++) {
          vec2 g = vec2(float(i), float(j));
          vec2 o = hash2(n + g);
          o = 0.5 + 0.5 * sin(uTime * 1.4 + 6.2831 * o);
          vec2 r = g + o - f;
          float d = dot(r, r);
          if (d < md) md = d;
        }
      }
      return sqrt(md);
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
      for (int i = 0; i < 4; i++) {
        v += a * (1.0 - voronoi(p));
        p = rot * p * 2.05 + vec2(uTime * 0.25, -uTime * 0.18);
        a *= 0.5;
      }
      return v;
    }

    void main() {
      vec2 centered = (vUv - 0.5) * 2.0;
      float r = length(centered);
      if (r > 1.0) discard;

      float angle = atan(centered.y, centered.x);
      float vortexTwist = angle + 4.8 / (r + 0.16) - uTime * (2.1 + uLayerIndex * 0.4);
      vec2 polarUv = vec2(vortexTwist * 1.35, log(r + 0.08) * 3.4 - uTime * 1.6);

      float stormNoise = fbm(polarUv);
      float fineStreaks = fbm(polarUv * vec2(2.4, 1.2) + vec2(0.0, -uTime * 2.2));
      float combined = clamp(stormNoise * 0.68 + fineStreaks * 0.52 + vElevation * 0.22, 0.0, 1.0);

      vec3 abyssColor = vec3(0.04, 0.09, 0.17);
      vec3 frostCyan  = vec3(0.48, 0.80, 0.96);
      vec3 snowWhite  = vec3(0.93, 0.98, 1.00);

      float coreDarkness = smoothstep(0.02, 0.26, r);
      vec3 color = mix(abyssColor, frostCyan, smoothstep(0.15, 0.58, combined) * coreDarkness);
      color = mix(color, snowWhite, smoothstep(0.46, 0.88, combined) * coreDarkness);

      vec3 viewDir = normalize(vViewPosition);
      float fresnel = pow(1.0 - abs(dot(viewDir, vNormalView)), 2.2);
      color += vec3(0.55, 0.88, 1.0) * fresnel * 0.42;

      float radialMask = smoothstep(1.0, 0.62, r) * smoothstep(0.0, 0.08, r);
      float alpha = radialMask * smoothstep(0.12, 0.78, combined) * uOpacity;

      gl_FragColor = vec4(color, alpha);
    }
  `;

  const layers = [
    { y: 0.2, radius: 32.0, opacity: 0.95, layerIdx: 0.0 },
    { y: 1.4, radius: 30.5, opacity: 0.68, layerIdx: 1.0 },
    { y: 2.6, radius: 29.0, opacity: 0.45, layerIdx: 2.0 }
  ];

  layers.forEach((cfg) => {
    const vortexGeo = new THREE.PlaneGeometry(cfg.radius * 2, cfg.radius * 2, 56, 56);
    const uniforms = {
      uTime: { value: 0 },
      uLayerIndex: { value: cfg.layerIdx },
      uOpacity: { value: cfg.opacity }
    };
    TOWER_SHADER_UNIFORMS.iceBlizzard.push(uniforms);

    const vortexMat = new THREE.ShaderMaterial({
      vertexShader: BLIZZARD_VERTEX_SHADER,
      fragmentShader: BLIZZARD_FRAGMENT_SHADER,
      uniforms: uniforms,
      transparent: true,
      depthWrite: cfg.layerIdx === 0.0,
      blending: cfg.layerIdx === 2.0 ? THREE.AdditiveBlending : THREE.NormalBlending,
      side: THREE.DoubleSide
    });

    const vortexMesh = new THREE.Mesh(vortexGeo, vortexMat);
    vortexMesh.rotation.x = -Math.PI / 2;
    vortexMesh.position.y = cfg.y;
    hazardIceGroup.add(vortexMesh);
  });

  hazardIceGroup.visible = false;
})();

// 1C. Детали Бездны (Башня Пустоты)
(function buildVoidHazardDetails() {
  hazardVoidGroup.visible = false;
})();

/* ---------- 2. Цилиндрические стены трёх башен и купола (из 3D-макетов) ---------- */

const TOWER_WALL_MATERIALS = {
  ash: new THREE.MeshStandardMaterial({
    color: new THREE.Color('#787a80'),
    map: TOWER_WALL_TEXTURES.ash.map,
    normalMap: TOWER_WALL_TEXTURES.ash.normalMap,
    normalScale: new THREE.Vector2(2.6, 2.6),
    roughnessMap: TOWER_WALL_TEXTURES.ash.roughnessMap,
    roughness: 0.92,
    metalness: 0.08,
    emissive: new THREE.Color('#ff4500'),
    emissiveMap: TOWER_WALL_TEXTURES.ash.emissive,
    emissiveIntensity: 1.15,
    side: THREE.BackSide
  }),
  ice: new THREE.MeshPhysicalMaterial({
    color: 0xb8e6ff,
    emissive: 0x102e4a,
    emissiveIntensity: 0.28,
    roughness: 0.14,
    metalness: 0.05,
    transmission: 0.62,
    ior: 1.31,
    reflectivity: 0.85,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    envMap: ICE_ENV_CUBEMAP,
    envMapIntensity: 1.65,
    bumpMap: TOWER_WALL_TEXTURES.ice.bump,
    bumpScale: 0.22,
    transparent: true,
    opacity: 0.76,
    side: THREE.BackSide
  }),
  void: new THREE.MeshStandardMaterial({
    color: 0x12081c,
    roughness: 0.85,
    metalness: 0.12,
    bumpMap: TOWER_WALL_TEXTURES.void.bump,
    bumpScale: 0.45,
    side: THREE.BackSide
  })
};

applyWorldStoneShader(TOWER_WALL_MATERIALS.ash, { crackRarity: 0.46, charStrength: 0.90 });
applyVoidWallRuneShader(TOWER_WALL_MATERIALS.void, 6.0, 10.0);

// Основной цилиндр стен башни с каменным/ледяным рельефом
const towerWallGeo = new THREE.CylinderGeometry(30.8, 30.8, 225, 56, 36, true);
(function displaceWallCylinderVertices(geo) {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const angle = Math.atan2(vz, vx);
    const rShift = (fbm2D(vx * 0.09 + 3.1, vy * 0.09 + 8.7, 3) - 0.5) * 0.55;
    const r = 30.8 + rShift;
    pos.setX(i, Math.cos(angle) * r);
    pos.setZ(i, Math.sin(angle) * r);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
})(towerWallGeo);

const towerWallMesh = new THREE.Mesh(towerWallGeo, TOWER_WALL_MATERIALS.ash);
towerWallMesh.position.y = 80;
scene.add(towerWallMesh);
towerWallMesh.matrixAutoUpdate = false;
towerWallMesh.updateMatrix();

// Внешняя кристаллическая ледяная порода позади прозрачной ледяной стены (из ice tower.html),
// чтобы вмёрзшие силуэты находились МЕЖДУ слоями льда и подсвечивались из глубины
const iceOuterWallGeo = new THREE.CylinderGeometry(33.2, 33.2, 225, 48, 16, true);
const iceOuterWallMat = new THREE.MeshStandardMaterial({
  color: 0x3b78a6,
  emissive: 0x163d61,
  emissiveIntensity: 0.75,
  roughness: 0.35,
  metalness: 0.15,
  bumpMap: TOWER_WALL_TEXTURES.ice.bump,
  bumpScale: 0.35,
  side: THREE.BackSide
});
const iceInnerGlazeMesh = new THREE.Mesh(iceOuterWallGeo, iceOuterWallMat);
iceInnerGlazeMesh.position.y = 80;
iceInnerGlazeMesh.visible = false;
scene.add(iceInnerGlazeMesh);
iceInnerGlazeMesh.matrixAutoUpdate = false;
iceInnerGlazeMesh.updateMatrix();

// Верхний купол «Сложенное как бумага небо» для Башни Пустоты (из createFoldedSkyDome в void tower.html)
const voidSkyDomeGroup = new THREE.Group();
voidSkyDomeGroup.position.y = 185;
voidSkyDomeGroup.visible = false;
scene.add(voidSkyDomeGroup);

(function buildVoidFoldedSkyDome() {
  const skyUniforms = {
    uTime: { value: 0 },
    uSurge: { value: 0 }
  };
  TOWER_SHADER_UNIFORMS.voidList.push(skyUniforms);

  const domeGeo = new THREE.ConeGeometry(42, 24, 9, 1, true);
  const domeMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vLocalPos;
      void main() {
        vUv = uv;
        vLocalPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uSurge;
      varying vec2 vUv;
      varying vec3 vLocalPos;
      ${GLSL_SIMPLEX_NOISE}

      float foldedRiftMask(vec2 p) {
        float minSeam = 10.0;
        for (int i = 0; i < 7; i++) {
          float fi = float(i);
          float angle = fi * 0.89759 + 0.35;
          vec2 dir = vec2(cos(angle), sin(angle));
          float offset = sin(fi * 2.4 + 0.8) * 0.32;
          float d = abs(dot(p, dir) - offset);
          minSeam = min(minSeam, d);
        }
        return minSeam;
      }

      float starHash(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      void main() {
        vec2 p = vLocalPos.xz * 0.025;
        float seamDist = foldedRiftMask(p);

        float n = snoise(vec3(p * 6.0, uTime * 0.15)) * 0.018;
        float riftWidth = 0.042 + sin(uTime * 0.7 + length(p) * 3.0) * 0.008 + uSurge * 0.025;
        float isRift = 1.0 - smoothstep(riftWidth * 0.45, riftWidth, seamDist + n);
        float riftEdge = smoothstep(riftWidth * 1.9, riftWidth * 0.45, seamDist + n) * (1.0 - isRift);

        float facetShade = fract(sin(floor(p.x * 4.0) * 12.9 + floor(p.y * 4.0) * 78.2) * 43758.5);
        vec3 foldedPaperCol = mix(vec3(0.012, 0.004, 0.024), vec3(0.045, 0.015, 0.085), facetShade * 0.5);

        vec2 starUv = p * 55.0 + vec2(uTime * 0.08, -uTime * 0.05);
        vec2 gridId = floor(starUv);
        vec2 gridUv = fract(starUv) - 0.5;
        float sh = starHash(gridId);
        float starMask = step(0.82, sh);
        float twinkle = 0.55 + 0.45 * sin(uTime * 2.5 + sh * 50.0);
        float starPoint = smoothstep(0.18, 0.0, length(gridUv)) * starMask * twinkle;

        vec3 riftSpaceCol = vec3(0.04, 0.01, 0.11) + vec3(0.75, 0.88, 1.0) * starPoint * 2.2;
        vec3 neonEdgeCol = vec3(0.66, 0.33, 0.97) * riftEdge * (1.9 + uSurge);

        vec3 finalCol = mix(foldedPaperCol, riftSpaceCol, isRift) + neonEdgeCol;
        gl_FragColor = vec4(finalCol, 1.0);
      }
    `,
    side: THREE.DoubleSide
  });

  const domeMesh = new THREE.Mesh(domeGeo, domeMat);
  domeMesh.rotation.x = Math.PI;
  voidSkyDomeGroup.add(domeMesh);

  const shardMat = new THREE.MeshStandardMaterial({
    color: 0x05020a,
    roughness: 0.9,
    metalness: 0.1,
    side: THREE.DoubleSide
  });
  const edgeGlowMat = new THREE.MeshBasicMaterial({
    color: 0xa855f7,
    wireframe: true,
    transparent: true,
    opacity: 0.32
  });

  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * TWO_PI;
    const radius = 11 + (i % 3) * 6.5;
    const planeGeo = new THREE.PlaneGeometry(22, 13, 1, 1);

    const shard = new THREE.Mesh(planeGeo, shardMat);
    shard.position.set(Math.cos(angle) * radius, -4 + (i % 4) * 2.2, Math.sin(angle) * radius);
    shard.rotation.set(0.45 + Math.sin(i * 2.1) * 0.55, angle + 0.4, 0.35 * Math.cos(i * 1.7));
    voidSkyDomeGroup.add(shard);

    const edgeMesh = new THREE.Mesh(planeGeo, edgeGlowMat);
    edgeMesh.position.copy(shard.position);
    edgeMesh.rotation.copy(shard.rotation);
    voidSkyDomeGroup.add(edgeMesh);
  }
})();

/* ---------- 3. Атмосферные системы частиц трёх башен (Пепел и угольки / Ледяная пыль и метель / Планктон) ---------- */

const towerAtmosphereGroup = new THREE.Group();
scene.add(towerAtmosphereGroup);

const ashParticlesGroup = new THREE.Group();
const iceParticlesGroup = new THREE.Group();
const voidParticlesGroup = new THREE.Group();
towerAtmosphereGroup.add(ashParticlesGroup, iceParticlesGroup, voidParticlesGroup);

let ashParticleSystemData = [];
let ashParticleGeometry = null;

// 3A. Частицы пепла и раскалённых угольков (из createAshParticles в ash tower.html)
(function buildAshAtmosphereParticles() {
  const particleCount = 1600;
  ashParticleGeometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);

  const emberColors = [
    new THREE.Color('#ff5500'),
    new THREE.Color('#ffaa22'),
    new THREE.Color('#5a4a48'),
    new THREE.Color('#382e2e')
  ];

  for (let i = 0; i < particleCount; i++) {
    const angle = Math.random() * TWO_PI;
    const radius = 1.5 + Math.random() * 28.5;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 60.0;
    positions[i * 3 + 2] = Math.sin(angle) * radius;

    const isEmber = Math.random() < 0.36;
    const col = isEmber
      ? Math.random() < 0.4 ? emberColors[1] : emberColors[0]
      : Math.random() < 0.5 ? emberColors[2] : emberColors[3];

    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;

    ashParticleSystemData.push({
      speedY: 1.4 + Math.random() * 3.8,
      freq: 0.6 + Math.random() * 1.8,
      amp: 0.03 + Math.random() * 0.08,
      phase: Math.random() * TWO_PI,
      swirlSpeed: (Math.random() - 0.5) * 0.25
    });
  }

  ashParticleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  ashParticleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const pCanvas = document.createElement('canvas');
  pCanvas.width = pCanvas.height = 64;
  const pCtx = pCanvas.getContext('2d');
  const grad = pCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
  grad.addColorStop(0.45, 'rgba(255, 200, 150, 0.7)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  pCtx.fillStyle = grad;
  pCtx.fillRect(0, 0, 64, 64);

  const ashMat = new THREE.PointsMaterial({
    size: 0.62,
    map: new THREE.CanvasTexture(pCanvas),
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const points = new THREE.Points(ashParticleGeometry, ashMat);
  points.frustumCulled = false;
  ashParticlesGroup.add(points);
  ashParticlesGroup.userData.mat = ashMat;
})();

// 3B. Две GLSL-системы частиц Ледяной башни: алмазная ледяная пыль + восходящие порывы метели (из ice tower.html)
(function buildIceAtmosphereParticles() {
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  // Система 1: Блестящая ледяная пыль с 4-лучевыми вспышками
  const dustCount = 1500;
  const dustPositions = new Float32Array(dustCount * 3);
  const dustIds = new Float32Array(dustCount);
  const dustSpeeds = new Float32Array(dustCount);
  const dustSizes = new Float32Array(dustCount);

  for (let i = 0; i < dustCount; i++) {
    const angle = Math.random() * TWO_PI;
    const radius = Math.sqrt(Math.random()) * 29.0;
    dustPositions[i * 3] = Math.cos(angle) * radius;
    dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 44.0;
    dustPositions[i * 3 + 2] = Math.sin(angle) * radius;
    dustIds[i] = Math.random();
    dustSpeeds[i] = 0.45 + Math.random() * 0.9;
    dustSizes[i] = 1.6 + Math.random() * 2.2;
  }

  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  dustGeo.setAttribute('aParticleId', new THREE.BufferAttribute(dustIds, 1));
  dustGeo.setAttribute('aSpeed', new THREE.BufferAttribute(dustSpeeds, 1));
  dustGeo.setAttribute('aBaseSize', new THREE.BufferAttribute(dustSizes, 1));

  const dustUniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: pixelRatio }
  };
  TOWER_SHADER_UNIFORMS.iceDust = dustUniforms;

  const dustMat = new THREE.ShaderMaterial({
    uniforms: dustUniforms,
    vertexShader: `
      attribute float aParticleId;
      attribute float aSpeed;
      attribute float aBaseSize;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vTwinkle;
      varying float vDepthFade;

      void main() {
        vec3 pos = position;
        float driftPhase = uTime * aSpeed + aParticleId * 6.2831;
        pos.x += sin(driftPhase * 0.7) * 0.85;
        pos.y += cos(driftPhase * 0.5) * 0.65 + mod(uTime * 0.35 + aParticleId * 19.0, 42.0) - 21.0;
        pos.z += cos(driftPhase * 0.8) * 0.85;

        float rawSin = sin(uTime * (aSpeed * 3.8) + aParticleId * 37.0);
        float spark = pow(max(0.0, rawSin), 6.0);
        vTwinkle = 0.25 + 0.75 * spark;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        float dist = -mvPosition.z;
        vDepthFade = smoothstep(85.0, 8.0, dist);

        gl_PointSize = aBaseSize * (0.75 + 1.45 * spark) * uPixelRatio * (160.0 / max(dist, 6.0));
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying float vTwinkle;
      varying float vDepthFade;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;

        float core = smoothstep(0.5, 0.05, d);
        float crossFlare = max(
          smoothstep(0.09, 0.0, abs(uv.x)) * smoothstep(0.5, 0.0, abs(uv.y)),
          smoothstep(0.09, 0.0, abs(uv.y)) * smoothstep(0.5, 0.0, abs(uv.x))
        );

        float intensity = clamp(core * 0.75 + crossFlare * vTwinkle * 0.9, 0.0, 1.0);
        vec3 baseTint = mix(vec3(0.62, 0.89, 1.0), vec3(1.0, 1.0, 1.0), vTwinkle);
        gl_FragColor = vec4(baseTint * (1.0 + vTwinkle * 0.9), intensity * vDepthFade * (0.35 + 0.65 * vTwinkle));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const dustPoints = new THREE.Points(dustGeo, dustMat);
  dustPoints.frustumCulled = false;
  iceParticlesGroup.add(dustPoints);

  // Система 2: Восходящие спиральные порывы метели
  const spiralCount = 1600;
  const spiralPositions = new Float32Array(spiralCount * 3);
  const spiralAngles = new Float32Array(spiralCount);
  const spiralRadii = new Float32Array(spiralCount);
  const spiralSpeeds = new Float32Array(spiralCount);
  const spiralIds = new Float32Array(spiralCount);

  for (let i = 0; i < spiralCount; i++) {
    const theta = Math.random() * TWO_PI;
    const isWallStream = i % 3 !== 0;
    const rad = isWallStream ? 18.0 + Math.random() * 11.0 : 5.0 + Math.random() * 12.0;
    const y = (Math.random() - 0.5) * 60.0;

    spiralPositions[i * 3] = Math.cos(theta) * rad;
    spiralPositions[i * 3 + 1] = y;
    spiralPositions[i * 3 + 2] = Math.sin(theta) * rad;

    spiralAngles[i] = theta;
    spiralRadii[i] = rad;
    spiralSpeeds[i] = isWallStream ? 5.5 + Math.random() * 6.0 : 8.0 + Math.random() * 7.0;
    spiralIds[i] = Math.random();
  }

  const spiralGeo = new THREE.BufferGeometry();
  spiralGeo.setAttribute('position', new THREE.BufferAttribute(spiralPositions, 3));
  spiralGeo.setAttribute('aAngleOffset', new THREE.BufferAttribute(spiralAngles, 1));
  spiralGeo.setAttribute('aRadius', new THREE.BufferAttribute(spiralRadii, 1));
  spiralGeo.setAttribute('aRiseSpeed', new THREE.BufferAttribute(spiralSpeeds, 1));
  spiralGeo.setAttribute('aParticleId', new THREE.BufferAttribute(spiralIds, 1));

  const spiralUniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: pixelRatio }
  };
  TOWER_SHADER_UNIFORMS.iceSpiralSnow = spiralUniforms;

  const spiralMat = new THREE.ShaderMaterial({
    uniforms: spiralUniforms,
    vertexShader: `
      attribute float aAngleOffset;
      attribute float aRadius;
      attribute float aRiseSpeed;
      attribute float aParticleId;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vAlpha;

      void main() {
        float heightCycle = mod(position.y + uTime * aRiseSpeed + aParticleId * 65.0, 60.0) - 30.0;
        float spiralAngle = aAngleOffset + uTime * (0.45 + (aRiseSpeed * 0.04)) + heightCycle * 0.085;
        float radialOsc = aRadius + sin(uTime * 1.5 + aParticleId * 12.0) * 1.2;

        vec3 pos = vec3(
          cos(spiralAngle) * radialOsc,
          heightCycle,
          sin(spiralAngle) * radialOsc
        );

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        float dist = -mvPosition.z;

        float verticalMask = smoothstep(-30.0, -16.0, heightCycle) * smoothstep(30.0, 16.0, heightCycle);
        vAlpha = verticalMask * smoothstep(90.0, 10.0, dist) * 0.78;

        gl_PointSize = (2.0 + fract(aParticleId * 13.7) * 2.2) * uPixelRatio * (150.0 / max(dist, 8.0));
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying float vAlpha;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float dist = length(uv);
        if (dist > 0.5) discard;
        float softFlake = pow(1.0 - dist * 2.0, 1.7);
        vec3 snowColor = vec3(0.86, 0.95, 1.0);
        gl_FragColor = vec4(snowColor, softFlake * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const spiralPoints = new THREE.Points(spiralGeo, spiralMat);
  spiralPoints.frustumCulled = false;
  iceParticlesGroup.add(spiralPoints);
  iceParticlesGroup.visible = false;
})();

// 3C. Биолюминесцентный «планктон» Башни Пустоты (из createPlanktonParticles в void tower.html)
(function buildVoidAtmosphereParticles() {
  const particleCount = 1800;
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const scales = new Float32Array(particleCount);
  const phases = new Float32Array(particleCount);

  const palette = [
    new THREE.Color(0x8a2be2),
    new THREE.Color(0xa855f7),
    new THREE.Color(0x60a5fa),
    new THREE.Color(0xe879f9)
  ];

  for (let i = 0; i < particleCount; i++) {
    const radius = 2.0 + Math.pow(Math.random(), 0.7) * 27.5;
    const angle = Math.random() * TWO_PI;
    const height = (Math.random() - 0.5) * 60.0;

    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = height;
    positions[i * 3 + 2] = Math.sin(angle) * radius;

    const col = palette[i % palette.length];
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;

    scales[i] = 0.6 + Math.random() * 2.0;
    phases[i] = Math.random() * TWO_PI;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

  const planktonUniforms = {
    uTime: { value: 0 },
    uGravitySpeed: { value: 1.4 }
  };
  TOWER_SHADER_UNIFORMS.voidList.push(planktonUniforms);

  const material = new THREE.ShaderMaterial({
    uniforms: planktonUniforms,
    vertexShader: `
      uniform float uTime;
      uniform float uGravitySpeed;
      attribute float aScale;
      attribute float aPhase;
      attribute vec3 aColor;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vColor = aColor;
        vec3 pos = position;

        float t = uTime * 0.45 * uGravitySpeed + aPhase;
        pos.x += sin(t * 0.9 + pos.y * 0.12) * 0.85;
        pos.y += cos(t * 0.65 + pos.x * 0.10) * 1.15;
        pos.z += sin(t * 0.75 + pos.z * 0.12) * 0.85;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float pulse = 0.55 + 0.45 * sin(uTime * 1.8 + aPhase * 3.0);
        vAlpha = pulse * smoothstep(90.0, 10.0, -mvPosition.z);

        gl_PointSize = aScale * (190.0 / max(-mvPosition.z, 1.0)) * (0.75 + 0.35 * pulse);
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;
        float core = smoothstep(0.5, 0.0, d);
        float hotCenter = smoothstep(0.18, 0.0, d);
        vec3 col = vColor * core * 1.8 + vec3(0.95, 0.9, 1.0) * hotCenter * 0.9;
        gl_FragColor = vec4(col, core * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const planktonPoints = new THREE.Points(geometry, material);
  planktonPoints.frustumCulled = false;
  voidParticlesGroup.add(planktonPoints);
  voidParticlesGroup.visible = false;
})();

let currentTowerTheme = TOWERS.ash;

/**
 * Обновляет все шейдеры, частицы, пост-обработку и параметры Бури в каждом кадре.
 */
function updateEnvironmentVisuals(time, dt) {
  hazardEffectsGroup.position.y = lavaMesh.position.y;
  const towerConfig = currentTowerTheme || TOWERS.ash;
  const towerId = towerConfig.id;

  // Привязываем вертикальное окно атмосферных частиц к высоте игрока/камеры
  const focusY = typeof state !== 'undefined' && state && state.player ? state.player.y + 6 : camera.position.y;
  towerAtmosphereGroup.position.y = focusY;

  // Вычисляем коэффициент активной Бури (0..1)
  const stormFactor =
    typeof state !== 'undefined' && state && state.towerStorm
      ? state.towerStorm.blend || 0
      : window.menuStormPreviewFactor || 0;

  activeVFXState.towerId = towerId;
  activeVFXState.stormFactor = stormFactor;

  const baseCfg = towerConfig.vfxBase;
  const stormCfg = towerConfig.vfxStorm;

  if (towerId === 'ash') {
    const curBloom = lerp(baseCfg.bloomStrength, stormCfg.bloomStrength, stormFactor);
    const curThresh = baseCfg.bloomThreshold;
    const curHeat = lerp(baseCfg.heatDistortion, stormCfg.heatDistortion, stormFactor);
    const curLavaSpd = lerp(baseCfg.lavaSpeed, stormCfg.lavaSpeed, stormFactor);
    const curFogParam = lerp(baseCfg.fogDensity, stormCfg.fogDensity, stormFactor);
    const curRenderFog = lerp(baseCfg.renderFogDensity, stormCfg.renderFogDensity, stormFactor);

    activeVFXState.bloomStrength = curBloom;
    activeVFXState.bloomThreshold = curThresh;
    activeVFXState.heatDistortion = curHeat;
    activeVFXState.lavaSpeed = curLavaSpd;
    activeVFXState.fogDensityParam = curFogParam;
    activeVFXState.renderFogDensity = curRenderFog;

    if (bloomPass) {
      bloomPass.strength = curBloom;
      bloomPass.threshold = curThresh;
      bloomPass.radius = lerp(baseCfg.bloomRadius, stormCfg.bloomRadius, stormFactor);
    }
    if (towerPostPass) {
      towerPostPass.uniforms.uTowerMode.value = 0;
      towerPostPass.uniforms.uTime.value = time;
      towerPostPass.uniforms.uHeatStrength.value = curHeat;
      towerPostPass.uniforms.uStormFactor.value = stormFactor;
    }

    scene.fog.density = curRenderFog;
    if (TOWER_SHADER_UNIFORMS.ashLavaSea) {
      TOWER_SHADER_UNIFORMS.ashLavaSea.uTime.value = time;
      TOWER_SHADER_UNIFORMS.ashLavaSea.uSpeed.value = curLavaSpd;
      TOWER_SHADER_UNIFORMS.ashLavaSea.uFogDensity.value = curRenderFog;
    }
    for (let i = 0; i < TOWER_SHADER_UNIFORMS.ashFlows.length; i++) {
      const u = TOWER_SHADER_UNIFORMS.ashFlows[i];
      u.uTime.value = time;
      u.uSpeed.value = curLavaSpd;
      u.uFogDensity.value = curRenderFog;
    }
    for (let i = 0; i < TOWER_SHADER_UNIFORMS.ashPuddles.length; i++) {
      const u = TOWER_SHADER_UNIFORMS.ashPuddles[i];
      u.uTime.value = time;
      u.uSpeed.value = curLavaSpd;
      u.uFogDensity.value = curRenderFog;
    }

    // Анимация частиц пепла и раскалённых угольков
    if (ashParticleGeometry) {
      const posAttr = ashParticleGeometry.attributes.position;
      const speedBoost = 1 + stormFactor * 1.4;
      for (let i = 0; i < ashParticleSystemData.length; i++) {
        const d = ashParticleSystemData[i];
        let x = posAttr.getX(i);
        let y = posAttr.getY(i);
        let z = posAttr.getZ(i);

        y += d.speedY * speedBoost * dt;
        x += Math.sin(time * d.freq + d.phase + y * 0.08) * d.amp * speedBoost;
        z += Math.cos(time * d.freq * 0.9 + d.phase + x * 0.08) * d.amp * speedBoost;

        const cosA = Math.cos(d.swirlSpeed * speedBoost * dt);
        const sinA = Math.sin(d.swirlSpeed * speedBoost * dt);
        const nx = x * cosA - z * sinA;
        const nz = x * sinA + z * cosA;

        if (y > 30.0) y = -30.0;
        posAttr.setXYZ(i, nx, y, nz);
      }
      posAttr.needsUpdate = true;
    }

    const crustRocks = hazardAshGroup.userData.crustRocks;
    if (crustRocks) {
      for (let i = 0; i < crustRocks.length; i++) {
        const rock = crustRocks[i];
        const ud = rock.userData;
        const a = ud.baseAngle + time * 0.025 * (i % 2 ? 1 : -1);
        rock.position.x = Math.cos(a) * ud.radius;
        rock.position.z = Math.sin(a) * ud.radius;
        rock.position.y = 0.1 + Math.sin(time * 1.8 + ud.phase) * 0.08;
      }
    }
  } else if (towerId === 'ice') {
    const curBloom = lerp(baseCfg.bloomStrength, stormCfg.bloomStrength, stormFactor);
    const curCracks = lerp(baseCfg.crackEmissive, stormCfg.crackEmissive, stormFactor);
    const curFog = lerp(baseCfg.fogDensity, stormCfg.fogDensity, stormFactor);
    const curBlizzardSpd = lerp(baseCfg.blizzardSpeed, stormCfg.blizzardSpeed, stormFactor);

    activeVFXState.bloomStrength = curBloom;
    activeVFXState.crackEmissive = curCracks;
    activeVFXState.fogDensityParam = curFog;
    activeVFXState.renderFogDensity = curFog;
    activeVFXState.blizzardSpeed = curBlizzardSpd;

    if (bloomPass) {
      bloomPass.strength = curBloom;
      bloomPass.threshold = lerp(baseCfg.bloomThreshold, stormCfg.bloomThreshold, stormFactor);
      bloomPass.radius = lerp(baseCfg.bloomRadius, stormCfg.bloomRadius, stormFactor);
    }
    if (towerPostPass) {
      towerPostPass.uniforms.uTowerMode.value = 1;
      towerPostPass.uniforms.uTime.value = time;
      towerPostPass.uniforms.uStormFactor.value = stormFactor;
    }

    scene.fog.density = curFog;
    if (typeof TOWER_SLAB_MATERIALS !== 'undefined' && TOWER_SLAB_MATERIALS.ice) {
      TOWER_SLAB_MATERIALS.ice.emissiveIntensity = curCracks;
    }

    const scaledTime = time * curBlizzardSpd;
    for (let i = 0; i < TOWER_SHADER_UNIFORMS.iceBlizzard.length; i++) {
      TOWER_SHADER_UNIFORMS.iceBlizzard[i].uTime.value = scaledTime;
    }
    if (TOWER_SHADER_UNIFORMS.iceDust) {
      TOWER_SHADER_UNIFORMS.iceDust.uTime.value = scaledTime;
    }
    if (TOWER_SHADER_UNIFORMS.iceSpiralSnow) {
      TOWER_SHADER_UNIFORMS.iceSpiralSnow.uTime.value = scaledTime;
    }
    for (let i = 0; i < TOWER_SHADER_UNIFORMS.iceCreepingFog.length; i++) {
      TOWER_SHADER_UNIFORMS.iceCreepingFog[i].uTime.value = scaledTime;
    }
  } else if (towerId === 'void') {
    const curBloom = lerp(baseCfg.bloomStrength, stormCfg.bloomStrength, stormFactor);
    const curRgb = lerp(baseCfg.rgbShift, stormCfg.rgbShift, stormFactor);
    const curGravAnom = lerp(baseCfg.gravityAnomaly, stormCfg.gravityAnomaly, stormFactor);
    const curDissolve = lerp(baseCfg.dissolveThreshold, stormCfg.dissolveThreshold, stormFactor);
    const curRenderFog = lerp(baseCfg.renderFogDensity, stormCfg.renderFogDensity, stormFactor);
    const curGravMul = lerp(baseCfg.gravityMul, stormCfg.gravityMul, stormFactor);

    activeVFXState.bloomStrength = curBloom;
    activeVFXState.rgbShift = curRgb;
    activeVFXState.gravityAnomaly = curGravAnom;
    activeVFXState.dissolveThreshold = curDissolve;
    activeVFXState.renderFogDensity = curRenderFog;
    activeVFXState.gravityMul = curGravMul;

    if (bloomPass) {
      bloomPass.strength = curBloom;
      bloomPass.threshold = lerp(baseCfg.bloomThreshold, stormCfg.bloomThreshold, stormFactor);
      bloomPass.radius = lerp(baseCfg.bloomRadius, stormCfg.bloomRadius, stormFactor);
    }
    if (towerPostPass) {
      towerPostPass.uniforms.uTowerMode.value = 2;
      towerPostPass.uniforms.uTime.value = time;
      towerPostPass.uniforms.uRgbShiftAmount.value = curRgb;
      towerPostPass.uniforms.uStormFactor.value = stormFactor;
    }

    scene.fog.density = curRenderFog;

    for (let i = 0; i < TOWER_SHADER_UNIFORMS.voidList.length; i++) {
      const u = TOWER_SHADER_UNIFORMS.voidList[i];
      if (u.uTime) u.uTime.value = time;
      if (u.uSurge) u.uSurge.value = stormFactor * 1.45;
      if (u.uGravitySpeed) u.uGravitySpeed.value = curGravAnom;
      if (u.uDissolveLevel && u.uBrokenEnd && u.uBrokenEnd.value > 0.2) {
        u.uDissolveLevel.value = curDissolve;
      }
    }
  }

  soundEngine.updateStormIntensity(stormFactor);

  if (typeof updateTowerDecorAnimations === 'function') {
    updateTowerDecorAnimations(time, dt, towerId);
  }
}

function applyTowerTheme(towerConfig) {
  currentTowerTheme = towerConfig;
  const id = towerConfig.id;

  lavaMesh.material = LAVA_MATERIALS[id];
  towerWallMesh.material = TOWER_WALL_MATERIALS[id];
  iceInnerGlazeMesh.visible = id === 'ice';
  voidSkyDomeGroup.visible = id === 'void';
  scene.environment = id === 'ice' ? ICE_ENV_CUBEMAP : null;

  hazardAshGroup.visible = id === 'ash';
  hazardIceGroup.visible = id === 'ice';
  hazardVoidGroup.visible = id === 'void';

  ashParticlesGroup.visible = id === 'ash';
  iceParticlesGroup.visible = id === 'ice';
  voidParticlesGroup.visible = id === 'void';

  scene.background = BACKGROUND_TEXTURES[id];
  scene.fog.color.setHex(towerConfig.fogColor);
  scene.fog.density = towerConfig.fogDensity;

  hemiLight.color.setHex(towerConfig.hemiSkyColor);
  hemiLight.groundColor.setHex(towerConfig.hemiGroundColor);
  if (towerConfig.dirLightColor) {
    dirLight.color.setHex(towerConfig.dirLightColor);
  }
  if (towerConfig.dirLightIntensity !== undefined) {
    dirLight.intensity = towerConfig.dirLightIntensity;
  }
  lavaLight.color.setHex(towerConfig.lavaLightColor);
  if (towerConfig.lavaLightIntensity !== undefined) {
    lavaLight.intensity = towerConfig.lavaLightIntensity;
  }
  if (towerConfig.rimLightColor) {
    rimLight.color.setHex(towerConfig.rimLightColor);
  }

  // Скрываем старые базовые dustParticles, т.к. теперь работают полноценные системы частиц из 3D-макетов
  if (typeof dustParticles !== 'undefined') {
    dustParticles.visible = false;
  }

  if (typeof applyTowerHazardPalette === 'function') {
    applyTowerHazardPalette(id);
  }

  soundEngine.setTowerAmbience(id);
  soundEngine.updateStormIntensity(0);
}
