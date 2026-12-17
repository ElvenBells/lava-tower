/* ==========================================================================
   Боссы трёх башен. Слоты golem, womb и koloss задают риги этажей 4, 8 и 12.
   ========================================================================== */

const KOLOSS_COLUMN_HEIGHT = 3.05;

const KOLOSS_INCLUSION_HOSTS = [
  { x: 0, y: 1.12, z: 0, r: 1.02 },
  { x: 0.7, y: 1.5, z: 0.5, r: 0.7 },
  { x: -0.7, y: 1.5, z: 0.5, r: 0.7 },
  { x: 0, y: 0.28, z: 0.06, r: 0.82 },
  { x: 0, y: 1.02, z: -0.9, r: 0.8 },
  { x: 0.5, y: 0.6, z: 0.72, r: 0.55 },
  { x: -0.5, y: 0.6, z: 0.72, r: 0.55 }
];

/* ==========================================================================
   СЛОТ 1 ('golem', Этаж 4):
   - ash: Голем Пепельных Врат
   - ice: Хранитель Забытых Обрядов
   - void: Архитектор Искажения
   ========================================================================== */

function createGolemInstance(towerId = 'ash') {
  if (towerId === 'ice') return createIceKeeperInstance();
  if (towerId === 'void') return createVoidArchitectInstance();
  return createAshGolemInstance();
}

/**
 * 1A. ГОЛЕМ ПЕПЕЛЬНЫХ ВРАТ (Пепельная башня, этаж 4)
 */
function createAshGolemInstance() {
  const root = new THREE.Group();
  const basalt = new THREE.Color(0x42383c);
  const slate = new THREE.Color(0x60565a);
  const coal = new THREE.Color(0x201b23);
  const iron = new THREE.Color(0x302a2d);
  const steel = new THREE.Color(0x796354);
  const ash = [basalt, new THREE.Color(0x504548), new THREE.Color(0x382f37), slate, new THREE.Color(0x4c3c3b)];
  const ember = new THREE.Color(0xff540b);
  const gold = new THREE.Color(0xffaf24);
  const hot = new THREE.Color(0xfff5ab);
  const rockMat = new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.84, metalness: 0.13, flatShading: true
  });
  const charMat = new THREE.MeshStandardMaterial({
    color: 0x8f2604, emissive: 0xff5406, emissiveIntensity: 1.15, roughness: 0.74
  });
  const fireMat = new THREE.MeshBasicMaterial({ vertexColors: true });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffd768 });
  const crackMat = new THREE.MeshBasicMaterial({
    map: TEXTURES.guardCrack,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: 0.6
  });

  function joint(parent, x, y, z) {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    parent.add(group);
    return group;
  }

  // Одна геометрия на материал и подвижный узел. Индексированные формы можно
  // использовать повторно: mergeGeometryParts преобразует их в плоские копии.
  const batches = [];
  function batch(parent, material = rockMat) {
    const parts = [];
    batches.push({ parent, material, parts });
    return parts;
  }

  const halfPi = Math.PI / 2;
  const box = new THREE.BoxGeometry();
  const globe = new THREE.SphereGeometry(0.5, 10, 7);
  const drop = new THREE.ConeGeometry(0.5, 1, 6);
  const link = new THREE.TorusGeometry(0.39, 0.11, 4, 8);
  const rim = new THREE.TorusGeometry(0.45, 0.052, 5, 16);

  function solid(vertices, faces) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geo.setIndex(faces);
    geo.computeVertexNormals();
    return geo;
  }

  function add(parts, geo, color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    parts.push({
      geo, color,
      matrix: computeTransformMatrix(x, y, z, rx, ry, rz, w, h, d, new THREE.Matrix4())
    });
  }

  // Восьмиугольный скол на торце каждого блока и тёмная фаска по периметру.
  const outline = [[-0.36, -0.5], [0.34, -0.5], [0.5, -0.33], [0.5, 0.37],
    [0.32, 0.5], [-0.39, 0.5], [-0.5, 0.31], [-0.5, -0.35]];
  const blockVertices = [], blockFaces = [];
  for (const [z, scale] of [[0.5, 0.79], [0.37, 1], [-0.37, 1], [-0.5, 0.79]]) {
    for (const [x, y] of outline) blockVertices.push(x * scale, y * scale, z);
  }
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8;
    for (let k = 0; k < 24; k += 8) {
      blockFaces.push(k + i, k + i + 8, k + j, k + j, k + i + 8, k + j + 8);
    }
    if (i > 0 && i < 7) blockFaces.push(0, i, j, 24, 24 + j, 24 + i);
  }
  const block = solid(blockVertices, blockFaces);

  // Кладка следует профилю мышцы. У каждого ряда свой наклон наружной
  // поверхности; швы смещены на полкирпича, под ними — сплошной слой угля.
  function courses(stone, seams, x, y, z, profile, count, rz = 0, rx = 0) {
    const matrix = computeTransformMatrix(x, y, z, rx, 0, rz, 1, 1, 1, new THREE.Matrix4());
    const step = TWO_PI / count;
    const backing = [], shell = [];
    const lit = seams !== stone;
    for (let row = 0; row < profile.length; row++) {
      const [h, w, d] = profile[row];
      for (let i = 0; i < count * 2; i++) {
        const a = step * i / 2;
        backing.push(Math.sin(a) * w * 0.91, h, Math.cos(a) * d * 0.91);
        const k = row * count * 2 + i;
        const n = row * count * 2 + (i + 1) % (count * 2);
        if (row) shell.push(k - count * 2, n - count * 2, k, k, n - count * 2, n);
        if (i && i < count * 2 - 1 && (row === 0 || row === profile.length - 1)) {
          if (row) shell.push(row * count * 2, k, n);
          else shell.push(0, n, k);
        }
      }
    }
    seams.push({ geo: solid(backing, shell), matrix, color: lit ? ember : coal });
    for (let row = 1; row < profile.length; row++) {
      const [h0, w0, d0] = profile[row - 1];
      const [h1, w1, d1] = profile[row];
      for (let i = 0; i < count; i++) {
        const a = (i + (row % 2) * 0.5) * step;
        const vertices = [];
        const bulge = 1.025 + 0.019 * Math.sin(i * 4.1 + row * 2.7);
        for (const [width, height, scale] of [[0.82, 0.74, bulge], [0.97, 0.94, 0.998],
          [0.97, 0.94, 0.82], [0.82, 0.74, 0.77]]) {
          for (const [u, v] of outline) {
            const t = 0.5 + v * height;
            const angle = a + u * width * step;
            vertices.push(Math.sin(angle) * (w0 + (w1 - w0) * t) * scale,
              h0 + (h1 - h0) * t, Math.cos(angle) * (d0 + (d1 - d0) * t) * scale);
          }
        }
        stone.push({ geo: solid(vertices, blockFaces), matrix, color: ash[(i * 3 + row) % ash.length] });
      }
    }
  }

  // Соседние звенья лежат в разных плоскостях и касаются по касательной к провису.
  const axis = new THREE.Vector3(0, 1, 0);
  const pos = new THREE.Vector3(), tangent = new THREE.Vector3(), size = new THREE.Vector3();
  const orient = new THREE.Quaternion(), roll = new THREE.Quaternion();
  function chain(parts, path, width) {
    const curve = new THREE.CatmullRomCurve3(path.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const count = Math.round(curve.getLength() / width);
    size.set(width, width * 1.47, width);
    for (let i = 0; i <= count; i++) {
      curve.getPointAt(i / count, pos);
      curve.getTangentAt(i / count, tangent);
      orient.setFromUnitVectors(axis, tangent).multiply(roll.setFromAxisAngle(axis, 0.26 + i * halfPi));
      parts.push({ geo: link, matrix: new THREE.Matrix4().compose(pos, orient, size), color: i % 2 ? steel : iron });
    }
  }

  const hips = joint(root, 0, 2.75, 0);
  const torso = joint(hips, 0, 0, 0);
  const head = joint(torso, 0, 2.2, 0.82);
  const jaw = joint(head, 0, -0.085, 0.06);
  const portcullis = joint(torso, 0, 0, 0);
  const belt = batch(hips);
  const armor = batch(torso);
  const stone = batch(torso, charMat);
  const fire = batch(torso, fireMat);
  const lintel = batch(portcullis);
  const skull = batch(head);
  const eyes = batch(head, eyeMat);
  const mask = batch(jaw);
  const grin = batch(jaw, fireMat);

  courses(belt, belt, 0, 0, 0, [
    [-0.57, 0.39, 0.46], [-0.3, 0.85, 0.62], [-0.06, 0.99, 0.67], [0.17, 0.92, 0.64]
  ], 10);
  courses(armor, armor, 0, 0, -0.12, [
    [0.04, 0.84, 0.62], [0.27, 0.9, 0.69], [0.52, 1, 0.74], [0.74, 1.13, 0.79],
    [1, 1.23, 0.86], [1.27, 1.34, 0.94], [1.53, 1.41, 0.97], [1.8, 1.48, 0.95],
    [2.07, 1.4, 0.86], [2.32, 1.21, 0.76], [2.54, 0.86, 0.59], [2.67, 0.39, 0.33]
  ], 14);
  add(stone, globe, null, 0, 1, 0.57, 1.65, 1.8, 0.74);
  add(stone, globe, null, 0, 1.89, 0.48, 1.57, 0.9, 0.87);
  add(fire, rim, ember, 0, 1.11, 0.98, 0.8, 0.82, 1.36);
  add(fire, globe, gold, 0, 1.11, 1, 0.67, 0.67, 0.43);
  add(fire, globe, hot, 0, 1.11, 1.11, 0.46, 0.48, 0.32);
  add(lintel, block, basalt, 0, 1.58, 0.93, 0.4, 0.24, 0.28, -0.16);

  // Широкий надбровный вал, раздельные угольные глазницы и тяжёлая челюсть.
  courses(skull, skull, 0, 0, -0.01, [
    [-0.26, 0.33, 0.36], [-0.08, 0.44, 0.42], [0.14, 0.47, 0.45],
    [0.34, 0.42, 0.41], [0.46, 0.26, 0.29]
  ], 8);
  add(skull, block, basalt, 0, 0.015, 0.45, 0.15, 0.32, 0.22, -0.21);
  add(mask, block, coal, 0, -0.14, 0.22, 0.71, 0.36, 0.58);
  add(mask, block, basalt, 0, -0.25, 0.28, 0.69, 0.21, 0.54, -0.13);
  add(grin, block, ember, 0, -0.086, 0.445, 0.55, 0.104, 0.16);
  for (let i = -2; i <= 2; i++) {
    add(mask, block, slate, i * 0.097, -0.111 + 0.009 * i * i, 0.529, 0.079, 0.059, 0.081);
  }

  for (const s of [-1, 1]) {
    add(skull, globe, coal, s * 0.185, 0.042, 0.401, 0.315, 0.27, 0.214);
    add(eyes, globe, null, s * 0.185, 0.044, 0.478, 0.143, 0.125, 0.129);
    add(skull, block, slate, s * 0.204, 0.192, 0.396, 0.408, 0.178, 0.244, -0.13, s * 0.25, s * 0.24);
    add(skull, block, basalt, s * 0.318, -0.102, 0.346, 0.198, 0.265, 0.241, 0, s * 0.48, -s * 0.25);
    add(mask, block, basalt, s * 0.335, -0.109, 0.209, 0.158, 0.34, 0.38, -0.4, 0, -s * 0.32);

    // Отдельные грудные мышцы, рёбра и три пары брюшных камней.
    courses(armor, armor, s * 0.79, 1.21, 0.573, [
      [-0.49, 0.21, 0.21], [-0.3, 0.42, 0.35], [-0.085, 0.52, 0.43],
      [0.13, 0.56, 0.47], [0.35, 0.5, 0.41], [0.5, 0.31, 0.25]
    ], 8, -s * 0.27);
    for (let i = 0; i < 3; i++) {
      add(armor, block, ash[i + 1], s * (0.181 + i * 0.046), 0.225 + i * 0.213, 0.73 + i * 0.06,
        0.31 + i * 0.091, 0.205 + i * 0.018, 0.32, 0, s * 0.16, s * 0.092);
      add(armor, block, ash[2 - i], s * (0.566 + i * 0.11), 0.31 + i * 0.235, 0.528 + i * 0.039,
        0.49, 0.193, 0.35, 0, s * 0.48, s * 0.52);
    }
    add(armor, block, slate, s * 0.47, 1.648, 0.929, 0.68, 0.219, 0.32, 0.04, s * 0.24, s * 0.31);
    courses(armor, armor, s * 1.51, 1.825, 0, [
      [-0.54, 0.42, 0.43], [-0.32, 0.65, 0.65], [-0.069, 0.741, 0.735],
      [0.185, 0.704, 0.73], [0.42, 0.56, 0.57], [0.61, 0.331, 0.36], [0.68, 0.14, 0.16]
    ], 10, -s * 0.54);
    add(stone, globe, null, s * 1.526, 1.49, 0, 1.288, 1.03, 1.329);
    chain(armor, [[s * 0.59, 1.43, 1.085], [s * 0.808, 1.94, 0.79], [s * 1.02, 2.483, 0.404],
      [s * 1.168, 2.614, -0.066], [s * 1.222, 2.211, -0.699], [s * 0.92, 1.34, -1.021],
      [s * 0.69, 0.84, -0.922]], 0.164);
    chain(armor, [[s * 2.095, 1.726, 0.236], [s * 2.42, 1.523, 0.1],
      [s * 2.644, 1.085, 0.178], [s * 2.59, s > 0 ? 0.52 : 0.81, 0.225]], 0.147);
    chain(armor, [[s * 1.179, 1.3, -0.21], [s * 1.369, 0.81, 0.056], [s * 1.263, 0.1, 0.086]], 0.12);

    // Из горба торчат обломки решётки, а не симметричные башенки.
    for (let i = 0; i < 3; i++) {
      const a = -s * (0.28 + 0.24 * i);
      const h = (s > 0 ? [1.02, 1.35, 0.83] : [1.41, 0.93, 1.12])[i];
      const x = s * (0.61 + i * 0.572);
      const y = 2.69 - i * i * 0.101;
      add(armor, block, iron, x, y, -0.43, i ? 0.115 : 0.184, h, 0.151, -0.23, 0, a);
      add(armor, box, steel, x, y + h * 0.16, -0.359, 0.044, h * 0.614, 0.05, -0.23, 0, a);
      if (i !== 1 || s > 0) add(armor, box, iron, x, y + 0.112, -0.375, 0.68, 0.071, 0.082, 0, 0, a + 0.19);
    }
  }

  function makeArm(s) {
    const arm = joint(torso, s * 1.58, 1.62, 0);
    const pieces = batch(arm);
    const heat = batch(arm, fireMat);
    courses(pieces, pieces, s * 0.051, -0.588, 0, [
      [-0.55, 0.34, 0.36], [-0.34, 0.433, 0.46], [-0.092, 0.487, 0.514],
      [0.134, 0.452, 0.508], [0.33, 0.434, 0.46], [0.49, 0.37, 0.36]
    ], 8, s * 0.17);
    add(heat, globe, ember, s * 0.132, -1.08, 0.045, 0.767, 0.76, 0.781);
    const fist = s > 0 ? joint(arm, 0, 0, 0) : arm;
    const rocks = s > 0 ? batch(fist) : pieces;
    const lava = s > 0 ? batch(fist, fireMat) : heat;
    add(heat, globe, ember, s * 0.17, -1.386, 0.088, 0.648, 0.81, 0.648);
    courses(rocks, lava, s * 0.196, -1.59, 0.201, [
      [-0.62, 0.509, 0.52], [-0.396, 0.551, 0.552], [-0.173, 0.582, 0.575],
      [0.07, 0.565, 0.556], [0.325, 0.592, 0.585], [0.494, 0.458, 0.471]
    ], 8, s * 0.032, -0.263);
    chain(rocks, [[s * 0.59, -1.238, -0.289], [s * 0.798, -1.404, 0.122],
      [s * 0.534, -1.483, 0.647], [s * 0.056, -1.557, 0.792], [-s * 0.372, -1.568, 0.51],
      [-s * 0.392, -1.49, 0.004], [s * 0.058, -1.327, -0.461], [s * 0.59, -1.238, -0.289]], 0.137);

    // Огромные сжатые кисти: раскалённая ладонь видна между фалангами.
    add(lava, globe, ember, s * 0.192, -2.535, 0.503, 1.14, 1.25, 1.063);
    add(rocks, block, basalt, s * 0.207, -2.518, 0.233, 1.063, 0.951, 0.736, -0.21);
    for (let i = 0; i < 4; i++) {
      const dx = (i - 1.5) * 0.254;
      const x = s * (0.195 + dx);
      const y = -2.521 + 0.88 * dx * dx;
      const z = 0.94 - 0.85 * dx * dx;
      add(rocks, block, ash[i], x, y + 0.063, z, 0.24, 0.404, 0.329, -0.27, s * dx * 0.83, s * 0.14);
      add(rocks, block, ash[i + 1], x, y - 0.321, z - 0.036, 0.244, 0.327, 0.361, 0.42, s * dx, s * 0.17);
      add(rocks, block, basalt, x, y - 0.497, z - 0.269, 0.227, 0.213, 0.425, 0.29, s * dx);
      if (i === 3 && s > 0) continue;
      const h = 0.21 + ((i + (s > 0 ? 1 : 0)) % 3) * 0.143;
      add(lava, drop, i % 2 ? gold : ember, x, y - 0.466 - h * 0.5, z - 0.23, 0.107, h, 0.119, Math.PI);
      add(lava, globe, ember, x, y - 0.511 - h, z - 0.23, 0.051, 0.104, 0.056);
    }
    add(rocks, block, slate, -s * 0.345, -2.414, 0.521, 0.32, 0.513, 0.43, -0.57, 0, -s * 0.36);
    add(rocks, block, basalt, -s * 0.361, -2.711, 0.771, 0.311, 0.431, 0.331, 0.29, 0, s * 0.287);
    return { arm, fist };
  }
  const { arm: armR, fist: ramHead } = makeArm(1);
  const { arm: armL } = makeArm(-1);
  const fissure = new THREE.Mesh(new THREE.PlaneGeometry(0.496, 0.754), crackMat);
  fissure.position.set(0.203, -1.807, 0.855);
  fissure.rotation.x = -0.263;
  ramHead.add(fissure);

  function makeLeg(s) {
    const leg = joint(hips, s * 0.648, 0, 0);
    const pieces = batch(leg);
    const heat = batch(leg, fireMat);
    courses(pieces, heat, s * 0.249, -0.422, 0.028, [
      [-0.643, 0.363, 0.4], [-0.442, 0.48, 0.49], [-0.214, 0.526, 0.58],
      [0.013, 0.556, 0.616], [0.241, 0.535, 0.586], [0.469, 0.472, 0.461]
    ], 8, s * 0.531, -0.207);
    add(heat, globe, ember, s * 0.545, -0.989, 0.181, 0.832, 0.819, 0.886);
    add(pieces, block, slate, s * 0.568, -1.033, 0.55, 0.648, 0.604, 0.387, 0.036, s * 0.253, -s * 0.19);
    add(pieces, block, basalt, s * 0.593, -1.031, 0.713, 0.469, 0.436, 0.184, 0.036, s * 0.253, -s * 0.19);
    courses(pieces, pieces, s * 0.458, -1.66, 0.054, [
      [-0.53, 0.353, 0.378], [-0.314, 0.468, 0.496], [-0.085, 0.523, 0.535],
      [0.134, 0.507, 0.553], [0.339, 0.486, 0.507], [0.537, 0.381, 0.395]
    ], 8, -s * 0.184, 0.166);
    add(heat, globe, ember, s * 0.366, -2.203, -0.055, 0.724, 0.668, 0.699);
    add(pieces, block, basalt, s * 0.366, -2.397, 0.073, 0.887, 0.646, 1.013, 0.063, s * 0.19);
    add(pieces, block, coal, s * 0.439, -2.603, 0.217, 1.068, 0.267, 1.361, 0, s * 0.173);
    add(pieces, block, slate, s * 0.454, -2.43, 0.485, 0.992, 0.364, 0.637, 0.312, s * 0.173);
    for (let i = -1; i <= 1; i++) {
      add(pieces, block, ash[i + 1], s * (0.514 + i * 0.335), -2.537, 0.852 - i * 0.085,
        0.329, 0.383, 0.528, 0.087, s * (0.193 + i * 0.088));
    }
    return leg;
  }
  const legR = makeLeg(1);
  const legL = makeLeg(-1);
  for (const { parent, material, parts } of batches) {
    parent.add(new THREE.Mesh(mergeGeometryParts(parts), material));
  }

  const haloMat = new THREE.SpriteMaterial({
    map: TEXTURES.glowWarm,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    transparent: true,
    opacity: 0.9
  });
  const eyeHalos = [];
  for (const s of [-1, 1]) {
    const halo = new THREE.Sprite(haloMat);
    halo.position.set(s * 0.185, 0.044, 0.557);
    halo.scale.setScalar(0.65);
    head.add(halo);
    eyeHalos.push(halo);
  }
  const chestGlow = createGlowSprite(TEXTURES.glowWarm, 4.6);
  chestGlow.position.set(0, 1.11, 1.29);
  torso.add(chestGlow);

  root.userData = {
    kind: 'b',
    bkind: 'golem',
    towerId: 'ash',
    hips,
    torso,
    head,
    jaw,
    armR,
    armL,
    legR,
    legL,
    ramHead,
    portcullis,
    charMat,
    eyeMat,
    eyeBase: eyeMat.color.clone(),
    haloMat,
    eyeHalos,
    crackMats: [crackMat],
    chestGlow,
    tintMats: [createTintEntry(rockMat), createTintEntry(charMat)],
    rootScale: 1,
    lodObjs: eyeHalos.concat([chestGlow])
  };
  return root;
}

/**
 * 1B. ХРАНИТЕЛЬ ЗАБЫТЫХ ОБРЯДОВ (Ледяная башня, этаж 4)
 * Паладин-монах Ордена Инея в заиндевевших доспехах и капюшоне, с готической аркой-реликварием
 * и кадилами за спиной, посохом-трезубцем в правой руке и гигантским Колоколом на цепи в левой руке.
 */
