// 宣告全域陣列，用來存放所有需要移動的路人與單車騎士公仔物件
let travelers = [];
// 宣告全域陣列，用來存放所有在海面上衝浪的公仔與海浪物件
let surfers = [];
// 宣告全域陣列，用來存放超級豪華郵輪與動態部件
let cruiseShips = [];
// 宣告全域陣列，用來存放釣鯊魚的公仔與海面上掙扎的鯊魚物件
let sharkFishers = [];
// 宣告全域陣列，用來存放空中盤旋的海鷗物件
let seagulls = [];
// 宣告全域陣列，用來存放海面浮球與小帆船物件
let seaProps = [];
// 宣告全域陣列，用來存放夜店場景中的動態元件（舞池燈格、迪斯可球、DJ 與跳舞公仔）
let nightclubAnimations = [];
// 宣告全域陣列，用來存放所有海洋生物（海豚、海龜、鬼蝠魟、水母、熱帶魚群）
let marineCreatures = [];
// 宣告全域陣列，用來存放可走區域（平台與跨海大橋）
let walkableZones = [];
// 宣告全域陣列，用來存放不可穿越的靜態障礙物（樹、房屋、物品、地標）
let staticObstacles = [];
// 宣告全域陣列，用來存放 5 個福隆知識集章點物件
let stampStations = [];
// 宣告全域物件，用來存放玩家角色、暱稱牌、互動狀態（釣魚、衝浪、搭郵輪、夜店跳舞）與移動狀態
let playerState = null;
// 管理遠端線上玩家的 3D 物件表（key 為 player id）
const remotePlayersMap = new Map();

// 記錄夜店中心位置（供玩家進入夜店互動判定使用）
const NIGHTCLUB_CENTER = { x: -11.5, z: 7.5, radius: 5.2 };

// 5 個福隆知識集章點資料與四選一考題
const FULONG_QUIZ_STATIONS = [
  {
    id: 0,
    title: '福隆車站站前廣場',
    x: -9.5,
    z: -3.2,
    question: '福隆站前最受旅人歡迎、搭火車或騎單車來必吃的經典美食是什麼？',
    options: ['福隆便當', '萬巒豬腳', '池上米糕', '大溪豆干'],
    answerIndex: 0
  },
  {
    id: 1,
    title: '福隆海水浴場沙雕區',
    x: 0.5,
    z: 1.5,
    question: '福隆海水浴場每年夏季最具代表性的藝術活動是什麼？',
    options: ['國際冰雕藝術季', '福隆國際沙雕藝術季', '澎湖花火節', '宜蘭童玩節'],
    answerIndex: 1
  },
  {
    id: 2,
    title: '舊草嶺隧道口',
    x: 11.2,
    z: -4.8,
    question: '舊草嶺隧道改造後，主要是哪一種熱門的休閒騎行路線？',
    options: ['越野摩托車賽道', '自行車隧道騎乘路線', '高速鐵路專用道', '滑板極限場'],
    answerIndex: 1
  },
  {
    id: 3,
    title: '福隆海岸霓虹派對區',
    x: -9.2,
    z: 8.5,
    question: '福隆位於台灣哪一個縣市的東北角海岸線上？',
    options: ['新北市貢寮區', '宜蘭縣頭城鎮', '基隆市中正區', '花蓮縣秀林鄉'],
    answerIndex: 0
  },
  {
    id: 4,
    title: '外海礁石燈塔觀景台',
    x: 22.2,
    z: 1.5,
    question: '在東北角與福隆海域航行時，燈塔主要提供哪一項重要功能？',
    options: ['替船隻指引航向與警示礁石', '收集雨水發電', '儲存海水淡化', '測量地震深度'],
    answerIndex: 0
  }
];

// 建立膠囊幾何體的相容輔助函式
function createCapsuleGeometry(radius, length, capSegments = 6, radialSegments = 8) {
  if (typeof THREE.CapsuleGeometry === 'function') {
    return new THREE.CapsuleGeometry(radius, length, capSegments, radialSegments);
  }
  return new THREE.CylinderGeometry(radius, radius, length, radialSegments);
}

// 建立大頭可愛公仔模型
function createCuteDollFigure(options) {
  const {
    shirtColor = 0xFF7043,
    hairColor = 0xFF4081,
    hasHat = false,
    hatColor = 0xFDD835,
    hasBackpack = false,
    backpackColor = 0x5C6BC0,
    hasFishingRod = false,
    petType = 'none',
    petColor = 0xFFCC80,
    isCyclist = false,
    isAngler = false
  } = options;

  const rootGroup = new THREE.Group();
  const dollGroup = new THREE.Group();

  const headRadius = 0.25;
  const bodyRadius = 0.14;
  const bodyCylinderLen = 0.14;
  const limbRadius = 0.055;
  const limbCylinderLen = 0.14;

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xFFE0BD, roughness: 0.55 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.65 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x37474F, roughness: 0.75 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.5, flatShading: true });

  const bodyGeo = createCapsuleGeometry(bodyRadius, bodyCylinderLen, 6, 10);
  const bodyMesh = new THREE.Mesh(bodyGeo, shirtMat);
  bodyMesh.position.set(0, 0.21, 0);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  dollGroup.add(bodyMesh);

  const headGeo = new THREE.SphereGeometry(headRadius, 14, 14);
  const headMesh = new THREE.Mesh(headGeo, skinMat);
  const headY = 0.42 + headRadius * 0.85;
  headMesh.position.set(0, headY, 0);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  dollGroup.add(headMesh);

  const hairCapGeo = new THREE.SphereGeometry(headRadius * 1.05, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.62);
  const hairCap = new THREE.Mesh(hairCapGeo, hairMat);
  hairCap.position.set(0, headY + 0.01, -0.01);
  hairCap.rotation.x = -0.15;
  hairCap.castShadow = true;
  dollGroup.add(hairCap);

  [-1, 1].forEach((side) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), hairMat);
    puff.position.set(side * (headRadius * 0.95), headY + 0.08, -0.02);
    puff.castShadow = true;
    dollGroup.add(puff);
  });

  if (hasHat) {
    const hatMat = new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.6, flatShading: true });
    const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.14, 10), hatMat);
    hatCrown.position.set(0, headY + headRadius * 0.95, 0);
    hatCrown.castShadow = true;
    dollGroup.add(hatCrown);

    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.03, 12), hatMat);
    hatBrim.position.set(0, headY + headRadius * 0.72, 0.03);
    hatBrim.castShadow = true;
    dollGroup.add(hatBrim);
  }

  if (hasBackpack) {
    const packMat = new THREE.MeshStandardMaterial({ color: backpackColor, roughness: 0.7 });
    const packMesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.13), packMat);
    packMesh.position.set(0, 0.24, -bodyRadius - 0.05);
    packMesh.castShadow = true;
    dollGroup.add(packMesh);
  }

  let rodGroup = null;
  if (hasFishingRod) {
    rodGroup = new THREE.Group();
    const rodMat = new THREE.MeshStandardMaterial({ color: 0x37474F, roughness: 0.4, metalness: 0.3 });
    const gripMat = new THREE.MeshStandardMaterial({ color: 0xFFA726, roughness: 0.7 });

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.035, 1.05, 8), rodMat);
    pole.position.set(0, 0.52, 0);
    pole.castShadow = true;
    rodGroup.add(pole);

    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.22, 8), gripMat);
    grip.position.set(0, 0.12, 0);
    rodGroup.add(grip);

    rodGroup.position.set(bodyRadius + 0.06, 0.22, -0.06);
    rodGroup.rotation.x = -0.35;
    rodGroup.rotation.z = -0.22;
    dollGroup.add(rodGroup);
  }

  const armGeo = createCapsuleGeometry(limbRadius, limbCylinderLen, 5, 8);
  const shoulderY = 0.36;
  const shoulderX = bodyRadius + limbRadius * 0.75;

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-shoulderX, shoulderY, 0);
  const leftArmMesh = new THREE.Mesh(armGeo, skinMat);
  leftArmMesh.position.set(0, -limbCylinderLen * 0.85, 0);
  leftArmMesh.castShadow = true;
  leftArmPivot.add(leftArmMesh);
  dollGroup.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(shoulderX, shoulderY, 0);
  const rightArmMesh = new THREE.Mesh(armGeo, skinMat);
  rightArmMesh.position.set(0, -limbCylinderLen * 0.85, 0);
  rightArmMesh.castShadow = true;
  rightArmPivot.add(rightArmMesh);
  dollGroup.add(rightArmPivot);

  const legGeo = createCapsuleGeometry(limbRadius * 1.05, limbCylinderLen, 5, 8);
  const hipY = 0.10;
  const hipX = bodyRadius * 0.55;

  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-hipX, hipY, 0);
  const leftLegMesh = new THREE.Mesh(legGeo, pantsMat);
  leftLegMesh.position.set(0, -limbCylinderLen * 0.9, 0);
  leftLegMesh.castShadow = true;
  leftLegPivot.add(leftLegMesh);
  dollGroup.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(hipX, hipY, 0);
  const rightLegMesh = new THREE.Mesh(legGeo, pantsMat);
  rightLegMesh.position.set(0, -limbCylinderLen * 0.9, 0);
  rightLegMesh.castShadow = true;
  rightLegPivot.add(rightLegMesh);
  dollGroup.add(rightLegPivot);

  let leftPedal = null;
  let rightPedal = null;

  if (isCyclist) {
    const bikeGroup = new THREE.Group();
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x00ACC1, roughness: 0.4 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x263238, roughness: 0.8 });
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x8D6E63, roughness: 0.7 });
    const pedalMat = new THREE.MeshStandardMaterial({ color: 0xFFB300, roughness: 0.5 });

    const wheelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.08, 12);
    wheelGeo.rotateZ(Math.PI / 2);

    const frontWheel = new THREE.Mesh(wheelGeo, tireMat);
    frontWheel.position.set(0, 0.24, 0.44);
    frontWheel.castShadow = true;
    bikeGroup.add(frontWheel);

    const backWheel = new THREE.Mesh(wheelGeo, tireMat);
    backWheel.position.set(0, 0.24, -0.44);
    backWheel.castShadow = true;
    bikeGroup.add(backWheel);

    const mainBeam = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.82), frameMat);
    mainBeam.position.set(0, 0.36, 0);
    mainBeam.castShadow = true;
    bikeGroup.add(mainBeam);

    const seatPost = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.34, 8), frameMat);
    seatPost.position.set(0, 0.48, -0.14);
    bikeGroup.add(seatPost);

    const handlePost = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.46, 8), frameMat);
    handlePost.position.set(0, 0.52, 0.32);
    bikeGroup.add(handlePost);

    const handleBar = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.05, 0.05), tireMat);
    handleBar.position.set(0, 0.74, 0.32);
    handleBar.castShadow = true;
    bikeGroup.add(handleBar);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.26), seatMat);
    seat.position.set(0, 0.65, -0.16);
    seat.castShadow = true;
    bikeGroup.add(seat);

    const pedalGeo = new THREE.BoxGeometry(0.11, 0.04, 0.14);
    leftPedal = new THREE.Mesh(pedalGeo, pedalMat);
    leftPedal.position.set(-0.18, 0.28, 0.05);
    bikeGroup.add(leftPedal);

    rightPedal = new THREE.Mesh(pedalGeo, pedalMat);
    rightPedal.position.set(0.18, 0.28, -0.05);
    bikeGroup.add(rightPedal);

    rootGroup.add(bikeGroup);

    dollGroup.position.set(0, 0.66, -0.14);
    leftArmPivot.rotation.x = -1.15;
    leftArmPivot.rotation.z = -0.12;
    rightArmPivot.rotation.x = -1.15;
    rightArmPivot.rotation.z = 0.12;
  } else {
    dollGroup.position.set(0, 0.24, 0);
  }

  if (isAngler) {
    dollGroup.rotation.x = -0.2;
    leftArmPivot.rotation.x = -1.25;
    rightArmPivot.rotation.x = -1.25;
  }

  rootGroup.add(dollGroup);

  let petGroup = null;
  let petLegFront = null;
  let petLegBack = null;

  if (petType !== 'none') {
    petGroup = new THREE.Group();
    const petMat = new THREE.MeshStandardMaterial({ color: petColor, roughness: 0.65, flatShading: true });
    const earMat = new THREE.MeshStandardMaterial({ color: 0x5D4037, roughness: 0.7, flatShading: true });

    const pBody = new THREE.Mesh(createCapsuleGeometry(0.09, 0.16, 5, 8), petMat);
    pBody.rotation.x = Math.PI / 2;
    pBody.position.set(0, 0.16, 0);
    pBody.castShadow = true;
    petGroup.add(pBody);

    const pHead = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), petMat);
    pHead.position.set(0, 0.26, 0.14);
    pHead.castShadow = true;
    petGroup.add(pHead);

    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(
        petType === 'cat' ? new THREE.ConeGeometry(0.05, 0.11, 4) : new THREE.BoxGeometry(0.05, 0.11, 0.06),
        earMat
      );
      ear.position.set(side * 0.08, 0.37, 0.13);
      ear.rotation.z = -side * 0.2;
      petGroup.add(ear);
    });

    const pLegGeo = createCapsuleGeometry(0.03, 0.07, 4, 6);
    petLegFront = new THREE.Mesh(pLegGeo, petMat);
    petLegFront.position.set(0, 0.07, 0.1);
    petGroup.add(petLegFront);

    petLegBack = new THREE.Mesh(pLegGeo, petMat);
    petLegBack.position.set(0, 0.07, -0.1);
    petGroup.add(petLegBack);

    petGroup.position.set(-0.55, 0, -0.35);
    rootGroup.add(petGroup);
  }

  return {
    rootGroup,
    dollGroup,
    rodGroup,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    leftPedal,
    rightPedal,
    petGroup,
    petLegFront,
    petLegBack
  };
}

// 註冊圓形或矩形靜態障礙物
function registerStaticObstacle(x, z, radius, shape = 'circle', width = 0, depth = 0, angle = 0) {
  staticObstacles.push({ x, z, radius, shape, width, depth, angle });
}

// 判斷某個 (x, z) 點是否落在可走陸地／跨海大橋上
function isPointOnLandOrBridge(x, z) {
  for (let i = 0; i < walkableZones.length; i++) {
    const zone = walkableZones[i];
    if (zone.kind === 'rect') {
      if (
        Math.abs(x - zone.x) <= zone.width / 2 &&
        Math.abs(z - zone.z) <= zone.depth / 2
      ) {
        return true;
      }
    } else if (zone.kind === 'capsule') {
      const dx = x - zone.cx;
      const dz = z - zone.cz;
      const cosA = Math.cos(-zone.angle);
      const sinA = Math.sin(-zone.angle);
      const localX = dx * cosA - dz * sinA;
      const localZ = dx * sinA + dz * cosA;
      if (
        Math.abs(localX) <= zone.width / 2 + 0.2 &&
        Math.abs(localZ) <= zone.length / 2 + 0.2
      ) {
        return true;
      }
    }
  }
  return false;
}

