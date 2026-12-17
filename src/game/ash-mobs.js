const ASH_MOBS = { s: ASH_EMBER, r: ASH_BRAZIER, l: ASH_LEAPER, t: ASH_SCORPION };

function ashMobGround(enemy, groundY, dt) {
  if (enemy.y < groundY) enemy.y = Math.min(groundY, enemy.y + dt * 10);
  else if (enemy.y > groundY) enemy.y = Math.max(groundY, enemy.y - dt * 13);
}

function ashMobHit(enemy, unit, amount) {
  damagePlayerUnit(unit, amount * (enemy.damageMultiplier || 1) * (enemy.blindTimer > 0 ? 0.5 : 1));
}

function ashMobPushUnit(unit, fromX, fromZ, force, lift = 0) {
  if (!force || !unit) return;
  const dx = unit.x - fromX;
  const dz = unit.z - fromZ;
  const d = Math.hypot(dx, dz) || 1;
  if (typeof unit.vx === 'number') unit.vx += (dx / d) * force;
  if (typeof unit.vz === 'number') unit.vz += (dz / d) * force;
  if (lift && typeof unit.vy === 'number') unit.vy = Math.max(unit.vy, lift);
}

function ashMobBlast(enemy, x, y, z, range, damage, opts = null) {
  const knockback = opts?.knockback || 0;
  const lift = opts?.lift || 0;
  for (const unit of getLivingPlayers()) {
    if (Math.abs(unit.y - y) < 1.9 && (unit.x - x) ** 2 + (unit.z - z) ** 2 < range * range) {
      ashMobHit(enemy, unit, damage);
      if (knockback) ashMobPushUnit(unit, x, z, knockback, lift);
    }
  }
  if (opts?.friendlyFire && state.enemies) {
    const rSq = range * range;
    for (const other of state.enemies) {
      if (!other || other === enemy || other.hp <= 0 || other.isRising) continue;
      if (Math.abs(other.y - y) < 2.1 && (other.x - x) ** 2 + (other.z - z) ** 2 < rSq) {
        other.hp -= damage * 1.15;
      }
    }
  }
}

const ashWarningGeo = new THREE.RingGeometry(0.86, 1, 32).rotateX(-Math.PI / 2);
const ashSlagGeo = new THREE.CircleGeometry(1, 22).rotateX(-Math.PI / 2);
const ashFireRingGeo = new THREE.RingGeometry(0.76, 1, 36).rotateX(-Math.PI / 2);
const ashDetWarnGeo = new THREE.RingGeometry(0.72, 1, 28).rotateX(-Math.PI / 2);
const ashWarnings = [];
const ashSlagPools = [];
const ashSlagSpare = [];
const ashFallenShells = [];
const ashExpandingRings = [];
const ashExpandingRingSpare = [];
const ashDelayedBlasts = [];
const ashDelayedBlastSpare = [];
const slagDamageOptions = { isLavaDamage: true };

function spawnAshMortar(enemy, x, y, z, targetX, targetY, targetZ, damage, radius, flightTime, poolOpts = null) {
  if (state.projectiles.length >= 235) return;
  const ground = getGroundHeightAt(targetX, targetY + 0.2, targetZ);
  if (ground < state.lavaY + 0.15) return;
  let warning = ashWarnings.find(marker => !marker.visible);
  if (!warning) {
    if (ashWarnings.length >= 40) return;
    warning = new THREE.Mesh(ashWarningGeo, new THREE.MeshBasicMaterial({
      color: 0xff7324, transparent: true, depthWrite: false
    }));
    warning.renderOrder = 6;
    ashWarnings.push(warning);
    scene.add(warning);
  }
  warning.position.set(targetX, ground + 0.09, targetZ);
  warning.scale.set(radius, 1, radius);
  warning.material.opacity = 0.55;
  warning.visible = true;
  state.projectiles.push({
    x, y, z, vx: (targetX - x) / flightTime, vz: (targetZ - z) / flightTime,
    lifetime: flightTime, flightTime, launchY: y,
    targetX, targetY: ground, targetZ, isHostile: 1, ashWarning: warning,
    enemy, damage, radius, poolOpts
  });
}

