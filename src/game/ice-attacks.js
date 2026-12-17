const BELL_WINDUP = 1.05;
const WEB_WINDUP = 1.1;
const HAIL_WINDUP = 1.2;
const BLIZZARD_WINDUP = 2.2;

function iceBossHint(boss) {
  if (boss.weak) return 'Броня расколота · урон ×2';
  switch (boss.bossState) {
    case 'windup': return boss.bellBeat ? 'Эхо · шагните за прошедшую волну' : 'Перезвон · выйдите из фиолетового кольца';
    case 'summon': return boss.volleyTime ? 'Паутина · сойдите с нитей или займите руну' : 'Удерживайте руны, чтобы сорвать кокон';
    case 'crack': return 'Кокон трескается';
    case 'windSlam': return 'Град · выйдите из кругов';
    case 'windSweep': return 'Метель · укройтесь в прозрачном центре';
    default: return '';
  }
}

// Весь перезвон привязан к исходной дистанции. Эхо идёт наружу, не преследуя игрока.
function prepareBellBeat(boss, beat) {
  boss.bellBeat = beat;
  boss.bossState = 'windup';
  boss.bossTimer = 0;
  boss.isMoving = 0;
  boss.nextAttack = 'bellToll';
  const radius = boss.bellRadius + beat * 5;
  markBossRing(boss, Math.max(0, radius - 2.5), radius + 2.5);
  playSound('summon');
}

function updateIceWeb(boss, dt, primary, secondary, players) {
  if (boss.occupiedSummonRings) {
    if (boss.volleyTime) {
      clearBossWarnings(boss);
      boss.volleyTime = 0;
      playSound('shield');
    }
    boss.orbTimer = 0.4;
    return;
  }
  boss.orbTimer -= dt;
  if (boss.orbTimer > 0) return;
  if (!boss.volleyTime) {
    const target = secondary && boss.attackCount % 2 ? secondary : primary;
    const count = boss.phase === 2 ? 3 : 2;
    const start = boss.attackCount++ * Math.PI / 4;
    for (let i = 0; i < count; i++) {
      const thread = markBossLane(boss, start + Math.PI * i / count, 2.2, 34);
      thread.position.x = target.x;
      thread.position.z = target.z;
    }
    boss.volleyTime = WEB_WINDUP;
    boss.flare = 1;
    playSound('summon');
  }
  boss.volleyTime = Math.max(0, boss.volleyTime - dt);
  advanceBossWarnings(boss, 1 - boss.volleyTime / WEB_WINDUP);
  if (!boss.volleyTime) {
    resolveBossStrike(boss, players, 13);
    boss.orbTimer = boss.phase === 2 ? 0.45 : 0.8;
    playSound('shoot');
  }
}

function prepareBlizzardStrike(boss, yaw, players, primary) {
  boss.isMoving = 0;
  boss.facingYaw = yaw;
  if (boss.attackCount % 2) {
    boss.nextAttack = 'slam';
    for (const player of players) {
      const hail = markBossRing(boss, 0, boss.phase === 2 ? 4.5 : 3.5);
      hail.position.x = player.x;
      hail.position.z = player.z;
    }
  } else {
    // Центр укрытия лежит между целью и боссом, не дальше шести метров от цели.
    boss.nextAttack = 'sweep';
    const distance = Math.max(0, hypot2D(primary.x - boss.x, primary.z - boss.z) - 6);
    const storm = markBossRing(boss, boss.phase === 2 ? 3.5 : 5, TOWER_FLOOR_RADIUS * 2);
    storm.position.x += Math.sin(yaw) * distance;
    storm.position.z += Math.cos(yaw) * distance;
  }
  playSound('summon');
}