// 檢查某個 (x, z) 位置是否與靜態障礙物或動態路人／騎士碰撞
function checkObstacleCollision(x, z, agentRadius = 0.45) {
  for (let i = 0; i < staticObstacles.length; i++) {
    const obs = staticObstacles[i];
    if (obs.shape === 'circle') {
      const dist = Math.hypot(x - obs.x, z - obs.z);
      if (dist < obs.radius + agentRadius) {
        return { collided: true, ox: obs.x, oz: obs.z, minDist: obs.radius + agentRadius };
      }
    } else if (obs.shape === 'box') {
      const dx = x - obs.x;
      const dz = z - obs.z;
      const cosA = Math.cos(-obs.angle);
      const sinA = Math.sin(-obs.angle);
      const localX = dx * cosA - dz * sinA;
      const localZ = dx * sinA + dz * cosA;
      const halfW = obs.width / 2 + agentRadius;
      const halfD = obs.depth / 2 + agentRadius;
      if (Math.abs(localX) < halfW && Math.abs(localZ) < halfD) {
        const clampedX = Math.max(-obs.width / 2, Math.min(obs.width / 2, localX));
        const clampedZ = Math.max(-obs.depth / 2, Math.min(obs.depth / 2, localZ));
        const worldClampX = obs.x + clampedX * Math.cos(obs.angle) - clampedZ * Math.sin(obs.angle);
        const worldClampZ = obs.z + clampedX * Math.sin(obs.angle) + clampedZ * Math.cos(obs.angle);
        return { collided: true, ox: worldClampX, oz: worldClampZ, minDist: agentRadius };
      }
    }
  }

  for (let i = 0; i < travelers.length; i++) {
    const person = travelers[i];
    const px = person.rootGroup.position.x;
    const pz = person.rootGroup.position.z;
    const pRadius = person.isCyclist ? 0.72 : 0.48;
    const dist = Math.hypot(x - px, z - pz);
    if (dist < pRadius + agentRadius) {
      return { collided: true, ox: px, oz: pz, minDist: pRadius + agentRadius };
    }
  }

  return { collided: false };
}

// 尋找靠近目標點的合法無碰撞位置
function resolveSafeTargetPosition(targetX, targetZ, agentRadius = 0.45) {
  let tx = Math.max(-85, Math.min(85, targetX));
  let tz = Math.max(-85, Math.min(85, targetZ));

  for (let iter = 0; iter < 6; iter++) {
    const hit = checkObstacleCollision(tx, tz, agentRadius);
    if (!hit.collided) break;
    let dx = tx - hit.ox;
    let dz = tz - hit.oz;
    const len = Math.hypot(dx, dz) || 1;
    dx /= len;
    dz /= len;
    tx = hit.ox + dx * (hit.minDist + 0.12);
    tz = hit.oz + dz * (hit.minDist + 0.12);
  }

  return { x: tx, z: tz };
}

// 建立 5 個福隆知識集章點（預設為空心橘色圓圈，答對後轉為實心橘色圓圈）
function createStampStations(scene) {
  stampStations = [];
  const orangeHex = 0xFF6D00;

  FULONG_QUIZ_STATIONS.forEach((stationData) => {
    const group = new THREE.Group();
    group.position.set(stationData.x, 0.04, stationData.z);

    const hollowOuter = new THREE.Mesh(
      new THREE.RingGeometry(0.68, 0.92, 32),
      new THREE.MeshBasicMaterial({
        color: orangeHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.95
      })
    );
    hollowOuter.rotation.x = -Math.PI / 2;
    hollowOuter.position.y = 0.02;
    group.add(hollowOuter);

    const solidCircle = new THREE.Mesh(
      new THREE.CircleGeometry(0.92, 32),
      new THREE.MeshStandardMaterial({
        color: orangeHex,
        emissive: 0xFF3D00,
        emissiveIntensity: 0.45,
        roughness: 0.35,
        side: THREE.DoubleSide
      })
    );
    solidCircle.rotation.x = -Math.PI / 2;
    solidCircle.position.y = 0.03;
    solidCircle.visible = false;
    group.add(solidCircle);

    const floatingHollowRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.065, 12, 28),
      new THREE.MeshStandardMaterial({
        color: orangeHex,
        emissive: 0xFF6D00,
        emissiveIntensity: 0.45,
        roughness: 0.3
      })
    );
    floatingHollowRing.position.y = 1.65;
    group.add(floatingHollowRing);

    const floatingSolidSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 18, 18),
      new THREE.MeshStandardMaterial({
        color: orangeHex,
        emissive: 0xFF3D00,
        emissiveIntensity: 0.55,
        roughness: 0.25
      })
    );
    floatingSolidSphere.position.y = 1.65;
    floatingSolidSphere.visible = false;
    group.add(floatingSolidSphere);

    scene.add(group);

    stampStations.push({
      ...stationData,
      group,
      hollowOuter,
      solidCircle,
      floatingHollowRing,
      floatingSolidSphere,
      completed: false,
      phase: stationData.id * 1.1
    });
  });
}

// 將指定集章點更新為「實心橘色圓圈」狀態
function markStampStationCompleted(stationId) {
  const station = stampStations.find((s) => s.id === stationId);
  if (!station) return;
  station.completed = true;
  station.hollowOuter.visible = false;
  station.solidCircle.visible = true;
  station.floatingHollowRing.visible = false;
  station.floatingSolidSphere.visible = true;
}

// 取得距離玩家最近且可互動的集章點（預設半徑 3.8 單位內）
function findNearbyStampStation(maxDist = 3.8) {
  if (!playerState || !playerState.root || stampStations.length === 0) return null;
  const px = playerState.root.position.x;
  const pz = playerState.root.position.z;

  let best = null;
  let bestDist = Infinity;

  stampStations.forEach((st) => {
    const d = Math.hypot(px - st.x, pz - st.z);
    if (d <= maxDist && d < bestDist) {
      best = st;
      bestDist = d;
    }
  });

  return best;
}

// 建立玩家暱稱飄浮 Sprite 標籤
function createNicknameSprite(nickname) {
  const safeName = (nickname && nickname.trim()) ? nickname.trim() : '旅人';
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'rgba(20, 28, 45, 0.78)';
  ctx.beginPath();
  ctx.roundRect(18, 10, 220, 44, 22);
  ctx.fill();

  ctx.strokeStyle = '#FFD54F';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 26px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(safeName, 128, 33);

  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.7, 0.42, 1);
  return sprite;
}

// 建立玩家專屬衝浪板與魚線浮標組件
function createPlayerActivityProps(scene) {
  const boardGroup = new THREE.Group();
  const boardGeo = new THREE.IcosahedronGeometry(0.68, 1);
  boardGeo.scale(0.58, 0.1, 1.9);
  const boardMat = new THREE.MeshStandardMaterial({
    color: 0x00E5FF,
    roughness: 0.35,
    flatShading: true
  });
  const boardMesh = new THREE.Mesh(boardGeo, boardMat);
  boardMesh.castShadow = true;
  boardGroup.add(boardMesh);

  const surfFoam = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.85, 20),
    new THREE.MeshBasicMaterial({
      color: 0xFFFFFF,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75
    })
  );
  surfFoam.rotation.x = -Math.PI / 2;
  surfFoam.position.y = -0.04;
  boardGroup.add(surfFoam);
  boardGroup.visible = false;

  const bobber = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 10, 10),
    new THREE.MeshStandardMaterial({
      color: 0xFF5252,
      emissive: 0xFF1744,
      emissiveIntensity: 0.4
    })
  );
  bobber.visible = false;
  scene.add(bobber);

  const lineGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(),
    new THREE.Vector3()
  ]);
  const lineMat = new THREE.LineBasicMaterial({ color: 0xFFFFFF });
  const fishingLine = new THREE.Line(lineGeo, lineMat);
  fishingLine.visible = false;
  scene.add(fishingLine);

  return { boardGroup, surfFoam, bobber, fishingLine };
}

// 依玩家自訂設定建立或更新玩家角色
function spawnOrUpdatePlayer(scene, config) {
  if (playerState && playerState.root) {
    scene.remove(playerState.root);
  }
  if (playerState && playerState.targetMarker) {
    scene.remove(playerState.targetMarker);
  }
  if (playerState && playerState.props) {
    scene.remove(playerState.props.bobber);
    scene.remove(playerState.props.fishingLine);
  }

  const doll = createCuteDollFigure({
    shirtColor: config.shirtColor,
    hairColor: config.hairColor,
    hasHat: config.hasHat,
    hatColor: config.hatColor,
    hasBackpack: config.hasBackpack,
    backpackColor: 0x3949AB,
    hasFishingRod: config.hasFishingRod,
    petType: config.hasPet ? 'dog' : 'none',
    petColor: 0xFFB74D
  });

  const startX = -6.2;
  const startZ = -2.2;
  doll.rootGroup.position.set(startX, 0, startZ);

  const nameSprite = createNicknameSprite(config.nickname);
  nameSprite.position.set(0, 1.32, 0);
  doll.dollGroup.add(nameSprite);

  const swimRing = new THREE.Mesh(
    new THREE.RingGeometry(0.28, 0.52, 20),
    new THREE.MeshBasicMaterial({
      color: 0xFFFFFF,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75
    })
  );
  swimRing.rotation.x = -Math.PI / 2;
  swimRing.position.set(0, -0.46, 0);
  swimRing.visible = false;
  doll.rootGroup.add(swimRing);

  const props = createPlayerActivityProps(scene);
  props.boardGroup.position.set(0, -0.02, 0);
  doll.rootGroup.add(props.boardGroup);

  scene.add(doll.rootGroup);

  const markerGroup = new THREE.Group();
  const outerRing = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.44, 24),
    new THREE.MeshBasicMaterial({
      color: 0xFFD54F,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9
    })
  );
  outerRing.rotation.x = -Math.PI / 2;
  markerGroup.add(outerRing);
  markerGroup.position.set(startX, 0.04, startZ);
  markerGroup.visible = false;
  scene.add(markerGroup);

  playerState = {
    config,
    doll,
    root: doll.rootGroup,
    nameSprite,
    swimRing,
    targetMarker: markerGroup,
    props,
    hasTarget: false,
    targetX: startX,
    targetZ: startZ,
    isSwimming: false,
    isSurfing: false,
    isFishing: false,
    isOnCruise: false,
    isDancingClub: false,
    fishBiteReady: false,
    fishTimer: 0,
    catchCount: 0,
    animPhase: 0,
    walkSpeed: 0.045,
    swimSpeed: 0.034,
    surfSpeed: 0.068
  };
}

// 設定玩家新的滑鼠點擊移動目標
function setPlayerMoveTarget(x, z) {
  if (!playerState || !playerState.root) return;

  if (playerState.isOnCruise) {
    playerState.isOnCruise = false;
  }
  if (playerState.isFishing) {
    stopFishing();
  }

  const safe = resolveSafeTargetPosition(x, z, 0.45);
  playerState.targetX = safe.x;
  playerState.targetZ = safe.z;
  playerState.hasTarget = true;

  const onLand = isPointOnLandOrBridge(safe.x, safe.z);
  playerState.targetMarker.position.set(safe.x, onLand ? 0.05 : -0.48, safe.z);
  playerState.targetMarker.visible = true;
}

// 停止釣魚狀態
function stopFishing() {
  if (!playerState) return;
  playerState.isFishing = false;
  playerState.fishBiteReady = false;
  playerState.fishTimer = 0;
  if (playerState.props) {
    playerState.props.bobber.visible = false;
    playerState.props.fishingLine.visible = false;
  }
}

// 切換「釣魚」互動
function togglePlayerFishing() {
  if (!playerState || !playerState.root) return { ok: false, message: '角色尚未準備好' };

  if (playerState.isFishing) {
    const caughtGoodie = playerState.fishBiteReady || Math.random() < 0.65;
    stopFishing();
    if (caughtGoodie) {
      playerState.catchCount += 1;
      const prizes = ['福隆黃金鯛', '霓虹小水母', '海灘寶箱', '大隻鬼頭刀', '閃亮海星'];
      const item = prizes[playerState.catchCount % prizes.length];
      return { ok: true, message: `收竿成功！釣到了「${item}」（累計 ${playerState.catchCount} 尾）` };
    }
    return { ok: true, message: '收竿了！再等魚兒上鉤一次吧～' };
  }

  const pos = playerState.root.position;
  const yaw = playerState.root.rotation.y;
  const bobX = pos.x + Math.sin(yaw) * 2.1;
  const bobZ = pos.z + Math.cos(yaw) * 2.1;

  const targetOnWater = !isPointOnLandOrBridge(bobX, bobZ);
  if (!targetOnWater && !playerState.isSwimming && !playerState.isOnCruise) {
    return { ok: false, message: '請面向水面或走到海邊、船邊再拋竿釣魚！' };
  }

  playerState.isFishing = true;
  playerState.isSurfing = false;
  playerState.isDancingClub = false;
  playerState.hasTarget = false;
  playerState.targetMarker.visible = false;
  playerState.fishBiteReady = false;
  playerState.fishTimer = 0;

  playerState.props.bobber.position.set(bobX, -0.45, bobZ);
  playerState.props.bobber.visible = true;
  playerState.props.fishingLine.visible = true;

  return { ok: true, message: '已拋出釣竿！等浮標跳動時再按一次 F 收竿～' };
}

// 切換「衝浪」互動
function togglePlayerSurfing() {
  if (!playerState || !playerState.root) return { ok: false, message: '角色尚未準備好' };

  if (playerState.isSurfing) {
    playerState.isSurfing = false;
    playerState.props.boardGroup.visible = false;
    return { ok: true, message: '結束衝浪，回到一般游泳狀態。' };
  }

  const pos = playerState.root.position;
  if (isPointOnLandOrBridge(pos.x, pos.z) && !playerState.isOnCruise) {
    return { ok: false, message: '先走到海面上才能踩衝浪板喔！' };
  }

  stopFishing();
  playerState.isOnCruise = false;
  playerState.isDancingClub = false;
  playerState.isSurfing = true;
  playerState.props.boardGroup.visible = true;

  if (!playerState.hasTarget) {
    const yaw = playerState.root.rotation.y;
    setPlayerMoveTarget(pos.x + Math.sin(yaw) * 6.5, pos.z + Math.cos(yaw) * 6.5);
  }

  return { ok: true, message: '衝浪模式啟動！點擊海面即可乘風破浪～' };
}

// 切換「搭郵輪」互動
function togglePlayerCruise() {
  if (!playerState || !playerState.root) return { ok: false, message: '角色尚未準備好' };

  if (playerState.isOnCruise) {
    playerState.isOnCruise = false;
    return { ok: true, message: '已離開郵輪，回到海面自由活動！' };
  }

  if (cruiseShips.length === 0) {
    return { ok: false, message: '目前附近沒有郵輪。' };
  }

  const pos = playerState.root.position;
  const ship = cruiseShips[0];
  const shipPos = ship.mesh.position;
  const dist = Math.hypot(pos.x - shipPos.x, pos.z - shipPos.z);

  if (dist > 14.5) {
    return { ok: false, message: `距離豪華郵輪還有 ${Math.round(dist - 10)} 單位，靠近郵輪再按 C 登船！` };
  }

  stopFishing();
  playerState.isSurfing = false;
  playerState.isDancingClub = false;
  playerState.hasTarget = false;
  playerState.targetMarker.visible = false;
  playerState.props.boardGroup.visible = false;
  playerState.isOnCruise = true;

  return { ok: true, message: '成功登上超級豪華郵輪！正在海上巡航中（按 C 可隨時下船）' };
}

// 切換「夜店」互動
function togglePlayerNightclub() {
  if (!playerState || !playerState.root) return { ok: false, message: '角色尚未準備好' };

  if (playerState.isDancingClub) {
    playerState.isDancingClub = false;
    return { ok: true, message: '離開舞池，恢復正常散步。' };
  }

  const pos = playerState.root.position;
  const dist = Math.hypot(pos.x - NIGHTCLUB_CENTER.x, pos.z - NIGHTCLUB_CENTER.z);

  if (dist > NIGHTCLUB_CENTER.radius + 2.5) {
    return { ok: false, message: '走到第四區「霓虹電音夜店」附近再按 N 加入舞池狂歡！' };
  }

  stopFishing();
  playerState.isSurfing = false;
  playerState.isOnCruise = false;
  playerState.hasTarget = false;
  playerState.targetMarker.visible = false;
  playerState.props.boardGroup.visible = false;
  playerState.isDancingClub = true;

  return { ok: true, message: '進入霓虹電音派對！跟著節奏一起跳起來～' };
}

