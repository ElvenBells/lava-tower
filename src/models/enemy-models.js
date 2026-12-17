// Геометрия мобов из mobs.jpeg: отдельный силуэт на роль и башню.
const MOB_MODEL_SCALE = { s: 0.45, r: 0.55, l: 0.7, t: 0.6 };
const MOB_ART = { ash: buildAshMob, ice: buildIceMob, void: buildVoidMob };

function buildEnemyPrototype(towerId, type) {
  const nodes = new Map();
  const usedGeometry = new WeakSet();
  const direction = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const spikeRotation = new THREE.Quaternion();
  const spikeMatrix = new THREE.Matrix4();
  const zero = [0, 0, 0];
  const one = [1, 1, 1];
  const joint = (name, parent, position = zero) => {
    const center = new THREE.Vector3(...position);
    if (parent) center.add(nodes.get(parent).center);
    nodes.set(name, { name, parent, position, center, lit: [], glow: [], veil: [] });
  };
  joint('body', null);

  const part = (name, geo, hex, position = zero, rotation = zero, scale = one, emissive = false) => {
    const node = nodes.get(name);
    const matrix = computeTransformMatrix(...position, ...rotation, ...scale).clone();
    // mergeGeometryParts трансформирует неиндексированные детали на месте.
    if (!geo.index) {
      if (usedGeometry.has(geo)) geo = geo.clone();
      else usedGeometry.add(geo);
    }
    const parts = emissive === 'veil' ? node.veil : emissive ? node.glow : node.lit;
    parts.push({ geo, matrix, color: new THREE.Color(hex) });
  };
  const spike = (name, from, to, startRadius, endRadius, hex, emissive = false, sides = 5) => {
    direction.set(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
    const length = direction.length();
    const geo = new THREE.CylinderGeometry(endRadius, startRadius, length, sides);
    spikeRotation.setFromUnitVectors(up, direction.divideScalar(length));
    geo.applyMatrix4(spikeMatrix.makeRotationFromQuaternion(spikeRotation));
    part(name, geo, hex, from.map((value, i) => (value + to[i]) / 2), zero, one, emissive);
  };
  const panel = (name, outline, depth, hex, emissive = false) => {
    const shape = new THREE.Shape();
    shape.moveTo(...outline[0]);
    for (let i = 1; i < outline.length; i++) shape.lineTo(...outline[i]);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
    geo.translate(0, 0, -depth / 2);
    part(name, geo, hex, zero, zero, one, emissive);
  };
  const animate = MOB_ART[towerId](type, { joint, part, spike, panel });

  if (type === 's') {
    // Рой сохраняет один draw call на башню. Запекаем позу и маску свечения.
    const lit = [];
    const glow = [];
    for (const node of nodes.values()) {
      for (const [source, target] of [[node.lit, lit], [node.glow, glow]]) {
        for (const piece of source) {
          piece.matrix.setPosition(
            piece.matrix.elements[12] + node.center.x,
            piece.matrix.elements[13] + node.center.y,
            piece.matrix.elements[14] + node.center.z
          );
          piece.wing = node.name === 'leftWing' ? -1 : node.name === 'rightWing' ? 1 : 0;
          target.push(piece);
        }
      }
    }
    const pieces = lit.concat(glow);
    const geo = mergeGeometryParts(pieces);
    const count = geo.attributes.position.count;
    const glowMask = new Uint8Array(count);
    const wings = new Int8Array(count);
    let start = 0;
    for (let i = 0; i < pieces.length; i++) {
      const { geo: piece, wing } = pieces[i];
      const end = start + (piece.index ? piece.index.count : piece.attributes.position.count);
      if (i >= lit.length) glowMask.fill(1, start, end);
      if (wing) wings.fill(wing, start, end);
      start = end;
    }
    geo.setAttribute('mobGlow', new THREE.BufferAttribute(glowMask, 1));
    geo.setAttribute('mobWing', new THREE.BufferAttribute(wings, 1));
    return { geo };
  }

  const meshes = Array.from(nodes.values(), ({ name, parent, position, lit, glow, veil }) => ({
    name, parent, position, lit: mergeGeometryParts(lit), glow: mergeGeometryParts(glow),
    veil: mergeGeometryParts(veil)
  }));
  return { towerId, type, animate, meshes };
}

const swarmTime = { value: 0 };

function shadeSwarmGlow(shader) {
  shader.uniforms.mobTime = swarmTime;
  shader.vertexShader = `
    uniform float mobTime;
    attribute float mobGlow;
    attribute float mobWing;
    varying float vMobGlow;
  ` + shader.vertexShader.replace('#include <begin_vertex>', `
    #include <begin_vertex>
    vMobGlow = mobGlow;
    if (mobWing != 0.0) {
      float phase = mobTime * 15.0;
      #ifdef USE_INSTANCING
        phase += instanceMatrix[3].x * 1.7 + instanceMatrix[3].z * 0.7;
      #endif
      float angle = sin(phase) * mobWing * 0.53;
      float c = cos(angle);
      float s = sin(angle);
      float hinge = mobWing * 0.08;
      transformed.xz = mat2(c, -s, s, c) * vec2(position.x - hinge, position.z) + vec2(hinge, 0.0);
    }
  `);
  shader.fragmentShader = 'varying float vMobGlow;\n' + shader.fragmentShader.replace(
    'gl_FragColor = vec4( outgoingLight, diffuseColor.a );',
    'gl_FragColor = vec4( mix(outgoingLight, diffuseColor.rgb, vMobGlow), diffuseColor.a );'
  );
}

function createSwarmMaterial(towerId) {
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
    roughness: towerId === 'ice' ? 0.38 : 0.78
  });
  material.onBeforeCompile = shadeSwarmGlow;
  return material;
}

