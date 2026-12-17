// ИИ и анимация используют один таймер замаха.
function golemWindup(tower, enraged) {
  if (tower === 'void') return GRID_WINDUP;
  if (tower === 'ice') return BELL_WINDUP;
  return enraged ? 0.82 : 1.05;
}

function kolossSlamWindup(tower, enraged) {
  if (tower === 'void') return ECLIPSE_WINDUP;
  if (tower === 'ice') return HAIL_WINDUP;
  return enraged ? 0.85 : 1.1;
}

function kolossSweepWindup(tower) {
  if (tower === 'void') return COLLAPSE_WINDUP;
  return tower === 'ice' ? BLIZZARD_WINDUP : 1.25;
}

function ashBossHint(boss) {
  if (boss.weak) return 'Ядро открыто · урон ×2';
  switch (boss.bossState) {
    case 'windup':
    case 'slam':
      if (boss.bkind === 'koloss') return 'Разломы · между лучами';
      return boss.nextAttack === 'pound' ? 'Кольцо · внутрь или за край' : 'Таран · шаг в сторону';
    case 'summon': return boss.volleyTime ? 'Залп · между лучами' : 'Щит · займите руны';
    case 'crack': return 'Щит раскалывается';
    case 'windSlam': return 'Разломы · между лучами';
    case 'windSweep': return 'Взмах · отойдите за круг';
    case 'windGeys':
    case 'geysers': return 'Гейзеры · двигайтесь';
    case 'coreOverload': return 'Бейте в спину';
    default: return '';
  }
}

// Координаты фиксируются в момент замаха. Разметка и попадание используют одну область.
const warningPalette = {
  ash: [new THREE.Color(1, 0.12, 0.025), new THREE.Color(1, 0.87, 0.36)],
  ice: [new THREE.Color(0.32, 0.08, 0.85), new THREE.Color(0.55, 1, 1)],
  void: [new THREE.Color(0.95, 0.03, 0.38), new THREE.Color(1, 0.88, 0.52)]
};
const bossWarnings = new THREE.Group();
scene.add(bossWarnings);
const bossWarningPlane = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);

function acquireBossWarning(boss) {
  let marker = bossWarnings.children.find(child => !child.visible);
  if (!marker) {
    marker = new THREE.Mesh(bossWarningPlane, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2,
      uniforms: {
        fill: { value: null }, rim: { value: null },
        progress: { value: 0 }, inner: { value: -1 }, size: { value: new THREE.Vector2() }
      },
      vertexShader: `varying vec2 coord;
        void main() {
          coord = position.xz * 2.;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }`,
      fragmentShader: `varying vec2 coord;
        uniform float progress, inner;
        uniform vec3 fill, rim;
        uniform vec2 size;
        void main() {
          vec2 edge = (1. - abs(coord)) * size;
          float border = min(edge.x, edge.y);
          float sweep = coord.y * .5 + .5;
          if (inner >= 0.) {
            float r = length(coord);
            if (r > 1. || r < inner) discard;
            border = min(1. - r, r - inner) * size.x;
            sweep = (r - inner) / (1. - inner);
          }
          float bright = max(1. - smoothstep(.07, .17, border), 1. - smoothstep(.01, .035, abs(sweep - progress)));
          vec3 color = mix(fill, rim, bright);
          gl_FragColor = vec4(color, .22 + .24 * progress + .5 * bright);
        }`
    }));
    marker.renderOrder = 6;
    bossWarnings.add(marker);
  }
  marker.visible = true;
  marker.userData.owner = boss;
  const colors = warningPalette[state.towerId];
  marker.material.uniforms.fill.value = colors[0];
  marker.material.uniforms.rim.value = colors[1];
  marker.material.uniforms.progress.value = 0;
  return marker;
}

function clearBossWarnings(boss) {
  for (const marker of bossWarnings.children) {
    if (!boss || marker.userData.owner === boss) {
      marker.visible = false;
      marker.userData.owner = null;
    }
  }
}

function markBossLane(boss, yaw, width, length) {
  const marker = acquireBossWarning(boss);
  const dx = Math.sin(yaw), dz = Math.cos(yaw);
  marker.position.set(boss.x + dx * length / 2, (boss.wombFloorY ?? boss.y) + 0.12, boss.z + dz * length / 2);
  marker.rotation.y = yaw;
  marker.scale.set(width, 1, length);
  marker.material.uniforms.size.value.set(width / 2, length / 2);
  marker.material.uniforms.inner.value = -1;
  return marker;
}

function markBossRing(boss, inner, outer) {
  const marker = acquireBossWarning(boss);
  marker.position.set(boss.x, boss.y + 0.12, boss.z);
  marker.rotation.y = 0;
  marker.scale.set(outer * 2, 1, outer * 2);
  marker.material.uniforms.size.value.set(outer, outer);
  marker.material.uniforms.inner.value = inner / outer;
  return marker;
}