// 建立黃黑斜條紋材質
function createHazardStripeMaterial() {
  const stripeCanvas = document.createElement('canvas');
  stripeCanvas.width = 128;
  stripeCanvas.height = 128;
  const ctx = stripeCanvas.getContext('2d');

  ctx.fillStyle = '#FFD54F';
  ctx.fillRect(0, 0, 128, 128);

  ctx.fillStyle = '#263238';
  for (let i = -128; i < 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 16, 0);
    ctx.lineTo(i - 16, 128);
    ctx.lineTo(i - 32, 128);
    ctx.closePath();
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(stripeCanvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 1);

  return new THREE.MeshStandardMaterial({ map: texture, roughness: 0.7 });
}

// 建立單一浮動平台
function createPlatform(scene, x, z, width, depth, topColor) {
  const height = 1.6;
  const geometry = new THREE.BoxGeometry(width, height, depth);
  const topMat = new THREE.MeshStandardMaterial({ color: topColor, roughness: 0.8 });
  const sideMat = createHazardStripeMaterial();

  const materials = [sideMat, sideMat, topMat, topMat, sideMat, sideMat];
  const platform = new THREE.Mesh(geometry, materials);
  platform.position.set(x, -height / 2, z);
  platform.receiveShadow = true;
  platform.castShadow = true;
  scene.add(platform);

  walkableZones.push({ kind: 'rect', x, z, width, depth });
}

// 建立高級斜張跨海大橋
function createYellowBridge(scene, startX, startZ, endX, endZ) {
  const bridgeGroup = new THREE.Group();
  const dx = endX - startX;
  const dz = endZ - startZ;
  const length = Math.hypot(dx, dz);
  const width = 2.9;

  const deckGeo = new THREE.BoxGeometry(width, 0.28, length);
  const deckMat = new THREE.MeshStandardMaterial({ color: 0xECEFF1, roughness: 0.65 });
  const deck = new THREE.Mesh(deckGeo, deckMat);
  deck.position.y = 0.04;
  deck.receiveShadow = true;
  deck.castShadow = true;
  bridgeGroup.add(deck);

  const centerLine = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.03, length * 0.92),
    new THREE.MeshStandardMaterial({ color: 0xFFD54F, roughness: 0.4 })
  );
  centerLine.position.set(0, 0.19, 0);
  bridgeGroup.add(centerLine);

  const pierMat = new THREE.MeshStandardMaterial({ color: 0xCFD8DC, roughness: 0.75 });
  [-length * 0.28, length * 0.28].forEach((pz) => {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(width * 0.85, 1.0, 0.55), pierMat);
    pier.position.set(0, -0.55, pz);
    pier.castShadow = true;
    pier.receiveShadow = true;
    bridgeGroup.add(pier);
  });

  const goldRailMat = new THREE.MeshStandardMaterial({
    color: 0xFFCA28,
    roughness: 0.35,
    metalness: 0.35
  });
  const silverRailMat = new THREE.MeshStandardMaterial({
    color: 0xB0BEC5,
    roughness: 0.4,
    metalness: 0.5
  });

  const topRailGeo = new THREE.BoxGeometry(0.14, 0.14, length);
  const midRailGeo = new THREE.BoxGeometry(0.08, 0.08, length);
  const postGeo = new THREE.CylinderGeometry(0.065, 0.075, 0.85, 8);

  [-1, 1].forEach((side) => {
    const offsetX = side * (width / 2 - 0.16);

    const topRail = new THREE.Mesh(topRailGeo, goldRailMat);
    topRail.position.set(offsetX, 0.82, 0.04);
    topRail.castShadow = true;
    bridgeGroup.add(topRail);

    const midRail = new THREE.Mesh(midRailGeo, silverRailMat);
    midRail.position.set(offsetX, 0.48, 0.04);
    bridgeGroup.add(midRail);

    const postCount = Math.max(3, Math.floor(length / 1.05));
    for (let i = 0; i <= postCount; i++) {
      const pz = -length / 2 + (i / postCount) * length;
      const post = new THREE.Mesh(postGeo, goldRailMat);
      post.position.set(offsetX, 0.45, pz);
      post.castShadow = true;
      bridgeGroup.add(post);
    }
  });

  const towerMat = new THREE.MeshStandardMaterial({
    color: 0xE53935,
    roughness: 0.4,
    metalness: 0.25
  });
  const towerAccentMat = new THREE.MeshStandardMaterial({
    color: 0xFFFFFF,
    roughness: 0.4
  });
  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xFFF59D,
    emissive: 0xFFD54F,
    emissiveIntensity: 1.3
  });

  const towerHeight = Math.min(4.2, Math.max(2.6, length * 0.72));
  const towerOffsetX = width / 2 - 0.18;

  [-1, 1].forEach((side) => {
    const tx = side * towerOffsetX;
    const pylon = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, towerHeight, 0.28),
      towerMat
    );
    pylon.position.set(tx, towerHeight / 2, 0);
    pylon.castShadow = true;
    bridgeGroup.add(pylon);

    const band = new THREE.Mesh(
      new THREE.BoxGeometry(0.27, 0.22, 0.31),
      towerAccentMat
    );
    band.position.set(tx, towerHeight * 0.62, 0);
    bridgeGroup.add(band);

    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), beaconMat);
    beacon.position.set(tx, towerHeight + 0.14, 0);
    bridgeGroup.add(beacon);
  });

  const upperCrossbeam = new THREE.Mesh(
    new THREE.BoxGeometry(towerOffsetX * 2 + 0.24, 0.22, 0.24),
    towerAccentMat
  );
  upperCrossbeam.position.set(0, towerHeight * 0.85, 0);
  upperCrossbeam.castShadow = true;
  bridgeGroup.add(upperCrossbeam);

  const lowerCrossbeam = new THREE.Mesh(
    new THREE.BoxGeometry(towerOffsetX * 2 + 0.24, 0.18, 0.22),
    towerMat
  );
  lowerCrossbeam.position.set(0, towerHeight * 0.45, 0);
  lowerCrossbeam.castShadow = true;
  bridgeGroup.add(lowerCrossbeam);

  const cableMat = new THREE.MeshStandardMaterial({
    color: 0xECEFF1,
    roughness: 0.3,
    metalness: 0.7
  });

  const anchorOffsets = [-length * 0.38, -length * 0.22, length * 0.22, length * 0.38];
  [-1, 1].forEach((side) => {
    const tx = side * towerOffsetX;
    const startPoint = new THREE.Vector3(tx, towerHeight * 0.92, 0);

    anchorOffsets.forEach((az) => {
      const endPoint = new THREE.Vector3(tx, 0.82, az);
      const cableVec = new THREE.Vector3().subVectors(endPoint, startPoint);
      const cableLen = cableVec.length();

      const cableGeo = new THREE.CylinderGeometry(0.022, 0.022, cableLen, 6);
      const cable = new THREE.Mesh(cableGeo, cableMat);
      cable.position.copy(startPoint).addScaledVector(cableVec, 0.5);
      cable.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        cableVec.clone().normalize()
      );
      cable.castShadow = true;
      bridgeGroup.add(cable);
    });
  });

  [-length * 0.46, length * 0.46].forEach((lz) => {
    [-1, 1].forEach((side) => {
      const lx = side * (width / 2 - 0.16);
      const lampPole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.055, 1.55, 8),
        silverRailMat
      );
      lampPole.position.set(lx, 0.78, lz);
      bridgeGroup.add(lampPole);

      const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), beaconMat);
      lampBulb.position.set(lx, 1.58, lz);
      bridgeGroup.add(lampBulb);
    });
  });

  const cx = (startX + endX) / 2;
  const cz = (startZ + endZ) / 2;
  const angle = Math.atan2(dx, dz);

  bridgeGroup.position.set(cx, 0.05, cz);
  bridgeGroup.rotation.y = angle;
  scene.add(bridgeGroup);

  walkableZones.push({ kind: 'capsule', cx, cz, width: width - 0.5, length, angle });
  [-1, 1].forEach((side) => {
    const localX = side * towerOffsetX;
    const wx = cx + localX * Math.cos(angle);
    const wz = cz + localX * Math.sin(angle);
    registerStaticObstacle(wx, wz, 0.24, 'circle');
  });
}

// 建立低多邊形樹
function createPolyTree(scene, x, z, isPurple = false) {
  const treeGroup = new THREE.Group();

  const trunkGeo = new THREE.CylinderGeometry(0.18, 0.28, 1.8, 8);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6D4C41, roughness: 0.9 });
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  trunk.position.y = 0.9;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  treeGroup.add(trunk);

  const colors = isPurple
    ? [0x9C27B0, 0xAB47BC, 0xCE93D8]
    : [0x2E7D32, 0x43A047, 0x66BB6A];

  const foliageSpecs = [
    { radius: 1.05, pos: [0, 2.2, 0], color: colors[0] },
    { radius: 0.8, pos: [0.55, 1.85, 0.35], color: colors[1] },
    { radius: 0.65, pos: [-0.5, 2.0, -0.3], color: colors[2] }
  ];

  foliageSpecs.forEach((spec) => {
    const leafGeo = new THREE.IcosahedronGeometry(spec.radius, 0);
    const leafMat = new THREE.MeshStandardMaterial({
      color: spec.color,
      roughness: 0.7,
      flatShading: true
    });
    const leafMesh = new THREE.Mesh(leafGeo, leafMat);
    leafMesh.position.set(...spec.pos);
    leafMesh.rotation.set(Math.random(), Math.random(), Math.random());
    leafMesh.castShadow = true;
    leafMesh.receiveShadow = true;
    treeGroup.add(leafMesh);
  });

  treeGroup.position.set(x, 0, z);
  scene.add(treeGroup);
  registerStaticObstacle(x, z, 0.55, 'circle');
}

// 建立多面體椰子樹
function createPalmTree(scene, x, z) {
  const palmGroup = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x8D6E63, roughness: 0.9 });

  for (let i = 0; i < 4; i++) {
    const segGeo = new THREE.CylinderGeometry(0.14 - i * 0.015, 0.18 - i * 0.015, 0.75, 7);
    const seg = new THREE.Mesh(segGeo, trunkMat);
    seg.position.set(i * 0.12, 0.35 + i * 0.68, 0);
    seg.rotation.z = -0.15;
    seg.castShadow = true;
    palmGroup.add(seg);
  }

  const frondMat = new THREE.MeshStandardMaterial({
    color: 0x558B2F,
    roughness: 0.6,
    flatShading: true
  });

  for (let i = 0; i < 6; i++) {
    const frondGeo = new THREE.IcosahedronGeometry(0.55, 0);
    frondGeo.scale(1.8, 0.25, 0.65);
    const frond = new THREE.Mesh(frondGeo, frondMat);
    const angle = (i / 6) * Math.PI * 2;
    frond.position.set(0.45 + Math.cos(angle) * 0.55, 2.85, Math.sin(angle) * 0.55);
    frond.rotation.y = -angle;
    frond.rotation.z = -0.35;
    frond.castShadow = true;
    palmGroup.add(frond);
  }

  palmGroup.position.set(x, 0, z);
  scene.add(palmGroup);
  registerStaticObstacle(x + 0.2, z, 0.45, 'circle');
}

// 建立福隆站前廣場建築
function createFulongStation(scene, x, z) {
  const stationGroup = new THREE.Group();

  const bodyGeo = new THREE.BoxGeometry(5.5, 2.6, 3.2);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xFFF8E1, roughness: 0.8 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.set(0, 1.3, -1.2);
  body.castShadow = true;
  body.receiveShadow = true;
  stationGroup.add(body);

  const roofGeo = new THREE.BoxGeometry(6.0, 0.4, 3.7);
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x37474F, roughness: 0.7 });
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.set(0, 2.75, -1.2);
  roof.castShadow = true;
  stationGroup.add(roof);

  const canopyGeo = new THREE.BoxGeometry(4.8, 0.18, 2.2);
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0xFF7043, roughness: 0.6 });
  const canopy = new THREE.Mesh(canopyGeo, canopyMat);
  canopy.position.set(0, 1.9, 1.3);
  canopy.rotation.x = 0.12;
  canopy.castShadow = true;
  stationGroup.add(canopy);

  const pillarGeo = new THREE.CylinderGeometry(0.1, 0.1, 1.85, 8);
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x90A4AE, roughness: 0.5 });
  [-2.0, 2.0].forEach((px) => {
    const pillar = new THREE.Mesh(pillarGeo, pillarMat);
    pillar.position.set(px, 0.92, 2.1);
    pillar.castShadow = true;
    stationGroup.add(pillar);
  });

  stationGroup.position.set(x, 0, z);
  scene.add(stationGroup);
  registerStaticObstacle(x, z - 0.5, 0, 'box', 5.8, 4.2, 0);
}

// 建立沙灘設施
function createBeachFeatures(scene, x, z) {
  const beachGroup = new THREE.Group();

  const poleGeo = new THREE.CylinderGeometry(0.06, 0.06, 2.3, 8);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF });
  const pole = new THREE.Mesh(poleGeo, poleMat);
  pole.position.set(-2.2, 1.15, -1.5);
  pole.castShadow = true;
  beachGroup.add(pole);

  const umbrellaGeo = new THREE.ConeGeometry(1.5, 0.65, 8);
  const umbrellaMat = new THREE.MeshStandardMaterial({
    color: 0xFF5252,
    roughness: 0.6,
    flatShading: true
  });
  const umbrella = new THREE.Mesh(umbrellaGeo, umbrellaMat);
  umbrella.position.set(-2.2, 2.25, -1.5);
  umbrella.castShadow = true;
  beachGroup.add(umbrella);

  const sandMat = new THREE.MeshStandardMaterial({
    color: 0xFBC02D,
    roughness: 0.95,
    flatShading: true
  });

  const baseSand = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.6, 2.4), sandMat);
  baseSand.position.set(1.8, 0.3, -1.2);
  baseSand.castShadow = true;
  baseSand.receiveShadow = true;
  beachGroup.add(baseSand);

  const midSand = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.8, 1.5), sandMat);
  midSand.position.set(1.8, 1.0, -1.2);
  midSand.castShadow = true;
  midSand.receiveShadow = true;
  beachGroup.add(midSand);

  const spireSand = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.9, 4), sandMat);
  spireSand.position.set(1.8, 1.85, -1.2);
  spireSand.rotation.y = Math.PI / 4;
  spireSand.castShadow = true;
  beachGroup.add(spireSand);

  [
    [-0.85, -0.85],
    [0.85, -0.85],
    [-0.85, 0.85],
    [0.85, 0.85]
  ].forEach(([ox, oz]) => {
    const miniTower = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.9, 6), sandMat);
    miniTower.position.set(1.8 + ox, 0.85, -1.2 + oz);
    miniTower.castShadow = true;
    beachGroup.add(miniTower);
  });

  const beachBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0x00E5FF, roughness: 0.3, flatShading: true })
  );
  beachBall.position.set(-0.5, 0.32, -2.2);
  beachBall.castShadow = true;
  beachGroup.add(beachBall);

  beachGroup.position.set(x, 0, z);
  scene.add(beachGroup);

  registerStaticObstacle(x - 2.2, z - 1.5, 0.4, 'circle');
  registerStaticObstacle(x + 1.8, z - 1.2, 0, 'box', 2.5, 2.5, 0);
  registerStaticObstacle(x - 0.5, z - 2.2, 0.38, 'circle');
}