function stepAshMortar(projectile, expired) {
  if (expired) {
    const { ashWarning, enemy, targetX, targetY, targetZ, radius, damage, poolOpts } = projectile;
    ashWarning.visible = false;
    spawnFireLandingRing(targetX, targetY, targetZ);
    spawnSparkBurst(targetX, targetY + 0.15, targetZ, 14, 'land');
    ashMobBlast(enemy, targetX, targetY, targetZ, radius, damage);
    if (poolOpts) {
      spawnAshSlagPool(
        targetX, targetY, targetZ,
        poolOpts.radius ?? radius,
        poolOpts.duration ?? 4.2,
        (poolOpts.dps ?? 6) * (enemy?.damageMultiplier || 1),
        poolOpts.slow || 0
      );
    }
    return;
  }
  const progress = 1 - projectile.lifetime / projectile.flightTime;
  projectile.y = lerp(projectile.launchY, projectile.targetY, progress) + 15 * progress * (1 - progress);
  projectile.ashWarning.material.opacity = 0.55 + 0.4 * progress;
  if (Math.random() < 0.34) spawnSparkBurst(projectile.x, projectile.y, projectile.z, 1, 'fire');
}

// Прямолинейный или полого-летящий огненный/шлаковый снаряд (Вспышка Огарька, Веер брызг Скорпиона).
function spawnAshBolt(enemy, x, y, z, targetX, targetY, targetZ, damage, speed, opts = null) {
  if (state.projectiles.length >= 235) return;
  const dx = targetX - x;
  const dy = targetY - y;
  const dz = targetZ - z;
  const d = Math.hypot(dx, dy, dz);
  if (d < 0.001) return;
  const k = speed / d;
  state.projectiles.push({
    x, y, z, vx: dx * k, vy: dy * k + (opts?.arcVy || 0), vz: dz * k,
    gravity: opts?.gravity || 0,
    isHostile: 1, lifetime: opts?.lifetime || 1.45,
    ashBolt: 1, ashSource: enemy, damage,
    hitRadius: opts?.hitRadius || 0.72,
    poolOpts: opts?.poolOpts || null,
    knockback: opts?.knockback || 0
  });
}

function stepAshBolt(projectile, dt, units) {
  if (projectile.gravity) projectile.vy -= projectile.gravity * dt;
  projectile.y += projectile.vy * dt;
  const ground = getGroundHeightAt(projectile.x, projectile.y + 0.25, projectile.z);
  const hitWall = isArenaBarrierAt(projectile.x, projectile.y, projectile.z);
  const hitFloor = projectile.y <= ground + 0.06 || projectile.y < state.lavaY;
  if (hitWall || hitFloor) {
    if (hitFloor && projectile.poolOpts && ground > state.lavaY + 0.12) {
      spawnAshSlagPool(
        projectile.x, ground, projectile.z,
        projectile.poolOpts.radius || 0.95,
        projectile.poolOpts.duration || 2.3,
        (projectile.poolOpts.dps || 5) * (projectile.ashSource?.damageMultiplier || 1),
        projectile.poolOpts.slow || 0
      );
      spawnSparkBurst(projectile.x, ground + 0.12, projectile.z, 6, 'fire');
    } else {
      spawnSparkBurst(projectile.x, projectile.y, projectile.z, 5, 'fire');
    }
    return true;
  }
  if (Math.random() < 0.42) spawnSparkBurst(projectile.x, projectile.y, projectile.z, 1, 'fire');
  const rSq = (projectile.hitRadius || 0.72) ** 2;
  for (const unit of units) {
    if (Math.abs(projectile.y - (unit.y + 0.85)) < 0.9 &&
        (projectile.x - unit.x) ** 2 + (projectile.z - unit.z) ** 2 < rSq) {
      ashMobHit(projectile.ashSource, unit, projectile.damage);
      if (projectile.knockback) ashMobPushUnit(unit, projectile.x, projectile.z, projectile.knockback, 0);
      spawnWaveRingEffect(projectile.x, projectile.y, projectile.z, 0.55, 0xff7b24);
      spawnSparkBurst(projectile.x, projectile.y, projectile.z, 8, 'fire');
      return true;
    }
  }
  return false;
}

// Расходящееся огненное кольцо высотой по колено (~0.68 м) — его можно перепрыгнуть (Обсидиановый Прыгун).
function spawnAshFireRing(enemy, x, y, z, maxRadius, speed, damage) {
  if (ashExpandingRings.length >= 16) return;
  let ring = ashExpandingRingSpare.pop();
  if (!ring) {
    const mesh = new THREE.Mesh(ashFireRingGeo, new THREE.MeshBasicMaterial({
      color: 0xff6e1c, transparent: true, opacity: 0.92,
      depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
    }));
    mesh.renderOrder = 7;
    ring = { mesh, hitSet: new Set() };
    scene.add(mesh);
  }
  ring.hitSet.clear();
  ring.enemy = enemy;
  ring.x = x;
  ring.y = y;
  ring.z = z;
  ring.radius = 0.55;
  ring.maxRadius = maxRadius;
  ring.speed = speed;
  ring.damage = damage;
  ring.mesh.position.set(x, y + 0.34, z);
  ring.mesh.scale.set(ring.radius, 1, ring.radius);
  ring.mesh.material.opacity = 0.92;
  ring.mesh.visible = true;
  ashExpandingRings.push(ring);
}