function createIceKeeperInstance() {
  const root = new THREE.Group();
  const steel = new THREE.Color(0x405568);
  const shadow = new THREE.Color(0x182631);
  const edge = new THREE.Color(0x819aaa);
  const rime = new THREE.Color(0xb2d4dd);
  const cloth = new THREE.Color(0x1b2a38);
  const fold = new THREE.Color(0x304453);
  const black = new THREE.Color(0x010306);
  const armorMat = new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.46, metalness: 0.42, side: THREE.DoubleSide
  });
  const charMat = new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.25, emissive: 0x125570, emissiveIntensity: 1.1
  });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x82f5ff });
  const haloMat = new THREE.SpriteMaterial({
    map: TEXTURES.glowIce, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true
  });
  const group = (parent, x, y, z) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };
  const hips = group(root, 0, 2.75, 0);
  const torso = group(hips, 0, 0, 0);
  const head = group(torso, 0, 1.79, 0.13);
  const jaw = group(head, 0, -0.1, 0);
  const armR = group(torso, -0.95, 1.27, 0);
  const armL = group(torso, 0.95, 1.27, 0);
  const legR = group(hips, -0.53, 0, 0.06);
  const legL = group(hips, 0.53, 0, -0.07);
  const bellPivot = group(armL, 0.99, -0.76, 0.81);
  const batches = new Map();
  const part = (joint, geo, color, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => {
    if (!batches.has(joint)) batches.set(joint, []);
    batches.get(joint).push({ geo, color, matrix: computeTransformMatrix(x, y, z, rx, ry, rz, sx, sy, sz).clone() });
  };
  const round = new THREE.SphereGeometry(1, 12, 8);
  const spike = new THREE.ConeGeometry(1, 1, 5);
  const link = new THREE.TorusGeometry(0.038, 0.012, 4, 8);
  const tube = (joint, color, radius, points) => {
    const path = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
    part(joint, new THREE.TubeGeometry(path, points.length * 3, radius, 6), color);
  };
  const chain = (joint, points) => {
    const path = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
    const count = Math.ceil(path.getLength() / 0.084);
    const p = new THREE.Vector3();
    const tangent = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    const q = new THREE.Quaternion();
    const twist = new THREE.Quaternion().setFromAxisAngle(up, Math.PI / 2);
    const scale = new THREE.Vector3(1, 1.52, 1);
    if (!batches.has(joint)) batches.set(joint, []);
    const list = batches.get(joint);
    for (let i = 0; i <= count; i++) {
      path.getPointAt(i / count, p);
      path.getTangentAt(i / count, tangent);
      q.setFromUnitVectors(up, tangent);
      if (i % 2) q.multiply(twist);
      list.push({ geo: link, color: shadow, matrix: new THREE.Matrix4().compose(p, q, scale) });
    }
  };

  // Поперечные сечения снизу вверх: высота, полуоси, смещения центра и прогиб спереди.
  const shell = (joint, color, rows, segments = 16, start = -Math.PI, span = TWO_PI, pleats = 0, tears = 0) => {
    const vertices = [];
    const index = [];
    rows.forEach(([y, w, d, x = 0, z = 0, dip = 0], j) => {
      for (let i = 0; i <= segments; i++) {
        const a = start + span * i / segments;
        const f = Math.cos(a);
        const k = 1 + pleats * Math.cos(i * Math.PI) * (1 - j / rows.length);
        const rag = !j ? tears * (0.5 + 0.32 * Math.sin(i * 7.52) + 0.18 * Math.sin(i * 4.3)) : 0;
        vertices.push(x + w * k * Math.sin(a), y - dip * Math.max(0, f) ** 5 - rag, z + d * k * f);
        if (!i || !j) continue;
        const n = vertices.length / 3 - 1;
        index.push(n - segments - 2, n - segments - 1, n, n, n - 1, n - segments - 2);
      }
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geo.setIndex(index);
    geo.computeVertexNormals();
    part(joint, geo, color);
  };

  // Раскрытый плащ и узкий рваный наплечный скапулярий оставляют ноги видимыми.
  shell(torso, cloth, [
    [-1.8, 1.66, 0.85, -0.23, -0.76], [-1.46, 1.56, 0.78, -0.18, -0.74],
    [-0.4, 1.23, 0.68, -0.08, -0.56], [0.65, 1.04, 0.54, 0, -0.35], [1.48, 0.9, 0.49]
  ], 48, 1.36, TWO_PI - 2.72, 0.13, 0.56);
  shell(hips, fold, [[-1.82, 1.12, 0.86, 0.06, 0.13], [-1.42, 0.97, 0.84, 0, 0.1],
    [-0.48, 0.83, 0.73], [0.12, 0.73, 0.63]], 16, -0.32, 0.64, 0.058, 0.47);
  shell(hips, shadow, [[-0.21, 0.79, 0.62, 0, 0, 0.12], [0.16, 0.7, 0.58]]);
  for (let i = 0; i < 2; i++) {
    const y = i * 0.135;
    shell(hips, i ? steel : edge, [[y - 0.12, 0.81, 0.67, 0, 0, 0.07], [y, 0.78, 0.64, 0, 0, 0.06]]);
    chain(hips, [[-0.17 + i * 0.28, -0.1, 0.68], [-0.13 + i * 0.27, -0.55, 0.8], [-0.12 + i * 0.24, -1 - i * 0.36, 0.95]]);
  }
  shell(torso, steel, [[0.09, 0.71, 0.56], [0.4, 0.8, 0.65], [0.94, 0.94, 0.76], [1.32, 0.97, 0.62], [1.52, 0.53, 0.47]]);
  for (const s of [-1, 1]) {
    const leg = s < 0 ? legR : legL;
    const arm = s < 0 ? armR : armL;
    const h = s < 0 ? 0.06 : -0.08;
    shell(leg, shadow, [[-2.48, 0.19, 0.22, s * 0.19], [-1.35, 0.3, 0.34, s * 0.1], [-0.31, 0.36, 0.39], [0, 0.28, 0.3]]);
    shell(leg, steel, [[-2.73, 0.28, 0.54, s * 0.26, 0.22], [-2.59, 0.29, 0.56, s * 0.26, 0.22],
      [-2.4, 0.23, 0.31, s * 0.2, 0.05], [-2.28, 0.2, 0.23, s * 0.19]]);
    shell(leg, edge, [[-2.39, 0.21, 0.26, s * 0.19], [-2.05, 0.235, 0.28, s * 0.16],
      [-1.69, 0.31, 0.36, s * 0.12], [-1.44, 0.27, 0.32, s * 0.1]], 10);
    for (let j = 0; j < 3; j++) {
      const y = -1.38 + j * 0.43;
      const x = s * (0.1 - j * 0.045);
      shell(leg, j === 1 ? steel : edge, [[y, 0.41, 0.48, x, 0, 0.17], [y + 0.09, 0.42, 0.49, x, 0, 0.16],
        [y + 0.42, 0.33, 0.38, x - s * 0.05]], 12, -2.15, 4.3);
      shell(leg, shadow, [[y, 0.415, 0.49, x, 0, 0.17], [y + 0.045, 0.425, 0.5, x, 0, 0.17]], 12, -2.15, 4.3);
    }
    part(leg, round, steel, s * 0.11, -1.42, 0.32, 0.31, 0.33, 0.21);
    tube(leg, edge, 0.025, [[s * 0.11, -1.72, 0.4], [s * 0.11, -1.42, 0.54], [s * 0.11, -1.22, 0.49]]);
    tube(torso, edge, 0.034, [[0, 0.93, 0.76], [s * 0.27, 0.63, 0.69], [s * 0.64, 0.45, 0.42], [s * 0.79, 0.49, 0.18]]);
    part(torso, round, shadow, s * 0.57, 1.22, 0.56, 0.19, 0.2, 0.075);
    part(torso, round, edge, s * 0.57, 1.22, 0.6, 0.15, 0.16, 0.075);
    part(torso, round, steel, s * 0.57, 1.22, 0.66, 0.09, 0.105, 0.04);

    // Кованые пластины, бахрома инея и согнутые в локтях руки.
    shell(arm, shadow, [[-0.92, 0.24, 0.26, s * 0.32], [-0.44, 0.29, 0.32, s * 0.19], [0.12, 0.34, 0.37]]);
    for (let j = 0; j < 3; j++) {
      const y = h - 0.29 + j * 0.16;
      const x = s * (0.24 - j * 0.075);
      shell(arm, j === 1 ? steel : edge, [[y, 0.48, 0.54, x], [y + 0.1, 0.46, 0.51, x],
        [y + 0.31, 0.35, 0.39, x - s * 0.065], [y + 0.42, 0.15, 0.2, x - s * 0.15], [y + 0.43, 0, 0, x - s * 0.15]], 12);
      shell(arm, shadow, [[y, 0.49, 0.55, x], [y + 0.043, 0.49, 0.55, x]], 12);
    }
    for (let i = 0; i < 9; i++) {
      const a = i * 0.49 - 1.53;
      part(arm, spike, rime, s * (0.24 + 0.46 * Math.sin(a)), h - 0.34, 0.52 * Math.cos(a), 0.056, 0.15 + 0.16 * Math.sin(i * 2.7) ** 2, 0.06, Math.PI);
    }
    const wristX = s < 0 ? -0.87 : 0.99;
    const wristZ = s < 0 ? 0.98 : 0.81;
    const elbow = new THREE.Vector3(s * 0.31, -0.8, 0);
    const wrist = new THREE.Vector3(wristX, -0.76, wristZ);
    const fore = group(arm, elbow.x, elbow.y, elbow.z);
    const axis = wrist.clone().sub(elbow);
    const len = axis.length();
    fore.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.normalize());
    shell(fore, steel, [[-0.14, 0, 0], [0, 0.31, 0.31], [0.23, 0.32, 0.32], [len - 0.1, 0.2, 0.2]]);
    for (let k = 0; k < 4; k++) {
      const r = 0.325 - k * 0.032;
      part(fore, new THREE.CylinderGeometry(r, r, 0.062, 12), k % 2 ? edge : shadow, 0, 0.22 + k * 0.165);
    }
    part(arm, round, shadow, wristX, -0.76, wristZ, 0.24, 0.25, 0.2);
    for (let i = 0; i < 4; i++) {
      const y = -0.59 - i * 0.108;
      part(arm, round, steel, wristX + s * 0.07, y, wristZ + 0.145, 0.155, 0.063, 0.107, 0, s * 0.35);
      part(arm, round, edge, wristX - s * 0.073, y, wristZ + 0.16, 0.081, 0.057, 0.071);
    }
    part(arm, round, edge, wristX - s * 0.17, -0.69, wristZ, 0.082, 0.165, 0.1, 0, 0, s * 0.51);

    // Стрельчатый реликварий с завитками, контрфорсами и подвесными чашами.
    for (let j = 0; j < 2; j++) {
      const z = -0.55 + j * 0.087;
      tube(torso, j ? edge : steel, j ? 0.033 : 0.105, [[s * 0.87, 1.06, z], [s * 0.87, 2.6, z],
        [s * 0.76, 3.15, z], [s * 0.51, 3.52, z], [0, 3.87, z]]);
    }
    tube(torso, edge, 0.057, [[s * 0.85, 2.7, -0.55], [s * 1.1, 2.97, -0.55], [s * 1.35, 2.91, -0.55],
      [s * 1.34, 2.72, -0.55], [s * 1.22, 2.76, -0.55]]);
    part(torso, new THREE.CylinderGeometry(0.17, 0.12, 0.13, 8), edge, s * 0.87, 2.65, -0.55);
    chain(torso, [[0, 3.77, -0.53], [s * 0.29, 2.85, -0.53], [s * 0.83, 2.48, -0.53]]);
    for (const t of [-1, 1]) {
      chain(torso, [[s * 1.3, 2.81, -0.55], [s * 1.3 + t * 0.18, 1.84, -0.55]]);
    }
    const cx = s * 1.3;
    shell(torso, steel, [[1.57, 0.02, 0.02, cx, -0.55], [1.73, 0.19, 0.19, cx, -0.55], [1.85, 0.22, 0.22, cx, -0.55]], 10);
    part(torso, spike, rime, cx, 1.53, -0.55, 0.065, 0.33, 0.065, Math.PI);
    part(torso, spike, edge, s * 0.59, 3.59, -0.55, 0.095, 0.39, 0.09, 0, 0, -s * 0.47);
  }
  part(torso, round, edge, 0, 3.84, -0.5, 0.21, 0.26, 0.14);
  part(torso, round, steel, 0, 3.84, -0.39, 0.13, 0.18, 0.08);
  part(torso, spike, rime, 0, 4.13, -0.55, 0.078, 0.49, 0.078);
  chain(torso, [[0, 3.75, -0.52], [0, 2.67, -0.52]]);
  part(torso, round, edge, 0, 2.62, -0.52, 0.15, 0.16, 0.15);
  part(torso, spike, steel, 0, 2.44, -0.52, 0.13, 0.32, 0.13, Math.PI);

  // Глубокий капюшон с открытым лицом и провисающими складками горловины.
  shell(head, fold, [[-0.51, 0.6, 0.61], [-0.14, 0.52, 0.61], [0.39, 0.45, 0.57],
    [0.63, 0.31, 0.45, -0.025], [0.76, 0.13, 0.27, -0.04], [0.79, 0, 0, -0.06]], 24, 0.75, TWO_PI - 1.5);
  part(head, round, black, 0, 0.13, 0.33, 0.405, 0.532, 0.235);
  for (const s of [-1, 1]) {
    tube(head, edge, 0.063, [[s * 0.47, -0.34, 0.4], [s * 0.39, 0.1, 0.47], [s * 0.31, 0.46, 0.49],
      [s * 0.17, 0.61, 0.47], [0, 0.7, 0.31]]);
    part(head, spike, rime, s * 0.21, 0.48, 0.51, 0.055, s < 0 ? 0.18 : 0.23, 0.04, Math.PI);
    part('eyes', round, null, s * 0.145, 0.15, 0.562, 0.092, 0.042, 0.03, 0, 0, s * 0.17);
  }
  for (let j = 0; j < 4; j++) {
    const y = -0.44 + j * 0.108;
    const w = 0.68 - 0.063 * j;
    shell(jaw, j % 2 ? fold : cloth, [[y, w, w, 0, 0, 0.28], [y + 0.06, w + 0.025, w + 0.02, 0, 0, 0.27],
      [y + 0.17, w - 0.054, w - 0.025, 0, 0, 0.28]], 24);
  }

  // Древко и кованая вилка вынесены вперёд относительно кисти.
  const staff = group(armR, -0.87, -0.76, 0.98);
  staff.rotation.z = 0.055;
  part(staff, new THREE.CylinderGeometry(0.069, 0.052, 5.36, 10), steel, 0, -0.45);
  for (const y of [-2.97, -2.73, -0.37, 0.38, 0.89, 1.12, 1.82]) {
    part(staff, new THREE.CylinderGeometry(0.105, 0.095, 0.09, 10), edge, 0, y);
  }
  shell(staff, steel, [[0.9, 0.08, 0.08], [1.45, 0.14, 0.14], [1.91, 0.37, 0.37], [2.04, 0.34, 0.34]], 10);
  for (const s of [-1, 1]) {
    tube(staff, edge, 0.052, [[0, 1, 0], [s * 0.16, 1.42, 0], [s * 0.46, 1.85, 0], [s * 0.44, 2.23, 0], [s * 0.56, 2.54, 0]]);
    part(staff, spike, rime, s * 0.38, 1.59, 0.08, 0.09, 0.56, 0.08, Math.PI);
  }
  tube(staff, edge, 0.067, [[0, 1, 0.08], [0, 1.8, 0.36], [0, 2.62, 0.21]]);
  part(staff, spike, rime, 0, 2.65, 0.21, 0.064, 0.31, 0.064);

  // Цепь делает петлю над поднятым колоколом. Свободный конец заканчивается крюком.
  chain(bellPivot, [[0, -1.32, 0], [0, 0, 0], [0.18, 0.88, 0], [-0.22, 2.2, -0.06],
    [-0.12, 3.09, -0.13], [0.16, 3.27, -0.12], [0.34, 3.02, -0.1]]);
  tube(bellPivot, shadow, 0.029, [[0, -1.3, 0], [-0.07, -1.49, 0], [0.06, -1.55, 0], [0.13, -1.43, 0]]);
  chain(armL, [[0.9, -0.8, 0.74], [0.39, -1.52, 0.5], [-0.01, -1.49, 0.4], [-0.25, -1.22, 0.35]]);
  const bell = group(bellPivot, 0.34, 3.02, -0.1);
  bell.rotation.set(-0.52, 0, 0.34);
  const profile = [[0, -0.34], [0.31, -0.4], [0.44, -0.6], [0.55, -1.28], [0.79, -1.7],
    [0.93, -1.7], [0.94, -1.61], [0.85, -1.48], [0.68, -1.24], [0.55, -0.49], [0.49, -0.33],
    [0.33, -0.21], [0, -0.18]].map(([r, y]) => new THREE.Vector2(r, y));
  part(bell, new THREE.LatheGeometry(profile, 24), steel);
  part(bell, new THREE.TorusGeometry(0.145, 0.044, 6, 12), shadow, 0, -0.085);
  part(bell, new THREE.CylinderGeometry(0.052, 0.077, 1.42, 8), shadow, 0, -1.05);
  part(bell, round, edge, 0, -1.79, 0, 0.145, 0.18, 0.145);
  for (const [y, r] of [[-0.34, 0.49], [-0.54, 0.565], [-1.15, 0.67], [-1.29, 0.72], [-1.62, 0.93]]) {
    part(bell, new THREE.TorusGeometry(r, 0.034, 5, 24), edge, 0, y, 0, 1, 1, 1, Math.PI / 2);
  }
  for (let i = 0; i < 24; i++) {
    const a = i * TWO_PI / 24;
    const x = Math.sin(a), z = Math.cos(a);
    const length = 0.08 + 0.33 * Math.sin(i * 1.87) ** 6;
    part(bell, spike, rime, x * 0.9, -1.66 - length / 2, z * 0.9, 0.054, length, 0.046, Math.PI);
    part(bell, spike, shadow, x * 0.59, -0.68, z * 0.59, 0.054, i % 2 ? 0.18 : 0.31, 0.054, Math.PI);
    part('frost', round, rime, x * 0.704, -1.27, z * 0.704, 0.07, 0.046, 0.07);
  }
  for (const joint of [armR, armL, bellPivot]) {
    for (let i = joint.children.length - 1; i >= 0; i--) {
      const child = joint.children[i];
      if (child === bellPivot) continue;
      child.updateMatrix();
      for (const item of batches.get(child)) {
        item.matrix.premultiply(child.matrix);
        batches.get(joint).push(item);
      }
      batches.delete(child);
      joint.remove(child);
    }
  }
  for (const [joint, list] of batches) {
    const parent = joint === 'eyes' ? head : joint === 'frost' ? bellPivot : joint;
    if (joint === 'frost') for (const item of list) item.matrix.premultiply(bell.matrix);
    const mat = joint === 'eyes' ? eyeMat : joint === 'frost' ? charMat : armorMat;
    parent.add(new THREE.Mesh(mergeGeometryParts(list), mat));
  }
  const eyeHalos = [-1, 1].map(s => {
    const halo = new THREE.Sprite(haloMat);
    halo.position.set(s * 0.145, 0.15, 0.595);
    halo.scale.setScalar(0.65);
    head.add(halo);
    return halo;
  });
  const bellGlow = createGlowSprite(TEXTURES.glowIce, 3.2);
  bellGlow.position.set(0, -1.63, 0).applyMatrix4(bell.matrix);
  bellGlow.material.color.setHex(0x548498);
  bellPivot.add(bellGlow);
  const chestGlow = createGlowSprite(TEXTURES.glowIce, 4.6);
  chestGlow.material.color.setHex(0x305165);
  chestGlow.position.set(0, 0.9, 0.78);
  torso.add(chestGlow);
  const crack = new THREE.MeshBasicMaterial({
    map: TEXTURES.iceCrack, color: 0x56889a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
  });
  const crackMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.65), crack);
  crackMesh.position.set(-0.08, 0.84, 0.762);
  torso.add(crackMesh);
  root.userData = {
    kind: 'b', bkind: 'golem', towerId: 'ice', hips, torso, head, jaw, armR, armL, bellPivot, bellGlow, legR, legL,
    charMat, eyeMat, eyeBase: eyeMat.color.clone(), haloMat, eyeHalos, crackMats: [crack], chestGlow,
    tintMats: [createTintEntry(armorMat), createTintEntry(charMat)], rootScale: 1,
    lodObjs: eyeHalos.concat([chestGlow, bellGlow])
  };
  return root;
}