// 建立舊草嶺隧道拱門
function createCaolingTunnel(scene, x, z) {
  const tunnelGroup = new THREE.Group();
  const brickMat = new THREE.MeshStandardMaterial({ color: 0x8D493A, roughness: 0.85 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1C1C1C, roughness: 1.0 });

  const leftPier = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.4, 2.8), brickMat);
  leftPier.position.set(-1.5, 1.2, 0);
  leftPier.castShadow = true;
  leftPier.receiveShadow = true;
  tunnelGroup.add(leftPier);

  const rightPier = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.4, 2.8), brickMat);
  rightPier.position.set(1.5, 1.2, 0);
  rightPier.castShadow = true;
  rightPier.receiveShadow = true;
  tunnelGroup.add(rightPier);

  const topArch = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.9, 2.8), brickMat);
  topArch.position.set(0, 2.75, 0);
  topArch.castShadow = true;
  tunnelGroup.add(topArch);

  const archDome = new THREE.Mesh(
    new THREE.CylinderGeometry(1.8, 1.8, 2.8, 12, 1, false, 0, Math.PI),
    brickMat
  );
  archDome.rotation.z = Math.PI / 2;
  archDome.rotation.y = Math.PI / 2;
  archDome.position.set(0, 2.6, 0);
  archDome.castShadow = true;
  tunnelGroup.add(archDome);

  const innerVoid = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.3, 2.6), darkMat);
  innerVoid.position.set(0, 1.15, 0);
  tunnelGroup.add(innerVoid);

  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.5, 0.2),
    new THREE.MeshStandardMaterial({ color: 0xD7CCC8 })
  );
  plaque.position.set(0, 2.75, 1.45);
  tunnelGroup.add(plaque);

  tunnelGroup.position.set(x, 0, z);
  tunnelGroup.rotation.y = -Math.PI / 4;
  scene.add(tunnelGroup);

  const rotY = -Math.PI / 4;
  [-1.5, 1.5].forEach((pierX) => {
    const wx = x + pierX * Math.cos(rotY);
    const wz = z - pierX * Math.sin(rotY);
    registerStaticObstacle(wx, wz, 0, 'box', 1.2, 2.9, rotY);
  });
}

// 建立第四區「福隆海岸霓虹電音夜店」主題場景
function createNightclubScene(scene, x, z) {
  const clubGroup = new THREE.Group();

  const wallMat = new THREE.MeshStandardMaterial({ color: 0x1A103C, roughness: 0.4, metalness: 0.5 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.6, 3.4, 0.45), wallMat);
  backWall.position.set(0, 1.7, -3.6);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  clubGroup.add(backWall);

  const neonPinkMat = new THREE.MeshStandardMaterial({
    color: 0xFF007F,
    emissive: 0xFF007F,
    emissiveIntensity: 1.4
  });
  const neonCyanMat = new THREE.MeshStandardMaterial({
    color: 0x00E5FF,
    emissive: 0x00E5FF,
    emissiveIntensity: 1.4
  });

  const topNeon = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.22, 0.55), neonPinkMat);
  topNeon.position.set(0, 3.45, -3.6);
  clubGroup.add(topNeon);

  [-3.8, 3.8].forEach((nx) => {
    const sideNeon = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.4, 0.55), neonCyanMat);
    sideNeon.position.set(nx, 1.7, -3.6);
    clubGroup.add(sideNeon);
  });

  const clubLogo = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), neonPinkMat);
  clubLogo.position.set(0, 2.65, -3.2);
  clubGroup.add(clubLogo);

  const speakerBoxMat = new THREE.MeshStandardMaterial({ color: 0x121212, roughness: 0.6 });
  const coneMat = new THREE.MeshStandardMaterial({
    color: 0x7C4DFF,
    emissive: 0x651FFF,
    emissiveIntensity: 0.5
  });

  [-2.9, 2.9].forEach((sx) => {
    const spkBox = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.5, 0.9), speakerBoxMat);
    spkBox.position.set(sx, 1.25, -2.8);
    spkBox.castShadow = true;
    clubGroup.add(spkBox);

    [0.75, 1.85].forEach((sy) => {
      const woofer = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.12, 12), coneMat);
      woofer.rotation.x = Math.PI / 2;
      woofer.position.set(sx, sy, -2.32);
      clubGroup.add(woofer);
    });
  });

  const djBooth = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 1.05, 0.95),
    new THREE.MeshStandardMaterial({ color: 0x283593, roughness: 0.3, metalness: 0.6 })
  );
  djBooth.position.set(0, 0.525, -2.6);
  djBooth.castShadow = true;
  clubGroup.add(djBooth);

  const boothNeon = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.14, 1.0), neonCyanMat);
  boothNeon.position.set(0, 0.85, -2.6);
  clubGroup.add(boothNeon);

  [-0.65, 0.65].forEach((tx) => {
    const turntable = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.06, 12),
      new THREE.MeshStandardMaterial({ color: 0x111111 })
    );
    turntable.position.set(tx, 1.08, -2.55);
    clubGroup.add(turntable);
  });

  const djDoll = createCuteDollFigure({
    shirtColor: 0xFF007F,
    hairColor: 0x00E5FF,
    hasHat: true,
    hatColor: 0xFFD54F,
    hasBackpack: false,
    petType: 'none'
  });
  djDoll.rootGroup.position.set(0, 0, -3.15);
  djDoll.leftArmPivot.rotation.x = -1.0;
  djDoll.rightArmPivot.rotation.x = -1.0;
  clubGroup.add(djDoll.rootGroup);

  const danceTiles = [];
  const tilePalette = [0xFF007F, 0x00E5FF, 0x76FF03, 0xFFEA00, 0xD500F9];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const initColor = tilePalette[(row + col) % tilePalette.length];
      const tileMat = new THREE.MeshStandardMaterial({
        color: initColor,
        emissive: initColor,
        emissiveIntensity: 0.75,
        roughness: 0.2
      });
      const tile = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.12, 1.12), tileMat);
      tile.position.set(-1.72 + col * 1.15, 0.06, -1.1 + row * 1.15);
      tile.receiveShadow = true;
      clubGroup.add(tile);
      danceTiles.push({ mesh: tile, index: row * 4 + col });
    }
  }

  const trussMat = new THREE.MeshStandardMaterial({ color: 0x455A64, metalness: 0.7, roughness: 0.3 });
  const leftTruss = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.8, 8), trussMat);
  leftTruss.position.set(-2.6, 1.9, 0.6);
  clubGroup.add(leftTruss);

  const rightTruss = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.8, 8), trussMat);
  rightTruss.position.set(2.6, 1.9, 0.6);
  clubGroup.add(rightTruss);

  const topTruss = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.14, 0.14), trussMat);
  topTruss.position.set(0, 3.8, 0.6);
  clubGroup.add(topTruss);

  const discoBall = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.52, 1),
    new THREE.MeshStandardMaterial({
      color: 0xFFFFFF,
      emissive: 0xB388FF,
      emissiveIntensity: 0.45,
      metalness: 0.9,
      roughness: 0.1,
      flatShading: true
    })
  );
  discoBall.position.set(0, 3.15, 0.6);
  clubGroup.add(discoBall);

  const clubLight = new THREE.PointLight(0xFF007F, 1.6, 14);
  clubLight.position.set(0, 2.8, 0.6);
  clubGroup.add(clubLight);

  const barCounter = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.95, 2.8),
    new THREE.MeshStandardMaterial({ color: 0x263238, roughness: 0.4 })
  );
  barCounter.position.set(3.4, 0.475, 1.6);
  barCounter.castShadow = true;
  clubGroup.add(barCounter);

  const barNeon = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 2.85), neonPinkMat);
  barNeon.position.set(3.4, 0.92, 1.6);
  clubGroup.add(barNeon);

  [0.9, 2.2].forEach((sz) => {
    const stool = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.18, 0.62, 8),
      neonCyanMat
    );
    stool.position.set(2.65, 0.31, sz);
    clubGroup.add(stool);
  });

  const dancerConfigs = [
    { x: -1.1, z: -0.3, shirt: 0xFF4081, hair: 0xFFEA00, hat: true, hatCol: 0x00E5FF, phase: 0 },
    { x: 1.1, z: -0.2, shirt: 0x00E676, hair: 0xD500F9, hat: false, hatCol: 0xFFFFFF, phase: 1.5 },
    { x: -0.8, z: 1.4, shirt: 0xFFEA00, hair: 0xFF1744, hat: false, hatCol: 0xFFFFFF, phase: 3.1 },
    { x: 0.9, z: 1.5, shirt: 0x00E5FF, hair: 0xFF9100, hat: true, hatCol: 0xFF4081, phase: 4.7 }
  ];

  const dancers = dancerConfigs.map((cfg) => {
    const dancer = createCuteDollFigure({
      shirtColor: cfg.shirt,
      hairColor: cfg.hair,
      hasHat: cfg.hat,
      hatColor: cfg.hatCol,
      hasBackpack: false,
      petType: 'none'
    });
    dancer.rootGroup.position.set(cfg.x, 0.12, cfg.z);
    dancer.rootGroup.rotation.y = Math.PI;
    clubGroup.add(dancer.rootGroup);
    return { doll: dancer, baseZ: cfg.z, baseX: cfg.x, phase: cfg.phase };
  });

  clubGroup.position.set(x, 0, z);
  scene.add(clubGroup);

  nightclubAnimations.push({
    discoBall,
    clubLogo,
    clubLight,
    danceTiles,
    djDoll,
    dancers,
    palette: tilePalette,
    beatPhase: 0
  });

  registerStaticObstacle(x, z - 3.6, 0, 'box', 7.8, 0.7, 0);
  registerStaticObstacle(x, z - 2.6, 0, 'box', 2.8, 1.1, 0);
  registerStaticObstacle(x + 3.4, z + 1.6, 0, 'box', 1.0, 2.9, 0);
}

// 建立第五區「福隆外海礁石燈塔觀景台」
function createLighthouseOutpost(scene, x, z) {
  const outpostGroup = new THREE.Group();

  const baseTower = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.2, 2.2, 10),
    new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.5 })
  );
  baseTower.position.set(-1.2, 1.1, -1.2);
  baseTower.castShadow = true;
  baseTower.receiveShadow = true;
  outpostGroup.add(baseTower);

  const midTower = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.95, 2.0, 10),
    new THREE.MeshStandardMaterial({ color: 0xE53935, roughness: 0.5 })
  );
  midTower.position.set(-1.2, 3.2, -1.2);
  midTower.castShadow = true;
  outpostGroup.add(midTower);

  const lantern = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.65, 0.85, 10),
    new THREE.MeshStandardMaterial({
      color: 0xFFF59D,
      emissive: 0xFFD54F,
      emissiveIntensity: 1.2
    })
  );
  lantern.position.set(-1.2, 4.6, -1.2);
  outpostGroup.add(lantern);

  const cap = new THREE.Mesh(
    new THREE.ConeGeometry(0.85, 0.8, 10),
    new THREE.MeshStandardMaterial({ color: 0x263238, flatShading: true })
  );
  cap.position.set(-1.2, 5.4, -1.2);
  cap.castShadow = true;
  outpostGroup.add(cap);

  const rockMat = new THREE.MeshStandardMaterial({ color: 0x607D8B, roughness: 0.9, flatShading: true });
  const rockSpecs = [
    { r: 0.85, pos: [2.2, 0.4, 2.0] },
    { r: 0.6, pos: [2.9, 0.3, 1.2] },
    { r: 0.7, pos: [-2.4, 0.35, 2.3] }
  ];
  rockSpecs.forEach((rk) => {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rk.r, 0), rockMat);
    rock.scale.set(1.2, 0.75, 1.1);
    rock.position.set(...rk.pos);
    rock.castShadow = true;
    rock.receiveShadow = true;
    outpostGroup.add(rock);
    registerStaticObstacle(x + rk.pos[0], z + rk.pos[2], rk.r * 0.9, 'circle');
  });

  outpostGroup.position.set(x, 0, z);
  scene.add(outpostGroup);
  registerStaticObstacle(x - 1.2, z - 1.2, 1.25, 'circle');
}

// 建立福隆便當攤車
function createBentoStall(scene, x, z, rotationY = 0) {
  const stallGroup = new THREE.Group();

  const counter = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.95, 1.1),
    new THREE.MeshStandardMaterial({ color: 0xA1887F, roughness: 0.75 })
  );
  counter.position.y = 0.475;
  counter.castShadow = true;
  counter.receiveShadow = true;
  stallGroup.add(counter);

  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.36, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xFFD54F, emissive: 0xFFB300, emissiveIntensity: 0.25 })
  );
  signBoard.position.set(0, 1.35, 0.45);
  signBoard.castShadow = true;
  stallGroup.add(signBoard);

  const boxMat = new THREE.MeshStandardMaterial({ color: 0xFFE0B2, roughness: 0.8 });
  [
    [-0.55, 1.02, 0.1],
    [-0.2, 1.02, 0.1],
    [-0.38, 1.14, 0.1]
  ].forEach(([bx, by, bz]) => {
    const bentoBox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.22), boxMat);
    bentoBox.position.set(bx, by, bz);
    bentoBox.castShadow = true;
    stallGroup.add(bentoBox);
  });

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 2.2, 8),
    new THREE.MeshStandardMaterial({ color: 0xFFFFFF })
  );
  pole.position.set(0.75, 1.1, -0.2);
  pole.castShadow = true;
  stallGroup.add(pole);

  const canopy = new THREE.Mesh(
    new THREE.ConeGeometry(1.15, 0.5, 8),
    new THREE.MeshStandardMaterial({ color: 0x26A69A, flatShading: true })
  );
  canopy.position.set(0.75, 2.15, -0.2);
  canopy.castShadow = true;
  stallGroup.add(canopy);

  stallGroup.position.set(x, 0, z);
  stallGroup.rotation.y = rotationY;
  scene.add(stallGroup);
  registerStaticObstacle(x, z, 0, 'box', 2.3, 1.3, rotationY);
}

// 建立自行車停放架
function createBikeRack(scene, x, z, rotationY = 0) {
  const rackGroup = new THREE.Group();
  const rackMat = new THREE.MeshStandardMaterial({ color: 0x455A64, roughness: 0.6 });
  const frameColors = [0xFF5252, 0x40C4FF, 0x69F0AE, 0xFFD740];

  const baseBar = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.16), rackMat);
  baseBar.position.y = 0.04;
  baseBar.receiveShadow = true;
  rackGroup.add(baseBar);

  frameColors.forEach((col, idx) => {
    const bx = -0.9 + idx * 0.6;
    const bike = new THREE.Group();

    const wheelGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.07, 10);
    wheelGeo.rotateZ(Math.PI / 2);
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x263238 });

    const fw = new THREE.Mesh(wheelGeo, tireMat);
    fw.position.set(0, 0.22, 0.38);
    fw.castShadow = true;
    bike.add(fw);

    const bw = new THREE.Mesh(wheelGeo, tireMat);
    bw.position.set(0, 0.22, -0.38);
    bw.castShadow = true;
    bike.add(bw);

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 0.07, 0.72),
      new THREE.MeshStandardMaterial({ color: col })
    );
    frame.position.set(0, 0.34, 0);
    frame.castShadow = true;
    bike.add(frame);

    bike.position.set(bx, 0, 0);
    rackGroup.add(bike);
  });

  rackGroup.position.set(x, 0, z);
  rackGroup.rotation.y = rotationY;
  scene.add(rackGroup);
  registerStaticObstacle(x, z, 0, 'box', 2.5, 0.9, rotationY);
}

// 建立公園長椅
function createBench(scene, x, z, rotationY = 0) {
  const benchGroup = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xA1887F, roughness: 0.8 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x37474F, roughness: 0.6 });

  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 0.5), woodMat);
  seat.position.y = 0.45;
  seat.castShadow = true;
  benchGroup.add(seat);

  const back = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.45, 0.1), woodMat);
  back.position.set(0, 0.72, -0.22);
  back.rotation.x = -0.15;
  back.castShadow = true;
  benchGroup.add(back);

  [-0.55, 0.55].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.45, 0.48), metalMat);
    leg.position.set(lx, 0.22, 0);
    leg.castShadow = true;
    benchGroup.add(leg);
  });

  benchGroup.position.set(x, 0, z);
  benchGroup.rotation.y = rotationY;
  scene.add(benchGroup);
  registerStaticObstacle(x, z, 0, 'box', 1.5, 0.65, rotationY);
}