// Отложенная детонация при гибели (предсмертное расширение/треск -> взрыв по радиусу).
function spawnAshDelayedDetonation(enemy, x, y, z, delay, radius, damage, opts = null) {
  if (ashDelayedBlasts.length >= 24) return;
  let blast = ashDelayedBlastSpare.pop();
  if (!blast) {
    const mesh = new THREE.Mesh(ashDetWarnGeo, new THREE.MeshBasicMaterial({
      color: 0xff8c2b, transparent: true, opacity: 0.7,
      depthWrite: false, blending: THREE.AdditiveBlending
    }));
    mesh.renderOrder = 7;
    blast = { mesh };
    scene.add(mesh);
  }
  const ground = getGroundHeightAt(x, y + 0.3, z);
  const by = ground > state.lavaY + 0.1 ? ground : y;
  blast.enemy = enemy;
  blast.x = x;
  blast.y = by;
  blast.z = z;
  blast.elapsed = 0;
  blast.delay = delay;
  blast.radius = radius;
  blast.damage = damage;
  blast.opts = opts || {};
  blast.mesh.position.set(x, by + 0.08, z);
  blast.mesh.scale.set(radius * 0.45, 1, radius * 0.45);
  blast.mesh.material.opacity = 0.55;
  blast.mesh.visible = true;
  ashDelayedBlasts.push(blast);
}

function spawnAshSlagPool(x, y, z, radius, duration, dps, slow = 0) {
  if (ashSlagPools.length >= 44) return;
  const ground = getGroundHeightAt(x, y + 0.25, z);
  if (ground < state.lavaY + 0.15 || Math.abs(ground - y) > 2.2) return;
  let pool = ashSlagSpare.pop();
  if (!pool) {
    const mesh = new THREE.Mesh(ashSlagGeo, new THREE.MeshBasicMaterial({
      map: TEXTURES.glowWarm, color: 0xffa341, transparent: true,
      depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2
    }));
    pool = { mesh };
    scene.add(mesh);
  }
  pool.mesh.position.set(x, ground + 0.045, z);
  pool.mesh.scale.set(radius, 1, radius);
  pool.mesh.material.opacity = dps > 0 ? 0.9 : 0.42;
  pool.mesh.visible = true;
  pool.life = duration;
  pool.dps = dps;
  pool.slow = slow;
  pool.radiusSq = radius * radius;
  pool.tick = 0.24;
  ashSlagPools.push(pool);
}

function keepAshFallenShell(enemy) {
  ashFallenShells.push({ mesh: enemy.mesh, angle: enemy.deathPose, elapsed: 0 });
}