function bossSpindle(points, widths, depth = 1, steps = 14, sides = 7) {
  // Сечение плавно сужается вдоль кривой; грани сохраняют блики на складках и остриях.
  const path = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const geo = new THREE.TubeGeometry(path, steps, 1, sides, false);
  const pos = geo.attributes.position;
  const center = new THREE.Vector3();
  for (let i = 0; i <= steps; i++) {
    path.getPointAt(i / steps, center);
    const u = i / steps * (widths.length - 1);
    const k = Math.min(widths.length - 2, Math.floor(u));
    const r = widths[k] + (widths[k + 1] - widths[k]) * (u - k);
    for (let j = 0; j <= sides; j++) {
      const n = i * (sides + 1) + j;
      pos.setXYZ(n, center.x + (pos.getX(n) - center.x) * r,
        center.y + (pos.getY(n) - center.y) * r,
        center.z + (pos.getZ(n) - center.z) * r * depth);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

// Архитектор Искажения · Башня Пустоты, этаж 4
function createVoidArchitectInstance() {
   const root = new THREE.Group();
   const ink = new THREE.Color(0x090611);
   const indigo = new THREE.Color(0x251935);
   const silk = new THREE.Color(0x584469);
   const trim = new THREE.Color(0x9038ba);
   const bone = new THREE.Color(0xc7b9bd);
   const stone = new THREE.Color(0x574661);
   const robeMat = new THREE.MeshStandardMaterial({
     vertexColors: true, flatShading: true, roughness: 0.93, metalness: 0.04
   });
   const charMat = new THREE.MeshStandardMaterial({
     color: 0xd897ff, emissive: 0x8e28ba, emissiveIntensity: 1.1
   });
   const eyeMat = new THREE.MeshBasicMaterial({ color: 0x14081b });
 
   function joint(parent, x, y, z) {
     const group = new THREE.Group();
     group.position.set(x, y, z);
     parent.add(group);
     return group;
   }
 
   const batches = [];
   function batch(parent, material = robeMat) {
     const parts = [];
     batches.push({ parent, material, parts });
     return parts;
   }
 
   const halfPi = Math.PI / 2;
   const box = new THREE.BoxGeometry();
   const radius = 0.5 / Math.cos(Math.PI / 8);
   const drum = new THREE.CylinderGeometry(radius, radius, 1, 8, 1, false, Math.PI / 8);
   const flare = new THREE.CylinderGeometry(radius * 0.58, radius, 1, 8, 1, false, Math.PI / 8);
   const oval = new THREE.SphereGeometry(1, 10, 8);
   const ring = new THREE.TorusGeometry(1, 0.054, 4, 24);
   // Вытянутый ромб с приподнятым ребром.
   const kite = new THREE.BufferGeometry();
   kite.setAttribute('position', new THREE.Float32BufferAttribute([
     0, 0.5, 0, -0.5, 0.16, 0, 0, -0.5, 0, 0.5, 0.16, 0,
     0, 0.16, 0.5, 0, 0.16, -0.5
   ], 3));
   kite.setIndex([
     4, 0, 1, 4, 1, 2, 4, 2, 3, 4, 3, 0,
     5, 1, 0, 5, 2, 1, 5, 3, 2, 5, 0, 3
   ]);
   kite.computeVertexNormals();
 
   function add(parts, geo, color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
     parts.push({
       geo, color,
       matrix: computeTransformMatrix(x, y, z, rx, ry, rz, w, h, d, new THREE.Matrix4())
     });
   }
 
   const hips = joint(root, 0, 2.85, 0);
   const torso = joint(hips, 0, 0, 0);
   const head = joint(torso, 0, 1.98, 0.18);
   const jaw = joint(head, 0, -0.04, 0.18);
   const armR = joint(torso, 0.61, 1.38, 0);
   const armL = joint(torso, -0.61, 1.38, 0);
   const legR = joint(hips, 0.27, 0, 0);
   const legL = joint(hips, -0.27, 0, 0);
   const stairVortex = joint(root, 0, 0.3, 0);
   const steps = batch(stairVortex);
   const skirt = batch(hips);
   const coat = batch(torso);
   const mask = batch(head);
   const eyes = batch(head, eyeMat);
   const chin = batch(jaw);
   const runes = batch(torso, charMat);
   const hemRunes = batch(hips, charMat);
   function sweep(parts, color, points, widths, depth = 1) {
     add(parts, bossSpindle(points, widths, depth), color, 0, 0, 0, 1, 1, 1);
   }

   // Две оборванные лестницы по краю силуэта, с просветом перед лицом.
   for (let i = 0; i < 48; i++) {
     const a = -1.18 + i * 0.115;
     const y = 0.09 + i * 0.137;
     const x = Math.sin(a), z = Math.cos(a);
     if (i === 22 || i === 23 || i === 39) continue;
     const r = 2.65 + 0.18 * Math.sin(a * 3);
     add(steps, box, indigo, x*r, y, z*r, 0.35, 0.135, 0.84, 0, a);
     add(steps, box, stone, x*r, y+0.075, z*r, 0.36, 0.03, 0.87, 0, a);
     if (i % 4 === 0) add(steps, kite, silk, x*(r+0.64), y-0.23, z*(r+0.64),
       0.29, 0.56, 0.38, a, a*3, i);
   }

   // Плечи, высокий ворот и два ряда знаков на лентах мантии.
   add(coat, flare, indigo, 0, 0.82, 0, 1.42, 1.57, 0.94, Math.PI);
   add(coat, drum, ink, 0, 1.59, 0, 0.78, 0.55, 0.74);
   add(coat, drum, ink, 0, 0.09, 0, 1.15, 0.24, 0.9);
   add(coat, ring, silk, 0, 0.09, 0.5, 0.18, 0.18, 0.5);
   add(runes, kite, null, 0, 0.09, 0.51, 0.19, 0.26, 0.14);
   for (const s of [-1, 1]) {
     for (let i = 0; i < 3; i++) {
       add(coat, kite, i === 1 ? silk : indigo, s*(0.52 + 0.085*i), 1.43-i*0.08, 0.04,
         0.66, 0.57, 0.92, 0, 0, s*0.98);
     }
     sweep(coat, trim, [[s*0.17,0.19,0.36],[s*0.31,0.88,0.43],[s*0.51,1.47,0.39],[s*0.45,1.69,-0.08]], [0.095,0.09,0.12,0.11], 0.4);
     sweep(coat, silk, [[0,1.06,0.51],[s*0.36,1.31,0.49],[s*0.66,1.56,0.1],[s*0.3,1.75,-0.27]], [0.115,0.14,0.17,0.14], 0.6);
     for (let i = 0; i < 7; i++) {
       const t = i/6;
       add(runes, box, null, s*(0.19 + t*0.315), 0.31+t*1.16, 0.455+0.04*Math.sin(t*3),
         0.074,0.025,0.025,0,0,i*0.78);
       add(runes, box, null, s*(0.16+t*0.315), 0.34+t*1.16, 0.455+0.04*Math.sin(t*3),
         0.018,0.07,0.022,0,0,s*0.3);
     }
     // Отдельные рваные фалды, согнутые в коленях ноги и острые сапоги.
     for (let i = 0; i < 5; i++) {
       const z = 0.26-i*0.2;
       sweep(skirt, i%2 ? ink : indigo,
         [[s*0.32,0.07,z*0.63],[s*0.55,-0.61,z],[s*(0.87-i*0.11),-1.36,z-0.24],
           [s*(1.2-i*0.19),-1.87-(i%3)*0.29,z-0.48]], [0.22,0.34,0.32,0.005],0.52);
     }
     sweep(skirt,trim,[[s*0.17,0,0.39],[s*0.45,-0.64,0.54],[s*0.77,-1.24,0.29],[s*1.21,-1.98,-0.14]],
       [0.085,0.1,0.095,0.005],0.55);
     for(let i=0;i<9;i++){
       const t=i/9;
       add(hemRunes,kite,null,s*(0.2+t*0.85),-0.1-t*1.59,0.46+0.19*Math.sin(4*t)-0.36*t,
         0.065,0.1,0.04,0,0,s*(0.55+i%2));
     }
     const boot = batch(s>0 ? legR : legL);
     const lift = s>0 ? 0.38 : 0;
     sweep(boot,indigo,[[0,0,0],[s*0.12,-0.97+lift,0.48+lift],[s*0.04,-1.86+lift,0.13]], [0.27,0.21,0.12]);
     sweep(boot,ink,[[s*0.07,-1.31+lift,0.35],[s*0.03,-1.85+lift,0.14],[s*0.08,-2.22+lift,0.46]], [0.19,0.135,0.02]);
     for(let i=0;i<4;i++)add(boot,drum,silk,s*0.06,-1.3+lift-0.14*i,0.36-i*0.06,0.38-i*0.02,0.045,0.42,0.42);

     const sleeve = batch(s>0 ? armR : armL);
     sweep(sleeve,indigo,[[0,0,0],[s*0.35,-0.66,0.08],[s*0.68,-0.81,0.36]], [0.29,0.22,0.32]);
     for (let i=0;i<4;i++) {
       const x=s*(0.47+i*0.083);
       sweep(sleeve,i%2 ? ink : silk,[[x,-0.64,0.26],[x,-0.96,0.17],[x+s*0.13,-1.32-(i%2)*0.28,-0.07]], [0.13,0.12,0.005]);
     }
     sweep(sleeve,silk,[[s*0.61,-0.78,0.31],[s*0.91,-0.71,0.58],[s*1.09,-0.57,0.76]], [0.16,0.12,0.135]);
     for(let i=0;i<4;i++){
       const z=0.65+i*0.067;
       sweep(sleeve,bone,[[s*1.06,-0.56,z],[s*(1.22+i*0.02),-0.47,z],[s*1.25,-0.32-i*0.026,z],[s*1.18,-0.29-i*0.026,z]],[0.052,0.047,0.039,0.012]);
     }
   }
   const staffGrip = joint(armL, 0, 0, 0);
   staffGrip.scale.x = -1;
   const staff = batch(staffGrip);
   sweep(staff, ink, [[1.42,-2.94,0.72],[1.18,-0.47,0.73],[1.13,0.59,0.76],[1.24,1.27,0.72]], [0.015,0.076,0.065,0.038]);
   for(const s of [-1,1]){
     sweep(staff,stone,[[1.14,0.24,0.74],[1.13+s*0.14,0.81,0.72],[1.19-s*0.13,1.16,0.74],[1.17+s*0.24,1.63,0.75]], [0.027,0.077,0.061,0.002]);
   }
   add(batch(staffGrip,charMat),kite,null,1.18,1.48,0.74,0.13,0.42,0.13);

   // Бледный череп, тёмные впадины и следы раскола.
   add(mask,oval,bone,0,0.27,0,0.39,0.47,0.37);
   add(mask,flare,bone,0,0.06,0.175,0.46,0.42,0.34,Math.PI);
   add(eyes,kite,null,0,0.04,0.361,0.1,0.17,0.056);
   add(chin,oval,ink,0,-0.065,0.065,0.23,0.17,0.15);
   for(const s of [-1,1]){
     add(mask,kite,bone,s*0.245,0.085,0.23,0.22,0.37,0.18,0,0,-s*0.28);
     add(eyes,oval,null,s*0.157,0.21,0.313,0.126,0.119,0.071,0,0,-s*0.22);
     for(let i=0;i<3;i++)add(chin,kite,bone,s*(0.04+i*0.068),-0.071,0.14-i*0.014,0.085,0.22+i*0.07,0.075,0,0,s*0.08);
     sweep(mask,ink,[[s*0.18,0.66,0.15],[s*0.14,0.54,0.28],[s*0.21,0.45,0.29],[s*0.16,0.29,0.36]], [0.004,0.018,0.009,0.012]);
     for(let i=0;i<3;i++)sweep(mask,ink,[[s*0.19,0.17,-0.08],[s*(0.45+i*0.06),0.32+i*0.11,-0.25],[s*0.64,0.52+i*0.12,-0.44],[s*0.95,0.55+i*0.21,-0.63]],[0.094,0.057,0.04,0.001]);
   }

   for (const { parent, material, parts } of batches) {
     parent.add(new THREE.Mesh(mergeGeometryParts(parts), material));
   }
 
   const hologramGroup = joint(torso, 0, 1.05, 0.25);
   const blueprintMat = new THREE.MeshBasicMaterial({
     map: TEXTURES.architectBlueprint,
     color: new THREE.Color(0xf5aaff).multiplyScalar(1.7),
     transparent: true,
     opacity: 0.85,
     blending: THREE.AdditiveBlending,
     depthWrite: false,
     side: THREE.DoubleSide
   });
   const blueprintGeo = new THREE.CylinderGeometry(2.3, 2.3, 1.3, 12, 1, true, -0.34, 0.68);
   blueprintGeo.translate(0, 0, -2.3);
   const blueprints = [];
   for (const s of [-1, 1]) {
     for (const upper of [true, false]) {
       const baseX = s * (upper ? 2.36 : 2.23);
       const baseY = upper ? (s < 0 ? 0.95 : 0.68) : -0.94;
       const baseZ = upper ? -0.64 : 1.21;
       const brx = upper ? 0.1 : -0.2;
       const bry = -s * 0.49;
       const brz = s * (upper ? 0.13 : -0.15);
       const bp = new THREE.Mesh(blueprintGeo, blueprintMat);
       bp.position.set(baseX, baseY, baseZ);
       bp.rotation.set(brx, bry, brz);
       bp.renderOrder = 6;
       bp.userData = { baseX, baseY, baseZ, brx, bry, brz, phase: blueprints.length * halfPi };
       hologramGroup.add(bp);
       blueprints.push(bp);
     }
   }
 
   const haloMat = new THREE.SpriteMaterial({
     map: TEXTURES.glowWhite, color: 0x650c99,
     blending: THREE.AdditiveBlending, depthWrite: false, transparent: true
   });
   const eyeHalos = [];
   for (const s of [-1, 1]) {
     const halo = new THREE.Sprite(haloMat);
     halo.position.set(s * 0.157, 0.21, 0.384);
     halo.scale.setScalar(0.65);
     head.add(halo);
     eyeHalos.push(halo);
   }
   const crackMats = [blueprintMat];
   const chestGlow = createGlowSprite(TEXTURES.glowWhite, 4.6);
   chestGlow.material.color.setHex(0x460956);
   chestGlow.position.set(0, 0.1, 0.52);
   torso.add(chestGlow);

  root.userData = {
    kind: 'b',
    bkind: 'golem',
    towerId: 'void',
    hips,
    torso,
    head,
    jaw,
    armR,
    armL,
    legR,
    legL,
    stairVortex,
    hologramGroup,
    blueprints,
    blueprintMat,
    charMat,
    eyeMat,
    eyeBase: eyeMat.color.clone(),
    haloMat,
    eyeHalos,
    crackMats,
    chestGlow,
    tintMats: [createTintEntry(robeMat), createTintEntry(charMat)],
    rootScale: 1,
    lodObjs: eyeHalos.concat([chestGlow], blueprints)
  };
  return root;
}

/* ==========================================================================
   СЛОТ 2 ('womb', Этаж 8):
   - ash: Кристальная Матка
   - ice: Изувеченная Снежная Пряха
   - void: Пожиратель Фаз
   ========================================================================== */

function createWombInstance(towerId = 'ash') {
  if (towerId === 'ice') return createIceWeaverInstance();
  if (towerId === 'void') return createVoidDevourerInstance();
  return createAshWombInstance();
}

/**
 * 2A. КРИСТАЛЬНАЯ МАТКА (Пепельная башня, этаж 8)
 */
function createAshWombInstance() {
  const root = new THREE.Group();

  const armor = [], embers = [];
  const basalt = new THREE.Color(0x130e22), violet = new THREE.Color(0x352345);
  const bevel = new THREE.Color(0x756087), silver = new THREE.Color(0xc5aad6);
  const fire = new THREE.Color(0xff5315), gold = new THREE.Color(0xffae39);
  const light = new THREE.Color(0xfff5ae);
  const veinMat = new THREE.MeshBasicMaterial({ vertexColors: true });
  const cut = (parts, color, x, y, z, sx, sy, sz, tilt = 0) => {
    parts.push({ geo: new THREE.OctahedronGeometry(), color,
      matrix: computeTransformMatrix(x,y,z,0,0,tilt,sx,sy,sz,new THREE.Matrix4()) });
  };
  function tendril(parts, color, points, widths, depth) {
    parts.push({ geo: bossSpindle(points, widths, depth), color, matrix: new THREE.Matrix4() });
  }

  // Узкая талия, перекрывающиеся пластины грудной клетки, раздвоенная корона.
  cut(armor, basalt, 0,0.17,0, 0.47,1.06,0.39);
  cut(armor, violet, 0,1.32,0, 0.31,0.67,0.28);
  cut(armor, basalt, 0,1.97,0, 0.43,0.95,0.35);
  cut(armor, bevel, 0,2.21,0.12, 0.29,0.68,0.24);
  cut(armor, violet, 0,2.16,0.22, 0.23,0.57,0.18);
  cut(embers, fire, 0,1.99,0.4, 0.145,0.31,0.075);
  cut(embers, light, 0,1.96,0.46, 0.064,0.16,0.042);
  cut(embers, fire, 0,0.19,0.42, 0.045,0.71,0.045);
  for (const s of [-1,1]) {
    cut(armor, bevel, s*0.33,2.06,0.1, 0.15,0.66,0.17,-s*0.38);
    cut(armor, basalt, s*0.35,2.01,0.2, 0.105,0.55,0.12,-s*0.38);
    cut(armor, violet, s*0.24,1.65,0.26, 0.085,0.44,0.1,-s*1.04);
    cut(embers, gold, s*0.146,1.44,0.25, 0.032,0.125,0.035,-s*1.1);
    cut(armor, basalt, s*0.15,1.27,0.2, 0.08,0.27,0.1,-s*0.55);
    for (let i=0;i<5;i++) {
      const x = s*(0.37-i*0.044), y = 0.84-i*0.19;
      cut(armor, i%2 ? violet : basalt, x,y,0.18, 0.19,0.51-i*0.04,0.24,-s*0.89);
      cut(armor, bevel, x,y+0.045,0.388, 0.024,0.34-i*0.03,0.033,-s*0.95);
      cut(embers, i ? fire : gold, s*(0.19-i*0.024),y-0.12,0.42, 0.03,0.23,0.025,-s*0.94);
    }
    cut(armor, violet, s*0.43,-0.48,0, 0.15,0.72,0.22,-s*0.45);
    cut(armor, basalt, s*0.71,0.93,0, 0.18,0.55,0.2,-s*0.43);
    // Поза с развёрнутыми вверх ладонями.
    tendril(armor, violet, [[s*0.64,0.86,0],[s*0.9,0.57,0],[s*1.09,0.23,0.07],
      [s*1.44,0.37,0.26],[s*1.68,0.48,0.31]], [0.16,0.104,0.092,0.145,0.078],1);
    cut(armor, basalt, s*1.42,0.36,0.32, 0.115,0.39,0.09,-s*1.16);
    cut(armor, bevel, s*1.44,0.38,0.41, 0.021,0.32,0.024,-s*1.16);
    cut(armor, violet, s*1.76,0.55,0.3, 0.105,0.2,0.14,-s*0.6);
    for (let i=0;i<4;i++) {
      const x = s*(1.68+i*0.072);
      tendril(armor, i%2 ? bevel : basalt, [[s*1.74,0.49,0.27+i*0.05],[x,0.68,0.35],
        [x-s*0.062,0.85-(i%3)*0.042,0.39]],[0.045,0.035,0.002],1);
    }
  }

  // Пять лент обсидиана закручены вокруг пустой оси и сходятся в остриё.
  const tail = new THREE.Group(), folds = [], seams = [];
  for (let i=0;i<5;i++) {
    const points = [], edge = [];
    for (let j=0;j<=12;j++) {
      const t = j/12, a = TWO_PI*i/5 + t*4.75;
      const r = (0.36+0.32*Math.sin(t*4.2))*(1-0.45*t);
      const x = Math.cos(a)*r - 0.31*t*t, y = -0.43-t*(2.04+i*0.105), z = Math.sin(a)*r;
      points.push([x,y,z]);
      if (j<10) edge.push([x+Math.cos(a)*0.19,y,z+Math.sin(a)*0.19]);
    }
    tendril(folds,i%2 ? violet : basalt,points,[0.19,0.32,0.25,0.13,0.002],0.9);
    tendril(seams,fire,edge,[0.013,0.039,0.017,0.002],1);
  }
  const queenMat = new THREE.MeshStandardMaterial({
    vertexColors: true, flatShading: true, roughness: 0.48, emissive: 0x0e0719
  });
  tail.add(new THREE.Mesh(mergeGeometryParts(folds),queenMat),new THREE.Mesh(mergeGeometryParts(seams),veinMat));
  root.add(tail);

  // Каждое крыло — двусторонняя объёмная друза с тёмной кромкой и жаром у корня.
  const wings = [];
  const wingParts = [];
  const blade = (x,y,dx,dy,width) => {
    const length = Math.hypot(dx,dy);
    const tilt = -Math.atan2(dx,dy);
    for (const [t,w,h,z,c] of [
      [0.5,1,0.5,0,basalt],[0.49,0.92,0.465,0.044,silver],
      [0.48,0.86,0.44,0.081,violet],[0.465,0.69,0.37,0.11,basalt],
      [0.32,0.65,0.31,0.15,new THREE.Color(0x802d45)],
      [0.23,0.46,0.225,0.19,fire],[0.34,0.033,0.33,0.24,gold]
    ]) cut(wingParts,c,x+t*dx,y+t*dy,z,width*w,length*h,0.115,tilt);
  };
  blade(0,0,1.91,1.96,0.47);
  blade(0,0,1.24,1.51,0.31);
  blade(0,-0.24,2.66,0.59,0.47);
  blade(0,-0.28,2.04,0.09,0.32);
  const upper = mergeGeometryParts(wingParts);
  wingParts.length = 0;
  blade(0,0,1.96,-1.24,0.43);
  blade(0,0,1.17,-1.83,0.42);
  const lower = mergeGeometryParts(wingParts);
  for (const side of [-1,1]) for (const hind of [false,true]) {
    const wing = new THREE.Mesh(hind ? lower : upper,veinMat);
    wing.position.set(side*0.45,hind ? -0.22 : 0.81,-0.34);
    wing.scale.x = side;
    wing.userData = {side,hind};
    root.add(wing);
    wings.push(wing);
  }

  // Осколки за крыльями расходятся при разрушении щита.
  const shardGeo = new THREE.OctahedronGeometry();
  const shards = [];
  const upVec = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < 18; i++) {
    const angle = i * TWO_PI / 18;
    const dir = new THREE.Vector3(Math.sin(angle), Math.cos(angle), -0.51).normalize();
    shards.push({
      dir,
      quat: new THREE.Quaternion().setFromUnitVectors(upVec, dir),
      sx: 0.055,
      sy: i % 2 ? 0.14 : 0.27,
      sz: 0.045,
      baseR: 3.15,
      openR: 3.75,
      ph: angle
    });
  }

  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0x281438, roughness: 0.3, metalness: 0.42, flatShading: true,
    emissive: 0x632d82, emissiveIntensity: 0.65
  });
  const swarmMat = new THREE.MeshStandardMaterial({
    vertexColors: true, flatShading: true, emissive: 0xda3106, emissiveIntensity: 0.55
  });
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xffed92 });
  const coreGlowMat = new THREE.MeshBasicMaterial({
    color: 0xffaa38,
    transparent: true,
    opacity: 0.35,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const haloMat = new THREE.SpriteMaterial({
    map: TEXTURES.glowWarm,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    transparent: true,
    opacity: 0.78
  });
  const shieldMat = new THREE.MeshBasicMaterial({
    color: 0xff6321,
    transparent: true,
    opacity: 0.16,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const shieldWireMat = new THREE.MeshBasicMaterial({
    color: 0xffc452,
    transparent: true,
    opacity: 0.26,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    wireframe: true
  });

  const queenMesh = new THREE.Mesh(mergeGeometryParts(armor), queenMat);
  const queenVeins = new THREE.Mesh(mergeGeometryParts(embers), veinMat);
  root.add(queenMesh, queenVeins);

  // Форма запечена в геометрии: пульсация меняет масштаб равномерно.
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.128).scale(1, 2.45, 1), coreMat);
  core.position.set(0, 0.61, 0.49);
  const coreGlow = new THREE.Mesh(new THREE.OctahedronGeometry(0.23).scale(1, 1.94, 1), coreGlowMat);
  coreGlow.position.copy(core.position);
  const halo = new THREE.Sprite(haloMat);
  halo.position.set(0, 0.61, 0.63);
  halo.scale.setScalar(4.8);
  root.add(core, coreGlow, halo);

  const shell = new THREE.Group();
  root.add(shell);

  const shardIM = new THREE.InstancedMesh(shardGeo, crystalMat, shards.length);
  shardIM.frustumCulled = false;
  shell.add(shardIM);

  const shield = new THREE.Mesh(new THREE.SphereGeometry(3.15, 24, 18).scale(1.04, 0.98, 0.88), shieldMat);
  shield.position.y = 0.02;
  shield.renderOrder = 5;
  root.add(shield);

  const shieldWire = new THREE.Mesh(new THREE.IcosahedronGeometry(3.15, 1).scale(1.04, 0.98, 0.88), shieldWireMat);
  shieldWire.position.y = 0.02;
  shieldWire.renderOrder = 6;
  root.add(shieldWire);

  const vulnRings = [];
  const vrMat = new THREE.MeshBasicMaterial({
    color: 0xffc850,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  for (let i = 0; i < 2; i++) {
    const ringMesh = new THREE.Mesh(
      new THREE.TorusGeometry(i ? 2.15 : 1.78, 0.04, 8, 44),
      vrMat
    );
    ringMesh.rotation.set(Math.PI / 2 + i * 0.6, i * 0.8, 0);
    root.add(ringMesh);
    vulnRings.push(ringMesh);
  }

  const cinder = [];
  cut(cinder,fire,0,0,0,0.039,0.136,0.048);
  cut(cinder,light,0,0.07,0.01,0.021,0.086,0.037);
  const swarmCount = 34;
  const swarm = new THREE.InstancedMesh(mergeGeometryParts(cinder), swarmMat, swarmCount);
  swarm.frustumCulled = false;
  root.add(swarm);

  const swData = [];
  for (let i = 0; i < swarmCount; i++) {
    swData.push({
      a: Math.random() * TWO_PI,
      r: 3.2 + Math.random() * 2.2,
      sp: (0.35 + Math.random() * 0.6) * (Math.random() < 0.2 ? -1 : 1),
      h: 0.6 + Math.random() * 1.8,
      w: 0.6 + Math.random() * 1.4,
      ph: Math.random() * 7,
      s: 0.55 + Math.random() * 0.85
    });
  }

  root.userData = {
    kind: 'b',
    bkind: 'womb',
    towerId: 'ash',
    queenMesh,
    wings,
    tail,
    core,
    coreGlow,
    coreGlowMat,
    halo,
    haloMat,
    shell,
    shardIM,
    shardData: shards,
    shield,
    shieldMat,
    shieldWire,
    shieldWireMat,
    vulnRings,
    vrMat,
    swarm,
    swData,
    crystalMat,
    tintMats: [createTintEntry(crystalMat), createTintEntry(queenMat), createTintEntry(swarmMat)],
    rootScale: 1,
    lodObjs: [swarm, halo]
  };
  return root;
}

/**
 * 2B. ИЗУВЕЧЕННАЯ СНЕЖНАЯ ПРЯХА (Ледяная башня, этаж 8)
 * Жуткая ледяная арахнида-банши: 6 длинных зазубренных паучьих лап, паучье брюшко в цепях,
 * ледяные латы, когтистые руки в оковах, развевающиеся волосы и морозная паутина.
 */
function createIceWeaverInstance() {
  const root = new THREE.Group();
  const night = new THREE.Color(0x071322);
  const iron = new THREE.Color(0x182e40);
  const steel = new THREE.Color(0x36536a);
  const blue = new THREE.Color(0x527f98);
  const ice = new THREE.Color(0x85b6cb);
  const silver = new THREE.Color(0xb5deec);
  const frost = new THREE.Color(0xe4faff);
  const light = new THREE.Color(0x95faff).multiplyScalar(2);
  const body = [];
  const silk = [];
  const joint = new THREE.SphereGeometry(1, 10, 7);
  const spike = new THREE.ConeGeometry(1, 1, 5);
  const cord = new THREE.CylinderGeometry(1, 1, 1, 4, 1, true);
  const link = new THREE.TorusGeometry(1, 0.3, 4, 8);
  const part = (list, geo, color, x, y, z, sx, sy, sz, rz = 0, rx = 0, ry = 0) => {
    list.push({ geo, color, matrix: computeTransformMatrix(x, y, z, rx, ry, rz, sx, sy, sz).clone() });
  };
  const span = (list, geo, color, radius, x, y, z, ex, ey, ez) => {
    const dx = ex - x, dy = ey - y, dz = ez - z;
    const yz = Math.hypot(dy, dz);
    part(list, geo, color, x + dx / 2, y + dy / 2, z + dz / 2, radius, Math.hypot(dx, yz), radius,
      -Math.atan2(dx, yz), Math.atan2(dz, dy));
  };

  // Сечения [x, y, z, полуширина, глубина]. На изгибах поворачиваем ребро
  // по касательной, сохраняя лицевую грань пряди или лезвия спереди.
  const identity = new THREE.Matrix4();
  function sweep(parts, color, rings, sides = 7, upright = false) {
    const positions = new Float32Array(rings.length * sides * 3);
    const indices = [];
    for (let i = 0; i < rings.length; i++) {
      const [x, y, z, width, depth = width] = rings[i];
      const a = rings[Math.max(0, i - 1)];
      const b = rings[Math.min(i + 1, rings.length - 1)];
      const angle = upright ? 0 : Math.atan2(a[0] - b[0], b[1] - a[1]);
      const dx = Math.cos(angle) * width, dy = Math.sin(angle) * width;
      for (let j = 0; j < sides; j++) {
        const u = TWO_PI * j / sides;
        const k = i * sides + j;
        positions[k * 3] = x + dx * Math.cos(u);
        positions[k * 3 + 1] = y + dy * Math.cos(u);
        positions[k * 3 + 2] = z + depth * Math.sin(u);
        if (i) {
          const n = i * sides + (j + 1) % sides;
          if (a[3]) indices.push(k - sides, k, n - sides);
          if (width) indices.push(n - sides, k, n);
        }
      }
    }
    const last = (rings.length - 1) * sides;
    for (let j = 1; j < sides - 1; j++) {
      if (rings[0][3]) indices.push(0, j, j + 1);
      if (rings[rings.length - 1][3]) indices.push(last, last + j + 1, last + j);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    parts.push({ geo, color, matrix: identity });
  }

  // Звенья следуют за провисом цепи, соседние развёрнуты ребром друг к другу.
  const upVec = new THREE.Vector3(0, 1, 0);
  const linkPose = new THREE.Object3D();
  const tangent = new THREE.Vector3();
  function chain(parts, a, b, sag, count) {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(...a),
      new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 2 * sag, (a[2] + b[2]) / 2 + 0.1),
      new THREE.Vector3(...b)
    );
    const points = curve.getSpacedPoints(count);
    for (let i = 0; i < count; i++) {
      const p = points[i], q = points[i + 1];
      const r = p.distanceTo(q) * 0.46;
      linkPose.position.lerpVectors(p, q, 0.5);
      linkPose.quaternion.setFromUnitVectors(upVec, tangent.subVectors(q, p).normalize());
      linkPose.rotateY(i % 2 ? 1.22 : -0.35);
      linkPose.scale.set(r, r * 1.68, r);
      linkPose.updateMatrix();
      parts.push({ geo: link, color: i % 2 ? steel : night, matrix: linkPose.matrix.clone() });
    }
  }

  // Две доли паучьего тела: тяжёлое брюшко под рёбрами и голова с хелицерами.
  part(body, joint, iron, 0, -0.44, -0.67, 0.84, 0.68, 1.13, 0, -0.22);
  part(body, joint, night, 0, -0.18, 0.16, 0.65, 0.59, 0.61);
  for (let i = 0; i < 4; i++) {
    const z = -0.24 - i * 0.39;
    const r = [0.8, 0.91, 0.85, 0.66][i];
    part(body, joint, i % 2 ? steel : blue, 0, -0.34 - i * 0.07, z, r, r * 0.78, 0.38, 0, -0.25);
    span(body, spike, ice, 0.13, 0, 0.15 - i * 0.09, z, 0, 0.48 - i * 0.08, z - 0.54);
    for (const s of [-1, 1]) {
      span(body, spike, steel, 0.12, s * r * 0.77, -0.28, z, s * r * 1.08, -0.04, z - 0.42);
      span(body, spike, blue, 0.084, s * r * 0.48, -0.82, z, s * r * 0.52, -1.25 - i * 0.04, z + 0.1);
    }
  }
  for (const s of [-1, 1]) {
    sweep(body, steel, [
      [s * 0.52, 0.08, 0.44, 0.12], [s * 0.42, -0.18, 0.63, 0.14],
      [s * 0.3, -0.46, 0.74, 0.11], [s * 0.16, -0.69, 0.8, 0]
    ]);
    span(body, spike, silver, 0.065, s * 0.35, -0.32, 0.84, s * 0.22, -0.59, 0.87);
    // Рваная мантия инея переходит в зазубренный край панциря.
    sweep(body, ice, [
      [s * 0.2, 0.56, 0.23, 0.24, 0.32], [s * 0.48, 0.3, 0.24, 0.26, 0.37],
      [s * 0.65, 0.06, 0.32, 0.19, 0.29], [s * 0.79, -0.27, 0.46, 0]
    ]);
    for (let i = 0; i < 4; i++) {
      const x = s * (0.24 + i * 0.13), y = 0.37 - i * 0.1;
      span(body, spike, i % 2 ? silver : blue, 0.116, x, y, 0.52, x + s * 0.16, y - 0.36 - (i % 2) * 0.14, 0.69);
      span(body, spike, ice, 0.104, x, y, 0.19, x + s * 0.34, y + 0.24, 0.02);
    }
    chain(body, [s * 0.49, 0.49, 0.51], [-s * 0.54, -0.05, 0.67], 0.04, 14);
  }
  chain(body, [-0.55, -0.27, 0.52], [0.55, -0.27, 0.52], 0.53, 19);
  chain(body, [-0.68, -0.44, -0.34], [0.73, -0.51, -0.25], 0.94, 24);
  chain(body, [-0.13, -0.74, 0.58], [-0.04, -1.52, 0.65], 0, 8);

  // Изогнутая талия, наборный латный корсет и цельный нагрудник с килем.
  sweep(body, steel, [
    [0, 0.12, 0.2, 0.43, 0.34], [-0.06, 0.48, 0.28, 0.48, 0.32],
    [-0.12, 0.82, 0.34, 0.27, 0.23], [-0.1, 1.06, 0.38, 0.31, 0.25],
    [-0.04, 1.4, 0.4, 0.47, 0.3], [0, 1.59, 0.36, 0.52, 0.27], [0, 1.74, 0.4, 0.17, 0.16]
  ], 12, true);
  sweep(body, ice, [
    [-0.08, 0.44, 0.62, 0], [-0.12, 0.79, 0.57, 0.19, 0.065],
    [-0.1, 1.1, 0.61, 0.25, 0.09], [-0.05, 1.35, 0.68, 0.12, 0.11]
  ], 8, true);
  sweep(body, silver, [
    [-0.09, 0.99, 0.7, 0], [-0.06, 1.24, 0.5, 0.36, 0.32],
    [-0.02, 1.43, 0.48, 0.5, 0.37], [0, 1.62, 0.4, 0.52, 0.25], [0, 1.72, 0.37, 0.15, 0.18]
  ], 12, true);
  sweep(body, frost, [[-0.09, 1, 0.71, 0], [-0.02, 1.43, 0.85, 0.05], [0, 1.66, 0.61, 0]]);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const y = 0.97 + i * 0.15;
      sweep(body, i === 2 ? blue : iron, [
        [-0.09 + s * 0.13, y - 0.16, 0.68 + i * 0.055, 0],
        [-0.07 + s * 0.3, y, 0.56 + i * 0.054, 0.047],
        [-0.04 + s * (0.39 + i * 0.048), y + 0.15, 0.38, 0]
      ], 5);
    }
    part(body, joint, blue, s * 0.5, 1.52, 0.35, 0.25, 0.18, 0.24, -s * 0.36);
    for (let i = 0; i < 4; i++) {
      const x = s * (0.29 + i * 0.099), y = 1.62 - i * 0.04;
      sweep(body, i % 2 ? ice : silver, [
        [x, y - 0.12, 0.48, 0.089, 0.13], [x + s * 0.1, y + 0.056, 0.46, 0.072, 0.1],
        [x + s * (0.18 + 0.084 * i), y + 0.4 - i * 0.075, 0.35 - i * 0.07, 0]
      ], 5);
    }
  }
  part(body, joint, iron, 0, 1.79, 0.44, 0.19, 0.28, 0.18, 0, 0.31);
  const collar = new THREE.TorusGeometry(1, 0.14, 5, 14);
  for (let i = 0; i < 3; i++) {
    const r = 0.28 - i * 0.042;
    part(body, collar, i === 1 ? steel : night, 0, 1.7 + i * 0.065, 0.47, r, r, r, 0, 1.29);
  }

  // Впалые виски, резко суженная челюсть и тёмная полость рта кричащей банши.
  sweep(body, silver, [
    [0, 1.87, 0.75, 0.066, 0.056], [0, 1.95, 0.715, 0.15, 0.16],
    [0, 2.1, 0.67, 0.216, 0.234], [0, 2.22, 0.625, 0.26, 0.26],
    [0, 2.38, 0.57, 0.255, 0.255], [0, 2.51, 0.52, 0.18, 0.18], [0, 2.55, 0.52, 0]
  ], 12, true);
  part(body, joint, steel, 0, 2.011, 0.887, 0.12, 0.138, 0.037, 0, -0.23);
  part(body, joint, night, 0, 2.009, 0.913, 0.098, 0.12, 0.031, 0, -0.23);
  sweep(body, ice, [[0, 2.105, 0.925, 0.065, 0.052], [0, 2.17, 0.91, 0.036, 0.047], [0, 2.3, 0.848, 0]], 5);
  for (const s of [-1, 1]) {
    part(body, joint, night, s * 0.119, 2.208, 0.854, 0.122, 0.065, 0.043, s * 0.43, 0, s * 0.33);
    part(silk, joint, light, s * 0.112, 2.21, 0.894, 0.067, 0.024, 0.025, s * 0.45, 0, s * 0.33);
    sweep(body, frost, [
      [s * 0.018, 2.222, 0.906, 0.021], [s * 0.145, 2.306, 0.846, 0.049, 0.068],
      [s * 0.31, 2.404, 0.652, 0]
    ], 5);
    sweep(body, blue, [
      [s * 0.237, 2.17, 0.746, 0.039], [s * 0.145, 2.109, 0.858, 0.034],
      [s * 0.128, 1.974, 0.846, 0]
    ], 5);
    span(body, spike, silver, 0.022, s * 0.052, 2.085, 0.946, s * 0.043, 2.026, 0.947);
    span(body, spike, ice, 0.077, s * 0.22, 2.22, 0.59, s * 0.42, 2.39, 0.49);
  }

  // Грива улетает вправо. У каждой волны свой гребень, тонкая светлая
  // прядь на нём и сужающийся до острия свободный конец.
  part(body, joint, steel, 0, 2.37, 0.39, 0.34, 0.36, 0.28);
  function lock(color, width, knots) {
    const curve = new THREE.CatmullRomCurve3(knots.map(p => new THREE.Vector3(...p)));
    const section = [], ridge = [];
    const samples = curve.getPoints(18);
    for (let i = 0; i < samples.length; i++) {
      const { x, y, z } = samples[i];
      const t = i / (samples.length - 1);
      const r = width * (1 - t) * (0.68 + 2.2 * t);
      section.push([x, y, z, r, r * 0.88]);
      ridge.push([x, y, z + r * 0.86, r * 0.16, r * 0.13]);
    }
    sweep(body, color, section, 8);
    sweep(body, color === steel ? ice : frost, ridge, 4);
  }
  lock(steel, 0.19, [[-0.2, 2.23, 0.43], [-0.55, 2.62, 0.38], [-0.43, 2.98, 0.22], [0.19, 3.15, 0.08], [0.63, 3.38, -0.08]]);
  lock(blue, 0.24, [[0.12, 2.14, 0.41], [0.55, 2.37, 0.15], [1.03, 2.32, -0.19], [1.45, 2.5, -0.46], [2.12, 2.51, -0.77]]);
  lock(steel, 0.18, [[0.12, 2.08, 0.45], [0.46, 2.19, 0.3], [0.84, 2.1, -0.16], [1.3, 2.23, -0.56]]);
  lock(ice, 0.28, [[0, 2.41, 0.24], [0.39, 2.87, -0.02], [1.03, 3.01, -0.35], [1.57, 3.31, -0.56], [2.26, 3.45, -1]]);
  lock(blue, 0.21, [[0.15, 2.41, 0.38], [0.68, 2.77, 0.1], [1.31, 2.68, -0.3], [1.91, 2.95, -0.55], [2.46, 3.1, -0.92]]);
  lock(ice, 0.17, [[-0.23, 2.31, 0.61], [-0.44, 2.68, 0.62], [-0.2, 3.06, 0.5], [0.32, 3.21, 0.23], [0.7, 3.52, 0]]);
  lock(silver, 0.17, [[-0.12, 2.45, 0.7], [-0.1, 2.89, 0.62], [0.24, 3.14, 0.49], [0.8, 3.15, 0.33], [1.39, 3.52, 0.22]]);
  lock(blue, 0.15, [[0.015, 2.42, 0.743], [0.26, 2.85, 0.6], [0.7, 3.01, 0.49], [1.2, 3.08, 0.31], [1.86, 3.51, -0.13]]);
  lock(silver, 0.148, [[0.115, 2.41, 0.66], [0.43, 2.72, 0.59], [0.97, 2.8, 0.42], [1.63, 3.08, 0.15], [2.23, 3.21, -0.22]]);
  lock(ice, 0.126, [[0.19, 2.31, 0.56], [0.52, 2.56, 0.48], [1.18, 2.47, 0.19], [1.7, 2.72, -0.09], [2.11, 2.78, -0.24]]);
  lock(silver, 0.063, [[-0.19, 2.31, 0.66], [-0.54, 2.49, 0.64], [-0.68, 2.79, 0.5], [-0.5, 3.08, 0.36]]);
  lock(blue, 0.076, [[0.21, 2.22, 0.49], [0.51, 2.33, 0.38], [0.87, 2.24, 0.16], [1.2, 2.32, 0.01]]);

  // Одна кисть поднята, другая развернута ладонью вверх. Пальцы
  // расходятся веером от пясти и загибаются обратно, к лицу.
  for (const s of [-1, 1]) {
    const high = s > 0;
    const ex = s * 0.87, ey = high ? 1.03 : 0.87;
    const wx = s * 1.3, wy = high ? 1.42 : 0.91;
    sweep(body, blue, [
      [s * 0.49, 1.55, 0.34, 0.16], [s * 0.69, 1.32, 0.39, 0.134],
      [ex, ey, 0.5, 0.092], [ex + s * 0.15, ey + (wy - ey) * 0.32, 0.64, 0.144],
      [wx, wy, 0.89, 0.078]
    ], 8);
    part(body, joint, steel, ex, ey, 0.5, 0.126, 0.125, 0.13);
    span(body, spike, ice, 0.089, ex + s * 0.12, ey, 0.61, ex + s * 0.16, ey - 0.28, 0.54);
    sweep(body, silver, [
      [ex - s * 0.05, ey, 0.61, 0], [ex + s * 0.16, ey + (wy - ey) * 0.36, 0.75, 0.076],
      [wx, wy, 0.956, 0.035]
    ], 6);
    const tilt = high ? 0.39 : 1.24;
    const sin = Math.sin(tilt), cos = Math.cos(tilt);
    const hand = (x, y, z, r, d = r) => [wx + s * (cos * x + sin * y), wy + cos * y - sin * x, 0.89 + z, r, d];
    sweep(body, ice, [
      hand(0, -0.08, -0.07, 0.1), hand(0, 0.14, 0.08, 0.15, 0.092),
      hand(0, 0.29, 0.14, 0.194, 0.081), hand(0, 0.36, 0.18, 0)
    ], 8);
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 0.093;
      const len = [0.8, 1.01, 0.96, 0.75][i] * (high ? 1 : 0.9);
      const base = hand(x, 0.26, 0.15, 0.054);
      const knuckle = hand(x * 1.9, len * 0.61, 0.22, 0.046);
      const crook = hand(x * 2.55 - 0.05, len * 0.83, 0.29, 0.035);
      sweep(body, blue, [base, knuckle, crook], 6);
      sweep(body, silver, [crook, hand(x * 2.57 - 0.123, len * 0.93, 0.34, 0.023),
        hand(x * 2.4 - 0.26, len, 0.4, 0)], 5);
    }
    sweep(body, ice, [hand(-0.09, 0.1, 0.08, 0.076), hand(-0.29, 0.24, 0.19, 0.059),
      hand(-0.4, 0.4, 0.34, 0.039), hand(-0.51, 0.43, 0.42, 0)], 6);
    for (let i = -1; i <= 1; i++) {
      const [x, y, z] = hand(0, i * 0.062, i * 0.038, 0);
      part(body, collar, i ? night : steel, x, y, z, 0.145, 0.145, 0.21, 0, 1.13, s * tilt);
    }
    part(body, collar, night, s * 0.735, 1.25, 0.418, 0.159, 0.159, 0.24, 0, 1.82, -s * 0.46);
    chain(body, [wx, wy, 0.87], [wx + s * 0.08, wy - 0.68, 0.98], 0, 7);
  }
  chain(body, [0.74, 1.25, 0.48], [1.34, 1.39, 0.88], 0.59, 15);
  chain(body, [-1.29, 0.94, 0.88], [-0.37, 0.52, 0.21], 0.37, 14);

  // Открытые участки сети по краям силуэта, не перед глазами и нагрудником.
  for (const s of [-1, 1]) {
    const hub = [s * 1.31, s > 0 ? 1.43 : 0.91, 0.86];
    const anchors = [[s * 0.57, 0.03, 0.08], [s * 1.72, -0.59, -0.44],
      [s * 2.69, 0.07, -0.68], [s * 2.61, 1.58, -0.84], [s * 2.37, 2.45, -0.86]];
    for (const a of anchors) span(silk, cord, silver, 0.009, ...hub, ...a);
    for (const t of [0.36, 0.63, 0.95]) {
      let last;
      for (const a of anchors) {
        const p = a.map((v, i) => v * t + hub[i] * (1 - t));
        if (last) {
          const mid = [(last[0] + p[0]) / 2, (last[1] + p[1]) / 2 - 0.09 * t, (last[2] + p[2]) / 2];
          span(silk, cord, ice, 0.007, ...last, ...mid);
          span(silk, cord, ice, 0.007, ...mid, ...p);
        }
        last = p;
      }
    }
  }

  const crystalMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.43,
    metalness: 0.27,
    flatShading: true,
    emissive: 0x031021,
    emissiveIntensity: 0.55
  });
  const silkMat = new THREE.MeshBasicMaterial({ vertexColors: true });
  root.add(new THREE.Mesh(mergeGeometryParts(body), crystalMat), new THREE.Mesh(mergeGeometryParts(silk), silkMat));

  // Лапа: опущенное бедро, высокий коленный шип и длинная серповидная игла.
  // Три пары расходятся по глубине и отличаются длиной и высотой колена.
  const legParts = [];
  sweep(legParts, iron, [
    [0, 0, 0, 0.18], [0.38, -0.34, 0, 0.134], [0.54, -0.32, 0, 0.12],
    [1.02, 0.48, 0, 0.108], [1.23, 0.15, 0, 0.163], [1.67, -0.64, 0, 0.078]
  ], 8);
  sweep(legParts, blue, [
    [0.32, -0.33, 0.056, 0.066], [0.68, 0.09, 0.066, 0.103],
    [0.96, 0.48, 0.049, 0.083], [1.08, 0.79, 0, 0]
  ], 6);
  part(legParts, joint, steel, 0.43, -0.33, 0, 0.154, 0.161, 0.155);
  part(legParts, joint, night, 1.03, 0.44, 0, 0.22, 0.183, 0.191);
  sweep(legParts, ice, [
    [1.29, 0.08, 0.093, 0], [1.089, 0.421, 0.09, 0.145],
    [1.06, 0.73, 0.047, 0.078], [0.94, 1.01, 0, 0]
  ], 6);
  sweep(legParts, steel, [
    [1.03, 0.45, 0.01, 0.13], [1.37, 0.07, 0, 0.194],
    [1.55, -0.26, 0, 0.14], [1.68, -0.65, 0, 0.069]
  ], 7);
  sweep(legParts, ice, [
    [1.18, 0.43, 0.12, 0], [1.38, 0.112, 0.134, 0.096], [1.65, -0.44, 0.089, 0]
  ], 5);
  for (let i = 0; i < 3; i++) {
    const x = 1.27 + i * 0.135, y = 0.26 - i * 0.23;
    span(legParts, spike, i % 2 ? blue : ice, 0.095, x, y, 0.02, x + 0.156, y + 0.34 - i * 0.061, -0.04);
    span(legParts, spike, blue, 0.064, x - 0.114, y - 0.07, 0, x - 0.13, y - 0.37, 0);
  }
  part(legParts, joint, iron, 1.67, -0.62, 0, 0.14, 0.149, 0.136);
  sweep(legParts, steel, [
    [1.67, -0.62, 0, 0.084], [1.73, -0.93, 0, 0.152, 0.095],
    [1.72, -1.23, 0, 0.109, 0.074], [1.61, -1.74, 0, 0]
  ], 7);
  sweep(legParts, silver, [
    [1.7, -0.69, 0.058, 0], [1.786, -0.946, 0.067, 0.073],
    [1.767, -1.21, 0.044, 0.055], [1.61, -1.74, 0, 0]
  ], 5);
  span(legParts, spike, ice, 0.074, 1.68, -0.93, 0, 1.5, -1.18, 0);
  const legGeo = mergeGeometryParts(legParts);
  const shackles = [];
  for (let i = -1; i <= 1; i++) {
    part(shackles, collar, i ? night : steel, 1.66 + i * 0.023, -0.58 - i * 0.068, 0, 0.159, 0.16, 0.22, 0, 1.62, -0.32);
  }
  chain(shackles, [1.56, -0.61, 0.09], [1.46, -1.08, 0.13], 0, 5);
  const frontLegGeo = mergeGeometryParts([...legParts, ...shackles]);
  const spiderLegs = [];
  for (const side of [1, -1]) {
    for (let idx = 0; idx < 3; idx++) {
      const leg = new THREE.Mesh(idx === 0 ? frontLegGeo : legGeo, crystalMat);
      leg.position.set(side * 0.54, -0.18 - idx * 0.085, 0.33 - idx * 0.57);
      leg.scale.set(side * [1.04, 1.18, 1.09][idx], 1 - idx * 0.042, 1);
      leg.rotation.y = side * [-0.92, 0.03, 1.04][idx];
      leg.userData = { side, idx, baseYaw: leg.rotation.y };
      root.add(leg);
      spiderLegs.push(leg);
    }
  }

  // Ядро утоплено в тёмный промежуток между хелицерами.
  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.159, 1),
    new THREE.MeshBasicMaterial({ map: TEXTURES.iceCore })
  );
  core.position.set(0, -0.23, 0.753);
  root.add(core);
  const coreGlowMat = new THREE.MeshBasicMaterial({
    color: 0x65bcd6,
    transparent: true,
    opacity: 0.32,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const coreGlow = new THREE.Mesh(new THREE.SphereGeometry(0.184, 10, 7), coreGlowMat);
  coreGlow.position.copy(core.position);
  root.add(coreGlow);
  const halo = createGlowSprite(TEXTURES.glowIce, 4.4);
  const haloMat = halo.material;
  haloMat.color.setHex(0x32607a);
  halo.position.copy(core.position);
  root.add(halo);

  // Веретёна и нити ледяной паутины вокруг Пряхи
  const shell = new THREE.Group();
  root.add(shell);

  shell.position.y = -0.38;
  const shardMat = new THREE.MeshStandardMaterial({
    color: 0x83bacc, roughness: 0.23, metalness: 0.19,
    flatShading: true, emissive: 0x215073, emissiveIntensity: 0.58
  });
  const shardGeo = new THREE.OctahedronGeometry(0.057).scale(1, 3.4, 1);
  const shards = [];
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * TWO_PI;
    const y = ((i % 5) - 2) * 0.18;
    const dir = new THREE.Vector3(Math.cos(a), y, Math.sin(a)).normalize();
    shards.push({
      dir,
      quat: new THREE.Quaternion().setFromUnitVectors(upVec, dir),
      sx: 0.85,
      sy: 1.15 + (i % 2) * 0.4,
      sz: 0.85,
      baseR: 2.16,
      openR: 2.95,
      ph: i * 0.5
    });
  }
  const shardIM = new THREE.InstancedMesh(shardGeo, shardMat, shards.length);
  shardIM.frustumCulled = false;
  shell.add(shardIM);

  const webPlaneMat = new THREE.MeshBasicMaterial({
    map: TEXTURES.frostWeb,
    color: 0xa9ecff,
    transparent: true,
    opacity: 0.36,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const webBackdrop = new THREE.Mesh(new THREE.CircleGeometry(2.85, 24), webPlaneMat);
  webBackdrop.position.set(0, 0.95, -1.89);
  root.add(webBackdrop);

  const shieldMat = new THREE.MeshBasicMaterial({
    map: TEXTURES.frostWeb,
    color: 0x5590ac,
    transparent: true,
    opacity: 0.18,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const shield = new THREE.Mesh(new THREE.SphereGeometry(2.65, 20, 16).scale(1.12, 1.05, 1.04), shieldMat);
  shield.position.y = 0.78;
  shield.renderOrder = 5;
  root.add(shield);

  // Вращающийся щит — радиальные нити со слегка провисшими дугами у лап.
  const webLines = [];
  const webPoint = (i, r, sag) => {
    const a = TWO_PI * i / 13;
    return [Math.cos(a) * r, -0.55 - r * 0.32 - sag + 0.16 * Math.sin(a * 3), Math.sin(a) * r];
  };
  for (let i = 0; i < 13; i++) {
    webLines.push(...webPoint(i, 0.58, 0), ...webPoint(i, 2.93, 0));
    for (const r of [1.25, 1.95, 2.56]) {
      const mid = webPoint(i + 0.5, r * 0.92, 0.09);
      webLines.push(...webPoint(i, r, 0), ...mid, ...mid, ...webPoint(i + 1, r, 0));
    }
  }
  const webGeo = new THREE.BufferGeometry();
  webGeo.setAttribute('position', new THREE.Float32BufferAttribute(webLines, 3));
  const shieldWireMat = new THREE.LineBasicMaterial({
    color: 0xd8f8ff,
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const shieldWire = new THREE.LineSegments(webGeo, shieldWireMat);
  shieldWire.renderOrder = 6;
  root.add(shieldWire);

  const vulnRings = [];
  const vrMat = new THREE.MeshBasicMaterial({
    color: 0xa8f0ff,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  for (let i = 0; i < 2; i++) {
    const ringMesh = new THREE.Mesh(
      new THREE.TorusGeometry(i ? 2.15 : 1.75, 0.035, 8, 44),
      vrMat
    );
    ringMesh.rotation.set(Math.PI / 2 + i * 0.6, i * 0.8, 0);
    root.add(ringMesh);
    vulnRings.push(ringMesh);
  }

  const swarmMat = new THREE.MeshStandardMaterial({
    color: 0xb8ecff,
    roughness: 0.15,
    metalness: 0.3,
    flatShading: true,
    emissive: 0x38a8ff,
    emissiveIntensity: 0.75
  });
  const swarmCount = 52;
  const swarm = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.14, 0), swarmMat, swarmCount);
  swarm.frustumCulled = false;
  root.add(swarm);

  const swData = [];
  for (let i = 0; i < swarmCount; i++) {
    swData.push({
      a: Math.random() * TWO_PI,
      r: 3.3 + Math.random() * 2.1,
      sp: (0.4 + Math.random() * 0.65) * (Math.random() < 0.2 ? -1 : 1),
      h: 0.6 + Math.random() * 1.6,
      w: 0.6 + Math.random() * 1.4,
      ph: Math.random() * 7,
      s: 0.5 + Math.random() * 0.85
    });
  }

  root.userData = {
    kind: 'b',
    bkind: 'womb',
    towerId: 'ice',
    spiderLegs,
    webBackdrop,
    core,
    coreGlow,
    coreGlowMat,
    halo,
    haloMat,
    shell,
    shardIM,
    shardData: shards,
    shield,
    shieldMat,
    shieldWire,
    shieldWireMat,
    vulnRings,
    vrMat,
    swarm,
    swData,
    crystalMat,
    tintMats: [createTintEntry(crystalMat), createTintEntry(shardMat), createTintEntry(swarmMat)],
    rootScale: 1,
    lodObjs: [swarm, halo]
  };
  return root;
}

/**
 * 2C. ПОЖИРАТЕЛЬ ФАЗ (Башня Пустоты, этаж 8)
 * Многоглазая космическая сороконожка-богомол со звёздным панцирем,
 * четырьмя серповидными лапами-косами и двумя теневыми фантомами за спиной.
 */
 function createVoidDevourerInstance() {
  const root = new THREE.Group();
  const black = new THREE.Color(0x080616);
  const hide = new THREE.Color(0x17122b);
  const chitin = new THREE.Color(0x2c2442);
  const ridge = new THREE.Color(0x47395e);
  const bevel = new THREE.Color(0x72528f);
  const violet = new THREE.Color(0xb773ff);
  const vein = new THREE.Color(0xe180ff);
  const pearl = new THREE.Color(0xffdeff);
  const skin = [], armor = [], lights = [];
  const oval = new THREE.SphereGeometry(1, 8, 5);
  const diamond = new THREE.CylinderGeometry(0, 1, 1, 4);
  const identity = new THREE.Matrix4();
  const part = (list, geo, color, x, y, z, sx, sy, sz, rz = 0) => {
    list.push({ geo, color, matrix: computeTransformMatrix(x, y, z, 0, 0, rz, sx, sy, sz).clone() });
  };

  // Поперечные сечения [x, y, z, полуширина, глубина] следуют изгибу силуэта.
  // Плоский клинок и объёмный панцирь строятся по одной и той же осевой линии.
  const sweep = (list, color, sections, sides = 6) => {
    const count = sections.length;
    const pos = new Float32Array(count * sides * 3);
    const uv = new Float32Array(count * sides * 2);
    const index = new Uint16Array((count - 1) * sides * 6);
    for (let i = 0; i < count; i++) {
      const [x, y, z, w, d = w] = sections[i];
      const a = sections[Math.max(0, i - 1)], b = sections[Math.min(count - 1, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const length = Math.hypot(dx, dy);
      for (let j = 0; j < sides; j++) {
        const angle = j * TWO_PI / sides;
        const offset = Math.cos(angle) * w / length;
        const v = i * sides + j;
        pos[v * 3] = x + dy * offset;
        pos[v * 3 + 1] = y - dx * offset;
        pos[v * 3 + 2] = z + Math.sin(angle) * d;
        uv[v * 2] = j / sides;
        uv[v * 2 + 1] = i / (count - 1);
        if (i === count - 1) continue;
        const next = i * sides + (j + 1) % sides;
        const k = v * 6;
        index[k] = v;
        index[k + 1] = v + sides;
        index[k + 2] = next;
        index[k + 3] = next;
        index[k + 4] = v + sides;
        index[k + 5] = next + sides;
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setIndex(new THREE.BufferAttribute(index, 1));
    geo.computeVertexNormals();
    list.push({ geo, color, matrix: identity });
  };
  const spur = (list, color, x, y, z, r, dx, dy, dz) => {
    sweep(list, color, [
      [x, y, z, r], [x + dx * 0.36, y + dy * 0.56, z + dz * 0.46, r * 0.48],
      [x + dx, y + dy, z + dz, 0]
    ], 5);
  };
  const crystalMat = new THREE.MeshStandardMaterial({
    map: TEXTURES.voidStarSkin, vertexColors: true, flatShading: true,
    roughness: 0.52, metalness: 0.2, emissive: 0x1b0d32, emissiveIntensity: 0.65
  });
  const bladeMat = new THREE.MeshStandardMaterial({
    vertexColors: true, flatShading: true, roughness: 0.55, metalness: 0.18,
    emissive: 0x0d061b, emissiveIntensity: 0.55
  });
  const lightMat = new THREE.MeshBasicMaterial({ vertexColors: true });

  // Высокий горб уходит за опущенную голову; звёздное брюшко подогнуто вперёд.
  const spine = [
    [-0.38, 0.86, 0.65, 0], [-0.35, 1.31, 0.55, 0.55, 0.61],
    [-0.12, 1.63, 0.12, 0.69, 0.76], [0.34, 1.57, -0.28, 0.82, 0.8],
    [0.64, 1.13, -0.49, 0.84, 0.79], [0.73, 0.55, -0.53, 0.64, 0.69],
    [0.64, 0.05, -0.39, 0.54, 0.62], [0.4, -0.5, -0.07, 0.48, 0.57],
    [0.18, -1.03, 0.18, 0.55, 0.58], [0.15, -1.56, 0.28, 0.56, 0.55],
    [0.32, -1.99, 0.21, 0.44, 0.4], [0.58, -2.24, 0.09, 0.23],
    [0.86, -2.19, -0.06, 0]
  ];
  sweep(skin, new THREE.Color(0xcebbef), spine, 12);
  for (let i = 3; i <= 10; i++) {
    const [x, y, z, w, d] = spine[i];
    const dir = i < 6 ? 1 : -1;
    for (const s of [-1, 1]) {
      const r = s * w;
      sweep(armor, i % 2 ? chitin : hide, [
        [x + r * 0.11, y + 0.25, z + d * 0.78, 0],
        [x + r * 0.57, y + 0.12, z + d * 0.62, w * 0.32, d * 0.31],
        [x + r * 0.85, y - 0.06, z + d * 0.24, w * 0.29, d * 0.45],
        [x + r * 1.12, y - 0.32, z - d * 0.24, 0]
      ]);
      spur(armor, chitin, x + r * 0.86, y, z, w * 0.25, r * 0.7, dir * w * 0.59, -w * 0.56);
      sweep(armor, ridge, [
        [x + r * 0.28, y + 0.21, z + d * 0.91, 0],
        [x + r * 0.68, y + 0.09, z + d * 0.85, 0.035],
        [x + r * 1.09, y - 0.25, z, 0]
      ], 4);
    }
    spur(armor, hide, x, y, z - d * 0.75, w * 0.33, 0.24, dir * 0.48, -w);
  }
  // Гребень с разными по длине, загнутыми назад костяными наростами.
  for (const [x, y, z, r, dx, dy] of [
    [-0.67, 1.56, 0.49, 0.19, -0.13, 1.14], [-0.41, 1.76, 0.32, 0.17, 0.07, 0.84],
    [-0.13, 1.92, 0.08, 0.25, 0.39, 1.21], [0.22, 2.01, -0.14, 0.22, 0.5, 0.84],
    [0.56, 1.93, -0.27, 0.24, 0.75, 0.73], [0.93, 1.68, -0.33, 0.22, 0.83, 0.37],
    [1.17, 1.38, -0.42, 0.18, 0.61, 0.18]
  ]) {
    spur(armor, chitin, x, y, z, r, dx, dy, -0.48);
    sweep(armor, bevel, [
      [x - r * 0.54, y - 0.06, z + r * 0.66, 0],
      [x + dx * 0.36 - r * 0.2, y + dy * 0.56, z - 0.14, r * 0.13],
      [x + dx, y + dy, z - 0.48, 0]
    ], 4);
  }
  for (const s of [-1, 1]) {
    sweep(armor, chitin, [
      [-0.42, 1.04, 0.66, 0.26], [-0.38 + s * 0.34, 1.56, 0.55, 0.36, 0.4],
      [-0.31 + s * 0.46, 1.91, 0.28, 0.25], [-0.16 + s * 0.72, 2.33, -0.08, 0]
    ]);
    sweep(lights, vein, [
      [-0.39, 1.12, 1.16, 0.008], [-0.41 + s * 0.21, 1.39, 1.05, 0.019],
      [-0.38 + s * 0.34, 1.54, 0.93, 0.011], [-0.29 + s * 0.36, 1.89, 0.6, 0]
    ], 4);
  }

  // Клиновидная маска: разнесённые скулы, двойной веер глаз и узкий зубчатый зев.
  const hx = -0.48;
  sweep(armor, hide, [
    [hx, -0.19, 1.41, 0], [hx, 0.04, 1.32, 0.28, 0.29],
    [hx, 0.38, 1.21, 0.51, 0.5], [hx, 0.76, 1.06, 0.62, 0.56],
    [hx, 1.12, 0.86, 0.56, 0.56], [hx, 1.58, 0.57, 0.29, 0.35],
    [hx, 1.91, 0.28, 0]
  ], 10);
  sweep(armor, chitin, [
    [hx, 0.08, 1.63, 0], [hx, 0.52, 1.65, 0.12, 0.13],
    [hx, 0.89, 1.54, 0.19, 0.17], [hx, 1.29, 1.21, 0.16, 0.22],
    [hx, 1.82, 0.8, 0]
  ]);
  part(armor, oval, black, hx, -0.005, 1.54, 0.28, 0.19, 0.12);
  for (const s of [-1, 1]) {
    const x = (w) => hx + s * w;
    sweep(armor, chitin, [
      [x(0.13), 0.015, 1.59, 0], [x(0.29), 0.24, 1.55, 0.16, 0.12],
      [x(0.43), 0.57, 1.39, 0.2, 0.2], [x(0.54), 0.92, 1.18, 0.17, 0.19],
      [x(0.78), 1.37, 0.83, 0]
    ]);
    sweep(armor, ridge, [
      [x(0.07), 0.18, 1.66, 0], [x(0.27), 0.51, 1.62, 0.066, 0.055],
      [x(0.41), 0.82, 1.52, 0.058, 0.056], [x(0.68), 1.18, 1.16, 0]
    ], 4);
    spur(armor, chitin, x(0.49), 0.54, 1.12, 0.15, s * 0.39, 0.42, -0.16);
    spur(armor, hide, x(0.39), 0.32, 1.22, 0.12, s * 0.32, 0.13, -0.19);
    sweep(armor, chitin, [
      [x(0.23), 0.17, 1.46, 0.15], [x(0.29), 0, 1.63, 0.094],
      [x(0.24), -0.2, 1.78, 0.056], [x(0.13), -0.34, 1.86, 0]
    ]);
    for (let i = 0; i < 3; i++) {
      spur(armor, i === 2 ? bevel : ridge, x(0.04 + 0.064 * i), 0.028 + i * 0.015,
        1.64, 0.045, -s * 0.032, -0.19 - i * 0.028, 0.09);
    }
    for (const [ex, y, z, r] of [
      [0.46, 0.93, 1.39, 0.091], [0.36, 0.75, 1.54, 0.07],
      [0.235, 0.59, 1.68, 0.055], [0.15, 0.43, 1.71, 0.048],
      [0.41, 0.54, 1.58, 0.058], [0.32, 0.39, 1.64, 0.054],
      [0.23, 0.26, 1.67, 0.044], [0.14, 0.16, 1.67, 0.035]
    ]) {
      part(armor, oval, black, x(ex), y, z, r * 0.97, r * 1.58, r * 0.72, -s * 0.67);
      part(lights, oval, vein, x(ex), y, z + r * 0.45, r * 0.62, r * 1.18, r * 0.54, -s * 0.67);
      part(lights, oval, pearl, x(ex), y + r * 0.17, z + r, r * 0.31, r * 0.56, r * 0.12, -s * 0.67);
    }
  }
  sweep(armor, black, [[hx, 0.56, 1.77, 0], [hx, 0.84, 1.71, 0.14], [hx, 1.16, 1.53, 0]], 4);
  sweep(lights, vein, [[hx, 0.64, 1.8, 0], [hx, 0.84, 1.81, 0.095], [hx, 1.05, 1.67, 0]], 4);
  part(lights, oval, pearl, hx, 0.84, 1.876, 0.061, 0.092, 0.028);
  part(armor, oval, black, hx, 0.84, 1.9, 0.026, 0.069, 0.018);

  // Разлом разбегается от маленького затмения по изгибам брюшка.
  for (const path of [
    [[0.39, -0.51, 0.62, 0.032], [0.19, -0.64, 0.63, 0.019], [0.16, -0.79, 0.69, 0.024],
      [-0.06, -0.99, 0.73, 0.013], [-0.11, -1.27, 0.77, 0]],
    [[0.37, -0.56, 0.65, 0.022], [0.33, -0.83, 0.74, 0.022], [0.45, -1.04, 0.71, 0.008],
      [0.4, -1.33, 0.81, 0.014], [0.25, -1.56, 0.86, 0.018], [0.34, -1.89, 0.71, 0]],
    [[0.42, -0.52, 0.61, 0.025], [0.62, -0.59, 0.52, 0.016], [0.87, -0.78, 0.19, 0]],
    [[0.42, -0.49, 0.6, 0.029], [0.53, -0.26, 0.44, 0.017],
      [0.83, -0.12, 0.29, 0.018], [0.94, 0.22, 0.16, 0]]
  ]) sweep(lights, vein, path, 4);
  root.add(new THREE.Mesh(mergeGeometryParts(skin), crystalMat),
    new THREE.Mesh(mergeGeometryParts(armor), bladeMat),
    new THREE.Mesh(mergeGeometryParts(lights), lightMat));

  // Два яруса серпов и короткие хватательные ногочелюсти. Шарниры — у плеч, не на лезвиях.
  const scytheArms = [];
  const blades = [
    [[1.08, 0.85, 0.04, 0, 0], [1.34, 0.64, 0.12, 0.16, 0.13],
      [1.54, 0.34, 0.22, 0.21, 0.14], [1.74, -0.09, 0.28, 0.17, 0.12],
      [1.86, -0.54, 0.38, 0.12, 0.08], [1.88, -0.99, 0.49, 0.055, 0.044],
      [1.82, -1.41, 0.61, 0, 0]],
    [[1.34, -0.06, 0.23, 0, 0], [1.44, -0.41, 0.32, 0.165, 0.15],
      [1.48, -0.83, 0.41, 0.223, 0.16], [1.46, -1.32, 0.5, 0.195, 0.12],
      [1.37, -1.92, 0.54, 0.14, 0.094], [1.22, -2.55, 0.56, 0.093, 0.059],
      [1.03, -3.06, 0.59, 0.051, 0.027], [0.77, -3.5, 0.63, 0, 0]],
    [[0.04, 0.08, 0, 0, 0], [0.16, -0.08, 0.07, 0.1, 0.1],
      [0.2, -0.31, 0.2, 0.082, 0.067], [0.11, -0.49, 0.34, 0.05, 0.044],
      [-0.1, -0.66, 0.42, 0, 0]]
  ];
  const shoulders = [[0.05, 0.7, 1.04, 0.12], [-0.08, 0.57, 0.42, 0.52], [hx, 0.31, 0.12, 1.41]];
  for (let row = 0; row < blades.length; row++) {
    const pieces = [];
    const blade = blades[row];
    if (row < 2) {
      const upper = row === 0;
      const elbow = upper ? [0.71, -0.14, 0.05] : [0.69, -0.91, 0.22];
      const [ex, ey, ez] = elbow;
      const [wx, wy, wz] = blade[1];
      sweep(pieces, chitin, [
        [0, 0, 0, 0.16], [ex * 0.42, ey * 0.42, ez * 0.42, 0.13],
        [ex, ey, ez, 0.09], [ex * 0.54 + wx * 0.46, (ey + wy) * 0.5, wz, 0.124],
        [wx, wy, wz, 0.085]
      ]);
      part(pieces, oval, hide, ex, ey, ez, 0.16, 0.16, 0.16);
      part(pieces, oval, ridge, 0, 0, 0, 0.22, 0.18, 0.18);
      spur(pieces, hide, ex, ey, ez, 0.092, -0.17, -0.27, -0.03);
      sweep(pieces, bevel, [[0, 0, 0.15, 0], [ex * 0.5, ey * 0.5, ez * 0.5 + 0.11, 0.03],
        [ex, ey, ez + 0.16, 0.012], [wx, wy, wz + 0.08, 0]], 4);
      for (let j = 1; j <= 3; j++) {
        const [x, y, z, w, d] = blade[j];
        spur(pieces, chitin, x + w * 0.56, y, z, 0.091, upper ? 0.07 : 0.14, 0.24, -0.04);
        spur(pieces, hide, x - w * 0.54, y, z, 0.075, -0.07, -0.21, 0.025);
        part(pieces, oval, violet, x, y, z + d, 0.025, 0.045, 0.017, upper ? 0.34 : -0.12);
      }
    } else {
      part(pieces, oval, hide, 0, 0, 0, 0.15, 0.16, 0.14);
      spur(pieces, ridge, 0.16, -0.25, 0.17, 0.044, -0.12, -0.1, 0.05);
    }
    sweep(pieces, chitin, blade, 8);
    // Две фаски сходятся в одном острие. Светлая кромка лежит на внутренней дуге.
    sweep(pieces, ridge, blade.map(([x, y, z, w, d]) => [x + 0.29 * w, y, z + d * 0.81, w * 0.29, d * 0.25]), 4);
    sweep(pieces, violet, blade.map(([x, y, z, w, d]) => [x - 0.66 * w, y, z + d * 0.64, w * 0.15, d * 0.16]), 4);
    sweep(pieces, pearl, blade.slice(3).map(([x, y, z, w, d]) => [x - 0.64 * w, y, z + d * 0.79, w * 0.07]), 4);
    const geo = mergeGeometryParts(pieces);
    const [cx, offset, y, z] = shoulders[row];
    for (const side of [1, -1]) {
      const arm = new THREE.Mesh(geo, bladeMat);
      arm.scale.x = side;
      arm.position.set(cx + side * offset, y, z);
      arm.userData = { side, row };
      root.add(arm);
      scytheArms[row + (side > 0 ? 0 : 3)] = arm;
    }
  }

  // Эхо с рассечёнными пастями: шлейфы тянутся к спине и распадаются на полосы.
  const echo = [];
  const ghost = new THREE.Color(0x231737);
  const ghostRim = new THREE.Color(0x754aa8);
  const streak = new THREE.BoxGeometry(1, 1, 1);
  sweep(echo, ghost, [
    [-0.89, -0.57, -0.23, 0], [-0.53, -0.24, -0.14, 0.19],
    [-0.21, 0.02, 0, 0.33, 0.28], [0.14, 0.06, 0.04, 0.39, 0.32],
    [0.37, 0.01, 0.09, 0.24], [0.5, -0.14, 0.12, 0]
  ], 8);
  sweep(echo, hide, [
    [-0.28, -0.04, 0, 0.16], [-0.14, -0.29, 0.02, 0.1],
    [0.12, -0.43, 0.03, 0.079], [0.31, -0.4, 0.08, 0]
  ]);
  for (let i = 0; i < 4; i++) {
    const y = 0.24 - i * 0.14;
    const length = 0.76 + (i % 2) * 0.28;
    sweep(echo, ghost, [
      [0.07, y, 0, 0.136], [-0.3, y + 0.03, 0, 0.084],
      [-0.57, y + 0.28, -0.06, 0.042], [-length, y + 0.36, -0.19, 0]
    ], 5);
    part(echo, streak, ghostRim, -length, y + 0.32, -0.2, 0.21, 0.021, 0.035);
    part(echo, oval, pearl, 0.04 + i * 0.071, 0.14 - i * 0.067, 0.362 - i * 0.008,
      0.022, 0.054, 0.03, 0.81);
  }
  for (let i = 0; i < 7; i++) {
    part(echo, diamond, bevel, 0.02 + i * 0.055, -0.19 + i * 0.006, 0.206,
      0.036, i % 2 ? 0.16 : 0.23, 0.056, Math.PI - 0.27);
    part(echo, streak, i % 2 ? ghostRim : hide, i % 2 ? 0.37 : -0.46, 0.27 - i * 0.084,
      0.17, 0.22 + (i % 3) * 0.11, 0.028, 0.063);
  }
  const phantomGeo = mergeGeometryParts(echo);
  const phantomMat = new THREE.MeshBasicMaterial({
    vertexColors: true, transparent: true, opacity: 0.84, depthWrite: false
  });
  const phantoms = [];
  for (const side of [-1, 1]) {
    const ph = new THREE.Mesh(phantomGeo, phantomMat);
    ph.scale.x = side;
    ph.position.set(side * 1.99, 2.58, -1.05);
    ph.rotation.y = -side * 0.29;
    ph.userData = { side, baseX: ph.position.x, baseY: ph.position.y, baseZ: ph.position.z };
    root.add(ph);
    phantoms.push(ph);
  }

  const voidFocus = new THREE.Group();
  voidFocus.position.set(0.4, -0.52, 0.61);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.128, 16, 10),
    new THREE.MeshBasicMaterial({ color: 0x070211 }));
  const coreGlowMat = new THREE.MeshBasicMaterial({
    color: 0xef7bff, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false
  });
  const coreGlow = new THREE.Mesh(new THREE.TorusGeometry(0.156, 0.046, 6, 28), coreGlowMat);
  const corona = [];
  part(corona, new THREE.TorusGeometry(0.131, 0.014, 5, 28), pearl, 0, 0, 0, 1, 1, 1);
  for (let i = 0; i < 5; i++) {
    const a = i * TWO_PI / 5;
    spur(corona, vein, Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0, 0.028,
      Math.cos(a + 0.56) * 0.13, Math.sin(a + 0.56) * 0.13, 0);
  }
  voidFocus.add(core, coreGlow, new THREE.Mesh(mergeGeometryParts(corona), lightMat));
  const halo = createGlowSprite(TEXTURES.glowPurple, 5);
  const haloMat = halo.material;
  halo.position.set(0.16, 0.56, -1.29);
  root.add(voidFocus, halo);

  // Вместо сплошной сферы — обрывающиеся дуги барьера и плывущие сколы по краям.
  const shell = new THREE.Group();
  root.add(shell);
  const shards = [];
  const upVec = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < 18; i++) {
    const a = i * TWO_PI / 18;
    const dir = new THREE.Vector3(Math.cos(a), i % 2 ? 0.83 : -0.83, Math.sin(a)).normalize();
    shards.push({
      dir, quat: new THREE.Quaternion().setFromUnitVectors(upVec, dir),
      sx: 0.045, sy: 0.11 + i % 3 * 0.05, sz: 0.036, baseR: 2.87, openR: 3.42, ph: i * 0.6
    });
  }
  const shardIM = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1),
    new THREE.MeshBasicMaterial({ color: 0x8252b3 }), shards.length);
  shardIM.frustumCulled = false;
  shell.add(shardIM);

  const barrier = [], fragments = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const arc = [];
      const zCurve = (i - 1) * 0.55;
      for (let j = 0; j <= 9; j++) {
        const a = -1.05 + i * 0.82 + j * 0.076;
        const zOff = zCurve * Math.cos(a);
        arc.push([side * Math.cos(a) * 2.98, 0.90 + Math.sin(a) * 2.35, zOff,
          0.063 * Math.sin(j * Math.PI / 9)]);
      }
      sweep(barrier, violet, arc, 4);
    }
  }
  for (let i = 0; i < 24; i++) {
    const a = i * TWO_PI / 24;
    part(fragments, streak, violet, 3.12 * Math.cos(a), 0.90 + 2.05 * Math.sin(3 * a),
      3.12 * Math.sin(a), 0.23 + i % 4 * 0.095, 0.024, 0.046);
  }
  const shieldMat = new THREE.MeshBasicMaterial({
    vertexColors: true, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false
  });
  const shield = new THREE.Mesh(mergeGeometryParts(barrier), shieldMat);
  shield.renderOrder = 5;
  const shieldWireMat = shieldMat.clone();
  const shieldWire = new THREE.Mesh(mergeGeometryParts(fragments), shieldWireMat);
  shieldWire.renderOrder = 6;
  root.add(shield, shieldWire);

  const vulnRings = [];
  const vrMat = new THREE.MeshBasicMaterial({
    color: 0xe8a8ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false
  });
  for (let i = 0; i < 2; i++) {
    const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(i ? 2.15 : 1.75, 0.03, 6, 44), vrMat);
    ringMesh.rotation.set(Math.PI / 2 + i * 0.6, i * 0.8, 0);
    root.add(ringMesh);
    vulnRings.push(ringMesh);
  }

  const swarmMat = new THREE.MeshStandardMaterial({
    color: 0x653997, roughness: 0.39, metalness: 0.2, flatShading: true,
    emissive: 0x461880, emissiveIntensity: 0.55
  });
  const swarmCount = 36;
  const swarm = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.073, 0), swarmMat, swarmCount);
  swarm.frustumCulled = false;
  root.add(swarm);
  const swData = [];
  for (let i = 0; i < swarmCount; i++) {
    swData.push({
      a: Math.random() * TWO_PI,
      r: 3.4 + Math.random() * 2.2,
      sp: (0.4 + Math.random() * 0.65) * (Math.random() < 0.2 ? -1 : 1),
      h: 0.6 + Math.random() * 1.6,
      w: 0.6 + Math.random() * 1.4,
      ph: Math.random() * 7,
      s: 0.5 + Math.random() * 0.9
    });
  }

  root.userData = {
    kind: 'b',
    bkind: 'womb',
    towerId: 'void',
    voidFocus,
    scytheArms,
    phantoms,
    core,
    coreGlow,
    coreGlowMat,
    halo,
    haloMat,
    shell,
    shardIM,
    shardData: shards,
    shield,
    shieldMat,
    shieldWire,
    shieldWireMat,
    vulnRings,
    vrMat,
    swarm,
    swData,
    crystalMat,
    tintMats: [createTintEntry(crystalMat), createTintEntry(bladeMat), createTintEntry(swarmMat)],
    rootScale: 1,
    lodObjs: [swarm, halo].concat(phantoms)
  };
  return root;
}