// 建立路燈
function createStreetLamp(scene, x, z) {
  const lampGroup = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x263238, roughness: 0.5 });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xFFF59D,
    emissive: 0xFFD54F,
    emissiveIntensity: 0.8
  });

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 2.6, 8), poleMat);
  pole.position.y = 1.3;
  pole.castShadow = true;
  lampGroup.add(pole);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), bulbMat);
  bulb.position.y = 2.65;
  lampGroup.add(bulb);

  lampGroup.position.set(x, 0, z);
  scene.add(lampGroup);
  registerStaticObstacle(x, z, 0.22, 'circle');
}

// 建立空中盤旋的海鷗
function createSeagull(scene, centerX, centerY, centerZ, radiusX, radiusZ, speed, phase) {
  const gullGroup = new THREE.Group();
  const wingMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.5, flatShading: true });
  const beakMat = new THREE.MeshStandardMaterial({ color: 0xFFB300 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), wingMat);
  body.scale.set(0.8, 0.8, 1.5);
  gullGroup.add(body);

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 4), beakMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, -0.02, 0.24);
  gullGroup.add(beak);

  const leftWing = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.03, 0.18), wingMat);
  leftWing.position.set(-0.24, 0.03, 0);
  gullGroup.add(leftWing);

  const rightWing = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.03, 0.18), wingMat);
  rightWing.position.set(0.24, 0.03, 0);
  gullGroup.add(rightWing);

  scene.add(gullGroup);

  seagulls.push({
    mesh: gullGroup,
    leftWing,
    rightWing,
    centerX,
    centerY,
    centerZ,
    radiusX,
    radiusZ,
    speed,
    angle: phase
  });
}

// 建立海面上的小帆船與浮球
function createSeaProps(scene) {
  const buoyCoords = [
    { x: -15.5, z: 3.5, color: 0xFF5252 },
    { x: 6.5, z: 12.8, color: 0xFFD54F },
    { x: 14.5, z: 3.5, color: 0xFF7043 },
    { x: -15.5, z: -11.5, color: 0x26C6DA },
    { x: 22.0, z: 6.5, color: 0xFF4081 }
  ];

  buoyCoords.forEach((b, idx) => {
    const buoyGroup = new THREE.Group();
    const floatMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 10, 10),
      new THREE.MeshStandardMaterial({ color: b.color, roughness: 0.4, flatShading: true })
    );
    floatMesh.scale.set(1, 0.7, 1);
    floatMesh.castShadow = true;
    buoyGroup.add(floatMesh);

    const topCap = new THREE.Mesh(
      new THREE.ConeGeometry(0.14, 0.28, 6),
      new THREE.MeshStandardMaterial({ color: 0xFFFFFF })
    );
    topCap.position.y = 0.28;
    buoyGroup.add(topCap);

    buoyGroup.position.set(b.x, -0.52, b.z);
    scene.add(buoyGroup);
    seaProps.push({ mesh: buoyGroup, baseY: -0.52, phase: idx * 1.4, isBoat: false });
  });

  const boatGroup = new THREE.Group();
  const hull = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.45, 0.85),
    new THREE.MeshStandardMaterial({ color: 0x8D6E63, roughness: 0.7 })
  );
  hull.position.y = 0.2;
  hull.castShadow = true;
  boatGroup.add(hull);

  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 1.5, 6),
    new THREE.MeshStandardMaterial({ color: 0xD7CCC8 })
  );
  mast.position.set(0, 0.95, 0);
  boatGroup.add(mast);

  const sail = new THREE.Mesh(
    new THREE.ConeGeometry(0.65, 1.2, 3),
    new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.5, flatShading: true })
  );
  sail.scale.set(0.15, 1, 1);
  sail.position.set(0, 1.05, 0);
  sail.castShadow = true;
  boatGroup.add(sail);

  boatGroup.position.set(-15.5, -0.55, 13.5);
  scene.add(boatGroup);
  seaProps.push({ mesh: boatGroup, baseY: -0.55, phase: 0.5, isBoat: true });
}

// 建立海豚
function createDolphin(scene, centerX, centerZ, radiusX, radiusZ, speed, phase) {
  const dolphinGroup = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x4FC3F7, roughness: 0.35, flatShading: true });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xE1F5FE, roughness: 0.4, flatShading: true });

  const body = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 1), bodyMat);
  body.scale.set(0.75, 0.75, 2.3);
  body.castShadow = true;
  dolphinGroup.add(body);

  const belly = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 1), bellyMat);
  belly.scale.set(0.7, 0.5, 2.0);
  belly.position.set(0, -0.08, 0.05);
  dolphinGroup.add(belly);

  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 6), bodyMat);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, -0.02, 0.78);
  dolphinGroup.add(snout);

  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.35, 4), bodyMat);
  dorsal.position.set(0, 0.28, 0);
  dorsal.rotation.x = -0.35;
  dolphinGroup.add(dorsal);

  const tailGroup = new THREE.Group();
  const fluke = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 0.22), bodyMat);
  tailGroup.add(fluke);
  tailGroup.position.set(0, 0, -0.72);
  dolphinGroup.add(tailGroup);

  scene.add(dolphinGroup);

  marineCreatures.push({
    type: 'dolphin',
    mesh: dolphinGroup,
    tail: tailGroup,
    centerX,
    centerZ,
    radiusX,
    radiusZ,
    speed,
    angle: phase
  });
}

// 建立大海龜
function createSeaTurtle(scene, centerX, centerZ, radiusX, radiusZ, speed, phase) {
  const turtleGroup = new THREE.Group();
  const shellMat = new THREE.MeshStandardMaterial({ color: 0x2E7D32, roughness: 0.55, flatShading: true });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0x81C784, roughness: 0.6, flatShading: true });

  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 1), shellMat);
  shell.scale.set(1.05, 0.45, 1.25);
  shell.castShadow = true;
  turtleGroup.add(shell);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), skinMat);
  head.position.set(0, -0.02, 0.62);
  turtleGroup.add(head);

  const leftFlipper = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 0.22), skinMat);
  leftFlipper.position.set(-0.55, -0.03, 0.2);
  leftFlipper.rotation.y = 0.25;
  turtleGroup.add(leftFlipper);

  const rightFlipper = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 0.22), skinMat);
  rightFlipper.position.set(0.55, -0.03, 0.2);
  rightFlipper.rotation.y = -0.25;
  turtleGroup.add(rightFlipper);

  scene.add(turtleGroup);

  marineCreatures.push({
    type: 'turtle',
    mesh: turtleGroup,
    leftFlipper,
    rightFlipper,
    centerX,
    centerZ,
    radiusX,
    radiusZ,
    speed,
    angle: phase
  });
}

// 建立鬼蝠魟
function createMantaRay(scene, centerX, centerY, centerZ, radiusX, radiusZ, speed, phase) {
  const rayGroup = new THREE.Group();
  const rayMat = new THREE.MeshStandardMaterial({
    color: 0x283593,
    roughness: 0.4,
    flatShading: true
  });

  const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), rayMat);
  body.scale.set(1.65, 0.14, 1.15);
  rayGroup.add(body);

  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.05, 1.1, 6), rayMat);
  tail.rotation.x = Math.PI / 2;
  tail.position.set(0, 0, -0.85);
  rayGroup.add(tail);

  scene.add(rayGroup);

  marineCreatures.push({
    type: 'ray',
    mesh: rayGroup,
    centerX,
    centerY,
    centerZ,
    radiusX,
    radiusZ,
    speed,
    angle: phase
  });
}

// 建立水母
function createJellyfish(scene, x, baseY, z, colorHex, phase) {
  const jellyGroup = new THREE.Group();
  const bellMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.55,
    roughness: 0.2,
    flatShading: true
  });

  const bell = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    bellMat
  );
  jellyGroup.add(bell);

  const tentaclesGroup = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const tentacle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.01, 0.55, 5),
      bellMat
    );
    tentacle.position.set(Math.cos(a) * 0.14, -0.28, Math.sin(a) * 0.14);
    tentaclesGroup.add(tentacle);
  }
  jellyGroup.add(tentaclesGroup);

  jellyGroup.position.set(x, baseY, z);
  scene.add(jellyGroup);

  marineCreatures.push({
    type: 'jellyfish',
    mesh: jellyGroup,
    bell,
    tentacles: tentaclesGroup,
    baseX: x,
    baseY,
    baseZ: z,
    phase
  });
}

// 建立熱帶魚群
function createTropicalFishSchool(scene, centerX, centerZ, radiusX, radiusZ, speed, colorHex, count = 5) {
  const fishMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.4, flatShading: true });

  for (let i = 0; i < count; i++) {
    const fishGroup = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.36, 5), fishMat);
    body.rotation.x = Math.PI / 2;
    fishGroup.add(body);

    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.16, 4), fishMat);
    tail.rotation.x = -Math.PI / 2;
    tail.position.set(0, 0, -0.24);
    fishGroup.add(tail);

    scene.add(fishGroup);

    const offsetAngle = (i / count) * Math.PI * 1.4;
    const offsetR = (i - count / 2) * 0.25;

    marineCreatures.push({
      type: 'fish',
      mesh: fishGroup,
      centerX,
      centerZ,
      radiusX: radiusX + offsetR,
      radiusZ: radiusZ + offsetR * 0.7,
      speed,
      angle: offsetAngle,
      yOffset: (i % 2 === 0 ? 0.06 : -0.04)
    });
  }
}

// 建立走路或騎腳踏車的大頭可愛公仔
function createTraveler(scene, isCyclist, waypoints, speed, dollOptions) {
  const doll = createCuteDollFigure({ ...dollOptions, isCyclist });
  doll.rootGroup.position.set(waypoints[0].x, 0, waypoints[0].z);
  scene.add(doll.rootGroup);

  travelers.push({
    ...doll,
    waypoints: waypoints,
    currentTargetIdx: 1,
    speed: speed,
    isCyclist: isCyclist,
    stridePhase: Math.random() * Math.PI * 2
  });
}

// 建立海面上衝浪的大頭可愛公仔
function createSurfer(scene, centerX, centerZ, radiusX, radiusZ, speed, boardColor, dollOptions, phaseOffset) {
  const surferGroup = new THREE.Group();

  const boardGeo = new THREE.IcosahedronGeometry(0.65, 1);
  boardGeo.scale(0.55, 0.1, 1.85);
  const boardMat = new THREE.MeshStandardMaterial({
    color: boardColor,
    roughness: 0.4,
    flatShading: true
  });
  const board = new THREE.Mesh(boardGeo, boardMat);
  board.rotation.x = -0.08;
  board.castShadow = true;
  surferGroup.add(board);

  const foamMat = new THREE.MeshStandardMaterial({
    color: 0xFFFFFF,
    roughness: 0.8,
    flatShading: true
  });
  const foamGroup = new THREE.Group();
  [
    { r: 0.28, pos: [0, 0.04, -1.05] },
    { r: 0.22, pos: [-0.28, 0.02, -0.75] },
    { r: 0.22, pos: [0.28, 0.02, -0.75] },
    { r: 0.18, pos: [0, 0.03, -1.35] }
  ].forEach((f) => {
    const foamMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(f.r, 0), foamMat);
    foamMesh.scale.set(1.2, 0.55, 1.2);
    foamMesh.position.set(...f.pos);
    foamGroup.add(foamMesh);
  });
  surferGroup.add(foamGroup);

  const surferDoll = createCuteDollFigure({ ...dollOptions, isCyclist: false });
  surferDoll.rootGroup.position.set(0, 0.08, 0);
  surferDoll.dollGroup.rotation.y = Math.PI / 2.5;
  surferDoll.leftArmPivot.rotation.z = -0.9;
  surferDoll.rightArmPivot.rotation.z = 0.9;
  surferDoll.leftLegPivot.rotation.x = -0.25;
  surferDoll.rightLegPivot.rotation.x = 0.25;
  surferGroup.add(surferDoll.rootGroup);

  scene.add(surferGroup);

  surfers.push({
    mesh: surferGroup,
    foam: foamGroup,
    doll: surferDoll,
    centerX: centerX,
    centerZ: centerZ,
    radiusX: radiusX,
    radiusZ: radiusZ,
    speed: speed,
    angle: phaseOffset
  });
}

// 建立超級豪華大型郵輪
function createLuxuryCruiseShip(scene, startX, startZ, travelRangeX, speed) {
  const shipGroup = new THREE.Group();

  const navyMat = new THREE.MeshStandardMaterial({ color: 0x0D47A1, roughness: 0.4 });
  const keel = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.7, 3.2), navyMat);
  keel.position.set(0, 0.35, 0);
  keel.castShadow = true;
  keel.receiveShadow = true;
  shipGroup.add(keel);

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xFFD54F,
    roughness: 0.3,
    metalness: 0.6
  });
  const goldStripe = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.16, 3.28), goldMat);
  goldStripe.position.set(0, 0.75, 0);
  shipGroup.add(goldStripe);

  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.35 });
  const hull = new THREE.Mesh(new THREE.BoxGeometry(11.4, 1.1, 3.4), whiteMat);
  hull.position.set(0, 1.35, 0);
  hull.castShadow = true;
  hull.receiveShadow = true;
  shipGroup.add(hull);

  const bowGeo = new THREE.ConeGeometry(2.35, 3.6, 4);
  bowGeo.rotateZ(-Math.PI / 2);
  bowGeo.rotateX(Math.PI / 4);
  bowGeo.scale(1, 0.52, 1.02);
  const bow = new THREE.Mesh(bowGeo, whiteMat);
  bow.position.set(7.4, 1.15, 0);
  bow.castShadow = true;
  shipGroup.add(bow);

  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x26C6DA,
    roughness: 0.15,
    metalness: 0.7
  });

  const deck1 = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.95, 2.9), whiteMat);
  deck1.position.set(-0.6, 2.35, 0);
  deck1.castShadow = true;
  deck1.receiveShadow = true;
  shipGroup.add(deck1);

  const win1 = new THREE.Mesh(new THREE.BoxGeometry(8.9, 0.35, 2.96), glassMat);
  win1.position.set(-0.6, 2.4, 0);
  shipGroup.add(win1);

  const deck2 = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.9, 2.4), whiteMat);
  deck2.position.set(-0.8, 3.25, 0);
  deck2.castShadow = true;
  deck2.receiveShadow = true;
  shipGroup.add(deck2);

  const win2 = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.32, 2.46), glassMat);
  win2.position.set(-0.8, 3.3, 0);
  shipGroup.add(win2);

  const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.75, 1.9), whiteMat);
  bridgeDeck.position.set(0.4, 4.05, 0);
  bridgeDeck.castShadow = true;
  shipGroup.add(bridgeDeck);

  const bridgeWin = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.32, 1.96), glassMat);
  bridgeWin.position.set(0.4, 4.1, 0);
  shipGroup.add(bridgeWin);

  const poolMat = new THREE.MeshStandardMaterial({
    color: 0x00E5FF,
    emissive: 0x00B0FF,
    emissiveIntensity: 0.35,
    roughness: 0.2
  });
  const aftPool = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.14, 1.2), poolMat);
  aftPool.position.set(-3.2, 3.75, 0);
  shipGroup.add(aftPool);

  const midPool = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 1.0), poolMat);
  midPool.position.set(3.0, 2.86, 0);
  shipGroup.add(midPool);

  [-2.0, -4.3].forEach((ux, idx) => {
    const uPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.65, 6), whiteMat);
    uPole.position.set(ux, 4.02, idx === 0 ? 0.75 : -0.75);
    shipGroup.add(uPole);

    const uTop = new THREE.Mesh(
      new THREE.ConeGeometry(0.42, 0.22, 6),
      new THREE.MeshStandardMaterial({ color: idx === 0 ? 0xFF5252 : 0xFFCA28, flatShading: true })
    );
    uTop.position.set(ux, 4.35, idx === 0 ? 0.75 : -0.75);
    shipGroup.add(uTop);
  });

  [-1.2, -2.5].forEach((fx) => {
    const funnel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.42, 1.2, 10),
      new THREE.MeshStandardMaterial({ color: 0xE53935, roughness: 0.5 })
    );
    funnel.position.set(fx, 4.9, 0);
    funnel.rotation.z = 0.15;
    funnel.castShadow = true;
    shipGroup.add(funnel);

    const funnelCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.34, 0.22, 10),
      new THREE.MeshStandardMaterial({ color: 0x263238 })
    );
    funnelCap.position.set(fx - 0.08, 5.5, 0);
    funnelCap.rotation.z = 0.15;
    shipGroup.add(funnelCap);
  });

  const helipad = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 0.95, 0.1, 12),
    new THREE.MeshStandardMaterial({ color: 0x455A64 })
  );
  helipad.position.set(5.4, 1.92, 0);
  shipGroup.add(helipad);

  const heliRing = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.12, 12), goldMat);
  heliRing.position.set(5.4, 1.92, 0);
  shipGroup.add(heliRing);

  const heliBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xFFFFFF, flatShading: true })
  );
  heliBody.scale.set(1.5, 0.9, 0.9);
  heliBody.position.set(5.4, 2.22, 0);
  shipGroup.add(heliBody);

  const rotorGroup = new THREE.Group();
  const blade1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.03, 0.08), goldMat);
  const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 1.1), goldMat);
  rotorGroup.add(blade1, blade2);
  rotorGroup.position.set(5.4, 2.48, 0);
  shipGroup.add(rotorGroup);

  const wakeGroup = new THREE.Group();
  const wakeMat = new THREE.MeshStandardMaterial({
    color: 0xFFFFFF,
    roughness: 0.7,
    flatShading: true
  });
  [
    { r: 0.65, pos: [-6.1, 0.1, 0] },
    { r: 0.5, pos: [-6.8, 0.08, 0.65] },
    { r: 0.5, pos: [-6.8, 0.08, -0.65] },
    { r: 0.42, pos: [-7.5, 0.05, 0] }
  ].forEach((w) => {
    const foam = new THREE.Mesh(new THREE.IcosahedronGeometry(w.r, 0), wakeMat);
    foam.scale.set(1.5, 0.4, 1.3);
    foam.position.set(...w.pos);
    wakeGroup.add(foam);
  });
  shipGroup.add(wakeGroup);

  shipGroup.position.set(startX, -0.55, startZ);
  scene.add(shipGroup);

  cruiseShips.push({
    mesh: shipGroup,
    rotor: rotorGroup,
    wake: wakeGroup,
    startX: startX,
    startZ: startZ,
    rangeX: travelRangeX,
    speed: speed,
    phase: 0
  });
}

