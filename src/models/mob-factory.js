/* ==========================================================================
   Фабрика и объектный пул мешей мобов и боссов с поддержкой 3 башен:
   - 12 типов обычных мобов (4 роли × 3 башни: 'ash', 'ice', 'void')
   - 9 уникальных боссов (3 тира × 3 башни)
   - Единый THREE.InstancedMesh для мелких мобов роя (type === 's', до 400 врагов)
   ========================================================================== */

const MAX_ENEMIES_LIMIT = 400;
const ENEMY_PROTOTYPES = {};

for (const towerId of ['ash', 'ice', 'void']) {
  ENEMY_PROTOTYPES[towerId] = {};
  for (const type of ['s', 'r', 'l', 't']) {
    ENEMY_PROTOTYPES[towerId][type] = buildEnemyPrototype(towerId, type);
  }
}

// Единый пул THREE.InstancedMesh для мелких мобов роя (type === 's') по примеру блоков башни
const swarmInstancedMeshByBiome = {};
const _swarmInitColor = new THREE.Color(0xffffff);

for (const towerId of ['ash', 'ice', 'void']) {
  const instMesh = new THREE.InstancedMesh(
    ENEMY_PROTOTYPES[towerId].s.geo, createSwarmMaterial(towerId), MAX_ENEMIES_LIMIT
  );
  instMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  instMesh.frustumCulled = false;
  for (let i = 0; i < MAX_ENEMIES_LIMIT; i++) {
    instMesh.setColorAt(i, _swarmInitColor);
  }
  instMesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
  instMesh.count = 0;
  scene.add(instMesh);
  swarmInstancedMeshByBiome[towerId] = instMesh;
}

function resetSwarmInstancedMeshes() {
  for (const towerId of ['ash', 'ice', 'void']) {
    const im = swarmInstancedMeshByBiome[towerId];
    if (im) {
      im.count = 0;
    }
  }
}

const mobPool = {};
const bossPool = {};

for (const towerId of ['ash', 'ice', 'void']) {
  for (const type of ['s', 'r', 'l', 't']) {
    mobPool[`${towerId}_${type}`] = [];
  }
  for (const bkind of ['golem', 'womb', 'koloss']) {
    bossPool[`${towerId}_${bkind}`] = [];
  }
}

function getActiveTowerIdForFactory(explicitTowerId) {
  if (explicitTowerId && ENEMY_PROTOTYPES[explicitTowerId]) return explicitTowerId;
  if (typeof state !== 'undefined' && state && state.towerId && ENEMY_PROTOTYPES[state.towerId]) {
    return state.towerId;
  }
  if (typeof currentTowerTheme !== 'undefined' && currentTowerTheme && currentTowerTheme.id) {
    return currentTowerTheme.id;
  }
  return 'ash';
}

// Тушевые края и мелкая штриховка в координатах модели. Не требуют второго прохода.
function shadeBossArmor(shader) {
  shader.uniforms.armorExposure = { value: this.userData.armorExposure };
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vInkPosition;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvInkPosition = position;');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vInkPosition;\nuniform float armorExposure;')
    .replace('#include <tonemapping_fragment>', `
      float facing = abs(dot(normal, normalize(vViewPosition)));
      float stroke = dot(vInkPosition, vec3(79., 108., 37.));
      float hatch = smoothstep(.55, .95, sin(stroke)) * (1. - smoothstep(1., 3., fwidth(stroke)));
      float edge = smoothstep(.08, .45, facing);
      vec3 ink = gl_FragColor.rgb * armorExposure;
      gl_FragColor.rgb = ink * mix(.16, 1., edge) * (1. - .26 * hatch * (1. - facing));
      #include <tonemapping_fragment>`);
}

function createBossInstanceByKind(bossKind, towerId) {
  const root = bossKind === 'womb' ? createWombInstance(towerId)
    : bossKind === 'koloss' ? createKolossInstance(towerId) : createGolemInstance(towerId);
  root.traverse(obj => {
    const mat = obj.material;
    if (mat?.isMeshStandardMaterial && !mat.transparent && mat.onBeforeCompile === THREE.Material.prototype.onBeforeCompile) {
      // На снегу рассеянный свет иначе выбеливает и металл, и лёд.
      mat.userData.armorExposure = !mat.vertexColors ? 1 : towerId === 'ice' ? 0.42 : towerId === 'ash' ? 0.58 : 0.86;
      mat.onBeforeCompile = shadeBossArmor;
    }
  });
  return root;
}