/* ==========================================================================
   СЛОТ 3 ('koloss', Этаж 12 — Финальные боссы):
   - ash: Лавовый Колосс
   - ice: Первозданный Буран
   - void: Вестник Коллапса
   ========================================================================== */

function createKolossInstance(towerId = 'ash') {
  if (towerId === 'ice') return createIceBlizzardInstance();
  if (towerId === 'void') return createVoidHeraldInstance();
  return createAshKolossInstance();
}

/**
 * 3A. ЛАВОВЫЙ КОЛОСС (Пепельная башня, этаж 12)
 */
function createAshKolossInstance() {
  const parts = {
    torso: [], skirt: [], crust: [], mantle: [], heart: [], smoke: [],
    head: [], crown: [], eyes: [], jaw: [], mouth: [],
    upper: [], shoulder: [], fore: [], bracer: [], hand: [], claws: [], roots: [], streams: []
  };
  const coal = new THREE.Color(0x211c25);
  const basalt = new THREE.Color(0x39333c);
  const slate = new THREE.Color(0x5a5259);
  const scoria = new THREE.Color(0x743b30);
  const rust = new THREE.Color(0xa14b29);
  const ember = new THREE.Color(0xff5306);
  const orange = new THREE.Color(0xff8412);
  const amber = new THREE.Color(0xffc432);
  const whiteHot = new THREE.Color(0xfff8bd);
  const rock = new THREE.SphereGeometry(1, 9, 6);
  const fleck = new THREE.SphereGeometry(1, 5, 3);
  const identity = new THREE.Matrix4();

  function add(batch, geo, color, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) {
    batch.push({
      geo, color,
      matrix: computeTransformMatrix(x, y, z, rx, ry, rz, sx, sy, sz, new THREE.Matrix4())
    });
  }

  // Продольные сечения [x, y, z, полуширина, глубина] поворачиваются по
  // касательной. Так гребни, жилы и когти сужаются непрерывно, без шарниров.
  function sweep(batch, color, path, sides = 8) {
    const vertices = [], uv = [], indices = [];
    const stride = sides + 1;
    for (let i = 0; i < path.length; i++) {
      const [x, y, z, w, d = w] = path[i];
      const prev = path[Math.max(0, i - 1)];
      const next = path[Math.min(path.length - 1, i + 1)];
      const dx = next[0] - prev[0], dy = next[1] - prev[1], dz = next[2] - prev[2];
      const planar = Math.hypot(dx, dy);
      const len = Math.hypot(planar, dz);
      const ux = dy / planar, uy = -dx / planar;
      const vx = uy * dz / len, vy = -ux * dz / len, vz = planar / len;
      for (let j = 0; j <= sides; j++) {
        const a = j * TWO_PI / sides;
        const u = Math.cos(a) * w, v = Math.sin(a) * d;
        vertices.push(x + ux * u + vx * v, y + uy * u + vy * v, z + vz * v);
        uv.push(j / sides, i / (path.length - 1));
        const k = i * stride + j;
        if (i && j) {
          indices.push(k - stride - 1, k - 1, k - stride, k - stride, k - 1, k);
        }
        if (j > 1 && j < sides) {
          if (i === 0) indices.push(0, j - 1, j);
          if (i === path.length - 1) indices.push(k - j, k, k - 1);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    batch.push({ geo, color, matrix: identity });
  }

  // Три вложенные струи: золотая сердцевина тянется до острия, а по
  // внешнему краю и на обороте остаётся оранжевая корка расплава.
  function flame(batch, path) {
    sweep(batch, ember, path);
    sweep(batch, amber, path.map(([x, y, z, r]) => [x, y, z + r * 0.48, r * 0.76]), 8);
    sweep(batch, whiteHot, path.map(([x, y, z, r]) => [x, y, z + r * 1.09, r * 0.25]), 6);
  }

  // Колонна растекается у пола, закручивается в узкую талию. Рельеф
  // поверхности, потоки и выступы лавы вращаются как единая масса.
  const profile = [
    [0, 2.76], [0.102, 2.66], [0.18, 2.21], [0.304, 1.887], [0.54, 1.596],
    [0.842, 1.381], [1.174, 1.238], [1.56, 1.08], [1.95, 0.923],
    [2.34, 0.846], [2.71, 0.831], [KOLOSS_COLUMN_HEIGHT, 0.807]
  ];
  const segments = 48;
  const colGeo = new THREE.CylinderGeometry(1, 1, 1, segments, profile.length - 1, true);
  const colPos = colGeo.attributes.position;
  function flowPoint(row, a, offset, radius) {
    const [y, r] = profile[row];
    const angle = a + y * 0.457 + Math.sin(y * 3.27 + a * 2) * 0.131;
    const wave = 0.089 * Math.sin(a * 7) + 0.054 * Math.cos(a * 11 + y * 2.3);
    const distance = r * (1 + wave) + offset;
    return [distance * Math.sin(angle), y, distance * Math.cos(angle), radius];
  }
  for (let i = 0; i < profile.length; i++) {
    for (let j = 0; j <= segments; j++) {
      const [x, y, z] = flowPoint(i, j * TWO_PI / segments, 0, 0);
      colPos.setXYZ((profile.length - i - 1) * (segments + 1) + j, x, y, z);
    }
  }
  colGeo.computeVertexNormals();
  for (let i = 0; i < 14; i++) {
    const a = i * TWO_PI / 14;
    const line = [];
    for (let k = 1; k <= 7 + i % 5; k++) {
      const w = (i % 2 ? 0.096 : 0.156) * (0.79 + 0.33 * Math.sin(k * 1.4 + i));
      line.push(flowPoint(k, a, 0, k === 7 + i % 5 ? 0.006 : w));
    }
    sweep(parts.streams, i % 3 ? orange : amber, line, 6);
    const h = 3 + i % 4;
    sweep(parts.roots, i % 3 ? scoria : basalt, [
      flowPoint(h, a + 0.239, 0.006, 0.015), flowPoint(h + 1, a + 0.232, 0.023, 0.141),
      flowPoint(h + 2, a + 0.218, 0.03, 0.127), flowPoint(h + 3, a + 0.212, 0, 0.012)
    ], 6);
    if (i % 2) {
      const [x, y, z] = flowPoint(3, a, 0.061, 0);
      sweep(parts.streams, amber, [[x, y - 0.146, z, 0.197], [x * 1.064, y + 0.119, z * 1.06, 0.12],
        [x * 1.087, y + 0.31, z * 1.087, 0.065],
        [x * 1.05, y + 0.483 + Math.sin(i) * 0.15, z * 1.05, 0.004]], 6);
    }
  }

  sweep(parts.skirt, null, [[0, -1.02, 0, 0.79, 0.74], [0, -0.5, 0, 0.87, 0.81],
    [0, -0.092, 0, 0.846, 0.795], [0, 0.372, 0, 0.817, 0.746]], 16);
  sweep(parts.torso, null, [[0, -0.547, 0, 0.74, 0.71], [0, -0.147, 0, 0.795, 0.766],
    [0, 0.249, 0, 0.974, 0.824], [0, 0.593, 0, 1.213, 0.879], [0, 1.021, 0, 1.494, 0.958],
    [0, 1.428, -0.037, 1.687, 0.976], [0, 1.692, -0.019, 1.459, 0.837],
    [0, 1.963, 0.094, 0.893, 0.653], [0, 2.266, 0.186, 0.504, 0.486]], 16);

  // Сеть ветвится непосредственно от раскалённого сердца в грудные мышцы.
  add(parts.heart, rock, orange, 0, 1.017, 0.936, 0.431, 0.422, 0.203);
  add(parts.heart, rock, amber, 0, 1.017, 1.053, 0.307, 0.307, 0.187);
  add(parts.heart, rock, whiteHot, 0, 1.017, 1.176, 0.17, 0.198, 0.103);
  sweep(parts.heart, whiteHot, [[0.031, 0.511, 1.016, 0.006], [-0.02, 0.808, 1.126, 0.07],
    [0, 1.023, 1.181, 0.133], [0.036, 1.235, 1.067, 0.061], [-0.047, 1.655, 0.896, 0.006]]);
  for (const s of [-1, 1]) {
    sweep(parts.crust, scoria, [[s * 0.131, 1.083, 1.01, 0.016], [s * 0.419, 1.261, 0.93, 0.197, 0.206],
      [s * 0.88, 1.34, 0.724, 0.259, 0.297], [s * 1.278, 1.264, 0.514, 0.171, 0.253],
      [s * 1.51, 1.164, 0.359, 0.022]]);
    sweep(parts.crust, rust, [[s * 0.14, 0.959, 1.062, 0.021], [s * 0.526, 0.879, 0.955, 0.162, 0.181],
      [s * 0.912, 0.962, 0.71, 0.213, 0.257], [s * 1.344, 1.156, 0.454, 0.028]]);
    sweep(parts.heart, amber, [[s * 0.059, 1.038, 1.136, 0.122], [s * 0.378, 1.062, 1.097, 0.056],
      [s * 0.819, 1.106, 0.933, 0.039], [s * 1.341, 1.219, 0.619, 0.009]]);
    sweep(parts.heart, whiteHot, [[s * 0.04, 1.029, 1.181, 0.09],
      [s * 0.328, 1.064, 1.123, 0.035], [s * 0.684, 1.11, 0.997, 0.003]]);
    sweep(parts.heart, amber, [[s * 0.091, 1.129, 1.066, 0.069], [s * 0.337, 1.494, 0.925, 0.073],
      [s * 0.774, 1.698, 0.722, 0.041], [s * 1.292, 1.717, 0.51, 0.007]]);
    sweep(parts.crust, basalt, [[s * 0.281, 1.535, 0.864, 0.018], [s * 0.6, 1.779, 0.666, 0.144],
      [s * 0.962, 1.85, 0.426, 0.162], [s * 1.383, 1.776, 0.196, 0.017]]);
    for (let i = 0; i < 3; i++) {
      const y = 0.574 - i * 0.266;
      const x = 0.956 - i * 0.117;
      sweep(parts.crust, i ? scoria : basalt, [[s * (x - 0.474), y - 0.01, 0.759, 0.014],
        [s * (x - 0.172), y + 0.021, 0.694, 0.107, 0.153], [s * x, y + 0.145, 0.53, 0.132, 0.189],
        [s * (x + 0.279), y + 0.428, 0.214, 0.017]]);
      const h = 0.451 - i * 0.274;
      const z = 0.861 - i * 0.046;
      sweep(parts.crust, i === 1 ? scoria : rust, [[s * 0.043, h + 0.113, z, 0.027],
        [s * 0.161, h, z, 0.147, 0.13], [s * (0.348 - i * 0.042), h - 0.017, z - 0.032, 0.127, 0.131],
        [s * (0.523 - i * 0.068), h + 0.039, z - 0.096, 0.024]]);
      sweep(parts.crust, basalt, [[s * 0.101, y - 0.144, -0.78, 0.018],
        [s * 0.496, y + 0.122, -0.744, 0.17], [s * x, y + 0.483, -0.606, 0.213],
        [s * (x + 0.37), y + 0.71, -0.306, 0.026]]);
    }
    sweep(parts.mantle, basalt, [[s * 0.179, -1.366, 0.957, 0.021], [s * 0.586, -0.827, 0.733, 0.141],
      [s * 0.929, -0.442, 0.35, 0.183], [s * 1.061, -0.094, 0.073, 0.025]]);
    sweep(parts.mantle, scoria, [[s * 0.082, -1.08, 0.911, 0.016], [s * 0.454, -0.64, 0.805, 0.106],
      [s * 0.665, -0.269, 0.554, 0.137], [s * 0.841, 0.125, 0.414, 0.025]]);
    sweep(parts.heart, amber, [[s * 0.159, -0.948, 0.976, 0.013], [s * 0.433, -0.556, 0.909, 0.063],
      [s * 0.664, -0.185, 0.711, 0.046], [s * 0.85, 0.249, 0.492, 0.013]]);
  }

  // Косые вулканические пики: скошенные жерла и лава в продольных трещинах.
  const soot = new THREE.Color(0x382d31);
  const ash = new THREE.Color(0x695c59);
  const ventsOnBack = [[1.46, 3.49, -0.45], [-1.427, 3.21, -0.391], [0, 2.932, -0.97]];
  for (const [x, y, z] of ventsOnBack) {
    const s = Math.sign(x);
    const foot = s * 0.779;
    sweep(parts.crust, coal, [[foot, 1.296, -0.26, 0.555], [foot, 1.87, z * 0.943, 0.563],
      [x * 0.804, y - 0.827, z, 0.339], [x * 0.939, y - 0.288, z, 0.208], [x, y, z, 0.122]], 9);
    for (let i = -1; i <= 1; i++) {
      sweep(parts.crust, i ? basalt : slate, [[foot + i * 0.337, 1.615, z + 0.222, 0.248],
        [x * 0.788 + i * 0.252, y - 0.844, z + 0.194, 0.115],
        [x * 0.924 + i * 0.126, y - 0.382, z + 0.163, 0.078],
        [x + i * 0.091, y + (i === s ? 0.13 : 0.018), z + 0.064, 0.012]], 6);
    }
    sweep(parts.heart, ember, [[foot + s * 0.098, 1.595, z + 0.467, 0.14],
      [x * 0.792 + s * 0.133, y - 0.85, z + 0.342, 0.053],
      [x * 0.929 + s * 0.076, y - 0.39, z + 0.218, 0.027], [x, y, z + 0.11, 0.026]], 6);
    add(parts.heart, rock, orange, x, y, z, 0.139, 0.066, 0.138, -0.32, 0, -s * 0.28);
    sweep(parts.heart, amber, [[x, y - 0.029, z, 0.073], [x + 0.063, y + 0.122, z, 0.042],
      [x - 0.026, y + 0.286, z - 0.083, 0.005]], 6);
    for (let i = 0; i < 7; i++) {
      const r = 0.062 + i * 0.041;
      const dx = i * 0.079 + Math.sin(i * 2.29 + s) * r * 0.619;
      add(parts.smoke, fleck, i < 4 ? soot : ash, x + dx, y - 3.1 + 0.172 * i + 0.149,
        z - 0.104 - i * 0.103, r * 1.24, r * 1.159, r, i, s);
      add(parts.heart, fleck, i % 2 ? amber : ember, x + dx + Math.cos(i * 4.89) * 0.221,
        y + 0.088 + i * 0.118, z + Math.sin(i * 1.741) * 0.231, 0.016, 0.053, 0.017, -0.312, 0, -0.417);
    }
  }
  for (const s of [-1, 1]) {
    sweep(parts.crust, basalt, [[s * 1.168, 1.37, -0.268, 0.399],
      [s * 1.544, 1.945, -0.353, 0.288], [s * 1.853, 2.38, -0.475, 0.143],
      [s * 2.099, s > 0 ? 2.937 : 2.632, -0.518, 0.012]]);
    sweep(parts.heart, ember, [[s * 1.14, 1.211, -0.799, 0.092],
      [s * 1.528, 1.987, -0.648, 0.052], [s * 1.92, 2.449, -0.547, 0.005]]);
  }

  // Клиновидная маска: скулы и пряди камня сходятся к носу, уходя за затылок.
  sweep(parts.head, coal, [[0, -0.154, 0.49, 0.256, 0.417], [0, 0.037, 0.415, 0.43, 0.548],
    [0, 0.327, 0.336, 0.525, 0.513], [0, 0.538, 0.219, 0.401, 0.454], [0, 0.669, 0.121, 0.205, 0.246]]);
  sweep(parts.head, slate, [[0, -0.15, 1.071, 0.017], [0, 0.081, 0.992, 0.111, 0.118],
    [0, 0.387, 0.819, 0.189, 0.141], [0, 0.607, 0.51, 0.161], [0, 0.78, 0.074, 0.022]], 6);
  for (const s of [-1, 1]) {
    sweep(parts.head, basalt, [[s * 0.027, 0.087, 0.997, 0.021], [s * 0.208, 0.265, 0.899, 0.145, 0.154],
      [s * 0.366, 0.441, 0.716, 0.143, 0.147], [s * 0.428, 0.544, 0.419, 0.122],
      [s * 0.373, 0.698, 0.043, 0.013]], 7);
    sweep(parts.head, slate, [[s * 0.144, 0.207, 1.021, 0.023],
      [s * 0.247, 0.451, 0.799, 0.116], [s * 0.272, 0.672, 0.381, 0.094],
      [s * 0.182, 0.773, -0.006, 0.011]], 6);
    sweep(parts.head, basalt, [[s * 0.231, -0.083, 0.951, 0.016], [s * 0.336, 0.013, 0.808, 0.112],
      [s * 0.452, 0.18, 0.586, 0.144], [s * 0.573, 0.44, 0.217, 0.009]], 6);
    sweep(parts.crown, ember, [[s * 0.061, 0.018, 1.007, 0.011], [s * 0.232, 0.095, 0.935, 0.083],
      [s * 0.395, 0.235, 0.781, 0.041], [s * 0.552, 0.366, 0.521, 0.004]]);
    sweep(parts.eyes, null, [[s * 0.095, 0.023, 1.037, 0.008], [s * 0.231, 0.098, 1.003, 0.057],
      [s * 0.345, 0.187, 0.907, 0.017], [s * 0.404, 0.251, 0.813, 0.003]]);
    sweep(parts.jaw, basalt, [[s * 0.036, -0.369, 0.815, 0.031],
      [s * 0.161, -0.226, 0.783, 0.117], [s * 0.314, -0.087, 0.659, 0.124],
      [s * 0.417, 0.143, 0.253, 0.084]]);
    sweep(parts.mouth, amber, [[0, 0.013, 0.876, 0.091], [s * 0.077, -0.044, 0.873, 0.05],
      [s * 0.149, 0.035, 0.849, 0.057], [s * 0.222, 0.031, 0.804, 0.043],
      [s * 0.282, 0.129, 0.761, 0.045], [s * 0.406, 0.156, 0.523, 0.004]], 6);
    for (let i = 0; i < 3; i++) {
      const x = s * (0.056 + i * 0.097);
      const z = 0.908 - 0.031 * i * i;
      sweep(parts.jaw, i ? basalt : slate, [[x, -0.249 + i * 0.067, z - 0.117, 0.078],
        [x, -0.129 + i * 0.046, z, 0.058], [x, -0.048 + i * 0.046, z + 0.012, 0.006]], 5);
    }
  }
  sweep(parts.jaw, coal, [[0, -0.448, 0.811, 0.037], [0, -0.276, 0.713, 0.233, 0.159],
    [0, -0.086, 0.591, 0.327, 0.288], [0, 0.097, 0.277, 0.239, 0.213]]);
  add(parts.mouth, rock, ember, 0, 0.073, 0.574, 0.333, 0.217, 0.309);

  // Один слепок обеих рук. Локоть вынесен наружу, кисть развёрнута к телу.
  add(parts.shoulder, rock, orange, 0.045, 0.011, 0, 0.651, 0.575, 0.625);
  sweep(parts.shoulder, ember, [[-0.149, 0.206, 0, 0.454], [0.103, -0.343, 0, 0.462],
    [0.279, -0.709, 0, 0.394], [0.388, -1.191, 0.016, 0.319]]);
  sweep(parts.upper, scoria, [[-0.26, -0.165, 0.267, 0.029], [-0.113, -0.549, 0.316, 0.178, 0.233],
    [0.117, -0.817, 0.304, 0.199, 0.188], [0.325, -1.117, 0.222, 0.036]]);
  sweep(parts.upper, basalt, [[0.274, -0.075, -0.155, 0.229], [0.51, -0.478, -0.141, 0.214],
    [0.613, -0.914, -0.058, 0.155], [0.482, -1.217, -0.062, 0.015]]);
  sweep(parts.shoulder, amber, [[-0.117, -0.014, 0.593, 0.052], [0.25, -0.421, 0.469, 0.057],
    [0.388, -0.731, 0.401, 0.038], [0.415, -1.221, 0.264, 0.01]]);
  for (let i = 0; i < 3; i++) {
    const h = 0.429 - i * 0.238;
    sweep(parts.upper, i === 1 ? slate : basalt, [[-0.543, h + 0.021, 0.286, 0.042],
      [-0.275, h + 0.091, 0.433, 0.183, 0.181], [0.031, h, 0.512, 0.172, 0.188],
      [0.357, h - 0.244, 0.449, 0.018]]);
  }
  sweep(parts.upper, coal, [[0.554, -0.422, 0.283, 0.06], [0.516, -0.061, 0.227, 0.252],
    [0.416, 0.34, 0.151, 0.289], [0.45, 0.68, 0.057, 0.12], [0.547, 0.968, 0.046, 0.007]]);
  sweep(parts.upper, basalt, [[0.487, -0.418, -0.106, 0.114], [0.606, 0.057, -0.132, 0.197],
    [0.834, 0.567, -0.278, 0.012]]);
  add(parts.shoulder, rock, amber, 0.111, 0.553, -0.077, 0.226, 0.089, 0.243);
  sweep(parts.bracer, orange, [[0, 0.196, 0, 0.295], [0.044, -0.237, 0, 0.435],
    [0.065, -0.49, 0.049, 0.449], [-0.027, -0.926, 0.089, 0.321], [-0.091, -1.276, 0.151, 0.271]]);
  for (let i = 0; i < 3; i++) {
    const x = -0.221 + 0.286 * i;
    const z = i === 1 ? 0.398 : 0.271;
    sweep(parts.fore, i === 0 ? scoria : basalt, [[x - 0.124, -1.206 + 0.109 * i, z, 0.012],
      [x - 0.058, -0.788, z + 0.061, 0.112, 0.142], [x + 0.038, -0.391, z, 0.153, 0.139],
      [x + 0.081, -0.091, z - 0.083, 0.11], [x + 0.191, 0.171 + i * 0.182, z - 0.131, 0.009]], 7);
  }
  sweep(parts.fore, coal, [[0.089, -1.114, -0.063, 0.172], [0.35, -0.606, -0.076, 0.239],
    [0.494, -0.129, -0.135, 0.168], [0.717, 0.443, -0.204, 0.006]]);
  sweep(parts.bracer, amber, [[-0.131, -1.317, 0.368, 0.103], [-0.076, -0.975, 0.421, 0.064],
    [0.127, -0.527, 0.479, 0.048], [0.229, -0.238, 0.459, 0.011]]);

  // Серповидные пальцы вытекают из ладони. Разные длины и глубины
  // оставляют просветы между остриями и при замахе, и в профиль.
  sweep(parts.claws, orange, [[0.017, 0.346, -0.038, 0.238], [0.012, 0.057, 0.012, 0.316],
    [0.048, -0.243, 0.055, 0.486, 0.326], [0.173, -0.42, 0.1, 0.338, 0.25]]);
  flame(parts.claws, [[0.089, 0.082, 0.034, 0.232], [-0.214, -0.097, 0.124, 0.228],
    [-0.475, -0.253, 0.162, 0.183], [-0.606, -0.456, 0.195, 0.122],
    [-0.626, -0.641, 0.218, 0.071], [-0.569, -0.813, 0.234, 0.006]]);
  for (let i = 0; i < 3; i++) {
    const x = 0.003 + i * 0.212;
    const z = 0.303 - i * 0.205;
    const y = -0.804 - i * 0.154;
    flame(parts.claws, [[x * 0.454, 0.11, z * 0.46, 0.139], [x, -0.232, z, 0.184],
      [x + 0.145, -0.49, z + 0.022, 0.162], [x + 0.15, y + 0.122, z, 0.127],
      [x + 0.04, y - 0.104, z - 0.022, 0.094], [x - 0.145, y - 0.247, z - 0.014, 0.058],
      [x - 0.332, y - 0.324, z + 0.012, 0.005]]);
    sweep(parts.hand, i ? scoria : rust, [[x - 0.156, 0.189, z + 0.047, 0.013],
      [x - 0.066, -0.07, z + 0.106, 0.053], [x + 0.032, -0.293, z + 0.152, 0.021],
      [x + 0.166, -0.504, z + 0.078, 0.005]], 5);
  }
  flame(parts.claws, [[0.263, -0.438, -0.101, 0.186], [0.398, -0.15, -0.061, 0.169],
    [0.475, 0.134, -0.017, 0.089], [0.435, 0.381, -0.017, 0.06],
    [0.567, 0.642, -0.05, 0.005]]);
  const merged = {};
  for (const key in parts) merged[key] = mergeGeometryParts(parts[key]);

  const root = new THREE.Group();
  const lavaMat = new THREE.MeshStandardMaterial({
    color: 0xffb43c,
    roughness: 0.49,
    metalness: 0.04,
    flatShading: true,
    map: TEXTURES.kolBody,
    emissive: 0xffaa22,
    emissiveIntensity: 1.2,
    emissiveMap: TEXTURES.kolBody
  });
  const crustMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.71,
    metalness: 0.19,
    flatShading: true,
    emissive: 0x461307,
    emissiveIntensity: 0.42
  });
  const columnMat = new THREE.MeshStandardMaterial({
    color: 0xff8c20,
    roughness: 0.4,
    metalness: 0.05,
    flatShading: true,
    map: TEXTURES.kolCol,
    emissive: 0xff9614,
    emissiveIntensity: 1.3,
    emissiveMap: TEXTURES.kolCol,
    side: THREE.DoubleSide
  });
  const hotMat = new THREE.MeshBasicMaterial({ vertexColors: true });
  const eyeMat = new THREE.MeshBasicMaterial({ map: TEXTURES.kolEye });
  const haloMat = new THREE.SpriteMaterial({
    map: TEXTURES.glowWarm,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    transparent: true,
    opacity: 0.92
  });
  const incMat = new THREE.MeshStandardMaterial({
    color: 0x2b1b18,
    roughness: 0.9,
    flatShading: true,
    emissive: 0xff2a00,
    emissiveIntensity: 0.4
  });

  const column = new THREE.Mesh(colGeo, columnMat);
  column.add(new THREE.Mesh(merged.roots, crustMat), new THREE.Mesh(merged.streams, hotMat));
  root.add(column);

  const hips = new THREE.Group();
  hips.position.y = KOLOSS_COLUMN_HEIGHT;
  root.add(hips);
  hips.add(new THREE.Mesh(merged.skirt, lavaMat), new THREE.Mesh(merged.mantle, crustMat));

  const torso = new THREE.Group();
  hips.add(torso);
  torso.add(new THREE.Mesh(merged.torso, lavaMat), new THREE.Mesh(merged.crust, crustMat),
    new THREE.Mesh(merged.heart, hotMat));
  const smoke = new THREE.Mesh(merged.smoke, new THREE.MeshLambertMaterial({
    vertexColors: true, transparent: true, opacity: 0.54, depthWrite: false
  }));
  smoke.position.y = 3.1;
  torso.add(smoke);

  const incIM = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1), incMat, 16);
  incIM.frustumCulled = false;
  torso.add(incIM);

  const incData = [];
  for (let i = 0; i < 16; i++) {
    const host = KOLOSS_INCLUSION_HOSTS[i % KOLOSS_INCLUSION_HOSTS.length];
    const item = {
      hx: host.x,
      hy: host.y,
      hz: host.z,
      hr: host.r,
      dx: Math.random() - 0.5,
      dy: Math.random() - 0.5,
      dz: Math.random() - 0.5,
      rx: Math.random() * 3,
      ry: Math.random() * 3,
      rz: Math.random() * 3,
      base: 0.061 + Math.random() * 0.079,
      life: Math.random() * 7,
      max: 6 + Math.random() * 6
    };
    const len = Math.sqrt(item.dx * item.dx + item.dy * item.dy + item.dz * item.dz) || 1;
    item.dx /= len;
    item.dy /= len;
    item.dz /= len;
    incData.push(item);
  }

  const head = new THREE.Group();
  head.position.set(0, 2.123, 0.231);
  torso.add(head);
  head.add(new THREE.Mesh(merged.head, crustMat), new THREE.Mesh(merged.crown, hotMat),
    new THREE.Mesh(merged.eyes, eyeMat));

  const eyeHalos = [];
  for (const side of [-1, 1]) {
    const halo = new THREE.Sprite(haloMat);
    halo.position.set(side * 0.229, 0.098, 1.055);
    halo.scale.setScalar(1.0);
    head.add(halo);
    eyeHalos.push(halo);
  }

  const jaw = new THREE.Group();
  jaw.position.set(0, -0.162, 0.132);
  head.add(jaw);
  jaw.add(new THREE.Mesh(merged.jaw, crustMat));

  const mouth = new THREE.Mesh(merged.mouth, hotMat);
  jaw.add(mouth);

  function makeArm(side) {
    const upperGroup = new THREE.Group();
    upperGroup.position.set(side * 1.488, 1.464, 0);
    torso.add(upperGroup);
    upperGroup.scale.x = side;
    upperGroup.add(new THREE.Mesh(merged.upper, crustMat), new THREE.Mesh(merged.shoulder, hotMat));

    const elbow = new THREE.Group();
    elbow.position.set(0.388, -1.175, 0.016);
    upperGroup.add(elbow);
    elbow.add(new THREE.Mesh(merged.fore, crustMat), new THREE.Mesh(merged.bracer, hotMat));

    const hand = new THREE.Group();
    hand.position.set(-0.091, -1.242, 0.151);
    elbow.add(hand);
    hand.add(new THREE.Mesh(merged.hand, crustMat), new THREE.Mesh(merged.claws, hotMat));
    return { g: upperGroup, elbow, hand };
  }

  const armR = makeArm(1);
  const armL = makeArm(-1);

  const crackMats = [];
  function addCrackDecal(w, h, x, y, z, parent) {
    const mat = new THREE.MeshBasicMaterial({
      map: TEXTURES.kolCrack,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      opacity: 0
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(x, y, z);
    mesh.renderOrder = 5;
    parent.add(mesh);
    crackMats.push(mat);
    return mesh;
  }

  addCrackDecal(1.59, 1.19, 0, 1.014, 1.213, torso);
  addCrackDecal(0.97, 0.81, 0, 0.227, 0.983, torso);
  addCrackDecal(0.773, 0.946, 0.043, -0.499, 0.528, armR.elbow);
  addCrackDecal(0.757, 0.908, 0.184, -0.554, 0.529, armL.g);
  addCrackDecal(1.16, 1.477, 0, 1.326, 1.202, column).rotation.x = -0.423;

  const weakSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: TEXTURES.glowWarm,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      opacity: 0
    })
  );
  weakSprite.position.set(0, 0.98, 1.51);
  weakSprite.scale.setScalar(2.6);
  torso.add(weakSprite);

  const vents = [];
  function addVent(parentObj, x, y, z) {
    const flare = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: TEXTURES.glowWarm,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        opacity: 0
      })
    );
    flare.position.set(x, y, z);
    flare.scale.setScalar(1.8);
    parentObj.add(flare);
    vents.push({ lx: x, ly: y, lz: z, flare });
  }

  for (const [x, y, z] of ventsOnBack) addVent(torso, x, y, z);
  addVent(armR.g, 0.111, 0.553, -0.077);
  addVent(armL.g, 0.111, 0.553, -0.077);

  const baseGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: TEXTURES.glowWarm,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      opacity: 0.45
    })
  );
  baseGlow.position.set(0, 0.6, 0);
  baseGlow.scale.setScalar(7.8);
  root.add(baseGlow);

  const chestGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: TEXTURES.glowWarm,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      opacity: 0.65
    })
  );
  chestGlow.position.set(0, 0.98, 1.5);
  chestGlow.scale.setScalar(4.8);
  torso.add(chestGlow);

  root.userData = {
    kind: 'b',
    bkind: 'koloss',
    towerId: 'ash',
    column,
    hips,
    torso,
    head,
    jaw,
    armR,
    armL,
    lavaMat,
    columnMat,
    eyeMat,
    haloMat,
    eyeHalos,
    crackMats,
    weakSprite,
    vents,
    incIM,
    incData,
    incMat,
    baseGlow,
    chestGlow,
    mouth,
    smoke,
    tintMats: [createTintEntry(lavaMat), createTintEntry(columnMat), createTintEntry(crustMat)],
    rootScale: 1,
    lodObjs: eyeHalos.concat(
      vents.map((v) => v.flare),
      [weakSprite, baseGlow, chestGlow, smoke]
    )
  };
  return root;
}