// 建立岸邊釣鯊魚的大頭可愛公仔與海面上掙扎的大白鯊
function createSharkAngler(scene, anglerX, anglerZ, sharkX, sharkZ, dollOptions) {
  const fishingGroup = new THREE.Group();

  const dx = sharkX - anglerX;
  const dz = sharkZ - anglerZ;
  const yaw = Math.atan2(dx, dz);

  const anglerDoll = createCuteDollFigure({ ...dollOptions, isAngler: true });
  anglerDoll.rootGroup.position.set(anglerX, 0, anglerZ);
  anglerDoll.rootGroup.rotation.y = yaw;
  fishingGroup.add(anglerDoll.rootGroup);

  const rodGroup = new THREE.Group();
  const rodMat = new THREE.MeshStandardMaterial({ color: 0x263238, roughness: 0.4 });

  const rod1 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.9, 6), rodMat);
  rod1.position.set(0, 0.95, 0.45);
  rod1.rotation.x = 0.55;
  rodGroup.add(rod1);

  const rod2 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.85, 6), rodMat);
  rod2.position.set(0, 1.48, 0.92);
  rod2.rotation.x = 0.95;
  rodGroup.add(rod2);

  const rodTip = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.8, 6), rodMat);
  rodTip.position.set(0, 1.72, 1.55);
  rodTip.rotation.x = 1.45;
  rodGroup.add(rodTip);

  rodGroup.position.set(anglerX, 0, anglerZ);
  rodGroup.rotation.y = yaw;
  fishingGroup.add(rodGroup);

  const sharkGroup = new THREE.Group();
  const sharkTopMat = new THREE.MeshStandardMaterial({
    color: 0x546E7A,
    roughness: 0.45,
    flatShading: true
  });
  const sharkBellyMat = new THREE.MeshStandardMaterial({
    color: 0xECEFF1,
    roughness: 0.5,
    flatShading: true
  });

  const sharkBodyGeo = new THREE.IcosahedronGeometry(0.55, 1);
  sharkBodyGeo.scale(0.65, 0.6, 2.2);
  const sharkBody = new THREE.Mesh(sharkBodyGeo, sharkTopMat);
  sharkBody.castShadow = true;
  sharkGroup.add(sharkBody);

  const sharkBellyGeo = new THREE.IcosahedronGeometry(0.5, 1);
  sharkBellyGeo.scale(0.6, 0.45, 2.0);
  const sharkBelly = new THREE.Mesh(sharkBellyGeo, sharkBellyMat);
  sharkBelly.position.set(0, -0.1, 0.05);
  sharkGroup.add(sharkBelly);

  const dorsalFin = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.65, 4), sharkTopMat);
  dorsalFin.position.set(0, 0.45, 0.05);
  dorsalFin.rotation.x = -0.25;
  dorsalFin.castShadow = true;
  sharkGroup.add(dorsalFin);

  [-1, 1].forEach((side) => {
    const pecFin = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.55, 4), sharkTopMat);
    pecFin.position.set(side * 0.42, -0.05, 0.25);
    pecFin.rotation.z = -side * 1.15;
    pecFin.rotation.y = -side * 0.3;
    sharkGroup.add(pecFin);
  });

  const tailGroup = new THREE.Group();
  const upperTail = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.65, 4), sharkTopMat);
  upperTail.position.set(0, 0.22, -0.2);
  upperTail.rotation.x = -0.5;
  tailGroup.add(upperTail);

  const lowerTail = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.45, 4), sharkTopMat);
  lowerTail.position.set(0, -0.15, -0.18);
  lowerTail.rotation.x = -2.5;
  tailGroup.add(lowerTail);

  tailGroup.position.set(0, 0.05, -1.05);
  sharkGroup.add(tailGroup);

  const splashGroup = new THREE.Group();
  const splashMat = new THREE.MeshStandardMaterial({
    color: 0xFFFFFF,
    roughness: 0.7,
    flatShading: true
  });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 0), splashMat);
    sp.scale.set(1.2, 0.5, 1.2);
    sp.position.set(Math.cos(a) * 0.65, 0.05, Math.sin(a) * 0.95);
    splashGroup.add(sp);
  }
  sharkGroup.add(splashGroup);

  sharkGroup.position.set(sharkX, -0.45, sharkZ);
  sharkGroup.rotation.y = yaw;
  fishingGroup.add(sharkGroup);

  const lineStart = new THREE.Vector3(
    anglerX + Math.sin(yaw) * 1.9,
    1.7,
    anglerZ + Math.cos(yaw) * 1.9
  );
  const lineEnd = new THREE.Vector3(
    sharkX + Math.sin(yaw) * 0.9,
    -0.4,
    sharkZ + Math.cos(yaw) * 0.9
  );
  const lineGeo = new THREE.BufferGeometry().setFromPoints([lineStart, lineEnd]);
  const lineMat = new THREE.LineBasicMaterial({ color: 0xFFFFFF });
  const fishingLine = new THREE.Line(lineGeo, lineMat);
  fishingGroup.add(fishingLine);

  scene.add(fishingGroup);

  sharkFishers.push({
    shark: sharkGroup,
    tail: tailGroup,
    splash: splashGroup,
    line: fishingLine,
    lineStart: lineStart,
    baseSharkX: sharkX,
    baseSharkZ: sharkZ,
    yaw: yaw,
    phase: Math.random() * Math.PI * 2
  });
}

// 主場景建構函式
function buildFulongScene(scene) {
  travelers = [];
  surfers = [];
  cruiseShips = [];
  sharkFishers = [];
  seagulls = [];
  seaProps = [];
  nightclubAnimations = [];
  marineCreatures = [];
  walkableZones = [];
  staticObstacles = [];

  const waterGeo = new THREE.PlaneGeometry(320, 320);
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x81D4FA,
    roughness: 0.35,
    metalness: 0.1
  });
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.y = -0.55;
  water.receiveShadow = true;
  scene.add(water);

  // 五座主題方形平台
  createPlatform(scene, -9.5, -5.5, 9.5, 9.5, 0xECEFF1);
  createPlatform(scene, 0.5, 2.5, 10.5, 10.5, 0xFFE082);
  createPlatform(scene, 11.5, -5.5, 9.5, 9.5, 0xA5D6A7);
  createPlatform(scene, -11.5, 7.5, 9.0, 9.0, 0x261C4C);
  createPlatform(scene, 23.5, 1.5, 8.5, 8.5, 0xCFD8DC);

  // 高級斜張跨海大橋
  createYellowBridge(scene, -5.5, -1.5, -3.5, 0.5);
  createYellowBridge(scene, 4.5, 0.5, 7.5, -2.5);
  createYellowBridge(scene, -4.5, 5.2, -7.2, 6.5);
  createYellowBridge(scene, 15.8, -2.5, 19.5, -0.5);

  // 建築與景點設施
  createFulongStation(scene, -10.5, -7.2);
  createBeachFeatures(scene, 1.2, 3.8);
  createCaolingTunnel(scene, 13.0, -7.0);
  createBentoStall(scene, -7.2, -7.8, Math.PI / 6);
  createBikeRack(scene, 7.8, -7.2, Math.PI / 4);
  createBikeRack(scene, -12.8, -5.2, Math.PI / 2);
  createNightclubScene(scene, NIGHTCLUB_CENTER.x, NIGHTCLUB_CENTER.z);
  createLighthouseOutpost(scene, 23.5, 1.5);

  // 建立 5 個福隆知識集章點
  createStampStations(scene);

  // 多面體樹木與椰子樹
  createPolyTree(scene, -13.0, -3.0, false);
  createPolyTree(scene, -6.2, -8.2, true);
  createPolyTree(scene, -12.8, -8.5, true);

  createPalmTree(scene, -3.2, 5.8);
  createPalmTree(scene, 4.2, 5.5);
  createPalmTree(scene, -3.5, -1.2);
  createPalmTree(scene, 5.0, 2.2);
  createPalmTree(scene, -15.0, 10.8);
  createPalmTree(scene, 26.2, 4.2);

  createPolyTree(scene, 8.2, -8.2, false);
  createPolyTree(scene, 14.8, -2.5, false);
  createPolyTree(scene, 10.2, -1.8, true);

  // 長椅與路燈
  createBench(scene, -7.8, -4.5, Math.PI / 4);
  createBench(scene, -1.2, 5.5, Math.PI);
  createBench(scene, 9.2, -6.2, -Math.PI / 4);
  createBench(scene, 13.5, -4.2, -Math.PI / 2);
  createBench(scene, 21.5, 3.8, Math.PI / 2);

  createStreetLamp(scene, -6.5, -3.2);
  createStreetLamp(scene, -2.5, 2.0);
  createStreetLamp(scene, 5.5, -0.5);
  createStreetLamp(scene, 8.8, -3.8);
  createStreetLamp(scene, 14.2, -5.5);
  createStreetLamp(scene, 20.5, 0.5);

  // 路人與單車騎士
  const routeForward = [
    { x: -10.5, z: -4.2 },
    { x: -7.5, z: -3.2 },
    { x: -5.5, z: -1.5 },
    { x: -3.5, z: 0.5 },
    { x: 0.5, z: 1.5 },
    { x: 4.5, z: 0.5 },
    { x: 7.5, z: -2.5 },
    { x: 11.2, z: -5.2 }
  ];
  const routeBackward = [...routeForward].reverse();

  const routeToClub = [
    { x: 0.2, z: 2.2 },
    { x: -2.8, z: 4.5 },
    { x: -4.5, z: 5.2 },
    { x: -7.2, z: 6.5 },
    { x: -9.0, z: 8.8 },
    { x: -7.2, z: 6.5 },
    { x: -4.5, z: 5.2 },
    { x: -2.8, z: 4.5 }
  ];

  const routeToLighthouse = [
    { x: 11.5, z: -4.5 },
    { x: 15.8, z: -2.5 },
    { x: 19.5, z: -0.5 },
    { x: 22.5, z: 1.2 },
    { x: 19.5, z: -0.5 },
    { x: 15.8, z: -2.5 }
  ];

  createTraveler(scene, true, routeForward, 0.045, {
    shirtColor: 0xE53935,
    hairColor: 0xFF4081,
    hasHat: true,
    hatColor: 0xFDD835,
    hasBackpack: true,
    backpackColor: 0x3949AB,
    petType: 'dog',
    petColor: 0xFFB74D
  });

  createTraveler(scene, true, routeBackward, 0.04, {
    shirtColor: 0x039BE5,
    hairColor: 0x00E676,
    hasHat: false,
    hasBackpack: true,
    backpackColor: 0xFF7043,
    petType: 'cat',
    petColor: 0xECEFF1
  });

  createTraveler(scene, false, routeForward, 0.022, {
    shirtColor: 0xFDD835,
    hairColor: 0xBA68C8,
    hasHat: true,
    hatColor: 0x26C6DA,
    hasBackpack: false,
    petType: 'corgi',
    petColor: 0xFFA726
  });

  createTraveler(scene, false, routeBackward, 0.02, {
    shirtColor: 0xFF7043,
    hairColor: 0x1DE9B6,
    hasHat: false,
    hasBackpack: true,
    backpackColor: 0x8E24AA,
    petType: 'none'
  });

  createTraveler(scene, false, routeToClub, 0.024, {
    shirtColor: 0xFF007F,
    hairColor: 0x00E5FF,
    hasHat: true,
    hatColor: 0xFFEA00,
    hasBackpack: false,
    petType: 'none'
  });

  createTraveler(scene, false, routeToLighthouse, 0.02, {
    shirtColor: 0x26A69A,
    hairColor: 0xFFEA00,
    hasHat: true,
    hatColor: 0xFF7043,
    hasBackpack: true,
    backpackColor: 0x5C6BC0,
    petType: 'dog',
    petColor: 0xFFCC80
  });

  createTraveler(
    scene,
    false,
    [
      { x: -2.0, z: 3.5 },
      { x: 1.5, z: 1.2 },
      { x: 3.2, z: 3.8 },
      { x: -0.5, z: 5.0 }
    ],
    0.018,
    {
      shirtColor: 0x43A047,
      hairColor: 0xFF9100,
      hasHat: true,
      hatColor: 0xFF5252,
      hasBackpack: true,
      backpackColor: 0x00ACC1,
      petType: 'dog',
      petColor: 0xD7CCC8
    }
  );

  // 海面衝浪大頭公仔
  createSurfer(scene, 0.5, 10.5, 4.2, 1.4, 0.016, 0xFF7043, {
    shirtColor: 0x1565C0,
    hairColor: 0xFFEB3B,
    hasHat: true,
    hatColor: 0xFF4081,
    hasBackpack: false,
    petType: 'none'
  }, 0);

  createSurfer(scene, 3.8, 9.6, 2.8, 1.3, -0.019, 0x26A69A, {
    shirtColor: 0xEC407A,
    hairColor: 0x00E5FF,
    hasHat: false,
    hasBackpack: false,
    petType: 'none'
  }, Math.PI / 2);

  // 超級豪華郵輪
  createLuxuryCruiseShip(scene, -4.0, 17.5, 16.0, 0.004);

  // 釣鯊魚大頭公仔
  createSharkAngler(scene, 5.1, 7.1, 8.4, 10.4, {
    shirtColor: 0xFF5722,
    hairColor: 0x76FF03,
    hasHat: true,
    hatColor: 0xFDD835,
    hasBackpack: true,
    backpackColor: 0x26A69A,
    petType: 'cat',
    petColor: 0xFFCC80
  });

  createSharkAngler(scene, 15.6, -5.5, 19.2, -5.5, {
    shirtColor: 0x3949AB,
    hairColor: 0xFF4081,
    hasHat: true,
    hatColor: 0xFF7043,
    hasBackpack: false,
    petType: 'none'
  });

  // 海鷗、帆船浮球與海洋生物
  createSeagull(scene, 0, 6.5, 4, 8.5, 5.5, 0.015, 0);
  createSeagull(scene, 2, 7.2, 2, 6.5, 4.5, 0.018, 2.1);
  createSeagull(scene, 18, 6.8, 2, 7.5, 5.0, 0.014, 3.5);
  createSeagull(scene, -3, 5.8, 6, 7.0, 4.0, 0.013, 4.2);
  createSeaProps(scene);

  createDolphin(scene, -2.5, 13.8, 5.5, 2.2, 0.022, 0);
  createDolphin(scene, 11.5, 11.2, 4.8, 2.5, 0.02, 1.8);
  createDolphin(scene, 24.5, 9.5, 4.0, 2.2, -0.018, 3.4);

  createSeaTurtle(scene, -14.5, 15.2, 3.2, 2.0, 0.008, 0.5);
  createSeaTurtle(scene, 17.5, 7.5, 3.5, 2.2, -0.007, 2.6);

  createMantaRay(scene, 6.0, -0.32, 14.5, 4.5, 2.6, 0.011, 1.1);
  createMantaRay(scene, -18.5, -0.32, 4.0, 3.8, 2.4, -0.01, 4.0);

  createJellyfish(scene, -8.5, -0.15, 14.2, 0xFF80AB, 0);
  createJellyfish(scene, -6.5, -0.1, 15.5, 0x84FFFF, 2.2);
  createJellyfish(scene, 20.5, -0.15, -10.5, 0xEA80FC, 4.1);

  createTropicalFishSchool(scene, 2.0, 8.8, 2.5, 1.2, 0.028, 0xFFAB00, 5);
  createTropicalFishSchool(scene, 18.5, 4.5, 2.8, 1.5, -0.025, 0xFF4081, 5);

  if (!playerState || !playerState.config) {
    spawnOrUpdatePlayer(scene, {
      nickname: '福隆旅人',
      shirtColor: 0xFF7043,
      hairColor: 0xFF4081,
      hasHat: true,
      hatColor: 0xFDD835,
      hasBackpack: true,
      hasPet: true,
      hasFishingRod: true
    });
  } else {
    spawnOrUpdatePlayer(scene, playerState.config);
  }
}

