function buildAshScorpion(art) {
  const basalt = new THREE.DodecahedronGeometry(1, 0);
  const chip = new THREE.IcosahedronGeometry(1, 0);
  const pore = new THREE.CircleGeometry(1, 7);
  const rim = new THREE.RingGeometry(0.69, 1, 7);
  const shell = 0x332a2c;
  const edge = 0x53403a;
  const cinder = 0xbd3920;
  const slag = 0xff741e;

  art.part('body', basalt, shell, [0, 0.72, -0.13], [0.16, 0, 0], [0.73, 0.39, 1.04]);
  art.part('body', basalt, 0x463532, [0, 0.83, 0.47], [0.18, 0, 0], [0.64, 0.32, 0.5]);
  for (let i = 0; i < 4; i++) {
    const z = 0.29 - i * 0.29;
    const width = 0.69 - i * 0.07;
    const y = 0.99 - i * 0.035;
    art.part('body', basalt, i % 2 ? 0x483b38 : 0x52413a, [0, y, z], [0.16, 0.045 * (i - 1), 0], [width, 0.26, 0.249]);
    art.spike('body', [-width * 0.87, y + 0.13, z - 0.19], [width * 0.87, y + 0.13, z - 0.19], 0.019, 0.016, cinder, true, 4);
    for (const side of [-1, 1]) {
      art.spike('body', [side * width * 0.61, y, z], [side * (width + 0.08), y + 0.17, z - 0.12], 0.146, 0, edge, false, 4);
      for (let j = 0; j < 2; j++) {
        const x = side * width * (j ? 0.57 : 0.26);
        const spotY = y + (j ? 0.207 : 0.236);
        const spotZ = z + (j ? -0.022 : 0.045) + 0.023 * side;
        const size = 0.042 + 0.011 * ((i + j + side + 2) % 3);
        const rotation = [-1.46, 0, side * (j ? -0.28 : -0.07)];
        art.part('body', rim, 0x67534a, [x, spotY, spotZ], rotation, [size, size * 0.85, 1]);
        art.part('body', pore, 0x20191b, [x, spotY + 0.002, spotZ], rotation, [size * 0.72, size * 0.61, 1]);
      }
    }
  }

  const legs = [];
  for (const side of [-1, 1]) {
    art.part('body', chip, edge, [0.31 * side, 0.86, 0.72], [0.23, 0.22 * side, 0.48], [0.32, 0.23, 0.25]);
    art.spike('body', [0.1 * side, 0.9, 0.89], [0.36 * side, 0.96, 0.84], 0.05, 0.014, slag, true, 4);
    art.spike('body', [0.11 * side, 0.91, 0.915], [0.25 * side, 0.945, 0.888], 0.023, 0.008, 0xffbf57, true, 3);
    art.spike('body', [0.2 * side, 0.66, 0.74], [0.33 * side, 0.49, 1.02], 0.10, 0.014, edge, false, 4);

    for (let i = 0; i < 4; i++) {
      const leg = `leg${side}_${i}`;
      const calf = `${leg}Calf`;
      legs.push({ leg, calf, side, phase: i % 2 ? side : -side });
      art.joint(leg, 'body', [side * (0.54 - i * 0.025), 0.69, 0.46 - i * 0.32]);
      const knee = [side * (0.59 + 0.095 * Math.sin(i)), 0.14 + 0.021 * i, (1.25 - i) * 0.34];
      art.spike(leg, [0, 0, 0], knee, 0.151, 0.135, edge, false, 5);
      art.part(leg, chip, 0x655046, knee, [0.32, i * 0.4, 0.28 * side], [0.19, 0.159, 0.175]);
      art.spike(leg, knee, [knee[0] + 0.125 * side, knee[1] + 0.23, knee[2] - 0.06], 0.107, 0, 0x635147, false, 4);

      art.joint(calf, leg, knee);
      const ankle = [side * 0.34, -0.68 - 0.021 * i, (1.25 - i) * 0.055];
      const toe = [side * 0.49, -0.815 - 0.021 * i, ankle[2] + 0.19];
      art.spike(calf, [0, 0, 0], ankle, 0.136, 0.074, 0x403639, false, 4);
      art.spike(calf, ankle, toe, 0.085, 0, 0x6a5347, false, 4);
      for (let tooth = 1; tooth <= 3; tooth++) {
        const k = tooth * 0.24;
        const x = ankle[0] * k;
        const y = ankle[1] * k;
        const z = ankle[2] * k;
        art.spike(calf, [x, y, z], [x + side * (0.19 - 0.019 * tooth), y - 0.13, z - 0.086], 0.081 - 0.013 * tooth, 0, 0x655043, false, 4);
      }
    }

    const claw = side < 0 ? 'leftClaw' : 'rightClaw';
    const jaw = `${claw}Jaw`;
    art.joint(claw, 'body', [0.43 * side, 0.69, 0.57]);
    const elbow = [0.66 * side, -0.045, 0.25];
    const wrist = [0.49 * side, -0.14, 0.73];
    art.spike(claw, [0, 0, 0], elbow, 0.204, 0.183, shell, false, 5);
    art.spike(claw, elbow, wrist, 0.19, 0.225, edge, false, 5);
    art.part(claw, basalt, 0x4a3731, [wrist[0], -0.13, 0.9], [0.2, -0.16 * side, 0], [0.42, 0.285, 0.46]);
    art.part(claw, chip, 0x6e5042, [wrist[0] + 0.047 * side, 0.045, 0.87], [0.3, 0.3 * side, 0.17], [0.32, 0.18, 0.35]);
    art.spike(claw, [0.53 * side, 0.197, 0.79], [0.71 * side, 0.157, 1.065], 0.028, 0.041, slag, true, 4);
    art.spike(claw, [0.71 * side, 0.157, 1.065], [0.66 * side, 0.067, 1.22], 0.041, 0.012, cinder, true, 4);
    art.spike(claw, [0.72 * side, -0.095, 0.96], [0.81 * side, -0.13, 1.27], 0.231, 0.148, 0x574039, false, 5);
    art.spike(claw, [0.81 * side, -0.13, 1.27], [0.49 * side, -0.12, 1.57], 0.148, 0.012, 0x9c4f35, false, 5);
    art.spike(claw, [0.69 * side, -0.07, 1.27], [0.51 * side, -0.085, 1.553], 0.051, 0.009, slag, true, 4);
    art.joint(jaw, claw, [0.27 * side, -0.155, 0.95]);
    art.spike(jaw, [0, 0, 0], [-0.13 * side, -0.012, 0.289], 0.193, 0.124, 0x59423b, false, 5);
    art.spike(jaw, [-0.13 * side, -0.012, 0.289], [0.18 * side, 0.009, 0.51], 0.126, 0.012, 0x95533b, false, 5);
    art.spike(jaw, [-0.045 * side, 0.031, 0.29], [0.164 * side, 0.041, 0.498], 0.044, 0.01, slag, true, 4);
  }

  art.joint('tailRoot', 'body', [0, 0.88, -0.85]);
  const tail = [[0, 0, 0], [0, 0.26, -0.28], [0.02, 0.6, -0.43], [0.04, 0.94, -0.39],
    [0.065, 1.24, -0.19], [0.07, 1.47, 0.09], [0.05, 1.57, 0.39]];
  const pivot = tail[3];
  const localTail = ([x, y, z]) => [x - pivot[0], y - pivot[1], z - pivot[2]];
  art.joint('tailTip', 'tailRoot', pivot);
  for (let i = 0; i < tail.length - 1; i++) {
    const name = i < 3 ? 'tailRoot' : 'tailTip';
    const from = i < 3 ? tail[i] : localTail(tail[i]);
    const to = i < 3 ? tail[i + 1] : localTail(tail[i + 1]);
    const size = 0.224 - i * 0.014;
    const [x, y, z] = to;
    art.spike(name, from, to, size * 0.76, size * 0.65, 0x673022, false, 6);
    art.part(name, basalt, i % 2 ? edge : shell, to, [0.42 - i * 0.21, 0.14, i * 0.21], [size, size * 1.12, size * 0.94]);
    art.spike(name, [x - size * 0.79, y - 0.077, z + 0.08], [x + size * 0.78, y - 0.06, z + 0.09], 0.026, 0.019, cinder, true, 4);
    art.spike(name, [x, y + 0.069, z - 0.03], [x - 0.04, y + 0.187, z - 0.18], 0.085, 0, edge, false, 4);
  }
  art.joint('crucible', 'tailTip', localTail(tail[6]));
  const crucible = new THREE.CylinderGeometry(1, 0.58, 1, 7);
  const brokenLip = new THREE.TorusGeometry(1, 0.16, 4, 12, Math.PI * 1.63);
  art.part('crucible', crucible, 0x513630, [0, -0.03, 0.22], [-0.16, 0.1, 0], [0.262, 0.272, 0.281]);
  art.part('crucible', brokenLip, 0x66433b, [0, 0.1, 0.192], [-1.73, 0, -0.56], [0.256, 0.27, 0.247]);
  art.part('crucible', pore, slag, [0, 0.118, 0.194], [-1.73, 0, 0.12], [0.22, 0.237, 1], true);
  art.part('crucible', chip, 0xffb93d, [-0.045, 0.135, 0.22], [0.2, 0.1, 0.14], [0.115, 0.036, 0.128], true);
  art.spike('crucible', [-0.105, 0.091, 0.35], [0, 0.06, 0.521], 0.117, 0.046, edge, false, 4);
  art.spike('crucible', [0, 0.081, 0.39], [0.013, -0.036, 0.504], 0.053, 0.031, slag, true, 5);
  art.spike('crucible', [0.013, -0.036, 0.504], [0.019, -0.158, 0.52], 0.032, 0.008, 0xff9b32, true, 4);
  art.part('crucible', chip, 0xff801d, [0.023, -0.225, 0.54], [0.27, 0, 0], [0.037, 0.06, 0.042], true);

  return (joints, { time, stride, attack, jump, pulse }) => {
    const tuck = Math.max(0, jump);
    const brace = Math.min(0, jump);
    const pour = Math.max(0, pulse - 0.58) * 2.38;
    const draw = Math.min(0.58, pulse);
    const gait = stride + Math.sin(time * 18) * 0.52 * tuck;
    for (const { leg, calf, side, phase } of legs) {
      const step = phase * gait;
      joints[leg].rotation.y = side * step * 0.36;
      joints[leg].rotation.z = side * (Math.max(0, step) * 0.19 + 0.31 * tuck + 0.21 * brace);
      joints[calf].rotation.z = side * (-Math.max(0, step) * 0.24 - 0.52 * tuck - 0.12 * brace);
    }
    joints.body.position.y = Math.abs(stride) * 0.046 + 0.095 * brace;
    joints.leftClaw.rotation.y = -0.06 + 0.47 * attack + 0.07 * stride - 0.1 * draw;
    joints.rightClaw.rotation.y = 0.06 - 0.47 * attack + 0.07 * stride + 0.1 * draw;
    joints.leftClaw.rotation.x = -0.26 * attack + 0.055 * stride;
    joints.rightClaw.rotation.x = -0.26 * attack - 0.055 * stride;
    joints.leftClawJaw.rotation.y = 0.04 - 0.34 * attack;
    joints.rightClawJaw.rotation.y = -0.04 + 0.34 * attack;
    joints.tailRoot.rotation.x = Math.sin(time * 3.2) * 0.055 + 0.31 * pour - 0.37 * draw - 0.16 * tuck;
    joints.tailRoot.rotation.z = 0.135 * stride;
    joints.tailTip.rotation.x = 0.28 * pour - 0.17 * draw;
    joints.tailTip.rotation.z = Math.sin(time * 5.4) * 0.06 + 0.12 * stride;
    joints.crucible.rotation.x = 0.56 * pour - 0.18 * draw;
  };
}