/**
 * 3B. ПЕРВОЗДАННЫЙ БУРАН (Ледяная башня, этаж 12)
 * Элементаль из парящих ледяных глыб на снежном смерче, с открытым Замёрзшим Сердцем в груди,
 * ледяным черепом-маской, огромными когтистыми руками и обломками каменных башен в вихре.
 */
function createIceBlizzardInstance() {
  const parts = {};
  const blue = new THREE.Color(0x477b92);
  const pale = new THREE.Color(0x83b7c9);
  const snow = new THREE.Color(0xc1e5ec);
  const slate = new THREE.Color(0x28455e);
  const deep = new THREE.Color(0x112336);
  const hollow = new THREE.Color(0x020811);
  const vein = new THREE.Color(0x60e4fc);
  const add = (key, geo, color, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => {
    if (!parts[key]) parts[key] = [];
    parts[key].push({ geo, color, matrix: computeTransformMatrix(x, y, z, rx, ry, rz, sx, sy, sz).clone() });
  };

  // Неровные сечения монолитов. Сдвиг оси позволяет вытянуть лёд в дугу или острый скол.
  function crystal(rows, sides, roughness = 0.085) {
    const vertices = [];
    const index = [];
    rows.forEach(([y, width, depth, x = 0, z = 0], j) => {
      for (let i = 0; i < sides; i++) {
        const a = TWO_PI * i / sides + 0.09 * Math.sin(j * 2);
        const d = 1 + roughness * Math.sin(i * 2.35 + j * 4.13);
        const offset = width ? roughness * width * Math.cos(i * 4.65 + j * 2.32) : 0;
        vertices.push(x + width * d * Math.sin(a), y + offset, z + depth * d * Math.cos(a));
        if (!j) continue;
        const n = j * sides + i;
        const m = j * sides + (i + 1) % sides;
        index.push(n - sides, m - sides, n, n, m - sides, m);
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
  }
  const mass = crystal([[-1, 0, 0, 0.07], [-0.64, 0.72, 0.76], [-0.18, 0.99, 0.96],
    [0.38, 0.91, 0.93, -0.055], [0.82, 0.56, 0.61], [1, 0, 0, -0.11]], 9, 0.115);
  const shard = crystal([[-0.65, 0, 0], [-0.37, 0.83, 0.74], [0, 1, 1], [0.51, 0.46, 0.54, 0.08], [1, 0, 0, 0.28]], 6, 0.13);
  const claw = crystal([[-1, 0, 0, 0, -0.63], [-0.78, 0.49, 0.54, 0, 0.32], [-0.43, 0.79, 0.76, 0, 0.66],
    [0, 1, 1], [0.22, 0.69, 0.7, 0, -0.32], [0.31, 0, 0, 0, -0.45]], 7);
  const line = (key, color, radius, points) => {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
    add(key, new THREE.TubeGeometry(curve, points.length * 2, radius, 5), color);
  };

  const eyeY = 1.21;
  add('torso', mass, deep, 0, 1.34, -0.25, 1.5, 1.18, 0.98);
  add('torso', mass, slate, -0.08, 2.06, 0.06, 0.7, 0.69, 0.66, -0.31);
  for (const s of [-1, 1]) {
    // Ключицы и грудные плиты над разомкнутыми рёбрами.
    add('torso', mass, blue, s * 0.78, 1.48, 0.43, 0.87, 0.65, 0.61, 0, -s * 0.13, s * 0.26);
    add('torso', shard, pale, s * 0.77, 1.89, 0.68, 0.16, 0.82, 0.16, -0.2, 0, -s * 1.23);
    for (let j = 0; j < 3; j++) {
      const x = s * (1.04 - j * 0.14);
      const y = 1.08 - j * 0.285;
      add('torso', mass, j % 2 ? slate : blue, x, y, 0.3, 0.69 - j * 0.08, 0.242, 0.51, 0.1, -s * 0.23, s * 0.55);
      add('torso', shard, pale, x, y + 0.045, 0.745, 0.062, 0.47, 0.079, -0.16, 0, -s * 1.1);
    }
    add('torso', mass, blue, s * 0.31, 0.47, 0.56, 0.34, 0.33, 0.33, 0, 0, -s * 0.3);
    add('torso', mass, slate, s * 0.23, 0.105, 0.43, 0.27, 0.29, 0.3, 0, 0, -s * 0.58);
    add('skirt', mass, slate, s * 0.57, -0.37, 0.09, 0.23, 0.67, 0.37, -0.1, 0, -s * 0.95);
    add('skirt', shard, blue, s * 0.88, -0.97 + s * 0.08, -0.03, 0.24, 0.54, 0.27, -0.18, 0, -s * 0.72);
    line('torso', vein, 0.022, [[s * 0.16, 1.27, 1.03], [s * 0.48, 1.44, 1.03], [s * 0.63, 1.42, 1.05],
      [s * 0.78, 1.61, 1.03], [s * 1.09, 1.73, 0.98], [s * 1.33, 1.84, 0.8]]);
    line('torso', pale, 0.015, [[s * 0.61, 1.43, 1.05], [s * 0.73, 1.29, 1.065], [s * 0.94, 1.26, 1.04]]);
    line('torso', vein, 0.016, [[s * 0.11, 1.08, 1.08], [s * 0.4, 1.02, 0.94], [s * 0.65, 0.89, 0.87], [s * 0.88, 0.94, 0.8]]);
  }
  add('skirt', mass, blue, -0.04, -0.61, 0.27, 0.41, 0.44, 0.41, 0.1, 0.25, 0.12);
  // Высокий гребень выломан с одного края и уходит за правое плечо.
  for (const [x, y, z, h, angle] of [
    [-1.41, 1.72, -0.66, 0.87, 0.49], [-0.94, 1.97, -0.64, 0.8, 0.24], [-0.38, 1.88, -0.84, 0.92, -0.19],
    [0.53, 2.09, -0.81, 1.61, -0.42], [1.09, 2.15, -0.97, 2.01, -0.56],
    [1.54, 1.84, -0.71, 1.26, -0.68], [1.81, 1.41, -0.59, 1.08, -0.79]
  ]) {
    add('torso', shard, blue, x, y, z, 0.47, h, 0.46, -0.37, 0, angle);
    add('torso', shard, pale, x - 0.14, y + 0.13, z + 0.21, 0.21, h * 0.87, 0.21, -0.43, 0, angle);
  }

  // Лицевые кости: выпуклый лоб, тёмные глазницы, скулы и узкая зубчатая челюсть.
  const skull = crystal([[-0.39, 0, 0, 0, 0.19], [-0.3, 0.31, 0.39, 0, 0.14], [-0.08, 0.41, 0.44, 0, 0.05],
    [0.17, 0.5, 0.54], [0.51, 0.48, 0.54, -0.02, -0.03], [0.76, 0.31, 0.35, -0.05, -0.05],
    [0.85, 0, 0, -0.08, -0.05]], 12, 0.055);
  add('head', skull, pale);
  add('head', shard, blue, 0, 0.21, 0.5, 0.108, 0.44, 0.098, -0.13, 0, Math.PI);
  add('head', mass, hollow, 0, -0.158, 0.557, 0.066, 0.1, 0.044);
  for (const s of [-1, 1]) {
    add('head', mass, hollow, s * 0.206, 0.069, 0.485, 0.21, 0.109, 0.094, 0, s * 0.34, s * 0.43);
    add('head', shard, snow, s * 0.22, 0.197, 0.49, 0.068, 0.284, 0.083, -0.21, 0, -s * 1.06);
    add('head', shard, blue, s * 0.34, -0.112, 0.36, 0.135, 0.36, 0.151, -0.32, 0, s * 3.5);
    add('eyes', mass, null, s * 0.19, 0.068, 0.574, 0.107, 0.044, 0.027, 0, s * 0.35, s * 0.41);
  }
  add('jaw', mass, blue, 0, -0.162, 0.214, 0.31, 0.3, 0.242);
  add('mouth', mass, null, 0, -0.121, 0.446, 0.246, 0.167, 0.051);
  for (let i = -3; i <= 3; i++) {
    const k = Math.abs(i);
    add('jaw', shard, pale, i * 0.069, -0.194 + k * 0.014, 0.49 - k * 0.006,
      0.042, 0.166 - k * 0.013, 0.049, -0.13, 0, i * 0.056);
  }
  for (const s of [-1, 1]) {
    const upper = s > 0 ? 'upR' : 'upL';
    const fore = s > 0 ? 'foreR' : 'foreL';
    const hand = s > 0 ? 'handR' : 'handL';
    const size = 1 + s * 0.09;
    add(upper, mass, slate, 0, 0.07, -0.07, 0.76 * size, 0.69, 0.75, 0, -0.2, -s * 0.29);
    add(upper, mass, blue, s * 0.12, 0.24, 0.15, 0.72 * size, 0.57, 0.64, 0.16, 0, -s * 0.47);
    add(upper, shard, pale, s * 0.18, 0.54, 0.43, 0.17, 0.6, 0.19, -0.26, 0, -s * 2.1);
    add(upper, shard, slate, s * 0.53, -0.29, -0.08, 0.27, 0.77, 0.33, -0.32, 0, s * 2.74);
    add(upper, mass, slate, s * 0.04, -0.71, -0.1, 0.41, 0.58, 0.43, -0.08, 0, s * 0.21);
    add(upper, mass, blue, -s * 0.035, -0.59, 0.24, 0.36, 0.52, 0.35, 0.22, 0, s * 0.37);
    add(fore, mass, slate, 0, -0.57, 0, 0.46, 0.68, 0.49, 0, 0, -s * 0.12);
    add(fore, shard, blue, s * 0.36, -0.42, 0, 0.35, 1.04, 0.45, -0.24, 0, -s * 0.36);
    add(fore, mass, blue, -s * 0.065, -0.49, 0.23, 0.37, 0.72, 0.34, -0.1, 0, -s * 0.28);
    add(fore, shard, pale, s * 0.12, -0.37, 0.46, 0.14, 0.71, 0.173, -0.11, 0, -s * 0.37);
    for (let i = 0; i < 4; i++) {
      add(fore, shard, pale, s * (0.31 + i * 0.082), -0.82 + i * 0.06, 0.13 - i * 0.07,
        0.063, 0.29 + 0.19 * Math.sin(i * 5 + s), 0.069, 0.16, 0, Math.PI);
    }
    add(hand, mass, slate, 0, -0.16, 0, 0.45, 0.43, 0.36, 0.22, 0, s * 0.12);
    for (let i = 0; i < 4; i++) {
      const digit = i - 1.5;
      const length = 0.71 - Math.abs(digit) * 0.14;
      add(hand, mass, blue, digit * 0.211, -0.37, 0.14, 0.138, 0.245, 0.175, -0.34, 0, digit * 0.15);
      add(hand, claw, pale, digit * 0.24, -0.51, 0.235, 0.113, length, 0.162, 0.17, s * 0.65, digit * 0.19 - s * 0.13);
    }
    add(hand, mass, blue, -s * 0.413, -0.163, 0.12, 0.171, 0.29, 0.2, -0.33, 0, -s * 0.83);
    add(hand, claw, pale, -s * 0.537, -0.27, 0.25, 0.123, 0.451, 0.15, -0.08, s * 1.15, -s * 0.15);
  }

  // Спиральный поток со сквозными просветами, острыми концами и длинными снежными гребнями.
  for (let j = 0; j < 9; j++) {
    const ribbon = new THREE.PlaneGeometry(1, 1, 3, 48);
    const { position, uv } = ribbon.attributes;
    for (let i = 0; i < position.count; i++) {
      const t = uv.getY(i);
      const u = uv.getX(i) - 0.5;
      const a = t * (8.1 + 0.39 * j) + j * 2.4;
      const wave = Math.sin(t * Math.PI);
      const width = j < 3 ? 0.52 : 0.11;
      const y = (t * (0.71 + 0.055 * (j % 4))) * KOLOSS_COLUMN_HEIGHT + width * u * wave;
      const r = 0.51 + 0.87 * (1 - t) ** 3 + t * 0.42 + j * 0.068 + 0.095 * Math.sin(a * 1.8 + j) - 0.45 * u * u * wave;
      position.setXYZ(i, Math.sin(a) * r + t * 0.18, y, Math.cos(a) * r);
      uv.setXY(i, u + 0.5, t * 3);
    }
    ribbon.computeVertexNormals();
    add('column', ribbon, j < 3 ? blue : snow);
  }
  for (let i = 0; i < 39; i++) {
    const a = i * 2.4;
    const r = 0.79 + (i % 7) * 0.22;
    const size = 0.055 + (i % 6) * 0.026;
    add('debris', shard, i % 3 ? slate : pale, Math.sin(a) * r, 0.22 + (i % 13) * 0.199, Math.cos(a) * r,
      size, size * (i % 2 ? 1.8 : 2.53), size, 0.17, a, -0.95);
  }
  // Обломки башен: бойницы, венцы кладки и свисающие из пролома сосульки.
  const brick = new THREE.BoxGeometry();
  add('inclusion', new THREE.CylinderGeometry(0.61, 0.67, 1.8, 12), slate);
  for (let i = 0; i < 5; i++) {
    add('inclusion', new THREE.CylinderGeometry(0.67, 0.69, i === 4 ? 0.14 : 0.037, 12), i === 4 ? pale : deep, 0, -0.68 + i * 0.37);
  }
  for (let i = 0; i < 8; i++) {
    const a = TWO_PI * i / 8;
    const x = Math.sin(a), z = Math.cos(a);
    add('inclusion', brick, blue, x * 0.56, 1.035, z * 0.56, 0.26, 0.32, 0.21, 0, a);
    add('inclusion', brick, hollow, x * 0.62, 0.32, z * 0.62, 0.115, 0.41, 0.07, 0, a);
    add('inclusion', shard, i % 2 ? slate : pale, x * 0.49, -0.95, z * 0.49, 0.18, 0.19 + (i % 3) * 0.25, 0.15, Math.PI);
  }
  const merged = {};
  for (const key in parts) merged[key] = mergeGeometryParts(parts[key]);
  const root = new THREE.Group();
  const lavaMat = new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.33, metalness: 0.32, flatShading: true,
    emissive: 0x020a12, emissiveIntensity: 0.85
  });
  const columnMat = new THREE.MeshStandardMaterial({
    color: 0x91ceef,
    vertexColors: true,
    depthWrite: false,
    roughness: 0.25,
    metalness: 0.15,
    flatShading: true,
    map: iceLavaTexture,
    emissive: 0x144367,
    emissiveIntensity: 1.15,
    emissiveMap: iceLavaTexture,
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide
  });
  const hotMat = new THREE.MeshBasicMaterial({ color: 0x88faff, map: TEXTURES.iceCore });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xe8fbff });
  const haloMat = new THREE.SpriteMaterial({
    map: TEXTURES.glowIce,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    transparent: true,
    opacity: 0.92
  });
  const incMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.45,
    flatShading: true,
    emissive: 0x2878b8,
    emissiveIntensity: 0.45
  });

  const attachIceMesh = (geo, parent) => {
    if (!geo) return null;
    const mesh = new THREE.Mesh(geo, lavaMat);
    parent.add(mesh);
    return mesh;
  };

  const column = new THREE.Mesh(merged.column, columnMat);
  root.add(column);
  attachIceMesh(merged.debris, column);

  const hips = new THREE.Group();
  hips.position.y = KOLOSS_COLUMN_HEIGHT;
  root.add(hips);
  attachIceMesh(merged.skirt, hips);

  const torso = new THREE.Group();
  hips.add(torso);
  attachIceMesh(merged.torso, torso);

  // Заострённая верхушка сердца смещена от оси; сосуды видны на фоне льда.
  const heart = crystal([[-0.36, 0, 0, 0.13], [-0.21, 0.19, 0.17, 0.07], [-0.035, 0.32, 0.27],
    [0.13, 0.31, 0.25, -0.04], [0.23, 0.16, 0.15, -0.07], [0.26, 0, 0]], 12, 0.04);
  const surface = heart.attributes.position;
  const heartUV = new THREE.BufferAttribute(new Float32Array(surface.count * 2), 2);
  for (let i = 0; i < surface.count; i++) {
    heartUV.setXY(i, 0.5 + surface.getX(i) * 1.23, 0.55 + surface.getY(i) * 1.35);
  }
  heart.setAttribute('uv', heartUV);
  const frozenHeartMesh = new THREE.Mesh(heart, hotMat);
  frozenHeartMesh.position.set(0, eyeY, 1.086);
  frozenHeartMesh.scale.set(0.9, 1.25, 0.85);
  torso.add(frozenHeartMesh);
  line('vessels', vein, 0.072, [[-0.11, 0.1, 0], [-0.14, 0.28, 0], [-0.03, 0.38, 0], [0.09, 0.32, -0.06], [0.14, 0.18, -0.11]]);
  line('vessels', pale, 0.055, [[0.06, 0.11, 0.16], [0.14, 0.23, 0.12], [0.3, 0.27, 0.05]]);
  for (let i = 0; i < 3; i++) {
    line('vessels', vein, 0.031, [[-0.1 + i * 0.055, 0.32, 0], [-0.14 + i * 0.08, 0.45, -0.02]]);
  }
  attachIceMesh(mergeGeometryParts(parts.vessels), frozenHeartMesh);

  const incData = [
    { rx: 0.25, ry: 0, rz: -0.39, base: 0.49 },
    { rx: 1.3, ry: 0.4, rz: 0.27, base: 0.32 },
    { rx: 0.15, ry: 1.2, rz: 0.34, base: 0.55 }
  ];
  const incIM = new THREE.InstancedMesh(merged.inclusion, incMat, incData.length);
  incIM.frustumCulled = false;
  torso.add(incIM);

  const head = new THREE.Group();
  head.position.set(-0.12, 2.43, 0.61);
  torso.add(head);
  attachIceMesh(merged.head, head);
  head.add(new THREE.Mesh(merged.eyes, eyeMat));

  const eyeHalos = [];
  for (const side of [-1, 1]) {
    const halo = new THREE.Sprite(haloMat);
    halo.position.set(side * 0.19, 0.068, 0.602);
    halo.scale.setScalar(0.95);
    head.add(halo);
    eyeHalos.push(halo);
  }

  const jaw = new THREE.Group();
  jaw.position.set(0, -0.18, 0.12);
  head.add(jaw);
  attachIceMesh(merged.jaw, jaw);

  const mouth = new THREE.Mesh(merged.mouth, new THREE.MeshBasicMaterial({ color: 0x06111b }));
  jaw.add(mouth);

  function makeArm(side) {
    const upperGroup = new THREE.Group();
    upperGroup.position.set(side * 1.64, 1.57 + side * 0.08, 0);
    torso.add(upperGroup);
    attachIceMesh(side > 0 ? merged.upR : merged.upL, upperGroup);

    const elbow = new THREE.Group();
    elbow.position.set(0, -1.28, 0);
    upperGroup.add(elbow);
    attachIceMesh(side > 0 ? merged.foreR : merged.foreL, elbow);

    const hand = new THREE.Group();
    hand.position.set(0, -1.22, 0.14);
    elbow.add(hand);
    attachIceMesh(side > 0 ? merged.handR : merged.handL, hand);
    return { g: upperGroup, elbow, hand };
  }

  const armR = makeArm(1);
  const armL = makeArm(-1);

  const crackMats = [];
  function addCrackDecal(w, h, x, y, z, parent) {
    const mat = new THREE.MeshBasicMaterial({
      map: TEXTURES.iceCrack,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      opacity: 0
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(x, y, z);
    mesh.renderOrder = 5;
    parent.add(mesh);
    crackMats.push(mat);
    return mesh;
  }

  addCrackDecal(1.6, 1.5, 0, eyeY, 1.13, torso);
  addCrackDecal(0.9, 1.1, 0, -0.5, 0.66, armR.elbow);
  addCrackDecal(0.9, 1.1, 0, -0.5, 0.66, armL.elbow);

  const weakSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: TEXTURES.glowIce,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      opacity: 0
    })
  );
  weakSprite.position.set(0, eyeY, 1.44);
  weakSprite.scale.setScalar(2.8);
  torso.add(weakSprite);

  const vents = [];
  function addVent(parentObj, x, y, z) {
    const flare = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: TEXTURES.glowIce,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        opacity: 0
      })
    );
    flare.position.set(x, y, z);
    flare.scale.setScalar(1.8);
    parentObj.add(flare);
    vents.push({ lx: x, ly: y, lz: z, flare });
  }

  addVent(torso, 1.12, 2.5, -0.35);
  addVent(torso, -1.12, 2.5, -0.35);
  addVent(torso, 0, 2.6, -0.62);
  addVent(armR.g, 0, 0.55, 0);
  addVent(armL.g, 0, 0.55, 0);

  const baseGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: TEXTURES.glowIce,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      opacity: 0.55
    })
  );
  baseGlow.position.set(0, 0.6, 0);
  baseGlow.scale.setScalar(8.0);
  root.add(baseGlow);

  const chestGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: TEXTURES.glowIce,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      opacity: 0.78
    })
  );
  chestGlow.position.set(0, eyeY, 1.37);
  chestGlow.scale.setScalar(4.8);
  chestGlow.material.color.setHex(0x69dbff);
  torso.add(chestGlow);

  root.userData = {
    kind: 'b',
    bkind: 'koloss',
    towerId: 'ice',
    column,
    hips,
    torso,
    frozenHeartMesh,
    head,
    jaw,
    armR,
    armL,
    lavaMat,
    columnMat,
    eyeMat,
    haloMat,
    eyeHalos,
    crackMats,
    weakSprite,
    vents,
    incIM,
    incData,
    incMat,
    baseGlow,
    chestGlow,
    mouth,
    tintMats: [createTintEntry(lavaMat), createTintEntry(columnMat)],
    rootScale: 1,
    lodObjs: eyeHalos.concat(
      vents.map((v) => v.flare),
      [weakSprite, baseGlow, chestGlow]
    )
  };
  return root;
}