// 更新玩家角色狀態
function updatePlayerCharacter() {
  if (!playerState || !playerState.root) return;

  const p = playerState;
  const pos = p.root.position;
  let moving = false;

  if (p.isOnCruise && cruiseShips.length > 0) {
    const ship = cruiseShips[0];
    const shipPos = ship.mesh.position;
    pos.x = shipPos.x - 1.5;
    pos.y = shipPos.y + 3.72;
    pos.z = shipPos.z + 0.2;
    p.root.rotation.y = ship.mesh.rotation.y;
    p.isSwimming = false;
    p.swimRing.visible = false;
    p.props.boardGroup.visible = false;

    p.animPhase += 0.06;
    p.doll.dollGroup.position.y = 0.24 + Math.sin(p.animPhase) * 0.02;
    p.doll.dollGroup.rotation.x = 0;
    p.doll.leftArmPivot.rotation.x = Math.sin(p.animPhase) * 0.15;
    p.doll.rightArmPivot.rotation.x = -Math.sin(p.animPhase) * 0.15;
    p.doll.leftLegPivot.rotation.x = 0;
    p.doll.rightLegPivot.rotation.x = 0;
    p.nameSprite.position.set(0, 1.32, 0);
    p.nameSprite.rotation.x = 0;
  } else {
    if (p.hasTarget && !p.isFishing) {
      const dx = p.targetX - pos.x;
      const dz = p.targetZ - pos.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 0.14) {
        p.hasTarget = false;
        p.targetMarker.visible = false;
      } else {
        const onWaterNow = !isPointOnLandOrBridge(pos.x, pos.z);
        const speed = p.isSurfing ? p.surfSpeed : (onWaterNow ? p.swimSpeed : p.walkSpeed);
        const step = Math.min(dist, speed);
        const dirX = dx / dist;
        const dirZ = dz / dist;

        let nextX = pos.x + dirX * step;
        let nextZ = pos.z + dirZ * step;

        const hit = checkObstacleCollision(nextX, nextZ, 0.45);
        if (hit.collided) {
          const slide1X = pos.x - dirZ * step * 0.85;
          const slide1Z = pos.z + dirX * step * 0.85;
          const slide2X = pos.x + dirZ * step * 0.85;
          const slide2Z = pos.z - dirX * step * 0.85;

          const hit1 = checkObstacleCollision(slide1X, slide1Z, 0.45);
          const hit2 = checkObstacleCollision(slide2X, slide2Z, 0.45);

          if (!hit1.collided) {
            nextX = slide1X;
            nextZ = slide1Z;
            moving = true;
          } else if (!hit2.collided) {
            nextX = slide2X;
            nextZ = slide2Z;
            moving = true;
          } else {
            p.hasTarget = false;
            p.targetMarker.visible = false;
          }
        } else {
          moving = true;
        }

        if (moving) {
          pos.x = nextX;
          pos.z = nextZ;
          p.root.rotation.y = Math.atan2(dirX, dirZ);
        }
      }
    }

    const inWater = !isPointOnLandOrBridge(pos.x, pos.z);
    p.isSwimming = inWater && !p.isSurfing;
    p.swimRing.visible = p.isSwimming;

    if (!inWater && p.isSurfing) {
      p.isSurfing = false;
      p.props.boardGroup.visible = false;
    }

    if (p.isFishing) {
      p.animPhase += 0.08;
      pos.y = inWater ? -0.45 : 0;
      p.doll.dollGroup.position.y = 0.24;
      p.doll.dollGroup.rotation.x = -0.15;
      p.doll.leftArmPivot.rotation.x = -1.25 + Math.sin(p.animPhase * 2) * 0.08;
      p.doll.rightArmPivot.rotation.x = -1.25 - Math.sin(p.animPhase * 2) * 0.08;
      p.doll.leftLegPivot.rotation.x = 0;
      p.doll.rightLegPivot.rotation.x = 0;
      p.nameSprite.position.set(0, 1.32, 0);
      p.nameSprite.rotation.x = 0;

      p.fishTimer += 1;
      if (p.fishTimer > 110) {
        p.fishBiteReady = true;
      }

      const bob = p.props.bobber;
      if (bob.visible) {
        const jump = p.fishBiteReady ? Math.abs(Math.sin(p.animPhase * 6)) * 0.16 : Math.sin(p.animPhase * 2) * 0.03;
        bob.position.y = -0.45 + jump;
        const tipWorld = new THREE.Vector3(
          pos.x + Math.sin(p.root.rotation.y) * 0.45,
          pos.y + 1.15,
          pos.z + Math.cos(p.root.rotation.y) * 0.45
        );
        p.props.fishingLine.geometry.setFromPoints([tipWorld, bob.position]);
      }
    } else if (p.isSurfing) {
      p.animPhase += 0.16;
      pos.y = -0.43 + Math.sin(p.animPhase * 1.5) * 0.05;
      p.doll.dollGroup.position.y = 0.30 + Math.abs(Math.sin(p.animPhase)) * 0.03;
      p.doll.dollGroup.rotation.x = -0.08;
      p.doll.leftArmPivot.rotation.x = 0;
      p.doll.leftArmPivot.rotation.z = -0.85 + Math.sin(p.animPhase) * 0.15;
      p.doll.rightArmPivot.rotation.x = 0;
      p.doll.rightArmPivot.rotation.z = 0.85 - Math.sin(p.animPhase) * 0.15;
      p.doll.leftLegPivot.rotation.x = -0.22;
      p.doll.rightLegPivot.rotation.x = 0.22;
      p.props.boardGroup.visible = true;
      p.props.boardGroup.rotation.z = Math.sin(p.animPhase * 1.2) * 0.14;
      p.nameSprite.position.set(0, 1.32, 0);
      p.nameSprite.rotation.x = 0;
    } else if (p.isDancingClub) {
      p.animPhase += 0.24;
      pos.y = 0;
      const hop = Math.abs(Math.sin(p.animPhase));
      p.doll.dollGroup.position.y = 0.24 + hop * 0.2;
      p.doll.dollGroup.rotation.x = 0;
      p.root.rotation.y += 0.04;
      p.doll.leftArmPivot.rotation.x = -2.1 + Math.sin(p.animPhase * 1.5) * 0.35;
      p.doll.leftArmPivot.rotation.z = -0.35;
      p.doll.rightArmPivot.rotation.x = -2.1 - Math.sin(p.animPhase * 1.5) * 0.35;
      p.doll.rightArmPivot.rotation.z = 0.35;
      p.doll.leftLegPivot.rotation.x = Math.sin(p.animPhase) * 0.35;
      p.doll.rightLegPivot.rotation.x = -Math.sin(p.animPhase) * 0.35;
      p.nameSprite.position.set(0, 1.32, 0);
      p.nameSprite.rotation.x = 0;
    } else if (inWater) {
      p.animPhase += moving ? 0.24 : 0.1;
      pos.y = -0.45 + Math.sin(p.animPhase * 1.4) * 0.035;
      p.doll.dollGroup.position.y = 0.06;
      p.doll.dollGroup.rotation.x = 0.42;

      const stroke = Math.sin(p.animPhase) * 0.75;
      p.doll.leftArmPivot.rotation.x = -0.8 + stroke;
      p.doll.leftArmPivot.rotation.z = -0.35;
      p.doll.rightArmPivot.rotation.x = -0.8 - stroke;
      p.doll.rightArmPivot.rotation.z = 0.35;

      const kick = Math.sin(p.animPhase * 1.8) * 0.4;
      p.doll.leftLegPivot.rotation.x = kick;
      p.doll.rightLegPivot.rotation.x = -kick;

      p.nameSprite.position.set(0, 1.15, 0);
      p.nameSprite.rotation.x = -0.42;

      const ringScale = 0.9 + Math.abs(Math.sin(p.animPhase * 1.2)) * 0.35;
      p.swimRing.scale.set(ringScale, ringScale, 1);

      if (p.doll.petGroup) {
        p.doll.petGroup.position.set(-0.6, -0.06, -0.45);
        p.doll.petGroup.rotation.x = 0.25;
      }
    } else {
      pos.y = 0;
      p.doll.dollGroup.rotation.x = 0;
      p.nameSprite.position.set(0, 1.32, 0);
      p.nameSprite.rotation.x = 0;

      if (moving) {
        p.animPhase += 0.22;
        const swing = Math.sin(p.animPhase) * 0.65;
        p.doll.leftLegPivot.rotation.x = swing;
        p.doll.rightLegPivot.rotation.x = -swing;
        p.doll.leftArmPivot.rotation.x = -swing * 0.85;
        p.doll.leftArmPivot.rotation.z = 0;
        p.doll.rightArmPivot.rotation.x = swing * 0.85;
        p.doll.rightArmPivot.rotation.z = 0;
        p.doll.dollGroup.position.y = 0.24 + Math.abs(Math.cos(p.animPhase)) * 0.045;

        if (p.doll.petGroup && p.doll.petLegFront && p.doll.petLegBack) {
          p.doll.petGroup.position.set(-0.55, 0, -0.35);
          p.doll.petGroup.rotation.x = 0;
          const petSwing = Math.sin(p.animPhase * 1.3) * 0.45;
          p.doll.petLegFront.rotation.x = petSwing;
          p.doll.petLegBack.rotation.x = -petSwing;
        }
      } else {
        p.animPhase += 0.04;
        p.doll.leftLegPivot.rotation.x = 0;
        p.doll.rightLegPivot.rotation.x = 0;
        p.doll.leftArmPivot.rotation.x = Math.sin(p.animPhase) * 0.06;
        p.doll.leftArmPivot.rotation.z = 0;
        p.doll.rightArmPivot.rotation.x = -Math.sin(p.animPhase) * 0.06;
        p.doll.rightArmPivot.rotation.z = 0;
        p.doll.dollGroup.position.y = 0.24;

        if (p.doll.petGroup) {
          p.doll.petGroup.position.set(-0.55, 0, -0.35);
          p.doll.petGroup.rotation.x = 0;
          if (p.doll.petLegFront && p.doll.petLegBack) {
            p.doll.petLegFront.rotation.x = 0;
            p.doll.petLegBack.rotation.x = 0;
          }
        }
      }
    }
  }

  if (p.hasTarget && p.targetMarker.visible) {
    const pulse = 0.9 + Math.sin(p.animPhase * 1.5) * 0.15;
    p.targetMarker.scale.set(pulse, 1, pulse);
  }
}

// 同步遠端玩家清單（由 sketch.js 的 MP.on('players') 呼叫）
function syncRemotePlayers(playersList, selfId) {
  if (!scene) return;

  const list = Array.isArray(playersList)
    ? playersList
    : (playersList && typeof playersList === 'object' ? Object.values(playersList) : []);

  const activeIds = new Set();

  list.forEach((p) => {
    if (!p || p.id === undefined || p.id === null) return;
    if (selfId !== undefined && selfId !== null && String(p.id) === String(selfId)) return;
    if (p.isSelf) return;

    const pid = String(p.id);
    activeIds.add(pid);

    const cfg = p.config || p;
    let entry = remotePlayersMap.get(pid);

    if (!entry) {
      const doll = createCuteDollFigure({
        shirtColor: cfg.shirtColor || 0x039BE5,
        hairColor: cfg.hairColor || 0x263238,
        hasHat: cfg.hasHat !== undefined ? Boolean(cfg.hasHat) : true,
        hatColor: cfg.hatColor || 0xFDD835,
        hasBackpack: cfg.hasBackpack !== undefined ? Boolean(cfg.hasBackpack) : true,
        backpackColor: 0x3949AB,
        hasFishingRod: cfg.hasFishingRod !== undefined ? Boolean(cfg.hasFishingRod) : false,
        petType: cfg.hasPet ? 'dog' : 'none',
        petColor: 0xFFB74D
      });

      const initX = typeof p.x === 'number' ? p.x : -6.2;
      const initZ = typeof p.z === 'number' ? p.z : -2.2;
      doll.rootGroup.position.set(initX, typeof p.y === 'number' ? p.y : 0, initZ);

      const nameSprite = createNicknameSprite(cfg.nickname || p.nickname || `旅人_${pid.slice(-4)}`);
      nameSprite.position.set(0, 1.32, 0);
      doll.dollGroup.add(nameSprite);

      scene.add(doll.rootGroup);
      entry = {
        doll,
        root: doll.rootGroup,
        nickname: cfg.nickname || p.nickname || '',
        targetX: initX,
        targetY: typeof p.y === 'number' ? p.y : 0,
        targetZ: initZ,
        targetRotY: typeof p.rotationY === 'number' ? p.rotationY : 0,
        animPhase: 0
      };
      remotePlayersMap.set(pid, entry);
    } else if ((cfg.nickname || p.nickname) && (cfg.nickname || p.nickname) !== entry.nickname) {
      entry.nickname = cfg.nickname || p.nickname;
      if (entry.doll && entry.doll.dollGroup) {
        const oldSprite = entry.doll.dollGroup.children.find((ch) => ch.isSprite);
        if (oldSprite) entry.doll.dollGroup.remove(oldSprite);
        const newSprite = createNicknameSprite(entry.nickname);
        newSprite.position.set(0, 1.32, 0);
        entry.doll.dollGroup.add(newSprite);
      }
    }

    if (typeof p.x === 'number') entry.targetX = p.x;
    if (typeof p.y === 'number') entry.targetY = p.y;
    if (typeof p.z === 'number') entry.targetZ = p.z;
    if (typeof p.rotationY === 'number') entry.targetRotY = p.rotationY;
    entry.isSwimming = Boolean(p.isSwimming);
    entry.isSurfing = Boolean(p.isSurfing);
    entry.isFishing = Boolean(p.isFishing);
    entry.isOnCruise = Boolean(p.isOnCruise);
    entry.isDancingClub = Boolean(p.isDancingClub);
  });

  // 移除已離線玩家
  for (const [pid, entry] of remotePlayersMap.entries()) {
    if (!activeIds.has(pid)) {
      scene.remove(entry.root);
      remotePlayersMap.delete(pid);
    }
  }
}