const ASH_SCORPION_DURATION = {
  'claw-windup': 0.46,
  claw: 0.39,
  'slag-windup': 0.76,
  slag: 0.49,
  'rush-windup': 0.28,
  rush: 0.43,
  'rush-recover': 0.18,
  'dodge-windup': 0.16,
  dodge: 0.43
};

function ashScorpionAction(ai, name) {
  ai.action = name;
  ai.time = 0;
}

function ashScorpionFace(enemy, ai, dx, dz) {
  const distance = hypot2D(dx, dz);
  if (distance < 0.001) return;
  ai.fx = dx / distance;
  ai.fz = dz / distance;
  enemy.facingYaw = Math.atan2(ai.fx, ai.fz);
}

function ashScorpionSetMotion(motion, vx, vz) {
  motion.navigate = false;
  motion.vx = vx;
  motion.vz = vz;
}

// Ray against the same inflated block faces used by isArenaBarrierAt. Never climb seals.
function ashScorpionWallAhead(enemy, ai, dx, dz, reach) {
  collectNearbyBlocks(enemy.x, enemy.z, Math.floor(enemy.y / 14), _candidateBlockIndices);
  let wall = null;
  let nearest = reach;
  for (let i = 0; i < _candidateBlockIndices.length; i++) {
    const b = blocks[_candidateBlockIndices[i]];
    if (b[7] !== 9 || b[5] - enemy.y < 1.25 || b[5] - enemy.y > 6.1 || b[4] > enemy.y + 0.55) continue;
    let enterX = -Infinity, exitX = Infinity;
    let enterZ = -Infinity, exitZ = Infinity;
    if (Math.abs(dx) > 0.0001) {
      enterX = ((dx > 0 ? b[0] - 0.4 : b[1] + 0.4) - enemy.x) / dx;
      exitX = ((dx > 0 ? b[1] + 0.4 : b[0] - 0.4) - enemy.x) / dx;
    } else if (enemy.x <= b[0] - 0.4 || enemy.x >= b[1] + 0.4) continue;
    if (Math.abs(dz) > 0.0001) {
      enterZ = ((dz > 0 ? b[2] - 0.4 : b[3] + 0.4) - enemy.z) / dz;
      exitZ = ((dz > 0 ? b[3] + 0.4 : b[2] - 0.4) - enemy.z) / dz;
    } else if (enemy.z <= b[2] - 0.4 || enemy.z >= b[3] + 0.4) continue;
    const enter = Math.max(enterX, enterZ);
    if (enter < -0.01 || enter > nearest || Math.min(exitX, exitZ) <= Math.max(0, enter)) continue;
    const xFace = enterX >= enterZ;
    const across = xFace ? enemy.z + dz * enter : enemy.x + dx * enter;
    const min = b[xFace ? 2 : 0], max = b[xFace ? 3 : 1];
    if (across < min + 0.38 || across > max - 0.38) continue;
    wall = b;
    nearest = enter;
    ai.wallDX = xFace ? Math.sign(dx) : 0;
    ai.wallDZ = xFace ? 0 : Math.sign(dz);
  }
  return wall;
}