/**
 * 3C. ВЕСТНИК КОЛЛАПСА (Башня Пустоты, этаж 12)
 * Живая Чёрная Дыра с фиолетовым аккреционным диском, скованная кольцом каменных глыб,
 * цепей и целых обломков готических башен, с двумя исполинскими руками из звёздной тьмы!
 */
function createVoidHeraldInstance() {
  const root = new THREE.Group();
  function joint(parent, x, y, z) {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    parent.add(group);
    return group;
  }

  const hips = joint(root, 0, KOLOSS_COLUMN_HEIGHT, 0);
  const torso = joint(hips, 0, 0, 0);
  const vortex = joint(torso, 0, 1.15, 0.25);
  const accretionDiscGroup = joint(vortex, 0, 0, 0);
  const voidFocus = joint(vortex, 0, 0, 0);

  // Горизонт событий и диск пульсируют вместе: при вспышке между ними не возникает зазор.
  const blackHoleSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 40, 24),
    new THREE.MeshBasicMaterial({ color: 0x010005, fog: false })
  );
  const disc = new THREE.RingGeometry(0.32, 2.32, 96, 10);
  const pos = disc.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const r = Math.hypot(pos.getX(i), pos.getY(i));
    pos.setZ(i, -0.095 * r * r);
  }
  const discMat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 p;
      void main() {
        p = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      varying vec2 p;
      void main() {
        float r = length(p);
        float a = atan(p.y, p.x);
        float w = a + 3.1 * log(r);
        float spiral = 4.0 * w + 0.58 * sin(3.0*w - 2.1*r) + 0.36 * sin(2.0*a);
        float band = 0.5 + 0.5 * cos(spiral);
        float threads = 0.5 + 0.5 * sin(5.0*spiral + 13.0*r + 0.6*sin(8.0*a));
        float silk = 0.5 + 0.5 * cos(11.0*spiral - 23.0*r);
        float light = exp(-2.55 * max(0.0, r - 0.46));
        float streak = band * band * (0.72 + 0.5*threads + 0.26*silk);
        float hot = light * (0.52 + 1.7*streak) + 0.70*exp(-24.0*abs(r - 0.46));
        vec3 violet = mix(vec3(0.11,0.035,0.23), vec3(0.56,0.22,0.98),
                          clamp(light*1.7 + streak*0.43, 0.0, 1.0));
        vec3 rgb = mix(violet, vec3(1.0,0.68,1.0), smoothstep(0.12,0.60,hot));
        rgb = mix(rgb, vec3(1.0,0.99,1.0), smoothstep(0.55,0.93,hot));
        float alpha = 1.0 - smoothstep(0.96, 2.3, r - 0.22*band);
        gl_FragColor = vec4(rgb, alpha * (1.0 - smoothstep(2.0,2.32,r)));
      }`
  });
  accretionDiscGroup.add(blackHoleSphere, new THREE.Mesh(disc, discMat));

  const lavaMat = new THREE.MeshStandardMaterial({
    vertexColors: true, flatShading: true, roughness: 0.86, emissive: 0x100919
  });
  const eyeMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const columnMat = new THREE.MeshStandardMaterial({
    vertexColors: true, flatShading: true, roughness: 0.8, emissive: 0x180929
  });
  const incMat = new THREE.MeshStandardMaterial({
    color: 0x493860, flatShading: true, emissive: 0x411b62
  });
  const ruin = [];
  const light = [];
  const cinders = [];
  const orbit = [];
  const stone = [0x272038, 0x4a415e, 0x372b4b, 0x554569].map(hex => new THREE.Color(hex));
  const iron = new THREE.Color(0x231a34);
  const edge = new THREE.Color(0x675578);
  const shadow = new THREE.Color(0x06030d);
  const violet = new THREE.Color(0x9925fd);
  const pink = new THREE.Color(0xfa85ff);
  const white = new THREE.Color(0xffe6ff);

  function add(list, geo, color, x, y, z, sx, sy, sz, rz = 0, rx = 0, ry = 0, frame) {
    const matrix = computeTransformMatrix(x, y, z, rx, ry, rz, sx, sy, sz, new THREE.Matrix4());
    if (frame) matrix.premultiply(frame);
    list.push({ geo, color, matrix });
  }
  function batch(parent, parts, material) {
    const mesh = new THREE.Mesh(mergeGeometryParts(parts), material);
    parent.add(mesh);
    return mesh;
  }

  // Косые сколы одной породы — от отколовшихся плит до щебня у самой воронки.
  const slab = new THREE.BufferGeometry();
  slab.setAttribute('position', new THREE.Float32BufferAttribute([
    -1,-0.3,0, -0.32,-1,0, 0.66,-0.77,0, 1,0.38,0, 0.18,1,0, -0.85,0.7,0,
    -0.66,-0.32,0.72, 0.26,-0.68,0.83, 0.78,0.31,0.54, -0.16,0.65,1,
    -0.48,-0.22,-1, 0.54,-0.2,-0.76, 0.18,0.7,-0.64
  ], 3));
  slab.setIndex([
    0,1,6, 1,7,6, 1,2,7, 2,8,7, 2,3,8, 3,4,8, 4,9,8, 4,5,9, 5,6,9, 5,0,6,
    6,7,9, 7,8,9, 1,0,10, 2,1,10, 2,10,11, 3,2,11, 4,3,11, 4,11,12,
    5,4,12, 0,5,12, 0,12,10, 10,12,11
  ]);
  slab.computeVertexNormals();
  const spike = new THREE.ConeGeometry(1, 1, 5);
  const block = new THREE.BoxGeometry(1, 1, 1);
  const shaft = new THREE.CylinderGeometry(1, 1, 1, 8).rotateY(Math.PI / 8);

  // Две неравные дуги разрушенной кладки. В разрывах по диагонали выходят руки.
  for (const side of [1, -1]) {
    const start = side > 0 ? 0.72 : 3.04;
    add(light, new THREE.RingGeometry(2.42, 2.67, 18, 1, start, 1.02), violet,
      0, 0, -0.7, 1, 1, 1);
    add(light, new THREE.RingGeometry(2.65, 2.68, 18, 1, start, 1.02), pink,
      0, 0, -0.69, 1, 1, 1);
    for (let i = 0; i < 11; i++) {
      const a = start + 0.04 + 0.093*i;
      const x = 2.55*Math.cos(a), y = 2.55*Math.sin(a);
      add(light, block, white, x, y, -0.66, 0.025, 0.15, 0.022, a+1.36);
      add(light, block, pink, x, y, -0.66, 0.024, 0.16, 0.025, a+(i%2 ? 0.52 : -0.52));
    }
    for (let i = 0; i < 12; i++) {
      const a = 1.25 + i * 0.205 + (side < 0 ? Math.PI + 0.12 : 0);
      const r = 2.22 + 0.12 * Math.sin(2.5 * i + side);
      const c = Math.cos(a), s = Math.sin(a);
      const length = 0.38 + 0.18 * Math.sin(4 * i + side);
      add(ruin, slab, stone[(i + side + 1) % 4], c*r, s*r, 0.18 * Math.cos(i),
        length, 0.31 + 0.07 * (i % 3), 0.44, a + 1.4, i * 0.61, side * 0.44);
      if (i % 3 !== 0) {
        add(ruin, slab, stone[i % 4], c*(r+0.31), s*(r+0.31), -0.32,
          0.26, 0.51, 0.36, a + 0.15, -0.35, i);
        add(ruin, slab, stone[(i+2) % 4], c*(r-0.16), s*(r-0.16), 0.36,
          0.17, length*0.71, 0.19, a - 0.33, 0.24, i);
      }
    }
    for (let i = 0; i < 14; i++) {
      const a = 1.06 + i * 0.176 + (side < 0 ? Math.PI : 0);
      const r = 2.5 + 0.09 * Math.cos(i * 1.7);
      const c = Math.cos(a), s = Math.sin(a);
      const h = 0.28 + 0.67 * Math.pow(Math.cos(i * 1.3), 6);
      add(light, spike, violet, c*r, s*r, -0.66, 0.26, h*1.65, 0.13, a-1.8);
      add(light, spike, pink, c*r, s*r, -0.52, 0.13, h*1.35, 0.08, a-1.8);
    }
  }
  for (let i = 0; i < 68; i++) {
    const a = i * 2.4;
    const r = i % 2 ? 1.26 + 0.09 * (i % 6) : 2.7 + (i % 7) * 0.15;
    const size = 0.032 + 0.017 * (i % 5);
    add(i % 2 ? orbit : ruin, slab, stone[i % 4],
      Math.cos(a)*r, Math.sin(a)*r, Math.sin(3*a)*0.44 + 0.15,
      size, size*(1.2 + (i % 3)*0.55), size, a+0.3, a, i);
  }
  for (let i = 0; i < 24; i++) {
    const a = i * 2.4;
    const y = 0.46 + i * 0.065;
    const r = 0.35 + 0.5*y + 0.28*Math.cos(i);
    const size = 0.035 + (i % 4) * 0.03;
    add(cinders, slab, stone[i % 4], r*Math.cos(a), y, r*Math.sin(a),
      size, size*1.7, size, a-0.3, i, a);
  }
  const column = batch(root, cinders, columnMat);
  batch(voidFocus, orbit, lavaMat);

  // Стрельчатые оконные проёмы на восьмигранных ярусах, контрфорсы и обломанные шпили.
  const lancet = new THREE.BufferGeometry();
  lancet.setAttribute('position', new THREE.Float32BufferAttribute([
    -1,0,0, 1,0,0, 1,0.68,0, 0,1,0, -1,0.68,0
  ], 3));
  lancet.setIndex([0,1,2, 0,2,4, 4,2,3]);
  lancet.computeVertexNormals();
  const head = joint(vortex, -1.39, 1.53, -0.31);
  head.rotation.z = 0.42;
  const jaw = joint(head, 0, 1.22, 0);
  const lower = computeTransformMatrix(1.53, -1.52, -0.28, -0.1, 0, 3.53, 1, 1, 1, new THREE.Matrix4());
  function towerFloor(parts, y, r, height, crown, frame) {
    add(parts, shaft, stone[2], 0, y+height/2, 0, r, height, r, 0, 0, 0, frame);
    add(parts, shaft, iron, 0, y, 0, r*1.18, 0.16, r*1.18, 0, 0, 0, frame);
    add(parts, shaft, edge, 0, y+0.08, 0, r*1.11, 0.045, r*1.11, 0, 0, 0, frame);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      const x = Math.sin(a)*r, z = Math.cos(a)*r;
      const b = a + Math.PI/8;
      const h = height + (crown ? 0.13 * (i % 4) : 0);
      add(parts, lancet, edge, x*0.932, y+0.15, z*0.932, r*0.25, height-0.19, 1, 0, 0, a, frame);
      add(parts, lancet, shadow, x*0.945, y+0.16, z*0.945, r*0.17, height-0.29, 1, 0, 0, a, frame);
      add(parts, block, stone[1], r*Math.sin(b), y+h/2, r*Math.cos(b),
        0.083, h, 0.105, 0, 0, b, frame);
      if (crown) {
        add(parts, spike, stone[1], r*Math.sin(b), y+h+0.1, r*Math.cos(b),
          0.074, 0.23, 0.074, 0, 0, b, frame);
      }
    }
  }
  const keep = [], battlements = [];
  towerFloor(keep, 0, 0.47, 1.23, false);
  towerFloor(battlements, 0, 0.38, 0.87, true);
  towerFloor(ruin, 0, 0.48, 1.15, false, lower);
  towerFloor(ruin, 1.15, 0.4, 0.89, true, lower);
  batch(head, keep, lavaMat);
  batch(jaw, battlements, lavaMat);
  const mouth = new THREE.Mesh(new THREE.OctahedronGeometry(0.085), new THREE.MeshBasicMaterial({color: 0xffcaff}));
  mouth.position.set(0, 0.44, 0.38);
  mouth.scale.y = 2;
  jaw.add(mouth);

  // Попеременно развёрнутые звенья на провисающих и оборванных концах цепей.
  const link = new THREE.TorusGeometry(0.068, 0.019, 5, 10).scale(1.8, 1, 1);
  const turned = link.clone().rotateX(1.14);
  function chain(points) {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
    const count = Math.ceil(curve.getLength() / 0.188);
    const v = new THREE.Vector3(), tangent = new THREE.Vector3();
    for (let i = 0; i <= count; i++) {
      curve.getPointAt(i/count, v);
      curve.getTangentAt(i/count, tangent);
      add(ruin, i % 2 ? turned : link, i % 2 ? iron : edge, v.x, v.y, v.z,
        1, 1, 1, Math.atan2(tangent.y, tangent.x));
    }
  }
  chain([[-1.12,-2.15,0], [-1.06,-3.49,0], [0.19,-4.02,0.1], [0.92,-3.67,0.1]]);
  chain([[-2.72,2.36,0], [-2.07,1.33,0.15], [-1.66,1.08,0.39]]);
  chain([[-0.62,2.16,0], [-0.24,2.83,0.1], [0.51,3.25,0.1]]);
  chain([[-0.56,-1.88,0.66], [0.16,-1.68,0.68], [0.7,-1.08,0.64]]);
  chain([[1.8,0.24,0.32], [2.53,0.35,0.38], [2.98,0.82,0.28]]);
  chain([[1.96,-2.21,-0.38], [1.89,-3.23,-0.24], [2.43,-4.12,-0.03]]);
  batch(vortex, ruin, lavaMat);
  batch(vortex, light, eyeMat);

  // Звёзды закреплены в объёме кисти, не скользят по экрану при взмахе.
  const night = new THREE.ShaderMaterial({
    vertexShader: `
      varying vec3 point;
      varying vec3 n;
      varying vec3 view;
      void main() {
        point = position;
        n = normalMatrix * normal;
        vec4 pos = modelViewMatrix * vec4(position, 1.0);
        view = -pos.xyz;
        gl_Position = projectionMatrix * pos;
      }`,
    fragmentShader: `
      varying vec3 point;
      varying vec3 n;
      varying vec3 view;
      void main() {
        float rim = 1.0 - abs(dot(normalize(n),normalize(view)));
        vec3 p = point * 6.8;
        vec3 seed = fract(floor(p) * vec3(0.1031,0.11369,0.13787));
        seed += dot(seed, seed.yzx + 19.19);
        vec3 center = fract((seed.xxy + seed.yzz) * seed.zyx);
        float d = length(fract(p) - mix(vec3(0.16),vec3(0.84),center));
        float star = 1.0 - smoothstep(0.045,0.09 + 0.115*center.x,d);
        float haze = 0.5 + 0.5*sin(2.0*p.y + sin(2.2*p.x) + 0.5*p.z);
        vec3 space = vec3(0.043,0.021,0.11) + haze * vec3(0.025,0.015,0.08);
        space += vec3(0.68,0.23,0.93) * rim*rim;
        gl_FragColor = vec4(space + vec3(0.98,0.85,1.0)*star,1.0);
      }`
  });
  // Каждый ряд задаёт центр и полуоси сечения; сечение следует изгибу пальца.
  function limb(paths) {
    const vertices = [], indices = [];
    const tangent = new THREE.Vector3(), across = new THREE.Vector3(), depth = new THREE.Vector3();
    const sides = 10;
    for (const path of paths) {
      for (let i = 0; i < path.length; i++) {
        const [x, y, z, width, thick = width] = path[i];
        const a = path[Math.max(0, i-1)], b = path[Math.min(path.length-1, i+1)];
        tangent.set(b[0]-a[0], b[1]-a[1], b[2]-a[2]).normalize();
        across.set(-tangent.y, tangent.x, 0).normalize();
        depth.crossVectors(tangent, across);
        const base = vertices.length / 3;
        for (let j = 0; j < sides; j++) {
          const u = width*Math.cos(j*TWO_PI/sides), v = thick*Math.sin(j*TWO_PI/sides);
          vertices.push(x+across.x*u+depth.x*v, y+across.y*u+depth.y*v, z+depth.z*v);
          const k = base+j, next = base+(j+1)%sides;
          if (i) indices.push(k-sides, next-sides, k, k, next-sides, next);
          if (j && j < sides-1) {
            if (!i) indices.push(base, next, k);
            if (i === path.length-1) indices.push(base, k, next);
          }
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }
  const upper = limb([[
    [0,0.24,-0.15,0.03], [0,0,0,0.29], [0.14,-0.24,0,0.43], [0.26,-0.56,0,0.37]
  ]]);
  const fore = limb([[
    [-0.05,0.11,0,0.34], [0,0,0,0.39], [0.19,-0.29,0,0.36], [0.26,-0.6,0.03,0.32,0.26]
  ]]);
  const palm = limb([
    [[0,0.13,0,0.3,0.23], [0,-0.18,0,0.42,0.29], [0.05,-0.52,0,0.64,0.32],
      [0.08,-0.87,0,0.63,0.25], [0.07,-1.01,0,0.49,0.13]],
    [[-0.24,-0.27,0,0.24], [-0.55,-0.49,0.13,0.21], [-0.83,-0.45,0.22,0.16],
      [-1.14,-0.34,0.32,0.14], [-1.35,-0.4,0.47,0.09], [-1.42,-0.45,0.53,0.015]],
    [[-0.37,-0.72,0,0.21], [-0.5,-1.13,0,0.17], [-0.67,-1.57,0.05,0.155],
      [-0.64,-1.87,0.28,0.15], [-0.82,-1.94,0.49,0.13], [-1,-1.78,0.64,0.025]],
    [[-0.09,-0.79,0,0.19], [-0.1,-1.3,0,0.16], [-0.04,-1.86,0.06,0.15],
      [0.04,-2.16,0.24,0.155], [-0.14,-2.24,0.46,0.12], [-0.31,-2.07,0.67,0.025]],
    [[0.23,-0.76,0,0.18], [0.32,-1.3,0,0.16], [0.54,-1.66,0.04,0.135],
      [0.63,-1.89,0.24,0.145], [0.56,-1.92,0.48,0.11], [0.42,-1.71,0.66,0.025]],
    [[0.48,-0.68,0,0.18], [0.73,-1.07,0,0.14], [0.98,-1.29,0.11,0.125],
      [1.05,-1.47,0.26,0.14], [1.02,-1.52,0.43,0.1], [0.87,-1.37,0.55,0.018]]
  ]);
  function makeArm(side) {
    const socket = joint(vortex, side * 1.39, side * 0.43, 0.32);
    socket.scale.y = -side;
    const g = joint(socket, 0, 0, 0);
    const elbow = joint(g, side * 0.26, -0.56, 0);
    const hand = joint(elbow, side * 0.26, -0.57, 0.03);
    const shoulder = new THREE.Mesh(upper, night);
    const wrist = new THREE.Mesh(fore, night);
    shoulder.scale.x = wrist.scale.x = side;
    g.add(shoulder);
    elbow.add(wrist);
    hand.rotation.z = side > 0 ? -0.17 : 0.21;
    hand.add(new THREE.Mesh(palm, night));
    return { g, elbow, hand };
  }
  const armR = makeArm(1);
  const armL = makeArm(-1);

  const incData = [];
  for (let i = 0; i < 16; i++) {
    incData.push({ rx: i*0.9, ry: i*2.4, rz: i*1.7, base: 0.045 + (i%4)*0.028 });
  }
  const incIM = new THREE.InstancedMesh(slab, incMat, incData.length);
  incIM.frustumCulled = false;
  torso.add(incIM);

  const haloMat = new THREE.SpriteMaterial({
    map: TEXTURES.glowPurple, blending: THREE.AdditiveBlending, transparent: true,
    depthWrite: false, opacity: 0.9
  });
  const eyeHalos = [];
  for (const side of [-1, 1]) {
    const halo = new THREE.Sprite(haloMat);
    halo.position.set(-side*0.45, side*2.62, -0.38);
    halo.scale.setScalar(0.95);
    vortex.add(halo);
    eyeHalos.push(halo);
  }
  const cracks = new THREE.MeshBasicMaterial({
    map: TEXTURES.guardCrack, color: 0xed86ff, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
  });
  const crack = new THREE.PlaneGeometry(0.86, 1.08);
  const fracture = new THREE.Mesh(crack, cracks);
  fracture.position.set(0, 0.59, 0.47);
  head.add(fracture);
  const secondFracture = new THREE.Mesh(crack, cracks);
  secondFracture.position.set(0, 0.59, 0.47);
  secondFracture.applyMatrix4(lower);
  vortex.add(secondFracture);

  const weakSprite = createGlowSprite(TEXTURES.glowPurple, 2.4);
  weakSprite.position.z = 0.55;
  weakSprite.material.opacity = 0;
  vortex.add(weakSprite);
  const baseGlow = createGlowSprite(TEXTURES.glowPurple, 7.2);
  baseGlow.position.y = 0.6;
  root.add(baseGlow);
  const chestGlow = createGlowSprite(TEXTURES.glowPurple, 4.4);
  chestGlow.position.z = -0.55;
  vortex.add(chestGlow);
  const vents = KOLOSS_VENTS.map(([lx, ly, lz]) => {
    const flare = createGlowSprite(TEXTURES.glowPurple, 1.85);
    flare.material.opacity = 0;
    flare.position.set(lx, ly-KOLOSS_COLUMN_HEIGHT, lz);
    torso.add(flare);
    return { lx, ly, lz, flare };
  });

  root.userData = {
    kind: 'b', bkind: 'koloss', towerId: 'void', rootScale: 1,
    column, hips, torso, voidFocus, blackHoleSphere, accretionDiscGroup,
    head, jaw, armR, armL, mouth, lavaMat, columnMat, eyeMat, haloMat, eyeHalos,
    crackMats: [cracks], weakSprite, vents, incIM, incData, incMat, baseGlow, chestGlow,
    tintMats: [createTintEntry(lavaMat), createTintEntry(columnMat)],
    lodObjs: eyeHalos.concat(vents.map(v => v.flare), [weakSprite, baseGlow, chestGlow])
  };
  return root;
}