// 每幀更新遠端玩家的位置、朝向與走路/跳舞動畫
function updateRemotePlayers() {
  remotePlayersMap.forEach((entry) => {
    const dx = entry.targetX - entry.root.position.x;
    const dz = entry.targetZ - entry.root.position.z;
    const dist = Math.hypot(dx, dz);

    if (dist > 0.02) {
      entry.root.position.x += dx * 0.18;
      entry.root.position.z += dz * 0.18;
      entry.root.rotation.y = Math.atan2(dx, dz);
      entry.animPhase += 0.22;
    } else if (typeof entry.targetRotY === 'number') {
      entry.root.rotation.y = entry.targetRotY;
    }

    entry.root.position.y += (entry.targetY - entry.root.position.y) * 0.18;

    if (entry.doll && entry.doll.leftLegPivot && entry.doll.rightLegPivot) {
      if (entry.isDancingClub) {
        entry.animPhase += 0.18;
        const bounce = Math.abs(Math.sin(entry.animPhase));
        entry.doll.dollGroup.position.y = 0.24 + bounce * 0.14;
        entry.doll.leftArmPivot.rotation.z = -2.2 + Math.sin(entry.animPhase) * 0.35;
        entry.doll.rightArmPivot.rotation.z = 2.2 - Math.sin(entry.animPhase) * 0.35;
      } else if (dist > 0.02) {
        const swing = Math.sin(entry.animPhase) * 0.65;
        entry.doll.leftLegPivot.rotation.x = swing;
        entry.doll.rightLegPivot.rotation.x = -swing;
        entry.doll.leftArmPivot.rotation.x = -swing * 0.8;
        entry.doll.rightArmPivot.rotation.x = swing * 0.8;
        entry.doll.dollGroup.position.y = 0.24 + Math.abs(Math.cos(entry.animPhase)) * 0.04;
      } else {
        entry.doll.leftLegPivot.rotation.x = 0;
        entry.doll.rightLegPivot.rotation.x = 0;
        entry.doll.leftArmPivot.rotation.x = 0;
        entry.doll.rightArmPivot.rotation.x = 0;
        entry.doll.dollGroup.position.y = 0.24;
      }
    }
  });
}

// 每幀更新所有動態物件、集章點標記與玩家角色
function updateTravelers() {
  stampStations.forEach((st) => {
    st.phase += 0.05;
    if (!st.completed) {
      const pulse = 0.94 + Math.sin(st.phase * 1.6) * 0.08;
      st.hollowOuter.scale.set(pulse, pulse, 1);
      st.floatingHollowRing.position.y = 1.65 + Math.sin(st.phase * 1.8) * 0.14;
      st.floatingHollowRing.rotation.y += 0.025;
    } else {
      st.solidCircle.scale.set(1.04, 1.04, 1);
      st.floatingSolidSphere.position.y = 1.65 + Math.sin(st.phase * 2.0) * 0.1;
      st.floatingSolidSphere.rotation.y += 0.03;
    }
  });

  travelers.forEach((person) => {
    const target = person.waypoints[person.currentTargetIdx];
    const dx = target.x - person.rootGroup.position.x;
    const dz = target.z - person.rootGroup.position.z;
    const dist = Math.hypot(dx, dz);

    if (dist < person.speed * 1.5) {
      person.currentTargetIdx = (person.currentTargetIdx + 1) % person.waypoints.length;
    } else {
      person.rootGroup.position.x += (dx / dist) * person.speed;
      person.rootGroup.position.z += (dz / dist) * person.speed;
      person.rootGroup.rotation.y = Math.atan2(dx, dz);

      if (person.isCyclist) {
        person.stridePhase += 0.25;
        const pedalAngle = Math.sin(person.stridePhase);
        person.leftLegPivot.rotation.x = -0.45 + pedalAngle * 0.45;
        person.rightLegPivot.rotation.x = -0.45 - pedalAngle * 0.45;

        if (person.leftPedal && person.rightPedal) {
          person.leftPedal.position.z = 0.05 + Math.cos(person.stridePhase) * 0.14;
          person.leftPedal.position.y = 0.28 + pedalAngle * 0.12;
          person.rightPedal.position.z = 0.05 - Math.cos(person.stridePhase) * 0.14;
          person.rightPedal.position.y = 0.28 - pedalAngle * 0.12;
        }
      } else {
        person.stridePhase += 0.2;
        const swing = Math.sin(person.stridePhase) * 0.65;

        person.leftLegPivot.rotation.x = swing;
        person.rightLegPivot.rotation.x = -swing;

        person.leftArmPivot.rotation.x = -swing * 0.85;
        person.rightArmPivot.rotation.x = swing * 0.85;

        person.dollGroup.position.y = 0.24 + Math.abs(Math.cos(person.stridePhase)) * 0.045;
      }

      if (person.petGroup && person.petLegFront && person.petLegBack) {
        const petSwing = Math.sin(person.stridePhase * 1.3) * 0.45;
        person.petLegFront.rotation.x = petSwing;
        person.petLegBack.rotation.x = -petSwing;
      }
    }
  });

  surfers.forEach((s) => {
    const prevX = s.centerX + Math.cos(s.angle) * s.radiusX;
    const prevZ = s.centerZ + Math.sin(s.angle) * s.radiusZ;

    s.angle += s.speed;

    const nextX = s.centerX + Math.cos(s.angle) * s.radiusX;
    const nextZ = s.centerZ + Math.sin(s.angle) * s.radiusZ;

    const waveBob = Math.sin(s.angle * 4) * 0.07;
    s.mesh.position.set(nextX, -0.46 + waveBob, nextZ);

    const dirX = nextX - prevX;
    const dirZ = nextZ - prevZ;
    s.mesh.rotation.y = Math.atan2(dirX, dirZ);
    s.mesh.rotation.z = Math.sin(s.angle * 2) * 0.22;
    s.mesh.rotation.x = Math.cos(s.angle * 4) * 0.1;

    const foamScale = 0.85 + Math.abs(Math.sin(s.angle * 5)) * 0.35;
    s.foam.scale.set(foamScale, 1, foamScale);
  });

  cruiseShips.forEach((ship) => {
    ship.phase += ship.speed;
    const prevX = ship.mesh.position.x;
    const nextX = ship.startX + Math.sin(ship.phase) * ship.rangeX;
    ship.mesh.position.x = nextX;

    const headingRight = nextX >= prevX;
    ship.mesh.rotation.y = headingRight ? 0 : Math.PI;

    ship.mesh.position.y = -0.55 + Math.sin(ship.phase * 6) * 0.04;
    ship.mesh.rotation.z = Math.sin(ship.phase * 5) * 0.02;
    ship.rotor.rotation.y += 0.35;

    const wakeScale = 0.9 + Math.abs(Math.sin(ship.phase * 12)) * 0.35;
    ship.wake.scale.set(wakeScale, 1, wakeScale);
  });

  sharkFishers.forEach((sf) => {
    sf.phase += 0.12;

    const pullOffset = Math.sin(sf.phase * 1.5) * 0.35;
    const swayOffset = Math.cos(sf.phase * 2.2) * 0.28;
    const curX = sf.baseSharkX + Math.sin(sf.yaw) * pullOffset + Math.cos(sf.yaw) * swayOffset;
    const curZ = sf.baseSharkZ + Math.cos(sf.yaw) * pullOffset - Math.sin(sf.yaw) * swayOffset;
    const curY = -0.45 + Math.sin(sf.phase * 3) * 0.08;

    sf.shark.position.set(curX, curY, curZ);
    sf.shark.rotation.y = sf.yaw + Math.sin(sf.phase * 2.2) * 0.32;
    sf.shark.rotation.z = Math.cos(sf.phase * 2.5) * 0.18;
    sf.tail.rotation.y = Math.sin(sf.phase * 4.5) * 0.55;

    const splashScale = 0.8 + Math.abs(Math.sin(sf.phase * 3.5)) * 0.5;
    sf.splash.scale.set(splashScale, 1, splashScale);

    const newLineEnd = new THREE.Vector3(
      curX + Math.sin(sf.yaw) * 0.85,
      curY + 0.05,
      curZ + Math.cos(sf.yaw) * 0.85
    );
    sf.line.geometry.setFromPoints([sf.lineStart, newLineEnd]);
  });

  seagulls.forEach((g) => {
    const prevX = g.centerX + Math.cos(g.angle) * g.radiusX;
    const prevZ = g.centerZ + Math.sin(g.angle) * g.radiusZ;

    g.angle += g.speed;

    const nextX = g.centerX + Math.cos(g.angle) * g.radiusX;
    const nextZ = g.centerZ + Math.sin(g.angle) * g.radiusZ;
    const nextY = g.centerY + Math.sin(g.angle * 2) * 0.45;

    g.mesh.position.set(nextX, nextY, nextZ);
    g.mesh.rotation.y = Math.atan2(nextX - prevX, nextZ - prevZ);

    const flap = Math.sin(g.angle * 14) * 0.55;
    g.leftWing.rotation.z = flap;
    g.rightWing.rotation.z = -flap;
  });

  seaProps.forEach((prop) => {
    prop.phase += 0.035;
    prop.mesh.position.y = prop.baseY + Math.sin(prop.phase * 2) * 0.04;
    prop.mesh.rotation.z = Math.sin(prop.phase * 1.5) * 0.06;
    if (prop.isBoat) {
      prop.mesh.rotation.x = Math.cos(prop.phase * 1.2) * 0.04;
    }
  });

  nightclubAnimations.forEach((club) => {
    const partyBoost = (playerState && playerState.isDancingClub) ? 1.5 : 1.0;
    club.beatPhase += 0.14 * partyBoost;

    club.discoBall.rotation.y += 0.04 * partyBoost;
    club.clubLogo.rotation.y -= 0.03 * partyBoost;

    const colorIdx = Math.floor(club.beatPhase * 0.7) % club.palette.length;
    club.clubLight.color.setHex(club.palette[colorIdx]);

    club.danceTiles.forEach((t) => {
      const tileColorIdx = (t.index + Math.floor(club.beatPhase * 0.8)) % club.palette.length;
      const hex = club.palette[tileColorIdx];
      t.mesh.material.color.setHex(hex);
      t.mesh.material.emissive.setHex(hex);
    });

    club.djDoll.dollGroup.position.y = 0.24 + Math.abs(Math.sin(club.beatPhase * 2)) * 0.06;
    club.djDoll.leftArmPivot.rotation.x = -1.0 + Math.sin(club.beatPhase * 2) * 0.25;
    club.djDoll.rightArmPivot.rotation.x = -1.0 - Math.sin(club.beatPhase * 2) * 0.25;

    club.dancers.forEach((d) => {
      const bounce = Math.abs(Math.sin(club.beatPhase * 1.8 + d.phase));
      d.doll.rootGroup.position.y = 0.12 + bounce * 0.18;
      d.doll.rootGroup.rotation.y = Math.PI + Math.sin(club.beatPhase + d.phase) * 0.45;
      d.doll.leftArmPivot.rotation.z = -2.3 + Math.sin(club.beatPhase * 2 + d.phase) * 0.4;
      d.doll.rightArmPivot.rotation.z = 2.3 - Math.sin(club.beatPhase * 2 + d.phase) * 0.4;
    });
  });

  marineCreatures.forEach((m) => {
    if (m.type === 'dolphin') {
      const prevX = m.centerX + Math.cos(m.angle) * m.radiusX;
      const prevZ = m.centerZ + Math.sin(m.angle) * m.radiusZ;
      m.angle += m.speed;
      const nextX = m.centerX + Math.cos(m.angle) * m.radiusX;
      const nextZ = m.centerZ + Math.sin(m.angle) * m.radiusZ;

      const leapY = -0.35 + Math.max(0, Math.sin(m.angle * 3)) * 0.35;
      m.mesh.position.set(nextX, leapY, nextZ);
      m.mesh.rotation.y = Math.atan2(nextX - prevX, nextZ - prevZ);
      m.mesh.rotation.x = -Math.cos(m.angle * 3) * 0.35;
      m.tail.rotation.y = Math.sin(m.angle * 12) * 0.4;
    } else if (m.type === 'turtle') {
      const prevX = m.centerX + Math.cos(m.angle) * m.radiusX;
      const prevZ = m.centerZ + Math.sin(m.angle) * m.radiusZ;
      m.angle += m.speed;
      const nextX = m.centerX + Math.cos(m.angle) * m.radiusX;
      const nextZ = m.centerZ + Math.sin(m.angle) * m.radiusZ;

      m.mesh.position.set(nextX, -0.38 + Math.sin(m.angle * 2) * 0.03, nextZ);
      m.mesh.rotation.y = Math.atan2(nextX - prevX, nextZ - prevZ);
      const paddle = Math.sin(m.angle * 10) * 0.45;
      m.leftFlipper.rotation.z = paddle;
      m.rightFlipper.rotation.z = -paddle;
    } else if (m.type === 'ray') {
      const prevX = m.centerX + Math.cos(m.angle) * m.radiusX;
      const prevZ = m.centerZ + Math.sin(m.angle) * m.radiusZ;
      m.angle += m.speed;
      const nextX = m.centerX + Math.cos(m.angle) * m.radiusX;
      const nextZ = m.centerZ + Math.sin(m.angle) * m.radiusZ;

      m.mesh.position.set(nextX, m.centerY + Math.sin(m.angle * 4) * 0.08, nextZ);
      m.mesh.rotation.y = Math.atan2(nextX - prevX, nextZ - prevZ);
      m.mesh.rotation.z = Math.sin(m.angle * 8) * 0.18;
    } else if (m.type === 'jellyfish') {
      m.phase += 0.04;
      m.mesh.position.y = m.baseY + Math.sin(m.phase * 1.5) * 0.14;
      const pulse = 0.9 + Math.sin(m.phase * 3) * 0.14;
      m.bell.scale.set(pulse, 2 - pulse, pulse);
      m.tentacles.position.y = Math.sin(m.phase * 3) * 0.04;
    } else if (m.type === 'fish') {
      const prevX = m.centerX + Math.cos(m.angle) * m.radiusX;
      const prevZ = m.centerZ + Math.sin(m.angle) * m.radiusZ;
      m.angle += m.speed;
      const nextX = m.centerX + Math.cos(m.angle) * m.radiusX;
      const nextZ = m.centerZ + Math.sin(m.angle) * m.radiusZ;

      m.mesh.position.set(nextX, -0.32 + m.yOffset + Math.sin(m.angle * 6) * 0.03, nextZ);
      m.mesh.rotation.y = Math.atan2(nextX - prevX, nextZ - prevZ);
    }
  });

  updatePlayerCharacter();
  updateRemotePlayers();
}