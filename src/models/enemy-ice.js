function buildIceMob(type, art) {
  const { joint, part, spike } = art;
  const still = [0, 0, 0];
  const sides = [-1, 1];
  const snow = 0xdff8ff;
  const frost = 0x9cdbef;
  const ice = 0x59a9d3;
  const blue = 0x306caa;
  const deep = 0x203c61;
  const dark = 0x152437;
  const cyan = 0x65efff;

  function gem(node, position, scale, color, rotation = still, glow = false) {
    part(node, new THREE.OctahedronGeometry(1), color, position, rotation, scale, glow);
  }

  function stone(node, position, scale, color, rotation = still) {
    part(node, new THREE.IcosahedronGeometry(1), color, position, rotation, scale);
  }

  // A closed shard with an irregular rim and separate ridges on its two faces.
  // Painting individual triangles keeps the ice readable without transparency.
  function shard(node, rim, crest, back, colors, backColor) {
    const a = new THREE.Vector3(...rim[0]);
    const edge = new THREE.Vector3(...rim[1]).sub(a);
    const face = new THREE.Vector3(...crest).sub(a);
    const outside = new THREE.Vector3(...crest).sub(new THREE.Vector3(...back));
    const reverse = edge.cross(face).dot(outside) < 0;
    const patches = new Map();
    function triangle(color, p, q, r) {
      if (!patches.has(color)) patches.set(color, []);
      patches.get(color).push(...p, ...q, ...r);
    }
    for (let i = 0; i < rim.length; i++) {
      const p = rim[i];
      const q = rim[(i + 1) % rim.length];
      triangle(colors[i % colors.length], reverse ? q : p, reverse ? p : q, crest);
      triangle(backColor, reverse ? p : q, reverse ? q : p, back);
    }
    for (const [color, vertices] of patches) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
      geo.computeVertexNormals();
      part(node, geo, color);
    }
  }

  if (type === 's') {
    // Мерзлявка — an icy moth with four crystal blades and a hanging icicle.
    const body = 'body';
    stone(body, [0, 0.04, -0.06], [0.36, 0.53, 0.30], blue);
    gem(body, [0, 0.03, 0.16], [0.27, 0.35, 0.23], frost);
    gem(body, [0, -0.07, 0.34], [0.16, 0.22, 0.11], cyan, still, true);
    gem(body, [0, 0.37, 0.10], [0.27, 0.28, 0.28], snow, [0.10, 0.22, 0]);
    spike(body, [0, -0.34, -0.01], [0, -0.89, 0.07], 0.23, 0.09, ice, false, 4);
    spike(body, [0, -0.78, 0.07], [0.05, -1.19, 0.03], 0.11, 0, frost, false, 4);
    for (const s of sides) {
      const wing = s < 0 ? 'leftWing' : 'rightWing';
      joint(wing, body);
      const p = (x, y, z) => [s * x, y, z];
      shard(wing, [p(0.21, 0.19, 0), p(0.62, 0.71, -0.12), p(1.75, 1.44, -0.25),
        p(1.45, 0.61, -0.21), p(0.78, 0.13, -0.13), p(0.34, -0.10, 0)],
      p(0.97, 0.58, 0.11), p(0.94, 0.61, -0.30),
      [ice, snow, frost, ice, blue, frost], blue);
      shard(wing, [p(0.22, -0.01, -0.06), p(0.81, -0.09, -0.11), p(1.48, -0.28, -0.27),
        p(1.15, -0.57, -0.17), p(0.67, -0.46, -0.06), p(0.31, -0.26, 0)],
      p(0.72, -0.27, 0.10), p(0.76, -0.29, -0.22),
      [frost, snow, ice, frost, blue], deep);
      spike(wing, p(0.52, 0.32, 0.055), p(1.56, 1.24, -0.15), 0.042, 0, frost, false, 3);
      gem(wing, p(1.10, 0.66, 0.02), [0.09, 0.49, 0.08], snow, [0.12, 0, -s * 0.94]);
      gem(wing, p(0.93, -0.35, 0.02), [0.10, 0.31, 0.06], snow, [0, 0, s * 1.08]);
      spike(body, p(0.12, 0.46, 0.16), p(0.29, 0.76, 0.07), 0.086, 0, frost, false, 4);
      gem(body, p(0.11, 0.34, 0.342), [0.067, 0.047, 0.026], deep, [0, 0, s * 0.17]);
      gem(body, p(0.11, 0.347, 0.363), [0.041, 0.025, 0.015], cyan, [0, 0, s * 0.17], true);
      spike(body, p(0.31, 0.04, 0.13), p(0.36, -0.35, 0.19), 0.08, 0, snow, false, 4);
    }
    return;
  }

  if (type === 'l') {
    // Морозный Скат — wide swept ice fins, a low wedge head, and a whip tail.
    const body = 'body';
    stone(body, [0, 0.39, 0.16], [0.45, 0.24, 0.83], blue);
    shard(body, [[-0.39, 0.40, 0.37], [-0.24, 0.38, 0.82], [0, 0.36, 1.01],
      [0.24, 0.38, 0.82], [0.39, 0.40, 0.37], [0.31, 0.38, -0.43],
      [0, 0.40, -0.72], [-0.31, 0.38, -0.43]],
    [0, 0.73, 0.31], [0, 0.20, 0.30], [frost, snow, frost, ice, snow, ice, blue, frost], deep);
    const tail = 'rayTail';
    const tailTip = 'rayTailTip';
    joint(tail, body, [0, 0.40, -0.61]);
    joint(tailTip, tail, [0.08, 0.01, -0.62]);
    spike(tail, [0, 0, 0.09], [0.08, 0.01, -0.62], 0.18, 0.08, ice, false, 4);
    spike(tailTip, [0, 0, 0.04], [0.23, 0.18, -0.54], 0.093, 0, frost, false, 4);
    spike(tailTip, [0.08, 0.06, -0.18], [-0.13, 0.05, -0.40], 0.059, 0, ice, false, 4);
    for (const s of sides) {
      const fin = s < 0 ? 'leftFin' : 'rightFin';
      joint(fin, body, [s * 0.26, 0.42, 0.08]);
      const p = (x, y, z) => [s * x, y, z];
      shard(fin, [p(-0.08, 0.03, 0.46), p(0.61, 0.14, 0.26), p(1.72, 0.29, -0.38),
        p(1.21, 0.02, -0.67), p(0.89, -0.02, -0.59), p(0.72, -0.02, -0.80),
        p(0.43, 0, -0.59), p(0.08, 0.03, -0.71)],
      p(0.58, 0.21, -0.18), p(0.55, -0.13, -0.20),
      [snow, frost, snow, ice, frost, ice, blue, frost], blue);
      gem(fin, p(0.53, 0.195, 0.06), [0.095, 0.07, 0.32], frost, [0, -s * 0.88, 0]);
      spike(fin, p(0.58, 0.222, -0.18), p(1.56, 0.282, -0.35), 0.044, 0, snow, false, 3);
      spike(fin, p(0.58, 0.217, -0.18), p(0.69, 0.004, -0.73), 0.031, 0, frost, false, 3);
      spike(body, p(0.31, 0.42, 0.49), p(0.38, 0.45, 0.93), 0.13, 0, snow, false, 4);
      gem(body, p(0.24, 0.52, 0.68), [0.102, 0.075, 0.10], deep, [0, s * 0.33, 0]);
      gem(body, p(0.25, 0.543, 0.739), [0.061, 0.037, 0.048], cyan, [0, s * 0.33, 0], true);
      for (let i = 0; i < 3; i++) {
        const z = 0.22 - 0.18 * i;
        spike(body, p(0.32, 0.32, z + 0.04), p(0.40, 0.375, z - 0.07), 0.033, 0.018, deep, false, 3);
      }
    }
    gem(body, [0, 0.63, 0.17], [0.16, 0.23, 0.28], frost, [0.27, 0.32, 0]);
    gem(body, [0, 0.57, -0.23], [0.114, 0.165, 0.24], ice, [0.19, 0.32, 0]);
    return (joints, pose) => {
      const flap = 0.07 * Math.sin(pose.time * 7);
      const angle = 0.08 + 0.46 * pose.jump + flap;
      joints.leftFin.rotation.z = -angle;
      joints.rightFin.rotation.z = angle;
      joints.leftFin.rotation.x = joints.rightFin.rotation.x = 0.16 * pose.jump - flap;
      joints.body.rotation.x = -0.29 * pose.jump;
      joints.rayTail.rotation.y = 0.24 * Math.sin(pose.time * 5.4);
      joints.rayTail.rotation.x = 0.27 * pose.jump;
      joints.rayTailTip.rotation.y = 0.32 * Math.sin(pose.time * 5.4 - 0.7);
    };
  }

  if (type === 't') {
    // Ледниковый Бивень — a hunched, broad glacier brute with luminous tusks.
    const chest = 'chest';
    joint(chest, 'body', [0, 1.53, -0.06]);
    stone('body', [0, 0.96, -0.13], [0.62, 0.45, 0.52], dark);
    stone(chest, [0, 0.18, -0.10], [0.92, 0.77, 0.62], deep);
    stone(chest, [0, 0.61, -0.28], [0.76, 0.52, 0.61], blue, [0.21, 0, 0.1]);
    gem(chest, [-0.22, 0.52, -0.55], [0.29, 1.13, 0.35], frost, [-0.29, 0.29, 0.32]);
    gem(chest, [0.34, 0.75, -0.55], [0.29, 0.80, 0.28], ice, [-0.31, -0.22, -0.18]);
    gem(chest, [0.1, 0.78, -0.38], [0.23, 0.68, 0.21], snow, [-0.29, 0.19, 0.03]);
    stone(chest, [0, 0.11, 0.49], [0.47, 0.38, 0.43], deep);
    stone(chest, [0, -0.035, 0.78], [0.31, 0.22, 0.28], dark);
    gem(chest, [0, 0.28, 0.73], [0.29, 0.38, 0.28], ice, [0.27, 0.2, 0]);
    gem(chest, [0, 0.35, 0.88], [0.13, 0.21, 0.10], frost, [0.24, 0, 0]);
    spike(chest, [-0.09, -0.16, 0.53], [0.04, -0.44, 0.49], 0.027, 0.015, cyan, true, 3);
    spike(chest, [0.04, -0.44, 0.49], [-0.12, -0.55, 0.40], 0.015, 0, cyan, true, 3);
    for (const s of sides) {
      const left = s < 0;
      const leg = left ? 'leftLeg' : 'rightLeg';
      const arm = left ? 'leftArm' : 'rightArm';
      const fist = left ? 'leftFist' : 'rightFist';
      const p = (x, y, z) => [s * x, y, z];
      joint(leg, 'body', p(0.43, 0.95, -0.16));
      stone(leg, p(0.05, -0.25, 0), [0.37, 0.43, 0.36], deep, [0.2, 0, -s * 0.24]);
      stone(leg, p(0.09, -0.53, 0.05), [0.33, 0.32, 0.34], blue);
      stone(leg, p(0.10, -0.78, 0.22), [0.39, 0.21, 0.48], dark, [0, s * 0.18, 0]);
      for (let i = 0; i < 3; i++) {
        gem(leg, [s * 0.10 + (i - 1) * 0.16, -0.83, 0.59], [0.10, 0.086, 0.21], ice, [0, s * 0.16, 0]);
      }
      stone(chest, p(0.55, -0.12, 0.34), [0.37, 0.45, 0.33], blue, [0, s * 0.20, -s * 0.16]);
      gem(chest, p(0.33, -0.32, 0.48), [0.24, 0.33, 0.14], deep, [0.16, s * 0.30, s * 0.25]);
      gem(chest, p(0.19, 0.14, 0.88), [0.13, 0.067, 0.046], dark, [0, s * 0.22, s * 0.27]);
      gem(chest, p(0.19, 0.15, 0.92), [0.091, 0.031, 0.018], cyan, [0, s * 0.22, s * 0.27], true);
      gem(chest, p(0.25, 0.21, 0.84), [0.23, 0.12, 0.18], frost, [0, s * 0.36, s * 0.27]);
      const tusk = [p(0.29, -0.12, 0.75), p(0.52, -0.20, 0.97), p(0.70, -0.04, 1.15), p(0.78, 0.33, 1.30)];
      spike(chest, tusk[0], tusk[1], 0.158, 0.137, ice);
      stone(chest, tusk[1], [0.131, 0.126, 0.134], frost);
      spike(chest, tusk[1], tusk[2], 0.137, 0.081, frost);
      stone(chest, tusk[2], [0.081, 0.081, 0.081], snow);
      spike(chest, tusk[2], tusk[3], 0.081, 0, snow);

      joint(arm, chest, p(0.79, 0.36, -0.04));
      stone(arm, p(0.07, 0, 0), [0.51, 0.52, 0.49], blue, [0.15, s * 0.32, 0]);
      stone(arm, p(0.14, 0.06, 0.14), [0.42, 0.28, 0.34], ice, [0.17, 0, s * 0.30]);
      gem(arm, p(0.22, 0.39, -0.12), [0.25, left ? 0.75 : 0.57, 0.28], frost, [-0.20, s * 0.25, -s * 0.43]);
      gem(arm, p(0.39, 0.22, 0.17), [0.21, 0.48, 0.18], ice, [-0.41, 0, -s * 0.72]);
      spike(arm, p(0.19, -0.21, 0.21), p(0.20, -0.70, 0.07), 0.14, 0, snow, false, 4);
      stone(arm, p(0.19, -0.39, -0.04), [0.30, 0.40, 0.31], deep, [0, 0, s * 0.16]);
      joint(fist, arm, p(0.17, -0.62, 0.01));
      stone(fist, p(0.08, -0.28, 0.12), [0.42, 0.52, 0.41], dark, [-0.26, 0, s * 0.11]);
      stone(fist, p(0.11, -0.25, 0.26), [0.34, 0.35, 0.28], blue, [0.1, s * 0.30, 0]);
      gem(fist, p(0.21, -0.12, 0.24), [0.24, 0.33, 0.19], ice, [-0.12, s * 0.34, -s * 0.28]);
      for (let i = 0; i < 3; i++) {
        gem(fist, [s * 0.08 + (i - 1) * 0.17, -0.48, 0.38 - i * 0.023], [0.114, 0.13, 0.14], i === 1 ? frost : ice);
      }
    }
    return (joints, pose) => {
      const lift = Math.max(0, -pose.attack);
      const slam = Math.max(0, pose.attack);
      joints.chest.rotation.x = 0.10 + 0.25 * slam - 0.19 * lift;
      joints.chest.rotation.y = 0.12 * pose.stride;
      joints.leftLeg.rotation.x = 0.25 * pose.stride;
      joints.rightLeg.rotation.x = -0.25 * pose.stride;
      joints.leftArm.rotation.x = -0.24 + 0.31 * pose.stride - 1.39 * lift - 0.31 * slam;
      joints.rightArm.rotation.x = -0.24 - 0.31 * pose.stride - 1.39 * lift - 0.31 * slam;
      joints.leftArm.rotation.z = -0.12 - 0.30 * lift;
      joints.rightArm.rotation.z = 0.12 + 0.30 * lift;
      joints.leftFist.rotation.x = joints.rightFist.rotation.x = -0.15 - 0.62 * lift + 0.23 * slam;
    };
  }

  if (type === 'r') {
    // Послушник Инея — hood and layered robes, crooked staff, casting hand.
    const body = 'body';
    const mantle = 'mantle';
    joint(mantle, body, [0, -0.19, -0.07]);
    part(mantle, new THREE.CylinderGeometry(0.26, 0.66, 1.20, 7), dark,
      [-0.04, -0.65, 0], [0.07, 0.31, -0.07], [1, 1, 0.64]);
    shard(mantle, [[-0.37, 0.47, -0.15], [0.33, 0.48, -0.19], [0.58, -0.76, -0.29],
      [0.70, -1.05, -0.42], [0.26, -1.21, -0.49], [-0.12, -1.15, -0.61],
      [-0.68, -1.29, -0.63], [-1.03, -1.10, -0.65], [-0.73, -0.66, -0.42]],
    [-0.15, -0.44, -0.59], [0, -0.50, -0.09], [deep, blue, dark, deep, dark, blue, deep, deep], deep);
    for (const s of sides) {
      const p = (x, y, z) => [s * x, y, z];
      shard(mantle, [p(0.08, 0.08, 0.24), p(0.30, 0.05, 0.24), p(0.60, -1.05, 0.38),
        p(0.20, -1.27, 0.41), p(0.07, -1.09, 0.44)],
      p(0.30, -0.71, 0.46), p(0.26, -0.70, 0.15), [deep, ice, blue, deep, blue], dark);
      spike(mantle, p(0.14, -0.20, 0.37), p(0.31, -1.10, 0.46), 0.034, 0.018, frost, false, 3);
      gem(body, p(0.22, -1.43, 0.26), [0.17, 0.10, 0.24], dark, [0, -s * 0.26, 0]);
    }
    stone(body, [0, 0.23, 0.02], [0.37, 0.56, 0.28], deep);
    spike(body, [-0.25, -0.17, 0.26], [0.24, -0.14, 0.27], 0.063, 0.057, dark, false, 4);
    gem(body, [0, -0.16, 0.32], [0.102, 0.084, 0.044], frost);
    gem(body, [0, 0.28, 0.32], [0.11, 0.15, 0.077], ice);
    gem(body, [0, 0.29, 0.38], [0.067, 0.092, 0.037], cyan, still, true);
    stone(body, [0, 0.98, -0.02], [0.36, 0.44, 0.35], blue);
    gem(body, [0, 1.18, -0.04], [0.28, 0.44, 0.25], frost, [-0.22, 0, 0]);
    gem(body, [0, 1.00, 0.275], [0.21, 0.27, 0.074], dark);
    gem(body, [0, 0.783, 0.29], [0.145, 0.16, 0.099], deep);
    for (const s of sides) {
      const p = (x, y, z) => [s * x, y, z];
      shard(body, [p(0, 1.45, 0.08), p(0.23, 1.24, 0.16), p(0.34, 1.07, 0.20),
        p(0.31, 0.77, 0.19), p(0.17, 0.63, 0.32), p(0.13, 0.92, 0.36), p(0.09, 1.19, 0.33)],
      p(0.21, 1.10, 0.38), p(0.16, 1.10, 0.12), [ice, frost, blue, frost, snow, frost, snow], blue);
      gem(body, p(0.076, 1.018, 0.346), [0.045, 0.026, 0.017], cyan, [0, 0, s * 0.17], true);
      stone(body, p(0.28, 0.53, -0.01), [0.26, 0.22, 0.29], frost, [0.19, s * 0.32, s * 0.20]);
      spike(body, p(0.29, 0.56, 0.28), p(0.11, 0.25, 0.34), 0.077, 0.028, snow, false, 4);
      spike(body, p(0.41, 0.58, 0.13), p(0.56, 0.47, 0.15), 0.085, 0, ice, false, 4);
    }
    const staff = 'staff';
    joint(staff, body, [0.76, 0.08, 0.44]);
    spike(body, [0.30, 0.48, 0.05], [0.49, 0.03, 0.22], 0.18, 0.13, blue, false, 6);
    spike(body, [0.49, 0.03, 0.22], [0.75, 0.08, 0.43], 0.134, 0.085, deep, false, 6);
    stone(staff, [0, 0, 0], [0.12, 0.105, 0.12], frost);
    spike(staff, [0.02, -1.47, -0.11], [-0.025, 0.65, 0.045], 0.048, 0.057, dark);
    spike(staff, [-0.025, 0.65, 0.045], [0.04, 0.81, 0.06], 0.08, 0.10, ice);
    spike(staff, [0.02, -1.47, -0.11], [0.02, -1.57, -0.12], 0.075, 0, blue);
    const focus = 'staffFocus';
    joint(focus, staff, [0.06, 1.09, 0.08]);
    for (const s of sides) {
      const base = [0.04, 0.77, 0.062];
      const side = [0.06 + s * 0.21, 1.05, 0.08 + s * 0.025];
      const crown = [0.05 + s * 0.082, 1.33, 0.08];
      spike(staff, base, side, 0.085, 0.081, ice, false, 4);
      spike(staff, side, crown, 0.080, 0.060, frost, false, 4);
      spike(staff, crown, [0.05 + s * 0.036, 1.43, 0.09], 0.061, 0, snow, false, 4);
      gem(staff, side, [0.096, 0.10, 0.098], frost);
    }
    gem(focus, [0, 0, 0], [0.077, 0.18, 0.077], cyan, still, true);
    const palm = 'palm';
    joint(palm, body, [-0.56, 0.07, 0.25]);
    spike(body, [-0.32, 0.48, -0.01], [-0.53, 0.14, 0.16], 0.21, 0.14, deep, false, 6);
    spike(palm, [0.04, 0.08, -0.10], [-0.28, 0.13, 0.22], 0.145, 0.094, blue, false, 6);
    gem(palm, [-0.31, 0.15, 0.26], [0.105, 0.074, 0.122], frost, [0.37, -0.34, 0]);
    gem(palm, [-0.46, 0.42, 0.29], [0.051, 0.139, 0.055], cyan, [0.11, 0.04, 0.27], true);
    gem(palm, [-0.59, 0.32, 0.37], [0.040, 0.086, 0.037], ice, [0.24, 0, -0.34]);
    return (joints, pose) => {
      const drift = Math.sin(pose.time * 2.4);
      joints.mantle.rotation.y = 0.09 * drift + 0.07 * pose.stride;
      joints.mantle.rotation.x = 0.04 * drift;
      joints.staff.rotation.z = -0.10 - 0.15 * pose.pulse + 0.035 * drift;
      joints.staff.rotation.x = -0.27 * pose.pulse;
      joints.staffFocus.rotation.y = pose.time * 1.8;
      joints.staffFocus.scale.setScalar(0.9 + 0.1 * drift + 0.45 * pose.pulse);
      joints.palm.rotation.x = -0.52 * pose.pulse + 0.08 * drift;
      joints.palm.rotation.z = -0.38 * pose.pulse;
    };
  }
}