const MobFactory = {
  create(type, bossKind, explicitTowerId) {
    const towerId = getActiveTowerIdForFactory(explicitTowerId);
    if (type !== 'b') {
      const proto = ENEMY_PROTOTYPES[towerId][type];
      return type === 's' ? createSwarmInstance(proto.geo, towerId) : createEnemyInstance(proto);
    }
    return createBossInstanceByKind(bossKind || 'golem', towerId);
  },

  acquire(type, bossKind, explicitTowerId) {
    const towerId = getActiveTowerIdForFactory(explicitTowerId);
    const poolKey =
      type === 'b' ? `${towerId}_${bossKind || 'golem'}` : `${towerId}_${type}`;
    const pool = type === 'b' ? bossPool[poolKey] : mobPool[poolKey];

    let mesh = pool ? pool.pop() : null;
    if (!mesh) {
      mesh = this.create(type, bossKind, towerId);
    }

    const ud = mesh.userData;
    ud.towerId = towerId;
    mesh.visible = true;
    mesh.position.set(0, -999, 0);
    mesh.rotation.set(0, 0, 0);
    mesh.quaternion.identity();
    mesh.scale.setScalar(ud.rootScale);

    applyStatusTint(ud.tintMats, 0);
    ud.tintState = 0;

    for (const lodObj of ud.lodObjs) {
      lodObj.visible = true;
    }

    if (ud.animate) ud.animate(ud.joints, MOB_IDLE_POSE);

    if (type === 'r') {
      ud.shield.visible = false;
      ud.glow.color.setHex(0xffffff);
    } else if (type === 't') {
      ud.atkState = 'idle';
      ud.atkT = 0;
      ud.atkTimer = 3 + Math.random() * 2;
      ud.impacted = false;
      ud.shake = 0;
    } else if (type === 'b') {
      if (ud.bkind === 'golem') {
        ud.charMat.emissiveIntensity = 1.15;
        ud.eyeMat.color.copy(ud.eyeBase);
        ud.haloMat.opacity = 0.9;
        for (const crackMat of ud.crackMats) {
          crackMat.opacity = 0.6;
        }
        ud.chestGlow.material.opacity = 0.55;
        ud.hips.position.y = 2.75;
        ud.torso.rotation.set(0.1, 0, 0);
        ud.head.rotation.set(0.1, 0, 0);
        ud.jaw.rotation.x = 0.06;
        ud.armR.rotation.set(-0.15, 0, 0.12);
        ud.armL.rotation.set(-0.15, 0, -0.12);
        ud.legR.rotation.x = 0;
        ud.legL.rotation.x = 0;
        if (ud.bellPivot) ud.bellPivot.rotation.set(0, 0, 0);
      } else if (ud.bkind === 'womb') {
        ud.coreGlowMat.opacity = 0.25;
        ud.haloMat.opacity = 0.7;
        ud.shieldMat.opacity = 0.18;
        ud.shieldWireMat.opacity = 0.28;
        ud.vrMat.opacity = 0;
        ud.core.scale.setScalar(1);
        ud.shell.rotation.set(0, 0, 0);
      } else {
        ud.lavaMat.emissiveIntensity = 1.1;
        ud.columnMat.emissiveIntensity = 1.25;
        ud.haloMat.opacity = 0.9;
        for (const crackMat of ud.crackMats) {
          crackMat.opacity = 0;
        }
        ud.weakSprite.material.opacity = 0;
        for (const vent of ud.vents) {
          vent.flare.material.opacity = 0;
        }
        ud.baseGlow.material.opacity = 0.45;
        ud.chestGlow.material.opacity = 0.6;
        ud.column.scale.y = 1;
        ud.hips.position.y = KOLOSS_COLUMN_HEIGHT;
        ud.torso.rotation.set(0.08, 0, 0);
        ud.head.rotation.set(0.1, 0, 0);
        ud.jaw.rotation.x = 0.08;
        ud.armR.g.rotation.set(-0.15, 0, 0.18);
        ud.armL.g.rotation.set(-0.15, 0, -0.18);
        ud.armR.elbow.rotation.x = -0.35;
        ud.armL.elbow.rotation.x = -0.35;
        for (const inc of ud.incData) {
          inc.life = Math.random() * 7;
        }
      }
    }

    return mesh;
  },

  release(type, mesh) {
    if (!mesh) return;
    if (mesh.parent) {
      mesh.parent.remove(mesh);
    }
    const towerId = (mesh.userData && mesh.userData.towerId) || 'ash';
    if (type === 'b') {
      const bKey = `${towerId}_${mesh.userData.bkind || 'golem'}`;
      if (!bossPool[bKey]) bossPool[bKey] = [];
      bossPool[bKey].push(mesh);
    } else {
      const mKey = `${towerId}_${type}`;
      if (!mobPool[mKey]) mobPool[mKey] = [];
      mobPool[mKey].push(mesh);
    }
  }
};