function ashScorpionStartWall(enemy, ai, groundY, dx, dz) {
  const wall = ashScorpionWallAhead(enemy, ai, dx, dz, 0.38);
  if (!wall) return false;
  const { wallDX, wallDZ } = ai;
  // Climb where the front legs are already lined up with the face, not around a corner.
  const across = wallDX ? enemy.z : enemy.x;
  const min = wall[wallDX ? 2 : 0], max = wall[wallDX ? 3 : 1];
  if (across < min + 0.36 || across > max - 0.36) return false;
  const near = wallDX ? wall[wallDX > 0 ? 0 : 1] : wall[wallDZ > 0 ? 2 : 3];
  const far = wallDX ? wall[wallDX > 0 ? 1 : 0] : wall[wallDZ > 0 ? 3 : 2];
  const exitX = wallDX ? far + wallDX * 0.66 : enemy.x;
  const exitZ = wallDZ ? far + wallDZ * 0.66 : enemy.z;
  const exitGround = getGroundHeightAt(exitX, groundY + 1.2, exitZ);
  const course = fortressCourseByFloor[enemy.fortressFloor];
  const canCross = exitGround >= groundY - 1.65 && exitGround <= wall[5] && exitGround > state.lavaY + 0.2 &&
    (!course || getFortressCourseTileAt(course, exitX, exitZ)) && !isArenaBarrierAt(exitX, exitGround, exitZ);
  enemy.ashWall = wall;
  enemy.ashWallPhase = 'climb';
  enemy.jumpState = 'air';
  ai.wallStartX = enemy.x;
  ai.wallStartZ = enemy.z;
  ai.wallEndX = canCross ? exitX : wallDX ? near + wallDX * 0.92 : enemy.x;
  ai.wallEndZ = canCross ? exitZ : wallDZ ? near + wallDZ * 0.92 : enemy.z;
  ai.wallNeedsReturn = !canCross;
  ai.wallClock = 0;
  ashScorpionAction(ai, 'prowl');
  ashScorpionFace(enemy, ai, wallDX, wallDZ);
  spawnSparkBurst(enemy.x, enemy.y + 0.13, enemy.z, 9, 'takeoff');
  return true;
}

