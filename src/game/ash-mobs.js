const ASH_MOBS = { s: ASH_EMBER, r: ASH_BRAZIER, l: ASH_LEAPER, t: ASH_SCORPION };

function ashMobGround(enemy, groundY, dt) {
  if (enemy.y < groundY) enemy.y = Math.min(groundY, enemy.y + dt * 10);
  else if (enemy.y > groundY) enemy.y = Math.max(groundY, enemy.y - dt * 13);
}

function ashMobHit(enemy, unit, amount) {
  damagePlayerUnit(unit, amount * (enemy.damageMultiplier || 1) * (enemy.blindTimer > 0 ? 0.5 : 1));
}

function ashMobBlast(enemy, x, y, z, range, damage) {
  for (const unit of getLivingPlayers()) {
    if (Math.abs(unit.y - y) < 1.9 && (unit.x - x) ** 2 + (unit.z - z) ** 2 < range * range) {
      ashMobHit(enemy, unit, damage);
    }
  }
}

const ashWarningGeo = new THREE.RingGeometry(0.86, 1, 32).rotateX(-Math.PI / 2);
const ashSlagGeo = new THREE.CircleGeometry(1, 22).rotateX(-Math.PI / 2);
const ashWarnings = [];
const ashSlagPools = [];
const ashSlagSpare = [];
const ashFallenShells = [];
const slagDamageOptions = { isLavaDamage: true };

function spawnAshMortar(enemy, x, y, z, targetX, targetY, targetZ, damage, radius, flightTime) {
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
    enemy, damage, radius
  });
}

function stepAshMortar(projectile, expired) {
  if (expired) {
    const { ashWarning, enemy, targetX, targetY, targetZ, radius, damage } = projectile;
    ashWarning.visible = false;
    spawnFireLandingRing(targetX, targetY, targetZ);
    spawnSparkBurst(targetX, targetY + 0.15, targetZ, 14, 'land');
    ashMobBlast(enemy, targetX, targetY, targetZ, radius, damage);
    return;
  }
  const progress = 1 - projectile.lifetime / projectile.flightTime;
  projectile.y = lerp(projectile.launchY, projectile.targetY, progress) + 15 * progress * (1 - progress);
  projectile.ashWarning.material.opacity = 0.55 + 0.4 * progress;
  if (Math.random() < 0.34) spawnSparkBurst(projectile.x, projectile.y, projectile.z, 1, 'fire');
}

function spawnAshSlagPool(x, y, z, radius, duration, dps) {
  if (ashSlagPools.length >= 36) return;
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
  pool.mesh.material.opacity = 0.9;
  pool.mesh.visible = true;
  pool.life = duration;
  pool.dps = dps;
  pool.radiusSq = radius * radius;
  pool.tick = 0.24;
  ashSlagPools.push(pool);
}

function keepAshFallenShell(enemy) {
  ashFallenShells.push({ mesh: enemy.mesh, angle: enemy.deathPose, elapsed: 0 });
}

function updateAshMobEffects(dt) {
  const units = ashSlagPools.length ? getLivingPlayers() : null;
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
    pool.mesh.material.opacity = Math.min(0.9, pool.life * 2);
    pool.tick -= dt;
    if (pool.tick > 0 || !pool.dps) continue;
    pool.tick += 0.24;
    const { x, y, z } = pool.mesh.position;
    for (const unit of units) {
      if (Math.abs(unit.y - y) < 0.75 && (unit.x - x) ** 2 + (unit.z - z) ** 2 < pool.radiusSq) {
        damagePlayerUnit(unit, pool.dps * 0.24, slagDamageOptions);
      }
    }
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
  for (const fallen of ashFallenShells) MobFactory.release('r', fallen.mesh);
  ashFallenShells.length = 0;
}