function advanceBossWarnings(boss, progress) {
  for (const marker of bossWarnings.children) {
    if (marker.userData.owner === boss) marker.material.uniforms.progress.value = Math.min(1, progress);
  }
}

function resolveBossStrike(boss, players, damage) {
  // Пересечение нескольких разломов не умножает урон.
  for (const player of players) {
    if (boss.fortressFloor !== undefined && !isFortressUnitOnFloor(player, boss.fortressFloor)) continue;
    for (const marker of bossWarnings.children) {
      if (marker.userData.owner !== boss || Math.abs(player.y - marker.position.y) > 1.65) continue;
      const x = player.x - marker.position.x, z = player.z - marker.position.z;
      const { size, inner } = marker.material.uniforms;
      if (inner.value >= 0) {
        const r = Math.hypot(x, z);
        if (r < inner.value * size.value.x || r > size.value.x) continue;
      } else {
        const s = Math.sin(marker.rotation.y), c = Math.cos(marker.rotation.y);
        if (Math.abs(x * c - z * s) > size.value.x || Math.abs(x * s + z * c) > size.value.y) continue;
      }
      damagePlayerUnit(player, damage);
      break;
    }
  }
  for (const marker of bossWarnings.children) {
    if (marker.userData.owner !== boss) continue;
    const { x, y, z } = marker.position;
    const ring = marker.material.uniforms.inner.value >= 0;
    for (let i = 0; i < 12; i++) {
      const a = ring ? i * TWO_PI / 12 : marker.rotation.y;
      const r = ring ? marker.scale.x * 0.42 : (i / 11 - 0.5) * marker.scale.z;
      spawnSparkBurst(x + Math.sin(a) * r, y, z + Math.cos(a) * r, 4, state.towerId === 'ash' ? 'fire' : 'elec');
    }
  }
  clearBossWarnings(boss);
}

function prepareGateStrike(boss, yaw) {
  boss.facingYaw = yaw;
  boss.isMoving = 0;
  boss.nextAttack = boss.attackCount % 2 ? 'fist' : 'pound';
  if (boss.nextAttack === 'pound') {
    markBossRing(boss, 5.5, 16);
  } else {
    markBossLane(boss, yaw, 4.4, 21);
    if (boss.phase === 2) {
      markBossLane(boss, yaw - 0.85, 3, 18);
      markBossLane(boss, yaw + 0.85, 3, 18);
    }
  }
}

function updateMothVolley(boss, dt, primary, secondary) {
  boss.orbTimer -= dt;
  if (boss.orbTimer > 0) return;
  if (!boss.volleyTime) {
    const target = secondary && boss.attackCount % 2 ? secondary : primary;
    const yaw = Math.atan2(target.x - boss.x, target.z - boss.z);
    boss.facingYaw = yaw;
    boss.isMoving = 0;
    const half = boss.phase === 2 ? 3 : 2;
    const offset = boss.attackCount++ % 2 ? 0.17 : 0;
    for (let i = -half; i <= half; i++) markBossLane(boss, yaw + offset + i * 0.34, 1.8, 26);
    boss.volleyTime = 0.75;
    boss.flare = 1;
    playSound('summon');
  }
  boss.volleyTime = Math.max(0, boss.volleyTime - dt);
  advanceBossWarnings(boss, 1 - boss.volleyTime / 0.75);
  if (boss.volleyTime > 0) return;
  for (const marker of bossWarnings.children) {
    if (marker.userData.owner !== boss || state.projectiles.length >= 235) continue;
    const dx = Math.sin(marker.rotation.y), dz = Math.cos(marker.rotation.y);
    const length = marker.scale.z;
    state.projectiles.push({
      x: marker.position.x - dx * length / 2, z: marker.position.z - dz * length / 2, y: marker.position.y + 0.7,
      vx: dx * 10, vz: dz * 10, lifetime: length / 10, isHostile: 1, damage: 10
    });
  }
  clearBossWarnings(boss);
  boss.orbTimer = boss.phase === 2 ? 0.62 : 1.05;
  playSound('shoot');
}

function prepareCalderaStrike(boss, yaw) {
  boss.facingYaw = yaw;
  boss.isMoving = 0;
  // Трещины чередуются с кольцом; после перегрузки вместо кольца — гейзеры.
  if (boss.attackCount % 2) {
    boss.nextAttack = 'slam';
    const count = boss.phase === 2 ? 8 : 5;
    for (let i = 0; i < count; i++) markBossLane(boss, yaw + i * TWO_PI / count, 2.8, 22);
  } else if (boss.attackCount % 4 === 2) {
    boss.nextAttack = 'sweep';
    markBossRing(boss, 0, 10);
  } else {
    boss.nextAttack = 'geysers';
  }
}
