const GRID_WINDUP = 1.25;
const PORTAL_WINDUP = 1.05;
const ECLIPSE_WINDUP = 1.95;
const COLLAPSE_WINDUP = 1.65;

function voidBossHint(boss) {
  if (boss.weak) return 'Ядро открыто · урон ×2';
  switch (boss.bossState) {
    case 'windup': return boss.phase === 2 ? 'Решётка · встаньте в тёмную ячейку' : 'Разрез · между полосами';
    case 'summon':
      if (!boss.volleyTime) return 'Щит · удерживайте руны';
      return boss.portalReturn ? 'Обратный поток · вернитесь в центр портала' : 'Портал · выйдите из круга';
    case 'crack': return 'Панцирь раскалывается';
    case 'windSlam': return boss.bossTimer < ECLIPSE_WINDUP * 0.6
      ? 'Разломы вращаются · следите за просветами' : 'Разломы застыли · между лучами';
    case 'windSweep': return 'Коллапс · оставайтесь между кругами';
    default: return '';
  }
}

// Чертёж остаётся на месте, даже если цель сменится во время замаха.
function prepareVoidGrid(boss, target) {
  boss.isMoving = 0;
  boss.nextAttack = 'blueprintGrid';
  boss.facingYaw = Math.atan2(target.x - boss.x, target.z - boss.z);
  const axes = boss.phase === 2 ? 2 : 1;
  for (let axis = 0; axis < axes; axis++) {
    const yaw = (boss.attackCount - 1) * Math.PI / 4 + axis * Math.PI / 2;
    for (let i = -1; i <= 1; i++) {
      const stripe = markBossLane(boss, yaw, 2.6, 38);
      stripe.position.x = target.x + 6 * i * Math.cos(yaw);
      stripe.position.z = target.z - 6 * i * Math.sin(yaw);
    }
  }
  playSound('summon');
}

function markVoidPortal(boss, returning) {
  boss.portalReturn = returning;
  const portal = returning ? markBossRing(boss, 3.6, 10) : markBossRing(boss, 0, 3.6);
  portal.position.set(boss.portalX, boss.wombFloorY + 0.12, boss.portalZ);
  boss.volleyTime = PORTAL_WINDUP;
  boss.flare = 1;
  playSound('summon');
}

function updateVoidPortal(boss, dt, primary, secondary, players) {
  if (!boss.volleyTime) {
    boss.orbTimer -= dt;
    if (boss.orbTimer > 0) return;
    const target = secondary && boss.attackCount % 2 ? secondary : primary;
    boss.attackCount++;
    boss.portalX = target.x;
    boss.portalZ = target.z;
    boss.portalEcho = boss.phase === 2;
    markVoidPortal(boss, false);
  }
  boss.volleyTime = Math.max(0, boss.volleyTime - dt);
  advanceBossWarnings(boss, 1 - boss.volleyTime / PORTAL_WINDUP);
  if (boss.volleyTime) return;
  resolveBossStrike(boss, players, 14);
  spawnWaveRingEffect(boss.portalX, boss.wombFloorY + 0.2, boss.portalZ, 3.6, 0xff60ce);
  playSound('boom');
  if (boss.portalEcho && !boss.portalReturn) markVoidPortal(boss, true);
  else boss.orbTimer = 0.65;
}

function prepareEclipse(boss, yaw) {
  boss.facingYaw = yaw;
  boss.isMoving = 0;
  if (boss.attackCount % 2) {
    boss.nextAttack = 'slam';
    const count = boss.phase === 2 ? 4 : 3;
    for (let i = 0; i < count; i++) {
      const angle = yaw + i * Math.PI / count;
      const ray = markBossLane(boss, angle, 2.1, TOWER_FLOOR_RADIUS * 4);
      ray.position.x = boss.x;
      ray.position.z = boss.z;
      ray.userData.startAngle = angle;
    }
  } else {
    boss.nextAttack = 'sweep';
    markBossRing(boss, 0, boss.phase === 2 ? 6 : 5);
    markBossRing(boss, boss.phase === 2 ? 10 : 12, TOWER_FLOOR_RADIUS * 2);
  }
  playSound('summon');
}

// Последние 40% заряда лучи неподвижны. Попадание использует их фактический поворот.
function rotateEclipse(boss, progress) {
  const t = Math.min(1, progress / 0.6);
  const turn = (boss.attackCount % 4 === 1 ? 1 : -1) * t * (2 - t) * Math.PI / 2;
  for (const ray of bossWarnings.children) {
    if (ray.userData.owner === boss) ray.rotation.y = ray.userData.startAngle + turn;
  }
}