function ashScorpionStepWall(enemy, ai, dt, groundY, blocked) {
  ai.wallClock += dt;
  const phase = enemy.ashWallPhase;
  const top = enemy.ashWall[5] + 0.055;
  if (phase === 'climb') {
    enemy.y = Math.min(top, enemy.y + 4.5 * dt);
    enemy.pitch += (-1.14 - enemy.pitch) * Math.min(1, 12 * dt);
    enemy.jumpPose = 0.31 + Math.sin(ai.wallClock * 17) * 0.16;
    if (enemy.y >= top) enemy.ashWallPhase = 'crest';
  } else if (phase === 'crest') {
    enemy.pitch *= Math.max(0, 1 - 9 * dt);
    const arrived = hypot2D(ai.wallEndX - enemy.x, ai.wallEndZ - enemy.z) < 0.035;
    if (blocked || (arrived && ai.wallNeedsReturn)) {
      if (ai.wallEndX !== ai.wallStartX || ai.wallEndZ !== ai.wallStartZ) {
        ai.wallEndX = ai.wallStartX;
        ai.wallEndZ = ai.wallStartZ;
        ai.wallNeedsReturn = false;
        ashScorpionFace(enemy, ai, -ai.wallDX, -ai.wallDZ);
      } else {
        enemy.ashWallPhase = 'descend';
      }
    } else if (arrived) {
      enemy.ashWallPhase = 'descend';
    }
  } else {
    enemy.y = Math.max(groundY, enemy.y - 6.1 * dt);
    enemy.pitch += (0.37 - enemy.pitch) * Math.min(1, 11 * dt);
    enemy.jumpPose = 0.38;
    if (enemy.y <= groundY + 0.01) {
      enemy.ashWall = null;
      enemy.ashWallPhase = null;
      enemy.jumpState = 'idle';
      ai.wallCooldown = 3.4;
      ashScorpionAction(ai, 'rush-recover');
      spawnSparkBurst(enemy.x, groundY + 0.06, enemy.z, 11, 'land');
    }
  }
}