function createSwarmInstance(geo, towerId) {
  const material = createSwarmMaterial(towerId);
  const mesh = new THREE.Mesh(geo, material);
  mesh.scale.setScalar(MOB_MODEL_SCALE.s);
  mesh.userData = {
    towerId, rootScale: MOB_MODEL_SCALE.s, tintMats: [createTintEntry(material)], lodObjs: []
  };
  return mesh;
}

const MOB_IDLE_POSE = { time: 0, stride: 0, attack: 0, jump: 0, pulse: 0 };
const MOB_SHIELD_GEOMETRY = new THREE.IcosahedronGeometry(1.65, 1);
const MOB_SHIELD_COLOR = { ash: 0xffa859, ice: 0x82e9ff, void: 0xcf7cff };
const mobVeilMaterial = new THREE.MeshStandardMaterial({
  vertexColors: true, transparent: true, opacity: 0.42, depthWrite: false,
  side: THREE.DoubleSide, roughness: 0.34, emissive: 0x2a075a, emissiveIntensity: 0.6
});

function createEnemyInstance({ towerId, type, animate, meshes }) {
  const root = new THREE.Group();
  const lit = new THREE.MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
    roughness: towerId === 'ice' ? 0.38 : 0.78,
    metalness: towerId === 'ice' ? 0.12 : 0.04
  });
  const glow = new THREE.MeshBasicMaterial({ vertexColors: true });
  const joints = {};
  for (const node of meshes) {
    const object = new THREE.Group();
    object.position.set(...node.position);
    (node.parent ? joints[node.parent] : root).add(object);
    joints[node.name] = object;
    if (node.lit) object.add(new THREE.Mesh(node.lit, lit));
    if (node.glow) object.add(new THREE.Mesh(node.glow, glow));
    if (node.veil) object.add(new THREE.Mesh(node.veil, mobVeilMaterial));
  }
  const rootScale = MOB_MODEL_SCALE[type];
  root.scale.setScalar(rootScale);
  root.userData = {
    towerId, rootScale, joints, animate, glow,
    tintMats: [createTintEntry(lit)], lodObjs: []
  };
  if (type === 'r') {
    const material = new THREE.MeshBasicMaterial({
      color: MOB_SHIELD_COLOR[towerId], wireframe: true, transparent: true,
      opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const shield = new THREE.Mesh(MOB_SHIELD_GEOMETRY, material);
    shield.scale.set(0.8, 1.02, 0.8);
    shield.visible = false;
    root.add(shield);
    root.userData.shield = shield;
  }
  return root;
}