function updateAshMobEffects(dt) {
  const units = (ashSlagPools.length || ashExpandingRings.length) ? getLivingPlayers() : null;
  for (let i = ashSlagPools.length - 1; i >= 0; i--) {
    const pool = ashSlagPools[i];
    pool.life -= dt;
    if (pool.life <= 0 || pool.mesh.position.y < state.lavaY) {
      pool.mesh.visible = false;
      ashSlagSpare.push(pool);
      ashSlagPools[i] = ashSlagPools[ashSlagPools.length - 1];
      ashSlagPools.pop();
      continue;
    }
    const maxOp = pool.dps > 0 ? 0.9 : 0.42;
    pool.mesh.material.opacity = Math.min(maxOp, pool.life * 2);
    pool.tick -= dt;
    if (pool.tick > 0 || !pool.dps) continue;
    pool.tick += 0.24;
    const { x, y, z } = pool.mesh.position;
    for (const unit of units) {
      if (Math.abs(unit.y - y) < 0.75 && (unit.x - x) ** 2 + (unit.z - z) ** 2 < pool.radiusSq) {
        damagePlayerUnit(unit, pool.dps * 0.24, slagDamageOptions);
        if (pool.slow && unit === state.player) {
          state.chillTimer = Math.max(state.chillTimer || 0, pool.slow * 0.35);
        }
      }
    }
  }

  for (let i = ashExpandingRings.length - 1; i >= 0; i--) {
    const ring = ashExpandingRings[i];
    const prevR = ring.radius;
    ring.radius += ring.speed * dt;
    if (ring.radius >= ring.maxRadius) {
      ring.mesh.visible = false;
      ashExpandingRingSpare.push(ring);
      ashExpandingRings[i] = ashExpandingRings[ashExpandingRings.length - 1];
      ashExpandingRings.pop();
      continue;
    }
    const k = ring.radius / ring.maxRadius;
    ring.mesh.scale.set(ring.radius, 1, ring.radius);
    ring.mesh.material.opacity = 0.92 * (1 - k * 0.65);
    for (const unit of units) {
      if (ring.hitSet.has(unit)) continue;
      // Кольцо по колено (~0.68 м): перепрыгивается обычным прыжком.
      if (unit.y - ring.y > 0.68 || ring.y - unit.y > 1.0) continue;
      const d = Math.hypot(unit.x - ring.x, unit.z - ring.z);
      if (d >= prevR - 0.55 && d <= ring.radius + 0.35) {
        ring.hitSet.add(unit);
        ashMobHit(ring.enemy, unit, ring.damage);
        ashMobPushUnit(unit, ring.x, ring.z, 4.2, 0);
        spawnSparkBurst(unit.x, unit.y + 0.4, unit.z, 8, 'fire');
      }
    }
  }

  for (let i = ashDelayedBlasts.length - 1; i >= 0; i--) {
    const b = ashDelayedBlasts[i];
    b.elapsed += dt;
    const k = Math.min(1, b.elapsed / b.delay);
    b.mesh.scale.setScalar(b.radius * (0.45 + 0.55 * k));
    b.mesh.material.opacity = 0.45 + 0.5 * k;
    if (Math.random() < 0.45) spawnSparkBurst(b.x, b.y + 0.25, b.z, 2, 'fire');
    if (k < 1) continue;
    b.mesh.visible = false;
    spawnWaveRingEffect(b.x, b.y + 0.08, b.z, b.radius, b.opts.color || 0xff7e24);
    spawnSparkBurst(b.x, b.y + 0.32, b.z, b.opts.sparks || 24, 'fire');
    spawnSlagBurst(b.x, b.y + 0.18, b.z, b.opts.shards ? 14 : 7, b.opts.shards ? 0.85 : 0.52);
    spawnSmokePuff(b.x, b.y + 0.2, b.z, 6);
    ashMobBlast(b.enemy, b.x, b.y, b.z, b.radius, b.damage, {
      knockback: b.opts.knockback || 5.0,
      friendlyFire: b.opts.friendlyFire || false
    });
    if (b.opts.pools) {
      for (let p = 0; p < b.opts.pools; p++) {
        const a = p * Math.PI + Math.random() * 1.1;
        const r = 0.85 + Math.random() * 0.65;
        spawnAshSlagPool(b.x + Math.cos(a) * r, b.y, b.z + Math.sin(a) * r, 1.15, 2.8, 7 * (b.enemy?.damageMultiplier || 1));
      }
    }
    if (b.opts.embers) {
      spawnAshSlagPool(b.x, b.y, b.z, 1.1, 1.8, 0);
    }
    ashDelayedBlastSpare.push(b);
    ashDelayedBlasts[i] = ashDelayedBlasts[ashDelayedBlasts.length - 1];
    ashDelayedBlasts.pop();
  }

  for (let i = ashFallenShells.length - 1; i >= 0; i--) {
    const fallen = ashFallenShells[i];
    fallen.elapsed += dt;
    fallen.mesh.rotation.x = fallen.angle * easeInOutQuad(Math.min(1, fallen.elapsed / 0.28));
    const fade = Math.min(1, (0.85 - fallen.elapsed) / 0.24);
    if (fade <= 0) {
      MobFactory.release('r', fallen.mesh);
      ashFallenShells.splice(i, 1);
    } else if (fade < 1) {
      fallen.mesh.scale.setScalar(fallen.mesh.userData.rootScale * fade);
    }
  }
}

function clearAshMobEffects() {
  for (const warning of ashWarnings) warning.visible = false;
  for (const pool of ashSlagPools) {
    pool.mesh.visible = false;
    ashSlagSpare.push(pool);
  }
  ashSlagPools.length = 0;
  for (const ring of ashExpandingRings) {
    ring.mesh.visible = false;
    ashExpandingRingSpare.push(ring);
  }
  ashExpandingRings.length = 0;
  for (const b of ashDelayedBlasts) {
    b.mesh.visible = false;
    ashDelayedBlastSpare.push(b);
  }
  ashDelayedBlasts.length = 0;
  for (const fallen of ashFallenShells) MobFactory.release('r', fallen.mesh);
  ashFallenShells.length = 0;
}