function ashScorpionAimDodge(enemy, ai, target) {
  const awayX = enemy.x - target.x, awayZ = enemy.z - target.z;
  const distance = hypot2D(awayX, awayZ);
  if (distance < 0.01) return false;
  const ux = awayX / distance, uz = awayZ / distance;
  const side = Math.random() < 0.5 ? -1 : 1;
  for (let i = 0; i < 2; i++) {
    const turn = i ? -side : side;
    const dx = ux * 0.36 - uz * turn * 0.93295;
    const dz = uz * 0.36 + ux * turn * 0.93295;
    let safe = true;
    for (let distance = 1.05; distance <= 3.15; distance += 1.05) {
      const x = enemy.x + dx * distance, z = enemy.z + dz * distance;
      const y = getGroundHeightAt(x, enemy.y, z);
      if (y < enemy.y - 1.05 || y > enemy.y + 0.68 || isArenaBarrierAt(x, enemy.y, z)) {
        safe = false;
        break;
      }
    }
    if (safe) {
      ai.dodgeX = dx;
      ai.dodgeZ = dz;
      ai.dodgeSide = turn;
      return true;
    }
  }
  return false;
}

function ashScorpionCanGrab(enemy, target, dx, dz) {
  return Math.abs(target.y - enemy.y) <= 1.25 &&
    !isArenaBarrierAt(enemy.x + dx * 0.63, enemy.y, enemy.z + dz * 0.63) &&
    !isArenaBarrierAt(target.x, enemy.y, target.z);
}

