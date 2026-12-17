import { ASSETS_CONFIG } from './config.js';
import {
  drawAccessoryGlasses,
  drawAccessoryHat,
  getAccessoryById,
  getGlassesAnchor,
  getHatAnchor
} from './accessories.js';

const PALETTE = {
  outline: '#5C493E',
  woolMain: '#FFF9EF',
  woolHi: '#FFFDF8',
  woolShade: '#EFE1CC',
  skin: '#F5E3CC',
  skinShade: '#E6CEB2',
  earInner: '#F3B8B0',
  cheek: 'rgba(242, 155, 155, 0.72)',
  eye: '#4A3B32',
  hoof: '#8B7061',
  catBody: '#F4BE7E',
  catStripe: '#DF9550',
  catBelly: '#FFF3DF',
  catPink: '#F29D9A'
};

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    if (!src) {
      reject(new Error('No source'));
      return;
    }
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

function drawFluffScallops(ctx, cx, cy, rx, ry, bumps, puffSize, fill, stroke) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < bumps; i++) {
    const a1 = (i / bumps) * Math.PI * 2;
    const aMid = ((i + 0.5) / bumps) * Math.PI * 2;
    const a2 = ((i + 1) / bumps) * Math.PI * 2;
    const x1 = cx + Math.cos(a1) * rx;
    const y1 = cy + Math.sin(a1) * ry;
    const xm = cx + Math.cos(aMid) * (rx + puffSize);
    const ym = cy + Math.sin(aMid) * (ry + puffSize);
    const x2 = cx + Math.cos(a2) * rx;
    const y2 = cy + Math.sin(a2) * ry;
    if (i === 0) ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(xm, ym, x2, y2);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

function drawRoundedLeg(ctx, x, y, w, h, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.roundRect(-w / 2, 0, w, h, w / 2);
  ctx.fillStyle = PALETTE.skin;
  ctx.fill();
  ctx.strokeStyle = PALETTE.outline;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Little hoof
  ctx.beginPath();
  ctx.roundRect(-w / 2, h - 7, w, 7, 3);
  ctx.fillStyle = PALETTE.hoof;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawFaceFeatures(ctx, cx, cy, facingFront, eyeMode, grumpy) {
  ctx.save();
  if (facingFront) {
    // Cheeks
    ctx.fillStyle = PALETTE.cheek;
    ctx.beginPath();
    ctx.ellipse(cx - 12, cy + 4, 4.5, 2.8, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 12, cy + 4, 4.5, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.strokeStyle = PALETTE.eye;
    ctx.fillStyle = PALETTE.eye;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    if (eyeMode === 'happy') {
      ctx.beginPath();
      ctx.arc(cx - 8, cy - 1, 3.6, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 8, cy - 1, 3.6, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else if (eyeMode === 'blink' || eyeMode === 'sleep') {
      ctx.beginPath();
      ctx.moveTo(cx - 11, cy - 1);
      ctx.lineTo(cx - 5, cy - 1);
      ctx.moveTo(cx + 5, cy - 1);
      ctx.lineTo(cx + 11, cy - 1);
      ctx.stroke();
    } else {
      for (const ex of [cx - 8, cx + 8]) {
        ctx.beginPath();
        ctx.arc(ex, cy - 2, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(ex - 0.9, cy - 3, 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = PALETTE.eye;
        if (grumpy) {
          ctx.beginPath();
          ctx.moveTo(ex - 3.5, cy - 6.5);
          ctx.lineTo(ex + 3.5, cy - 5.2);
          ctx.stroke();
        }
      }
    }

    // Y-shaped nose & mouth
    ctx.beginPath();
    ctx.moveTo(cx - 2.6, cy + 3);
    ctx.lineTo(cx, cy + 1);
    ctx.lineTo(cx + 2.6, cy + 3);
    ctx.moveTo(cx, cy + 1);
    ctx.lineTo(cx, cy + 5.2);
    if (grumpy) {
      ctx.moveTo(cx - 3.5, cy + 7.5);
      ctx.quadraticCurveTo(cx, cy + 4.8, cx + 3.5, cy + 7.5);
    } else {
      ctx.moveTo(cx - 3.8, cy + 5.8);
      ctx.quadraticCurveTo(cx - 1.8, cy + 8, cx, cy + 5.5);
      ctx.quadraticCurveTo(cx + 1.8, cy + 8, cx + 3.8, cy + 5.8);
    }
    ctx.stroke();
  } else {
    // Side-profile facing RIGHT (+X)
    ctx.fillStyle = PALETTE.cheek;
    ctx.beginPath();
    ctx.ellipse(cx + 1, cy + 4, 4.5, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = PALETTE.eye;
    ctx.fillStyle = PALETTE.eye;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    if (eyeMode === 'blink' || eyeMode === 'sleep') {
      ctx.beginPath();
      ctx.moveTo(cx + 1, cy - 2);
      ctx.lineTo(cx + 7, cy - 2);
      ctx.stroke();
    } else if (eyeMode === 'happy') {
      ctx.beginPath();
      ctx.arc(cx + 4, cy - 1, 3.4, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(cx + 4.5, cy - 2, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx + 3.7, cy - 3, 1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Muzzle nose & mouth on right side
    ctx.fillStyle = PALETTE.eye;
    ctx.beginPath();
    ctx.ellipse(cx + 13.5, cy + 2, 2.4, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    if (grumpy) {
      ctx.moveTo(cx + 9.5, cy + 6.8);
      ctx.quadraticCurveTo(cx + 12, cy + 4.8, cx + 14, cy + 6.4);
    } else {
      ctx.moveTo(cx + 9.5, cy + 5.2);
      ctx.quadraticCurveTo(cx + 12.2, cy + 7.8, cx + 14.2, cy + 5.2);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function getTierProfile(tier) {
  if (tier === 'sheared') {
    return {
      bodyRx: 25,
      bodyRy: 17,
      bumps: 8,
      puff: 2.2,
      neckW: 13,
      tuftRy: 6
    };
  }
  if (tier === 'ultra_fluffy') {
    return {
      bodyRx: 39,
      bodyRy: 28,
      bumps: 14,
      puff: 9.5,
      neckW: 25,
      tuftRy: 14
    };
  }
  if (tier === 'fluffy') {
    return {
      bodyRx: 35,
      bodyRy: 25,
      bumps: 12,
      puff: 7.5,
      neckW: 22,
      tuftRy: 12
    };
  }
  // medium
  return {
    bodyRx: 30,
    bodyRy: 21,
    bumps: 10,
    puff: 4.8,
    neckW: 17,
    tuftRy: 9
  };
}

function drawAlpacaFrame(ctx, ox, oy, tier, animName, frameIdx) {
  const tierSpec = getTierProfile(tier);
  const cx = ox + 80;
  const groundY = oy + 136;

  // Frame parameters
  let bodyBob = 0;
  let squashX = 1;
  let squashY = 1;
  let jumpLift = 0;
  let neckTilt = 0;
  let facingFront = false;
  let eyeMode = 'open';
  let legPhase = 0;
  let isSleeping = false;
  let headShiftX = 0;
  let headShiftY = 0;

  if (animName === 'idle_profile') {
    bodyBob = Math.sin((frameIdx / 4) * Math.PI * 2) * 1.4;
    if (frameIdx === 2) eyeMode = 'blink';
  } else if (animName === 'look_at_player') {
    facingFront = frameIdx >= 2;
    headShiftX = frameIdx === 1 ? -6 : frameIdx >= 2 ? -14 : 0;
    bodyBob = Math.sin((frameIdx / 4) * Math.PI) * -1.2;
  } else if (animName === 'walk') {
    legPhase = (frameIdx / 6) * Math.PI * 2;
    bodyBob = Math.abs(Math.sin(legPhase)) * -2.6;
  } else if (animName === 'jump') {
    const lifts = [0, 14, 24, 10, 0];
    const sx = [1.1, 0.92, 0.94, 0.96, 1.12];
    const sy = [0.88, 1.08, 1.06, 1.04, 0.88];
    jumpLift = lifts[frameIdx] || 0;
    squashX = sx[frameIdx] || 1;
    squashY = sy[frameIdx] || 1;
  } else if (animName === 'lower_head') {
    const tilts = [0.35, 0.85, 1.08, 0.95, 1.08];
    neckTilt = tilts[frameIdx] || 1.0;
    bodyBob = frameIdx >= 2 ? (frameIdx % 2 === 0 ? 1.5 : -0.5) : 0;
  } else if (animName === 'play_ball') {
    legPhase = (frameIdx / 6) * Math.PI * 2;
    jumpLift = frameIdx === 2 || frameIdx === 3 ? 9 : 0;
    bodyBob = Math.sin(legPhase) * -2;
    headShiftY = frameIdx === 1 || frameIdx === 4 ? 4 : -2;
  } else if (animName === 'pet_happy') {
    facingFront = true;
    eyeMode = 'happy';
    headShiftX = -14;
    bodyBob = Math.sin((frameIdx / 4) * Math.PI * 2) * 1.8;
  } else if (animName === 'lie_down' || animName === 'stand_up') {
    const progress = animName === 'lie_down' ? frameIdx / 4 : 1 - frameIdx / 4;
    if (progress >= 0.85) {
      isSleeping = true;
      eyeMode = 'sleep';
    } else {
      bodyBob = progress * 22;
      neckTilt = progress * 0.18;
      if (progress >= 0.5) eyeMode = 'blink';
    }
  } else if (animName === 'sleep') {
    isSleeping = true;
    eyeMode = 'sleep';
    bodyBob = Math.sin((frameIdx / 4) * Math.PI * 2) * 1.2;
  }

  ctx.save();
  // Ground shadow
  ctx.fillStyle = 'rgba(74, 59, 50, 0.16)';
  ctx.beginPath();
  const shadowScale = Math.max(0.65, 1 - jumpLift / 60);
  ctx.ellipse(cx, groundY + 3, 30 * shadowScale, 6.5 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(cx, groundY - jumpLift);
  ctx.scale(squashX, squashY);

  if (isSleeping) {
    // Curled sleeping alpaca on grass
    const sleepY = -16 + bodyBob;
    drawFluffScallops(
      ctx,
      -2,
      sleepY,
      tierSpec.bodyRx + 4,
      tierSpec.bodyRy * 0.84,
      tierSpec.bumps,
      tierSpec.puff * 0.85,
      PALETTE.woolMain,
      PALETTE.outline
    );

    // Tucked head resting forward
    ctx.save();
    ctx.translate(21, sleepY - 6);
    drawFluffScallops(ctx, 0, -6, 17, 13, 7, tierSpec.puff * 0.45, PALETTE.woolHi, PALETTE.outline);
    ctx.beginPath();
    ctx.ellipse(2, 1, 14, 11.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.skin;
    ctx.fill();
    ctx.strokeStyle = PALETTE.outline;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Soft resting ears
    ctx.beginPath();
    ctx.ellipse(-8, -14, 4.5, 10, -0.55, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.woolHi;
    ctx.fill();
    ctx.stroke();

    drawFaceFeatures(ctx, 0, 0, false, 'sleep', false);
    ctx.restore();
    ctx.restore();
    return { earAnchorX: 80 + 13, earAnchorY: 136 - 30 };
  }

  // Legs (back pair then front pair)
  const strideBack = Math.sin(legPhase) * 0.34;
  const strideFront = -Math.sin(legPhase) * 0.34;
  const legLen = 25;
  const hipY = -28 + bodyBob;

  drawRoundedLeg(ctx, -18, hipY, 7.5, legLen, strideBack);
  drawRoundedLeg(ctx, 13, hipY, 7.5, legLen, strideFront);

  // Cute fluffy tail puff on the left
  drawFluffScallops(ctx, -tierSpec.bodyRx - 2, -40 + bodyBob, 8, 8, 6, 2.2, PALETTE.woolHi, PALETTE.outline);

  // Torso wool
  drawFluffScallops(
    ctx,
    -4,
    -40 + bodyBob,
    tierSpec.bodyRx,
    tierSpec.bodyRy,
    tierSpec.bumps,
    tierSpec.puff,
    PALETTE.woolMain,
    PALETTE.outline
  );

  // Front legs
  drawRoundedLeg(ctx, -11, hipY + 1, 8, legLen, strideFront * 0.9);
  drawRoundedLeg(ctx, 18, hipY + 1, 8, legLen, strideBack * 0.9);

  // Neck + Head group (rotates smoothly for lower_head)
  const neckBaseX = 16;
  const neckBaseY = -48 + bodyBob;
  ctx.save();
  ctx.translate(neckBaseX, neckBaseY);
  ctx.rotate(neckTilt);

  // Neck wool column
  if (!facingFront) {
    ctx.beginPath();
    ctx.roundRect(-tierSpec.neckW / 2, -34, tierSpec.neckW, 38, tierSpec.neckW / 2);
    ctx.fillStyle = PALETTE.woolMain;
    ctx.fill();
    ctx.strokeStyle = PALETTE.outline;
    ctx.lineWidth = 2.6;
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.roundRect(-tierSpec.neckW / 2 - 4, -30, tierSpec.neckW + 2, 34, tierSpec.neckW / 2);
    ctx.fillStyle = PALETTE.woolMain;
    ctx.fill();
    ctx.strokeStyle = PALETTE.outline;
    ctx.lineWidth = 2.6;
    ctx.stroke();
  }

  const hx = headShiftX + (facingFront ? 0 : 3);
  const hy = -42 + headShiftY;

  // Head wool backing & top cloud tuft
  drawFluffScallops(ctx, hx, hy - 3, 18, 16, 8, tierSpec.puff * 0.45, PALETTE.woolHi, PALETTE.outline);

  // Face oval
  ctx.beginPath();
  if (facingFront) {
    ctx.ellipse(hx, hy + 2, 17.5, 14.5, 0, 0, Math.PI * 2);
  } else {
    ctx.ellipse(hx + 4, hy + 2, 16, 13.5, 0, 0, Math.PI * 2);
  }
  ctx.fillStyle = PALETTE.skin;
  ctx.fill();
  ctx.strokeStyle = PALETTE.outline;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Forehead wool puff
  drawFluffScallops(ctx, hx + (facingFront ? 0 : 1), hy - 12, 14, tierSpec.tuftRy, 6, 2.2, PALETTE.woolHi, PALETTE.outline);

  drawFaceFeatures(ctx, hx + (facingFront ? 0 : 3), hy + 2, facingFront, eyeMode, false);

  // Compute ear anchor relative to the 160x160 frame
  const cos = Math.cos(neckTilt);
  const sin = Math.sin(neckTilt);
  const localEarX = hx - 2;
  const localEarY = hy - 16;
  const earAnchorX = 80 + neckBaseX + localEarX * cos - localEarY * sin;
  const earAnchorY = 136 - jumpLift + neckBaseY + localEarX * sin + localEarY * cos;

  ctx.restore();
  ctx.restore();

  return {
    earAnchorX,
    earAnchorY,
    earAngle: neckTilt,
    facingFront
  };
}

function drawEarFrame(ctx, ox, oy, state, frameIdx) {
  const cx = ox + 32;
  const cy = oy + 42;
  const wiggle = frameIdx === 1 ? 0.06 : 0;

  let leftAngle = -0.22 + wiggle;
  let rightAngle = 0.22 - wiggle;
  let dropY = 0;

  if (state === 'alert') {
    leftAngle = -0.14 + wiggle;
    rightAngle = 0.14 - wiggle;
    dropY = -2;
  } else if (state === 'neutral') {
    leftAngle = -0.45 + wiggle;
    rightAngle = 0.45 - wiggle;
    dropY = 1;
  } else if (state === 'pinned') {
    leftAngle = -1.05 + wiggle * 0.5;
    rightAngle = 1.05 - wiggle * 0.5;
    dropY = 5;
  }

  for (const [offsetX, angle] of [[-11, leftAngle], [11, rightAngle]]) {
    ctx.save();
    ctx.translate(cx + offsetX, cy + dropY);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.ellipse(0, -10, 5.5, 13.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.woolHi;
    ctx.fill();
    ctx.strokeStyle = PALETTE.outline;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(0, -9, 2.6, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.earInner;
    ctx.fill();
    ctx.restore();
  }
}

function drawCatFrame(ctx, ox, oy, animName, frameIdx) {
  const cx = ox + 48;
  const groundY = oy + 62;
  ctx.save();

  // Soft shadow
  ctx.fillStyle = 'rgba(74, 59, 50, 0.15)';
  ctx.beginPath();
  ctx.ellipse(cx, groundY + 1, 24, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (animName === 'cat_lying') {
    const breathe = Math.sin((frameIdx / 4) * Math.PI * 2) * 0.8;
    // Swishing tail
    const tailWag = Math.sin((frameIdx / 4) * Math.PI * 2) * 4;
    ctx.strokeStyle = PALETTE.outline;
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + 18, groundY - 6);
    ctx.quadraticCurveTo(cx + 32, groundY - 8 + tailWag, cx + 36, groundY - 17 + tailWag);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.catBody;
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Curled body
    ctx.beginPath();
    ctx.ellipse(cx + 2, groundY - 9 + breathe * 0.5, 21, 11, 0, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.catBody;
    ctx.fill();
    ctx.strokeStyle = PALETTE.outline;
    ctx.lineWidth = 2.3;
    ctx.stroke();

    // Stripes
    ctx.strokeStyle = PALETTE.catStripe;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - 2, groundY - 19 + breathe * 0.5);
    ctx.lineTo(cx, groundY - 13);
    ctx.moveTo(cx + 6, groundY - 19 + breathe * 0.5);
    ctx.lineTo(cx + 8, groundY - 13);
    ctx.stroke();

    // Head resting on paws
    ctx.beginPath();
    ctx.ellipse(cx - 14, groundY - 13, 12.5, 10.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.catBody;
    ctx.fill();
    ctx.strokeStyle = PALETTE.outline;
    ctx.lineWidth = 2.3;
    ctx.stroke();

    // Cat ears
    for (const ex of [-22, -8]) {
      ctx.beginPath();
      ctx.moveTo(cx + ex - 4, groundY - 21);
      ctx.lineTo(cx + ex, groundY - 30);
      ctx.lineTo(cx + ex + 4, groundY - 21);
      ctx.closePath();
      ctx.fillStyle = PALETTE.catBody;
      ctx.fill();
      ctx.stroke();
    }

    // Sleepy content eyes & nose
    ctx.strokeStyle = PALETTE.eye;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx - 21, groundY - 13);
    ctx.lineTo(cx - 16, groundY - 13);
    ctx.moveTo(cx - 12, groundY - 13);
    ctx.lineTo(cx - 7, groundY - 13);
    ctx.stroke();

    ctx.fillStyle = PALETTE.catPink;
    ctx.beginPath();
    ctx.arc(cx - 14, groundY - 10, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // cat_walk facing right (+X)
    const phase = (frameIdx / 6) * Math.PI * 2;
    const bob = Math.abs(Math.sin(phase)) * -2;
    const stride = Math.sin(phase) * 0.45;

    // Tail curled high
    ctx.strokeStyle = PALETTE.outline;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 16, groundY - 18 + bob);
    ctx.quadraticCurveTo(cx - 28, groundY - 32 + Math.sin(phase) * 3, cx - 22, groundY - 40);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.catBody;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // 4 legs
    ctx.strokeStyle = PALETTE.outline;
    ctx.lineCap = 'round';
    for (const [lx, ph] of [[-12, stride], [-6, -stride], [8, -stride], [13, stride]]) {
      ctx.save();
      ctx.translate(cx + lx, groundY - 14 + bob);
      ctx.rotate(ph);
      ctx.beginPath();
      ctx.roundRect(-2.5, 0, 5, 14, 2.5);
      ctx.fillStyle = PALETTE.catBody;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    // Body
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 18 + bob, 19, 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.catBody;
    ctx.fill();
    ctx.strokeStyle = PALETTE.outline;
    ctx.lineWidth = 2.3;
    ctx.stroke();

    // Head
    ctx.beginPath();
    ctx.ellipse(cx + 18, groundY - 26 + bob, 11, 9.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.catBody;
    ctx.fill();
    ctx.stroke();

    // Ears
    for (const ex of [12, 22]) {
      ctx.beginPath();
      ctx.moveTo(cx + ex - 3.5, groundY - 33 + bob);
      ctx.lineTo(cx + ex, groundY - 41 + bob);
      ctx.lineTo(cx + ex + 3.5, groundY - 33 + bob);
      ctx.closePath();
      ctx.fillStyle = PALETTE.catBody;
      ctx.fill();
      ctx.stroke();
    }

    // Eye & nose
    ctx.fillStyle = PALETTE.eye;
    ctx.beginPath();
    ctx.arc(cx + 22, groundY - 27 + bob, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.catPink;
    ctx.beginPath();
    ctx.arc(cx + 27, groundY - 24 + bob, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export class SpriteSystem {
  constructor() {
    const alpacaTiers = {};
    const earAnchorTiers = {};
    for (const tier of Object.keys(ASSETS_CONFIG.alpaca)) {
      alpacaTiers[tier] = {};
      earAnchorTiers[tier] = {};
    }
    this.sheets = {
      alpaca: alpacaTiers,
      ear_states: {},
      cat: {}
    };
    this.earAnchors = earAnchorTiers;
  }

  async init() {
    const tasks = [];

    for (const tier of Object.keys(ASSETS_CONFIG.alpaca)) {
      const anims = ASSETS_CONFIG.alpaca[tier];
      for (const [animName, meta] of Object.entries(anims)) {
        tasks.push(
          this._loadOrGenerate(meta, (anchorsOnly) =>
            this._buildProceduralAlpacaSheet(tier, animName, meta, anchorsOnly)
          ).then(({ image, anchors, isCustom }) => {
            this.sheets.alpaca[tier][animName] = { ...meta, image, isCustom };
            this.earAnchors[tier][animName] = anchors;
          })
        );
      }
    }

    for (const [earState, meta] of Object.entries(ASSETS_CONFIG.ear_states)) {
      tasks.push(
        this._loadOrGenerate(meta, () => this._buildProceduralEarSheet(earState, meta))
          .then(({ image, isCustom }) => {
            this.sheets.ear_states[earState] = { ...meta, image, isCustom };
          })
      );
    }

    for (const [catAnim, meta] of Object.entries(ASSETS_CONFIG.cat)) {
      tasks.push(
        this._loadOrGenerate(meta, () => this._buildProceduralCatSheet(catAnim, meta))
          .then(({ image, isCustom }) => {
            this.sheets.cat[catAnim] = { ...meta, image, isCustom };
          })
      );
    }

    await Promise.all(tasks);
  }

  async _loadOrGenerate(meta, fallbackBuilder) {
    if (meta.src) {
      try {
        const img = await loadImage(meta.src);
        const generated = fallbackBuilder(true);
        return { image: img, anchors: generated.anchors, isCustom: true };
      } catch (_) {
        // Fall back to procedural sprite sheet
      }
    }
    const generated = fallbackBuilder(false);
    return { ...generated, isCustom: false };
  }

  _buildProceduralAlpacaSheet(tier, animName, meta, anchorsOnly = false) {
    const frameWidth = anchorsOnly ? 160 : meta.frameWidth;
    const frameHeight = anchorsOnly ? 160 : meta.frameHeight;
    const { frameCount } = meta;
    const canvas = makeCanvas(frameWidth * frameCount, frameHeight);
    const ctx = canvas.getContext('2d');
    const anchors = [];

    for (let i = 0; i < frameCount; i++) {
      const anchor = drawAlpacaFrame(ctx, i * frameWidth, 0, tier, animName, i);
      anchors.push(anchor);
    }
    return { image: anchorsOnly ? null : canvas, anchors };
  }

  _buildProceduralEarSheet(earState, meta) {
    const { frameWidth, frameHeight, frameCount } = meta;
    const canvas = makeCanvas(frameWidth * frameCount, frameHeight);
    const ctx = canvas.getContext('2d');
    for (let i = 0; i < frameCount; i++) {
      drawEarFrame(ctx, i * frameWidth, 0, earState, i);
    }
    return { image: canvas, anchors: [] };
  }

  _buildProceduralCatSheet(catAnim, meta) {
    const { frameWidth, frameHeight, frameCount } = meta;
    const canvas = makeCanvas(frameWidth * frameCount, frameHeight);
    const ctx = canvas.getContext('2d');
    for (let i = 0; i < frameCount; i++) {
      drawCatFrame(ctx, i * frameWidth, 0, catAnim, i);
    }
    return { image: canvas, anchors: [] };
  }

  hasBuiltInBall(tier) {
    const sheet = this.sheets.alpaca[tier]?.play_ball;
    return Boolean(sheet?.isCustom && sheet?.hasBuiltInBall);
  }

  getAnimDuration(tier, animName) {
    const sheet = this.sheets.alpaca[tier]?.[animName];
    if (!sheet) return 1.5;
    if (Array.isArray(sheet.frameSequence) && sheet.frameSequence.length > 0) {
      return sheet.frameSequence.length / (sheet.fps || 6);
    }
    if (sheet.pingPong && sheet.frameCount > 1) {
      const span = sheet.frameCount - 1;
      const hold = sheet.holdPeakFrames || 0;
      const len = sheet.loop ? span * 2 + hold : span * 2 + 1 + hold;
      return len / (sheet.fps || 6);
    }
    return sheet.frameCount / (sheet.fps || 6);
  }

  getFrameIndex(sheet, animTime) {
    if (!sheet || sheet.frameCount <= 1) return 0;
    const raw = Math.floor(animTime * sheet.fps);
    if (Array.isArray(sheet.frameSequence) && sheet.frameSequence.length > 0) {
      const idx = sheet.loop
        ? raw % sheet.frameSequence.length
        : Math.min(sheet.frameSequence.length - 1, raw);
      return sheet.frameSequence[idx];
    }
    if (sheet.pingPong) {
      const span = sheet.frameCount - 1;
      const hold = sheet.holdPeakFrames || 0;
      const cycle = span * 2 + hold;
      const step = sheet.loop ? raw % cycle : Math.min(cycle, raw);
      if (step < span) return step;
      if (step <= span + hold) return span;
      return Math.max(0, span - (step - (span + hold)));
    }
    return sheet.loop
      ? raw % sheet.frameCount
      : Math.min(sheet.frameCount - 1, raw);
  }

  drawAlpaca(
    ctx,
    { tier, animName, animTime, earState, hatId = 'none', glassesId = 'none', x, y, scale = 1, flipX = false, grumpy = false }
  ) {
    const sheet = this.sheets.alpaca[tier]?.[animName];
    if (!sheet || !sheet.image) return { headX: x, headY: y - 90 * scale };

    const frame = this.getFrameIndex(sheet, animTime);
    const frameW = sheet.isCustom ? sheet.image.width / sheet.frameCount : sheet.frameWidth;
    const frameH = sheet.isCustom ? sheet.image.height : sheet.frameHeight;
    const sx = frame * frameW;

    const unitScale = sheet.isCustom
      ? (176 / (sheet.refHeight || frameH)) * scale
      : scale;
    const drawW = frameW * unitScale;
    const drawH = frameH * unitScale;
    const anchorYRatio = sheet.isCustom ? (sheet.anchorY || 0.95) : (136 / frameH);

    ctx.save();
    ctx.translate(x, y);

    // Subtle soft ground shadow under custom sprite sheets
    if (sheet.isCustom) {
      let shadowRx = 36 * scale;
      if (animName === 'sleep') {
        shadowRx = 52 * scale;
      } else if (animName === 'lie_down') {
        shadowRx = (36 + (frame / 4) * 16) * scale;
      } else if (animName === 'stand_up') {
        shadowRx = (52 - (frame / 4) * 16) * scale;
      }
      const shadowScale = animName === 'jump' && frame === 2 ? 0.72 : 1;
      ctx.fillStyle = 'rgba(74, 59, 50, 0.16)';
      ctx.beginPath();
      ctx.ellipse(0, -1, shadowRx * shadowScale, 6.5 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (flipX) ctx.scale(-1, 1);

    const originX = -drawW / 2;
    const originY = -anchorYRatio * drawH;
    ctx.drawImage(
      sheet.image,
      sx,
      0,
      frameW,
      frameH,
      originX,
      originY,
      drawW,
      drawH
    );

    // Composite layered ear sprite only for procedural/earless sheets
    const anchor = this.earAnchors[tier]?.[animName]?.[frame];
    const earSheet = this.sheets.ear_states[earState];
    if (!sheet.builtInEars && animName !== 'sleep' && anchor && earSheet?.image) {
      const earFrame = this.getFrameIndex(earSheet, animTime);
      const earScale = scale * 0.92;
      const efw = earSheet.isCustom ? earSheet.image.width / earSheet.frameCount : earSheet.frameWidth;
      const efh = earSheet.isCustom ? earSheet.image.height : earSheet.frameHeight;
      const ew = (earSheet.isCustom ? 58 * scale : efw * earScale);
      const eh = (earSheet.isCustom ? (efh / efw) * ew : efh * earScale);
      const ax = originX + (anchor.earAnchorX / 160) * drawW;
      const ay = originY + (anchor.earAnchorY / 160) * drawH;

      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(anchor.earAngle || 0);
      ctx.drawImage(
        earSheet.image,
        earFrame * efw,
        0,
        efw,
        efh,
        -ew / 2,
        -(42 / 64) * eh,
        ew,
        eh
      );
      ctx.restore();
    }

    // Subtle grumpy brow overlay only for procedural sheets
    if (!sheet.isCustom && grumpy && animName !== 'sleep' && animName !== 'pet_happy' && anchor) {
      const ax = originX + (anchor.earAnchorX / 160) * drawW;
      const ay = originY + (anchor.earAnchorY / 160) * drawH;
      ctx.strokeStyle = PALETTE.outline;
      ctx.lineWidth = 2.2 * scale;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ax + (anchor.facingFront ? -9 : 1) * scale, ay + 10 * scale);
      ctx.lineTo(ax + (anchor.facingFront ? -3 : 7) * scale, ay + 12 * scale);
      ctx.stroke();
    }

    // Composite equipped accessory hat nestled cleanly between ears
    if (hatId && hatId !== 'none') {
      if (sheet.isCustom) {
        const hatAnchor = getHatAnchor(tier, animName, frame);
        const hatX = originX + hatAnchor.x * drawW;
        const hatY = originY + hatAnchor.y * drawH;
        const radius = 15.5 * scale * hatAnchor.scale;

        ctx.save();
        ctx.translate(hatX, hatY);
        ctx.rotate(hatAnchor.rot);
        drawAccessoryHat(ctx, hatId, {
          radius,
          animTime,
          front: hatAnchor.front
        });
        ctx.restore();
      } else if (anchor) {
        const ang = anchor.earAngle || 0;
        const offsetAlongHead = 4.5;
        const ax = originX + ((anchor.earAnchorX - Math.sin(ang) * offsetAlongHead) / 160) * drawW;
        const ay = originY + ((anchor.earAnchorY + Math.cos(ang) * offsetAlongHead) / 160) * drawH;
        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(ang);
        drawAccessoryHat(ctx, hatId, {
          radius: 14.5 * scale,
          animTime,
          front: Boolean(anchor.facingFront)
        });
        ctx.restore();
      }
    }

    // Composite equipped sunglasses over eyes with pose- & perspective-accurate anchors
    if (glassesId && glassesId !== 'none') {
      if (sheet.isCustom) {
        const glassesAnchor = getGlassesAnchor(tier, animName, frame);
        const gx = originX + glassesAnchor.x * drawW;
        const gy = originY + glassesAnchor.y * drawH;
        const radius = 15.5 * scale * glassesAnchor.scale;

        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(glassesAnchor.rot);
        drawAccessoryGlasses(ctx, glassesId, {
          radius,
          persp: glassesAnchor.persp
        });
        ctx.restore();
      } else if (anchor) {
        const ang = anchor.earAngle || 0;
        const eyeOffX = anchor.facingFront ? 2 : 7;
        const eyeOffY = animName === 'sleep' ? 12 : 15.5;
        const gx =
          originX +
          ((anchor.earAnchorX + Math.cos(ang) * eyeOffX - Math.sin(ang) * eyeOffY) / 160) * drawW;
        const gy =
          originY +
          ((anchor.earAnchorY + Math.sin(ang) * eyeOffX + Math.cos(ang) * eyeOffY) / 160) * drawH;
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(ang);
        drawAccessoryGlasses(ctx, glassesId, {
          radius: 13.5 * scale,
          persp: anchor.facingFront ? 1.0 : 0
        });
        ctx.restore();
      }
    }

    ctx.restore();

    const hatTallness = (getAccessoryById(hatId).tallness || 0) * scale;

    if (sheet.isCustom) {
      let headHeight = drawH * 0.86;
      let headOffset = 22 * scale;
      if (animName === 'sleep') {
        headHeight = drawH * 0.66;
        headOffset = 34 * scale;
      } else if (animName === 'lie_down') {
        const p = frame / 4;
        headHeight = drawH * (0.86 - 0.2 * p);
        headOffset = (22 + 12 * p) * scale;
      } else if (animName === 'stand_up') {
        const p = frame / 4;
        headHeight = drawH * (0.66 + 0.2 * p);
        headOffset = (34 - 12 * p) * scale;
      } else if (animName === 'lower_head' && frame >= 2) {
        headHeight = drawH * 0.52;
        headOffset = 46 * scale;
      } else if (animName === 'look_at_player') {
        headOffset = frame === 3 ? 10 * scale : frame === 2 ? 15 * scale : 22 * scale;
      }
      return {
        headX: x + (flipX ? -headOffset : headOffset),
        headY: y - headHeight - hatTallness * 0.72
      };
    }

    // Compute world-space head top for procedural sheets
    const headLocalX = anchor ? (anchor.earAnchorX - frameW / 2) * scale : 0;
    const headX = x + (flipX ? -headLocalX : headLocalX);
    const headY =
      (animName === 'sleep'
        ? y - 42 * scale
        : y + (anchor ? ((anchor.earAnchorY - 136) / frameH) * drawH - 22 * scale : -105 * scale)) -
      hatTallness * 0.72;

    return { headX, headY };
  }

  drawCat(ctx, { animName, animTime, x, y, scale = 1, flipX = false }) {
    const sheet = this.sheets.cat[animName];
    if (!sheet || !sheet.image) return;
    const frame = this.getFrameIndex(sheet, animTime);
    const frameW = sheet.isCustom ? sheet.image.width / sheet.frameCount : sheet.frameWidth;
    const frameH = sheet.isCustom ? sheet.image.height : sheet.frameHeight;

    const unitScale = sheet.isCustom
      ? (82 / (sheet.refHeight || frameH)) * scale
      : scale;
    const drawW = frameW * unitScale;
    const drawH = frameH * unitScale;
    const anchorYRatio = sheet.isCustom ? (sheet.anchorY || 0.9) : (62 / frameH);

    ctx.save();
    ctx.translate(x, y);

    if (sheet.isCustom) {
      ctx.fillStyle = 'rgba(74, 59, 50, 0.14)';
      ctx.beginPath();
      ctx.ellipse(0, 2, animName === 'cat_lying' ? 42 * scale : 32 * scale, 5.5 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (flipX) ctx.scale(-1, 1);
    ctx.drawImage(
      sheet.image,
      frame * frameW,
      0,
      frameW,
      frameH,
      -drawW / 2,
      -anchorYRatio * drawH,
      drawW,
      drawH
    );
    ctx.restore();
  }

  drawAlpacaPortrait(canvas, tier = 'medium', hatId = 'none', animTime = 0, glassesId = 'none') {
    if (!canvas) return;
    const sheet =
      this.sheets.alpaca[tier]?.look_at_player ||
      this.sheets.alpaca.medium?.look_at_player;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Soft pastel meadow-sky vignette backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#D4EEFB');
    bg.addColorStop(0.74, '#F7F3DE');
    bg.addColorStop(0.76, '#9CD58C');
    bg.addColorStop(1, '#7FC270');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    if (!sheet || !sheet.image) return;

    const frameIdx = Math.min(3, Math.max(0, (sheet.frameCount || 4) - 1));
    const frameW = sheet.isCustom ? sheet.image.width / sheet.frameCount : sheet.frameWidth;
    const frameH = sheet.isCustom ? sheet.image.height : sheet.frameHeight;

    const cropX = frameIdx * frameW + frameW * (sheet.isCustom ? 0.22 : 0.24);
    const cropY = frameH * (sheet.isCustom ? 0.04 : 0.1);
    const cropW = frameW * (sheet.isCustom ? 0.62 : 0.56);
    const cropH = frameH * (sheet.isCustom ? 0.62 : 0.56);

    const hasHat = Boolean(hatId && hatId !== 'none');
    const hasGlasses = Boolean(glassesId && glassesId !== 'none');
    const pad = w * 0.04;
    const topHeadroom = hasHat ? h * 0.09 : 0;
    const dstSize = w - pad * 2 - topHeadroom;
    const dstX = (w - dstSize) / 2;
    const dstY = pad + topHeadroom;
    const dstW = dstSize;
    const dstH = dstSize;
    ctx.drawImage(
      sheet.image,
      cropX,
      cropY,
      cropW,
      cropH,
      dstX,
      dstY,
      dstW,
      dstH
    );

    if (hasHat) {
      if (sheet.isCustom) {
        const hatAnchor = getHatAnchor(tier, 'look_at_player', frameIdx);
        const frameLocalX = hatAnchor.x * frameW;
        const frameLocalY = hatAnchor.y * frameH;
        const cropOffsetX = frameW * 0.22;
        const px = dstX + ((frameLocalX - cropOffsetX) / cropW) * dstW;
        const py = dstY + ((frameLocalY - cropY) / cropH) * dstH;
        const radius = 38 * hatAnchor.scale * (dstW / cropW);

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(hatAnchor.rot);
        drawAccessoryHat(ctx, hatId, {
          radius,
          animTime,
          front: hatAnchor.front
        });
        ctx.restore();
      } else {
        const anchor = this.earAnchors[tier]?.look_at_player?.[frameIdx];
        if (anchor) {
          const px = dstX + (((anchor.earAnchorX / 160) * frameW - frameW * 0.24) / cropW) * dstW;
          const py = dstY + ((((anchor.earAnchorY + 4) / 160) * frameH - cropY) / cropH) * dstH;
          ctx.save();
          ctx.translate(px, py);
          drawAccessoryHat(ctx, hatId, {
            radius: 14 * (dstW / cropW),
            animTime,
            front: true
          });
          ctx.restore();
        }
      }
    }

    if (hasGlasses) {
      if (sheet.isCustom) {
        const glassesAnchor = getGlassesAnchor(tier, 'look_at_player', frameIdx);
        const frameLocalX = glassesAnchor.x * frameW;
        const frameLocalY = glassesAnchor.y * frameH;
        const cropOffsetX = frameW * 0.22;
        const px = dstX + ((frameLocalX - cropOffsetX) / cropW) * dstW;
        const py = dstY + ((frameLocalY - cropY) / cropH) * dstH;
        const radius = 44 * glassesAnchor.scale * (dstW / cropW);

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(glassesAnchor.rot);
        drawAccessoryGlasses(ctx, glassesId, {
          radius,
          persp: glassesAnchor.persp
        });
        ctx.restore();
      } else {
        const anchor = this.earAnchors[tier]?.look_at_player?.[frameIdx];
        if (anchor) {
          const px = dstX + ((((anchor.earAnchorX + 2) / 160) * frameW - frameW * 0.24) / cropW) * dstW;
          const py = dstY + ((((anchor.earAnchorY + 15.5) / 160) * frameH - cropY) / cropH) * dstH;
          ctx.save();
          ctx.translate(px, py);
          drawAccessoryGlasses(ctx, glassesId, {
            radius: 13.5 * (dstW / cropW),
            persp: 1.0
          });
          ctx.restore();
        }
      }
    }
  }
}