function ashScorpionFlare(enemy, ai) {
  const originX = enemy.x + ai.fx * 0.4;
  const originZ = enemy.z + ai.fz * 0.4;
  const originY = enemy.y + 1.48;
  for (let i = -2; i <= 2; i++) {
    const angle = i * 0.29;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const range = ai.slagRange * (1 - Math.abs(i) * 0.083);
    const x = enemy.x + (ai.fx * cos + ai.fz * sin) * range;
    const z = enemy.z + (ai.fz * cos - ai.fx * sin) * range;
    const y = getGroundHeightAt(x, enemy.y + 1.4, z);
    if (y < enemy.y - 2.4) continue;
    spawnAshMortar(enemy, originX, originY, originZ, x, y, z, 12, 1.13, 0.37 + range * 0.05);
  }
  spawnSparkBurst(originX, originY, originZ, 18, 'takeoff');
}

const ASH_SCORPION = {
  hp: 86,
  speed: 3.55,
  radius: 0.88,

  init(enemy) {
    enemy.ashScorpion = {
      action: 'prowl', time: 0, hp: enemy.hp, fx: 0, fz: 1,
      clawCooldown: 0.34, slagCooldown: 0.8 + Math.random() * 0.6,
      rushCooldown: 0.4 + Math.random() * 0.5, dodgeCooldown: 0.9,
      wallCooldown: 0
    };
    enemy.pitch = 0;
    enemy.roll = 0;
  },

  move(enemy, target, dt, motion) {
    const ai = enemy.ashScorpion;
    if (enemy.ashWall) {
      ashScorpionSetMotion(motion, 0, 0);
      if (enemy.ashWallPhase === 'crest') {
        const dx = ai.wallEndX - enemy.x, dz = ai.wallEndZ - enemy.z;
        const distance = hypot2D(dx, dz);
        const k = distance > 0 && dt > 0 ? Math.min(6 / distance, 1 / dt) : 0;
        ashScorpionSetMotion(motion, dx * k, dz * k);
      }
      return;
    }
    if (ai.action === 'rush') {
      const speed = Math.min(11.2, motion.speed * 2.85);
      ashScorpionSetMotion(motion, ai.fx * speed, ai.fz * speed);
    } else if (ai.action === 'dodge') {
      const speed = ai.dodgeBlocked ? 0 : Math.min(7.1, motion.speed * 2.15);
      ashScorpionSetMotion(motion, ai.dodgeX * speed, ai.dodgeZ * speed);
    } else if (ai.action === 'claw-windup' && ai.time > ASH_SCORPION_DURATION['claw-windup'] * 0.73 &&
      motion.distance > 1.21) {
      const speed = Math.min(motion.speed * 1.45, (motion.distance - 1.21) / dt);
      ashScorpionSetMotion(motion, ai.fx * speed, ai.fz * speed);
    } else if (ai.action !== 'prowl') {
      ashScorpionSetMotion(motion, 0, 0);
    } else if (motion.distance < 1.45 && Math.abs(target.y - enemy.y) < 1.25) {
      ashScorpionSetMotion(motion, 0, 0);
    } else if (ai.wallCooldown <= 0 && motion.distance > 2.9 && motion.distance < 12 &&
      Math.abs(target.y - enemy.y) < 6.1 && ashScorpionWallAhead(enemy, ai, motion.ux, motion.uz, 1.55)) {
      // Approach climbable rubble directly instead of letting normal pursuit route around it.
      motion.navigate = false;
    }
  },

  step(enemy, target, dt, groundY, range, blocked) {
    const ai = enemy.ashScorpion;
    const wasHit = enemy.hp < ai.hp - 0.05;
    ai.hp = enemy.hp;
    ai.clawCooldown -= dt;
    ai.slagCooldown -= dt;
    ai.rushCooldown -= dt;
    ai.dodgeCooldown -= dt;
    ai.wallCooldown -= dt;
    enemy.attackPose = 0;
    enemy.pulsePose = 0;
    enemy.jumpPose = 0;
    enemy.roll *= Math.max(0, 1 - 9 * dt);
    if (enemy.ashWall) {
      ashScorpionStepWall(enemy, ai, dt, groundY, blocked);
      return;
    }
    enemy.pitch *= Math.max(0, 1 - 9 * dt);
    const action = ai.action;
    if (action !== 'dodge') ashMobGround(enemy, groundY, dt);
    const dx = target.x - enemy.x, dz = target.z - enemy.z;
    const dy = Math.abs(target.y - enemy.y);
    const duration = ASH_SCORPION_DURATION[action];
    const k = duration ? Math.min(1, (ai.time += dt) / duration) : 0;
    switch (action) {
      case 'claw-windup':
        if (k < 0.48) ashScorpionFace(enemy, ai, dx, dz);
        enemy.attackPose = -k;
        if (k === 1) {
          if (range <= 1.91 && dx * ai.fx + dz * ai.fz >= range * 0.64 && ashScorpionCanGrab(enemy, target, dx, dz)) {
            const hp = target.hp;
            ashMobHit(enemy, target, 21);
            if (target.hp < hp) target.ashGripTimer = Math.max(target.ashGripTimer || 0, 0.45);
          }
          enemy.attackPose = 1;
          spawnSparkBurst(enemy.x + ai.fx * 1.03, enemy.y + 0.34, enemy.z + ai.fz * 1.03, 9, 'land');
          ai.clawCooldown = 1.06;
          ashScorpionAction(ai, 'claw');
        }
        break;
      case 'claw':
        enemy.attackPose = 1 - k;
        if (k === 1) ashScorpionAction(ai, 'prowl');
        break;
      case 'slag-windup':
        if (k < 0.42) {
          ashScorpionFace(enemy, ai, dx, dz);
          ai.slagRange = Math.max(3.3, Math.min(9.6, range));
        }
        enemy.pulsePose = 0.15 + k * 0.43;
        if (k === 1) {
          enemy.pulsePose = 1;
          ashScorpionFlare(enemy, ai);
          ai.slagCooldown = 4.35;
          ashScorpionAction(ai, 'slag');
        }
        break;
      case 'slag':
        enemy.pulsePose = 1 - k;
        if (k === 1) ashScorpionAction(ai, 'prowl');
        break;
      case 'rush-windup':
        enemy.jumpPose = -0.62 * k;
        if (k === 1) {
          ashScorpionAction(ai, 'rush');
          spawnSparkBurst(enemy.x, groundY + 0.12, enemy.z, 12, 'takeoff');
        }
        break;
      case 'rush':
        enemy.jumpPose = -0.23;
        if (blocked && ai.wallCooldown <= 0 && ashScorpionStartWall(enemy, ai, groundY, ai.fx, ai.fz)) break;
        if (k === 1 || blocked || (dy < 1.25 && (range < 1.72 || dx * ai.fx + dz * ai.fz < 0))) {
          ashScorpionAction(ai, 'rush-recover');
        }
        break;
      case 'rush-recover':
        if (k === 1) ashScorpionAction(ai, 'prowl');
        break;
      case 'dodge-windup':
        enemy.jumpPose = -0.85 * k;
        if (k === 1) {
          ai.dodgeY = enemy.y;
          ai.dodgeBlocked = false;
          ashScorpionAction(ai, 'dodge');
          spawnSparkBurst(enemy.x, groundY + 0.08, enemy.z, 8, 'takeoff');
        }
        break;
      case 'dodge': {
        if (blocked) ai.dodgeBlocked = true;
        const arc = 4 * k * (1 - k);
        enemy.y = Math.max(groundY, ai.dodgeY + (groundY - ai.dodgeY) * k + 0.78 * arc);
        enemy.jumpPose = arc;
        enemy.roll = ai.dodgeSide * 0.24 * arc;
        if (k === 1) {
          ashScorpionAction(ai, 'prowl');
          spawnSparkBurst(enemy.x, groundY + 0.05, enemy.z, 8, 'land');
        }
        break;
      }
      default: {
        enemy.facingYaw = undefined;
        if (blocked && ai.wallCooldown <= 0 && range > 0.01 && range < 13 &&
          ashScorpionStartWall(enemy, ai, groundY, dx / range, dz / range)) break;
        if (dy > 2.8) break;
        if (ai.dodgeCooldown <= 0 && ((wasHit && range < 7.2) || (range < 1.38 && ai.clawCooldown > 0.3)) &&
          ashScorpionAimDodge(enemy, ai, target)) {
          ashScorpionFace(enemy, ai, dx, dz);
          ai.dodgeCooldown = 2.9;
          ashScorpionAction(ai, 'dodge-windup');
        } else if (ai.clawCooldown <= 0 && range < 2.03 && ashScorpionCanGrab(enemy, target, dx, dz)) {
          ashScorpionFace(enemy, ai, dx, dz);
          ashScorpionAction(ai, 'claw-windup');
        } else if (ai.slagCooldown <= 0 && range > 2.7 && range < 10.1) {
          ashScorpionFace(enemy, ai, dx, dz);
          ai.slagRange = Math.max(3.3, Math.min(9.6, range));
          ashScorpionAction(ai, 'slag-windup');
          spawnSmokePuff(enemy.x - ai.fx * 0.25, enemy.y + 1.44, enemy.z - ai.fz * 0.25, 4);
        } else if (ai.rushCooldown <= 0 && range > 4.2 && range < 15.2) {
          ashScorpionFace(enemy, ai, dx, dz);
          ai.rushCooldown = 2.64;
          ashScorpionAction(ai, 'rush-windup');
        }
      }
    }
  },

  die(enemy) {
    const footY = enemy.isRising ? enemy.targetY : enemy.y;
    const groundY = getGroundHeightAt(enemy.x, footY - 1.1, enemy.z);
    const burstX = enemy.x - enemy.ashScorpion.fx * 0.29;
    const burstZ = enemy.z - enemy.ashScorpion.fz * 0.29;
    spawnSparkBurst(burstX, footY + 1.43, burstZ, 31, 'land');
    spawnSmokePuff(burstX, footY + 1.2, burstZ, 12);
    if (groundY > state.lavaY + 0.12) {
      spawnWaveRingEffect(enemy.x, groundY + 0.06, enemy.z, 2.28, 0xff611e);
      spawnAshSlagPool(enemy.x, groundY, enemy.z, 2.28, 5.6, 10 * (enemy.damageMultiplier || 1));
    }
  }
};
