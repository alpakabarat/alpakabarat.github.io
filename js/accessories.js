export const ACCESSORIES = [
  {
    id: 'none',
    name: 'Nincs kalap',
    tallness: 0
  },
  {
    id: 'santa',
    name: 'Mikulássapka',
    tallness: 26
  },
  {
    id: 'propeller',
    name: 'Propelleres sapka',
    tallness: 22
  },
  {
    id: 'crown',
    name: 'Királyi korona',
    tallness: 20
  }
];

export const GLASSES = [
  {
    id: 'none',
    name: 'Nincs napszemüveg'
  },
  {
    id: 'heart',
    name: 'Szív szemüveg'
  },
  {
    id: 'star',
    name: 'Csillag szemüveg'
  },
  {
    id: 'pixel',
    name: 'Menő pixel'
  }
];

const VALID_ACCESSORY_IDS = new Set(ACCESSORIES.map((item) => item.id));
const VALID_GLASSES_IDS = new Set(GLASSES.map((item) => item.id));

export function isValidAccessoryId(id) {
  return typeof id === 'string' && VALID_ACCESSORY_IDS.has(id);
}

export function getAccessoryById(id) {
  return ACCESSORIES.find((item) => item.id === id) || ACCESSORIES[0];
}

export function isValidGlassesId(id) {
  return typeof id === 'string' && VALID_GLASSES_IDS.has(id);
}

export function getGlassesById(id) {
  return GLASSES.find((item) => item.id === id) || GLASSES[0];
}

const TIER_SCALE_MULT = {
  sheared: 0.92,
  medium: 1.0,
  fluffy: 1.07,
  ultra_fluffy: 1.13
};

/**
 * Per-tier, per-animation, per-frame normalized [x, y, rot, scale, front?] anchors.
 * Coordinates are in [0..1] of the individual sprite frame and represent the
 * bottom-center crown saddle nestled cleanly between the alpaca's upright ears.
 */
const CUSTOM_HAT_ANCHORS = {
  sheared: {
    idle_profile: [
      { x: 0.722, y: 0.164, rot: -0.04, scale: 1.0 },
      { x: 0.726, y: 0.140, rot: -0.04, scale: 1.0 },
      { x: 0.726, y: 0.150, rot: 0.04, scale: 1.0 },
      { x: 0.722, y: 0.164, rot: -0.04, scale: 1.0 }
    ],
    look_at_player: [
      { x: 0.708, y: 0.138, rot: -0.03, scale: 0.98 },
      { x: 0.708, y: 0.138, rot: 0.0, scale: 1.0 },
      { x: 0.700, y: 0.140, rot: 0.0, scale: 1.04, front: true },
      { x: 0.684, y: 0.138, rot: 0.0, scale: 1.08, front: true }
    ],
    walk: [
      { x: 0.768, y: 0.132, rot: 0.04, scale: 0.92 },
      { x: 0.762, y: 0.132, rot: 0.04, scale: 0.92 },
      { x: 0.764, y: 0.132, rot: 0.04, scale: 0.92 },
      { x: 0.766, y: 0.132, rot: 0.04, scale: 0.92 },
      { x: 0.768, y: 0.132, rot: 0.04, scale: 0.92 },
      { x: 0.764, y: 0.132, rot: 0.04, scale: 0.92 }
    ],
    jump: [
      { x: 0.818, y: 0.358, rot: 0.14, scale: 0.95 },
      { x: 0.774, y: 0.194, rot: -0.08, scale: 0.95 },
      { x: 0.782, y: 0.114, rot: -0.06, scale: 0.95 },
      { x: 0.782, y: 0.242, rot: 0.04, scale: 0.95 },
      { x: 0.764, y: 0.302, rot: 0.08, scale: 0.95 }
    ],
    lower_head: [
      { x: 0.746, y: 0.142, rot: -0.02, scale: 0.95 },
      { x: 0.858, y: 0.280, rot: 0.22, scale: 0.95 },
      { x: 0.868, y: 0.600, rot: 0.62, scale: 0.95 },
      { x: 0.892, y: 0.698, rot: 0.82, scale: 0.95 },
      { x: 0.894, y: 0.748, rot: 0.92, scale: 0.95 }
    ],
    play_ball: [
      { x: 0.782, y: 0.304, rot: 0.30, scale: 0.92 },
      { x: 0.738, y: 0.278, rot: 0.22, scale: 0.92 },
      { x: 0.640, y: 0.168, rot: -0.14, scale: 0.92 },
      { x: 0.646, y: 0.130, rot: 0.04, scale: 0.92 },
      { x: 0.704, y: 0.208, rot: 0.06, scale: 0.92 },
      { x: 0.674, y: 0.192, rot: 0.04, scale: 0.92 }
    ],
    pet_happy: [
      { x: 0.684, y: 0.180, rot: -0.05, scale: 1.02 },
      { x: 0.660, y: 0.146, rot: -0.14, scale: 1.02 },
      { x: 0.728, y: 0.162, rot: 0.02, scale: 1.02 },
      { x: 0.672, y: 0.160, rot: -0.04, scale: 1.02 }
    ],
    lie_down: [
      { x: 0.724, y: 0.120, rot: -0.03, scale: 0.96 },
      { x: 0.770, y: 0.278, rot: 0.08, scale: 0.96 },
      { x: 0.754, y: 0.348, rot: 0.10, scale: 0.96 },
      { x: 0.740, y: 0.344, rot: 0.08, scale: 0.96 },
      { x: 0.734, y: 0.346, rot: 0.06, scale: 0.96 }
    ],
    stand_up: [
      { x: 0.750, y: 0.338, rot: 0.06, scale: 0.96 },
      { x: 0.754, y: 0.334, rot: 0.08, scale: 0.96 },
      { x: 0.746, y: 0.222, rot: 0.06, scale: 0.96 },
      { x: 0.740, y: 0.142, rot: 0.02, scale: 0.96 },
      { x: 0.744, y: 0.126, rot: -0.02, scale: 0.96 }
    ],
    sleep: [
      { x: 0.752, y: 0.264, rot: 0.08, scale: 1.0 },
      { x: 0.754, y: 0.248, rot: 0.07, scale: 1.0 },
      { x: 0.754, y: 0.216, rot: 0.06, scale: 1.0 },
      { x: 0.752, y: 0.264, rot: 0.08, scale: 1.0 }
    ]
  },

  medium: {
    idle_profile: [
      { x: 0.690, y: 0.170, rot: -0.04, scale: 1.0 },
      { x: 0.684, y: 0.156, rot: -0.04, scale: 1.0 },
      { x: 0.684, y: 0.166, rot: 0.04, scale: 1.0 },
      { x: 0.690, y: 0.170, rot: -0.04, scale: 1.0 }
    ],
    look_at_player: [
      { x: 0.686, y: 0.140, rot: -0.03, scale: 1.0 },
      { x: 0.696, y: 0.146, rot: 0.0, scale: 1.02 },
      { x: 0.690, y: 0.150, rot: 0.0, scale: 1.05, front: true },
      { x: 0.675, y: 0.150, rot: 0.0, scale: 1.08, front: true }
    ],
    walk: [
      { x: 0.748, y: 0.142, rot: 0.04, scale: 0.94 },
      { x: 0.742, y: 0.144, rot: 0.04, scale: 0.94 },
      { x: 0.744, y: 0.144, rot: 0.04, scale: 0.94 },
      { x: 0.744, y: 0.144, rot: 0.04, scale: 0.94 },
      { x: 0.746, y: 0.142, rot: 0.04, scale: 0.94 },
      { x: 0.740, y: 0.144, rot: 0.04, scale: 0.94 }
    ],
    jump: [
      { x: 0.786, y: 0.318, rot: 0.12, scale: 0.96 },
      { x: 0.766, y: 0.178, rot: -0.08, scale: 0.96 },
      { x: 0.784, y: 0.104, rot: -0.06, scale: 0.96 },
      { x: 0.798, y: 0.222, rot: 0.04, scale: 0.96 },
      { x: 0.766, y: 0.266, rot: 0.08, scale: 0.96 }
    ],
    lower_head: [
      { x: 0.746, y: 0.138, rot: -0.02, scale: 0.96 },
      { x: 0.848, y: 0.266, rot: 0.22, scale: 0.96 },
      { x: 0.866, y: 0.598, rot: 0.62, scale: 0.96 },
      { x: 0.892, y: 0.698, rot: 0.82, scale: 0.96 },
      { x: 0.900, y: 0.748, rot: 0.92, scale: 0.96 }
    ],
    play_ball: [
      { x: 0.794, y: 0.342, rot: 0.38, scale: 0.94 },
      { x: 0.754, y: 0.288, rot: 0.26, scale: 0.94 },
      { x: 0.648, y: 0.156, rot: -0.12, scale: 0.94 },
      { x: 0.656, y: 0.124, rot: 0.04, scale: 0.94 },
      { x: 0.688, y: 0.188, rot: 0.06, scale: 0.94 },
      { x: 0.706, y: 0.194, rot: 0.04, scale: 0.94 }
    ],
    pet_happy: [
      { x: 0.696, y: 0.182, rot: -0.04, scale: 1.02 },
      { x: 0.700, y: 0.140, rot: -0.12, scale: 1.02 },
      { x: 0.710, y: 0.166, rot: 0.02, scale: 1.02 },
      { x: 0.668, y: 0.156, rot: -0.04, scale: 1.02 }
    ],
    lie_down: [
      { x: 0.698, y: 0.130, rot: -0.02, scale: 0.96 },
      { x: 0.754, y: 0.230, rot: 0.08, scale: 0.96 },
      { x: 0.720, y: 0.272, rot: 0.10, scale: 0.96 },
      { x: 0.688, y: 0.362, rot: 0.08, scale: 0.96 },
      { x: 0.706, y: 0.322, rot: 0.06, scale: 0.96 }
    ],
    stand_up: [
      { x: 0.702, y: 0.322, rot: 0.06, scale: 0.96 },
      { x: 0.744, y: 0.336, rot: 0.08, scale: 0.96 },
      { x: 0.730, y: 0.196, rot: 0.06, scale: 0.96 },
      { x: 0.728, y: 0.182, rot: 0.02, scale: 0.96 },
      { x: 0.698, y: 0.130, rot: -0.02, scale: 0.96 }
    ],
    sleep: [
      { x: 0.748, y: 0.258, rot: 0.07, scale: 1.0 },
      { x: 0.748, y: 0.242, rot: 0.06, scale: 1.0 },
      { x: 0.750, y: 0.214, rot: 0.05, scale: 1.0 },
      { x: 0.748, y: 0.258, rot: 0.07, scale: 1.0 }
    ]
  },

  fluffy: {
    idle_profile: [
      { x: 0.708, y: 0.126, rot: -0.04, scale: 1.0 },
      { x: 0.722, y: 0.112, rot: -0.04, scale: 1.0 },
      { x: 0.716, y: 0.108, rot: 0.04, scale: 1.0 },
      { x: 0.710, y: 0.126, rot: -0.04, scale: 1.0 }
    ],
    look_at_player: [
      { x: 0.726, y: 0.102, rot: -0.03, scale: 1.0 },
      { x: 0.708, y: 0.104, rot: 0.0, scale: 1.02 },
      { x: 0.704, y: 0.104, rot: 0.0, scale: 1.05, front: true },
      { x: 0.704, y: 0.102, rot: 0.0, scale: 1.08, front: true }
    ],
    walk: [
      { x: 0.712, y: 0.126, rot: 0.04, scale: 0.94 },
      { x: 0.712, y: 0.130, rot: 0.04, scale: 0.94 },
      { x: 0.714, y: 0.130, rot: 0.04, scale: 0.94 },
      { x: 0.716, y: 0.130, rot: 0.04, scale: 0.94 },
      { x: 0.714, y: 0.128, rot: 0.04, scale: 0.94 },
      { x: 0.712, y: 0.126, rot: 0.04, scale: 0.94 }
    ],
    jump: [
      { x: 0.748, y: 0.288, rot: 0.12, scale: 0.96 },
      { x: 0.738, y: 0.148, rot: -0.08, scale: 0.96 },
      { x: 0.768, y: 0.088, rot: -0.06, scale: 0.96 },
      { x: 0.792, y: 0.204, rot: 0.04, scale: 0.96 },
      { x: 0.752, y: 0.218, rot: 0.08, scale: 0.96 }
    ],
    lower_head: [
      { x: 0.738, y: 0.108, rot: -0.02, scale: 0.96 },
      { x: 0.862, y: 0.254, rot: 0.22, scale: 0.96 },
      { x: 0.868, y: 0.594, rot: 0.60, scale: 0.96 },
      { x: 0.898, y: 0.700, rot: 0.82, scale: 0.96 },
      { x: 0.906, y: 0.736, rot: 0.90, scale: 0.96 }
    ],
    play_ball: [
      { x: 0.760, y: 0.588, rot: 0.52, scale: 0.94 },
      { x: 0.756, y: 0.502, rot: 0.40, scale: 0.94 },
      { x: 0.620, y: 0.146, rot: -0.08, scale: 0.94 },
      { x: 0.634, y: 0.114, rot: 0.04, scale: 0.94 },
      { x: 0.664, y: 0.178, rot: 0.06, scale: 0.94 },
      { x: 0.670, y: 0.198, rot: 0.04, scale: 0.94 }
    ],
    pet_happy: [
      { x: 0.714, y: 0.130, rot: -0.04, scale: 1.02 },
      { x: 0.684, y: 0.116, rot: -0.10, scale: 1.02 },
      { x: 0.756, y: 0.238, rot: 0.24, scale: 1.02 },
      { x: 0.668, y: 0.134, rot: -0.10, scale: 1.04, front: true }
    ],
    lie_down: [
      { x: 0.760, y: 0.082, rot: -0.02, scale: 0.98 },
      { x: 0.770, y: 0.224, rot: 0.06, scale: 0.98 },
      { x: 0.796, y: 0.254, rot: 0.08, scale: 0.98 },
      { x: 0.772, y: 0.294, rot: 0.06, scale: 0.98 },
      { x: 0.760, y: 0.298, rot: 0.05, scale: 0.98 }
    ],
    stand_up: [
      { x: 0.754, y: 0.302, rot: 0.05, scale: 0.98 },
      { x: 0.760, y: 0.296, rot: 0.06, scale: 0.98 },
      { x: 0.758, y: 0.200, rot: 0.05, scale: 0.98 },
      { x: 0.774, y: 0.142, rot: 0.02, scale: 0.98 },
      { x: 0.754, y: 0.092, rot: -0.02, scale: 0.98 }
    ],
    sleep: [
      { x: 0.742, y: 0.252, rot: 0.06, scale: 1.0 },
      { x: 0.746, y: 0.212, rot: 0.05, scale: 1.0 },
      { x: 0.742, y: 0.186, rot: 0.04, scale: 1.0 },
      { x: 0.740, y: 0.252, rot: 0.06, scale: 1.0 }
    ]
  },

  ultra_fluffy: {
    idle_profile: [
      { x: 0.708, y: 0.144, rot: -0.04, scale: 1.0 },
      { x: 0.710, y: 0.114, rot: -0.04, scale: 1.0 },
      { x: 0.704, y: 0.092, rot: 0.03, scale: 1.0 },
      { x: 0.708, y: 0.146, rot: -0.04, scale: 1.0 }
    ],
    look_at_player: [
      { x: 0.688, y: 0.122, rot: -0.02, scale: 1.0 },
      { x: 0.648, y: 0.124, rot: 0.0, scale: 1.02 },
      { x: 0.614, y: 0.126, rot: 0.0, scale: 1.05, front: true },
      { x: 0.500, y: 0.124, rot: 0.0, scale: 1.1, front: true }
    ],
    walk: [
      { x: 0.766, y: 0.104, rot: 0.04, scale: 0.94 },
      { x: 0.760, y: 0.100, rot: 0.04, scale: 0.94 },
      { x: 0.762, y: 0.100, rot: 0.04, scale: 0.94 },
      { x: 0.764, y: 0.100, rot: 0.04, scale: 0.94 },
      { x: 0.770, y: 0.106, rot: 0.04, scale: 0.94 },
      { x: 0.762, y: 0.108, rot: 0.04, scale: 0.94 }
    ],
    jump: [
      { x: 0.674, y: 0.302, rot: 0.10, scale: 0.96 },
      { x: 0.684, y: 0.144, rot: -0.06, scale: 0.96 },
      { x: 0.670, y: 0.104, rot: -0.04, scale: 0.96 },
      { x: 0.668, y: 0.190, rot: 0.04, scale: 0.96 },
      { x: 0.672, y: 0.322, rot: 0.08, scale: 0.96 }
    ],
    lower_head: [
      { x: 0.750, y: 0.110, rot: -0.02, scale: 0.98 },
      { x: 0.828, y: 0.246, rot: 0.22, scale: 0.98 },
      { x: 0.870, y: 0.596, rot: 0.60, scale: 0.98 },
      { x: 0.900, y: 0.704, rot: 0.82, scale: 0.98 },
      { x: 0.912, y: 0.744, rot: 0.90, scale: 0.98 }
    ],
    play_ball: [
      { x: 0.792, y: 0.520, rot: 0.46, scale: 0.94 },
      { x: 0.764, y: 0.436, rot: 0.36, scale: 0.94 },
      { x: 0.678, y: 0.148, rot: -0.04, scale: 0.94 },
      { x: 0.668, y: 0.122, rot: 0.04, scale: 0.94 },
      { x: 0.680, y: 0.140, rot: 0.05, scale: 0.94 },
      { x: 0.684, y: 0.200, rot: 0.04, scale: 0.94 }
    ],
    pet_happy: [
      { x: 0.710, y: 0.140, rot: -0.04, scale: 1.02 },
      { x: 0.674, y: 0.112, rot: -0.10, scale: 1.02 },
      { x: 0.692, y: 0.284, rot: 0.24, scale: 1.02 },
      { x: 0.646, y: 0.148, rot: -0.06, scale: 1.04, front: true }
    ],
    lie_down: [
      { x: 0.746, y: 0.100, rot: -0.02, scale: 0.98 },
      { x: 0.770, y: 0.280, rot: 0.06, scale: 0.98 },
      { x: 0.772, y: 0.272, rot: 0.08, scale: 0.98 },
      { x: 0.750, y: 0.284, rot: 0.06, scale: 0.98 },
      { x: 0.744, y: 0.284, rot: 0.05, scale: 0.98 }
    ],
    stand_up: [
      { x: 0.748, y: 0.314, rot: 0.05, scale: 0.98 },
      { x: 0.746, y: 0.306, rot: 0.06, scale: 0.98 },
      { x: 0.708, y: 0.210, rot: 0.04, scale: 0.98 },
      { x: 0.752, y: 0.136, rot: 0.02, scale: 0.98 },
      { x: 0.738, y: 0.094, rot: -0.02, scale: 0.98 }
    ],
    sleep: [
      { x: 0.728, y: 0.258, rot: 0.06, scale: 1.0 },
      { x: 0.732, y: 0.222, rot: 0.05, scale: 1.0 },
      { x: 0.732, y: 0.180, rot: 0.04, scale: 1.0 },
      { x: 0.734, y: 0.260, rot: 0.06, scale: 1.0 }
    ]
  }
};

export function getHatAnchor(tier, animName, frameIdx) {
  const tierTable = CUSTOM_HAT_ANCHORS[tier] || CUSTOM_HAT_ANCHORS.medium;
  const frames = tierTable[animName] || tierTable.idle_profile;
  const safeIdx = Math.max(0, Math.min(frames.length - 1, frameIdx || 0));
  const raw = frames[safeIdx];
  const tierMult = TIER_SCALE_MULT[tier] || 1;
  return {
    x: raw.x,
    y: raw.y,
    rot: raw.rot || 0,
    scale: (raw.scale || 1) * tierMult,
    front: Boolean(raw.front)
  };
}

/**
 * Per-tier, per-animation, per-frame normalized [x, y, rot, scale, persp] anchors for sunglasses.
 * persp: 0 = side profile (1 eye + temple arm + far rim hint),
 *        ~0.65 = 3/4 view (bridge centered between foreshortened eyes),
 *        1.0 = full frontal (bridge symmetrical between both eyes).
 */
const CUSTOM_GLASSES_ANCHORS = {
  sheared: {
    idle_profile: [
      { x: 0.724, y: 0.250, rot: -0.02, scale: 0.92, persp: 0 },
      { x: 0.730, y: 0.220, rot: -0.02, scale: 0.92, persp: 0 },
      { x: 0.730, y: 0.238, rot: 0.04, scale: 0.92, persp: 0 },
      { x: 0.724, y: 0.252, rot: -0.02, scale: 0.92, persp: 0 }
    ],
    look_at_player: [
      { x: 0.726, y: 0.238, rot: -0.02, scale: 0.92, persp: 0 },
      { x: 0.712, y: 0.238, rot: 0.0, scale: 0.92, persp: 0.24 },
      { x: 0.718, y: 0.238, rot: 0.0, scale: 0.96, persp: 0.68 },
      { x: 0.684, y: 0.232, rot: 0.0, scale: 1.06, persp: 1.0 }
    ],
    walk: [
      { x: 0.790, y: 0.222, rot: 0.04, scale: 0.90, persp: 0 },
      { x: 0.786, y: 0.224, rot: 0.04, scale: 0.90, persp: 0 },
      { x: 0.788, y: 0.224, rot: 0.04, scale: 0.90, persp: 0 },
      { x: 0.790, y: 0.224, rot: 0.04, scale: 0.90, persp: 0 },
      { x: 0.792, y: 0.222, rot: 0.04, scale: 0.90, persp: 0 },
      { x: 0.788, y: 0.222, rot: 0.04, scale: 0.90, persp: 0 }
    ],
    jump: [
      { x: 0.836, y: 0.456, rot: 0.14, scale: 0.90, persp: 0 },
      { x: 0.800, y: 0.292, rot: -0.08, scale: 0.90, persp: 0 },
      { x: 0.808, y: 0.214, rot: -0.06, scale: 0.90, persp: 0 },
      { x: 0.808, y: 0.334, rot: 0.04, scale: 0.90, persp: 0 },
      { x: 0.786, y: 0.398, rot: 0.08, scale: 0.90, persp: 0 }
    ],
    lower_head: [
      { x: 0.768, y: 0.240, rot: -0.02, scale: 0.90, persp: 0 },
      { x: 0.858, y: 0.382, rot: 0.22, scale: 0.90, persp: 0 },
      { x: 0.836, y: 0.692, rot: 0.64, scale: 0.90, persp: 0 },
      { x: 0.844, y: 0.786, rot: 0.82, scale: 0.90, persp: 0 },
      { x: 0.838, y: 0.830, rot: 0.92, scale: 0.90, persp: 0 }
    ],
    play_ball: [
      { x: 0.734, y: 0.396, rot: 0.34, scale: 0.90, persp: 0 },
      { x: 0.704, y: 0.384, rot: 0.22, scale: 0.90, persp: 0 },
      { x: 0.606, y: 0.266, rot: -0.14, scale: 0.90, persp: 0 },
      { x: 0.612, y: 0.232, rot: 0.04, scale: 0.90, persp: 0 },
      { x: 0.694, y: 0.332, rot: 0.06, scale: 0.90, persp: 0 },
      { x: 0.670, y: 0.316, rot: 0.04, scale: 0.90, persp: 0 }
    ],
    pet_happy: [
      { x: 0.704, y: 0.282, rot: -0.05, scale: 0.98, persp: 0 },
      { x: 0.695, y: 0.232, rot: -0.14, scale: 0.98, persp: 0 },
      { x: 0.722, y: 0.267, rot: 0.02, scale: 0.98, persp: 0 },
      { x: 0.660, y: 0.265, rot: -0.04, scale: 0.98, persp: 0 }
    ],
    lie_down: [
      { x: 0.732, y: 0.212, rot: -0.03, scale: 0.94, persp: 0 },
      { x: 0.768, y: 0.354, rot: 0.08, scale: 0.94, persp: 0 },
      { x: 0.758, y: 0.450, rot: 0.10, scale: 0.94, persp: 0 },
      { x: 0.747, y: 0.446, rot: 0.08, scale: 0.94, persp: 0 },
      { x: 0.736, y: 0.451, rot: 0.06, scale: 0.94, persp: 0 }
    ],
    stand_up: [
      { x: 0.757, y: 0.438, rot: 0.06, scale: 0.94, persp: 0 },
      { x: 0.762, y: 0.428, rot: 0.08, scale: 0.94, persp: 0 },
      { x: 0.751, y: 0.313, rot: 0.06, scale: 0.94, persp: 0 },
      { x: 0.778, y: 0.258, rot: 0.02, scale: 0.94, persp: 0 },
      { x: 0.752, y: 0.212, rot: -0.02, scale: 0.94, persp: 0 }
    ],
    sleep: [
      { x: 0.768, y: 0.371, rot: 0.08, scale: 0.96, persp: 0 },
      { x: 0.769, y: 0.356, rot: 0.07, scale: 0.96, persp: 0 },
      { x: 0.770, y: 0.324, rot: 0.06, scale: 0.96, persp: 0 },
      { x: 0.768, y: 0.372, rot: 0.08, scale: 0.96, persp: 0 }
    ]
  },

  medium: {
    idle_profile: [
      { x: 0.716, y: 0.261, rot: -0.04, scale: 0.98, persp: 0 },
      { x: 0.713, y: 0.244, rot: -0.04, scale: 0.98, persp: 0 },
      { x: 0.717, y: 0.225, rot: 0.04, scale: 0.98, persp: 0 },
      { x: 0.717, y: 0.261, rot: -0.04, scale: 0.98, persp: 0 }
    ],
    look_at_player: [
      { x: 0.720, y: 0.251, rot: -0.03, scale: 0.98, persp: 0 },
      { x: 0.708, y: 0.251, rot: 0.0, scale: 0.98, persp: 0.35 },
      { x: 0.724, y: 0.252, rot: 0.0, scale: 1.0, persp: 0.68 },
      { x: 0.678, y: 0.248, rot: 0.0, scale: 1.08, persp: 1.0 }
    ],
    walk: [
      { x: 0.784, y: 0.242, rot: 0.04, scale: 0.94, persp: 0 },
      { x: 0.782, y: 0.246, rot: 0.04, scale: 0.94, persp: 0 },
      { x: 0.785, y: 0.247, rot: 0.04, scale: 0.94, persp: 0 },
      { x: 0.787, y: 0.245, rot: 0.04, scale: 0.94, persp: 0 },
      { x: 0.785, y: 0.246, rot: 0.04, scale: 0.94, persp: 0 },
      { x: 0.783, y: 0.250, rot: 0.04, scale: 0.94, persp: 0 }
    ],
    jump: [
      { x: 0.808, y: 0.422, rot: 0.12, scale: 0.95, persp: 0 },
      { x: 0.794, y: 0.284, rot: -0.08, scale: 0.95, persp: 0 },
      { x: 0.812, y: 0.212, rot: -0.06, scale: 0.95, persp: 0 },
      { x: 0.822, y: 0.328, rot: 0.04, scale: 0.95, persp: 0 },
      { x: 0.788, y: 0.369, rot: 0.08, scale: 0.95, persp: 0 }
    ],
    lower_head: [
      { x: 0.774, y: 0.240, rot: -0.02, scale: 0.95, persp: 0 },
      { x: 0.848, y: 0.368, rot: 0.22, scale: 0.95, persp: 0 },
      { x: 0.832, y: 0.692, rot: 0.62, scale: 0.95, persp: 0 },
      { x: 0.833, y: 0.789, rot: 0.82, scale: 0.95, persp: 0 },
      { x: 0.834, y: 0.834, rot: 0.92, scale: 0.95, persp: 0 }
    ],
    play_ball: [
      { x: 0.752, y: 0.440, rot: 0.38, scale: 0.94, persp: 0 },
      { x: 0.723, y: 0.415, rot: 0.26, scale: 0.94, persp: 0 },
      { x: 0.604, y: 0.267, rot: -0.12, scale: 0.94, persp: 0 },
      { x: 0.618, y: 0.236, rot: 0.04, scale: 0.94, persp: 0 },
      { x: 0.643, y: 0.304, rot: 0.06, scale: 0.94, persp: 0 },
      { x: 0.665, y: 0.312, rot: 0.04, scale: 0.94, persp: 0 }
    ],
    pet_happy: [
      { x: 0.692, y: 0.308, rot: -0.04, scale: 0.98, persp: 0 },
      { x: 0.684, y: 0.254, rot: -0.12, scale: 0.98, persp: 0 },
      { x: 0.723, y: 0.291, rot: 0.02, scale: 0.98, persp: 0 },
      { x: 0.661, y: 0.275, rot: -0.04, scale: 0.98, persp: 0 }
    ],
    lie_down: [
      { x: 0.739, y: 0.249, rot: -0.02, scale: 0.95, persp: 0 },
      { x: 0.781, y: 0.346, rot: 0.08, scale: 0.95, persp: 0 },
      { x: 0.778, y: 0.356, rot: 0.10, scale: 0.95, persp: 0 },
      { x: 0.750, y: 0.448, rot: 0.08, scale: 0.95, persp: 0 },
      { x: 0.748, y: 0.459, rot: 0.06, scale: 0.95, persp: 0 }
    ],
    stand_up: [
      { x: 0.744, y: 0.455, rot: 0.06, scale: 0.95, persp: 0 },
      { x: 0.751, y: 0.436, rot: 0.08, scale: 0.95, persp: 0 },
      { x: 0.772, y: 0.312, rot: 0.06, scale: 0.95, persp: 0 },
      { x: 0.770, y: 0.296, rot: 0.02, scale: 0.95, persp: 0 },
      { x: 0.741, y: 0.245, rot: -0.02, scale: 0.95, persp: 0 }
    ],
    sleep: [
      { x: 0.776, y: 0.385, rot: 0.07, scale: 0.98, persp: 0 },
      { x: 0.781, y: 0.372, rot: 0.06, scale: 0.98, persp: 0 },
      { x: 0.779, y: 0.347, rot: 0.05, scale: 0.98, persp: 0 },
      { x: 0.777, y: 0.387, rot: 0.07, scale: 0.98, persp: 0 }
    ]
  },

  fluffy: {
    idle_profile: [
      { x: 0.725, y: 0.238, rot: -0.04, scale: 1.0, persp: 0 },
      { x: 0.733, y: 0.229, rot: -0.04, scale: 1.0, persp: 0 },
      { x: 0.738, y: 0.219, rot: 0.04, scale: 1.0, persp: 0 },
      { x: 0.726, y: 0.239, rot: -0.04, scale: 1.0, persp: 0 }
    ],
    look_at_player: [
      { x: 0.758, y: 0.208, rot: -0.03, scale: 1.0, persp: 0 },
      { x: 0.742, y: 0.211, rot: 0.0, scale: 1.0, persp: 0.32 },
      { x: 0.738, y: 0.212, rot: 0.0, scale: 1.02, persp: 0.66 },
      { x: 0.707, y: 0.210, rot: 0.0, scale: 1.06, persp: 1.0 }
    ],
    walk: [
      { x: 0.750, y: 0.236, rot: 0.04, scale: 0.95, persp: 0 },
      { x: 0.753, y: 0.238, rot: 0.04, scale: 0.95, persp: 0 },
      { x: 0.756, y: 0.238, rot: 0.04, scale: 0.95, persp: 0 },
      { x: 0.758, y: 0.238, rot: 0.04, scale: 0.95, persp: 0 },
      { x: 0.761, y: 0.236, rot: 0.04, scale: 0.95, persp: 0 },
      { x: 0.752, y: 0.236, rot: 0.04, scale: 0.95, persp: 0 }
    ],
    jump: [
      { x: 0.782, y: 0.402, rot: 0.12, scale: 0.96, persp: 0 },
      { x: 0.772, y: 0.262, rot: -0.08, scale: 0.96, persp: 0 },
      { x: 0.806, y: 0.214, rot: -0.06, scale: 0.94, persp: 0 },
      { x: 0.818, y: 0.316, rot: 0.04, scale: 0.96, persp: 0 },
      { x: 0.776, y: 0.332, rot: 0.08, scale: 0.96, persp: 0 }
    ],
    lower_head: [
      { x: 0.732, y: 0.180, rot: -0.02, scale: 0.96, persp: 0 },
      { x: 0.846, y: 0.335, rot: 0.22, scale: 0.96, persp: 0 },
      { x: 0.855, y: 0.724, rot: 0.60, scale: 0.96, persp: 0 },
      { x: 0.844, y: 0.806, rot: 0.82, scale: 0.96, persp: 0 },
      { x: 0.833, y: 0.848, rot: 0.90, scale: 0.96, persp: 0 }
    ],
    play_ball: [
      { x: 0.771, y: 0.681, rot: 0.52, scale: 0.94, persp: 0 },
      { x: 0.763, y: 0.656, rot: 0.40, scale: 0.94, persp: 0 },
      { x: 0.606, y: 0.257, rot: -0.08, scale: 0.94, persp: 0 },
      { x: 0.574, y: 0.217, rot: 0.04, scale: 0.94, persp: 0 },
      { x: 0.639, y: 0.272, rot: 0.06, scale: 0.94, persp: 0 },
      { x: 0.648, y: 0.294, rot: 0.04, scale: 0.94, persp: 0 }
    ],
    pet_happy: [
      { x: 0.713, y: 0.246, rot: -0.04, scale: 1.0, persp: 0 },
      { x: 0.682, y: 0.232, rot: -0.10, scale: 1.0, persp: 0 },
      { x: 0.760, y: 0.336, rot: 0.24, scale: 1.0, persp: 0 },
      { x: 0.666, y: 0.246, rot: -0.10, scale: 1.02, persp: 0.65 }
    ],
    lie_down: [
      { x: 0.782, y: 0.196, rot: -0.02, scale: 0.98, persp: 0 },
      { x: 0.820, y: 0.377, rot: 0.06, scale: 0.98, persp: 0 },
      { x: 0.808, y: 0.376, rot: 0.08, scale: 0.98, persp: 0 },
      { x: 0.793, y: 0.418, rot: 0.06, scale: 0.98, persp: 0 },
      { x: 0.784, y: 0.429, rot: 0.05, scale: 0.98, persp: 0 }
    ],
    stand_up: [
      { x: 0.765, y: 0.424, rot: 0.05, scale: 0.98, persp: 0 },
      { x: 0.771, y: 0.409, rot: 0.06, scale: 0.98, persp: 0 },
      { x: 0.766, y: 0.309, rot: 0.05, scale: 0.98, persp: 0 },
      { x: 0.782, y: 0.248, rot: 0.02, scale: 0.98, persp: 0 },
      { x: 0.766, y: 0.201, rot: -0.02, scale: 0.98, persp: 0 }
    ],
    sleep: [
      { x: 0.769, y: 0.401, rot: 0.06, scale: 1.0, persp: 0 },
      { x: 0.763, y: 0.362, rot: 0.05, scale: 1.0, persp: 0 },
      { x: 0.770, y: 0.338, rot: 0.04, scale: 1.0, persp: 0 },
      { x: 0.763, y: 0.403, rot: 0.06, scale: 1.0, persp: 0 }
    ]
  },

  ultra_fluffy: {
    idle_profile: [
      { x: 0.722, y: 0.261, rot: -0.04, scale: 1.02, persp: 0 },
      { x: 0.735, y: 0.231, rot: -0.04, scale: 1.02, persp: 0 },
      { x: 0.742, y: 0.224, rot: 0.03, scale: 1.02, persp: 0 },
      { x: 0.728, y: 0.264, rot: -0.04, scale: 1.02, persp: 0 }
    ],
    look_at_player: [
      { x: 0.715, y: 0.289, rot: -0.02, scale: 1.02, persp: 0 },
      { x: 0.692, y: 0.295, rot: 0.0, scale: 1.06, persp: 0.65 },
      { x: 0.644, y: 0.292, rot: 0.0, scale: 1.12, persp: 0.75 },
      { x: 0.500, y: 0.289, rot: 0.0, scale: 1.25, persp: 1.0 }
    ],
    walk: [
      { x: 0.769, y: 0.249, rot: 0.04, scale: 0.96, persp: 0 },
      { x: 0.767, y: 0.246, rot: 0.04, scale: 0.96, persp: 0 },
      { x: 0.768, y: 0.244, rot: 0.04, scale: 0.96, persp: 0 },
      { x: 0.768, y: 0.239, rot: 0.04, scale: 0.96, persp: 0 },
      { x: 0.779, y: 0.248, rot: 0.04, scale: 0.96, persp: 0 },
      { x: 0.769, y: 0.252, rot: 0.04, scale: 0.96, persp: 0 }
    ],
    jump: [
      { x: 0.714, y: 0.422, rot: 0.10, scale: 0.96, persp: 0 },
      { x: 0.663, y: 0.263, rot: -0.06, scale: 0.96, persp: 0 },
      { x: 0.724, y: 0.226, rot: -0.04, scale: 0.96, persp: 0 },
      { x: 0.702, y: 0.308, rot: 0.04, scale: 0.96, persp: 0 },
      { x: 0.761, y: 0.413, rot: 0.08, scale: 0.96, persp: 0 }
    ],
    lower_head: [
      { x: 0.765, y: 0.215, rot: -0.02, scale: 0.98, persp: 0 },
      { x: 0.818, y: 0.345, rot: 0.22, scale: 0.98, persp: 0 },
      { x: 0.849, y: 0.744, rot: 0.60, scale: 0.98, persp: 0 },
      { x: 0.835, y: 0.828, rot: 0.82, scale: 0.98, persp: 0 },
      { x: 0.819, y: 0.853, rot: 0.90, scale: 0.98, persp: 0 }
    ],
    play_ball: [
      { x: 0.761, y: 0.688, rot: 0.46, scale: 0.96, persp: 0 },
      { x: 0.742, y: 0.592, rot: 0.36, scale: 0.96, persp: 0 },
      { x: 0.616, y: 0.303, rot: -0.04, scale: 0.96, persp: 0.35 },
      { x: 0.607, y: 0.278, rot: 0.04, scale: 0.96, persp: 0.35 },
      { x: 0.616, y: 0.290, rot: 0.05, scale: 0.96, persp: 0.35 },
      { x: 0.671, y: 0.342, rot: 0.04, scale: 0.96, persp: 0.35 }
    ],
    pet_happy: [
      { x: 0.728, y: 0.280, rot: -0.04, scale: 1.02, persp: 0 },
      { x: 0.692, y: 0.252, rot: -0.10, scale: 1.02, persp: 0 },
      { x: 0.674, y: 0.412, rot: 0.24, scale: 1.02, persp: 0 },
      { x: 0.680, y: 0.294, rot: -0.06, scale: 1.06, persp: 0.55 }
    ],
    lie_down: [
      { x: 0.766, y: 0.240, rot: -0.02, scale: 0.98, persp: 0 },
      { x: 0.813, y: 0.422, rot: 0.06, scale: 0.98, persp: 0 },
      { x: 0.782, y: 0.399, rot: 0.08, scale: 0.98, persp: 0 },
      { x: 0.762, y: 0.407, rot: 0.06, scale: 0.98, persp: 0 },
      { x: 0.756, y: 0.419, rot: 0.05, scale: 0.98, persp: 0 }
    ],
    stand_up: [
      { x: 0.770, y: 0.442, rot: 0.05, scale: 0.98, persp: 0 },
      { x: 0.772, y: 0.421, rot: 0.06, scale: 0.98, persp: 0 },
      { x: 0.731, y: 0.320, rot: 0.04, scale: 0.98, persp: 0 },
      { x: 0.774, y: 0.245, rot: 0.02, scale: 0.98, persp: 0 },
      { x: 0.766, y: 0.202, rot: -0.02, scale: 0.98, persp: 0 }
    ],
    sleep: [
      { x: 0.758, y: 0.398, rot: 0.06, scale: 1.0, persp: 0 },
      { x: 0.762, y: 0.364, rot: 0.05, scale: 1.0, persp: 0 },
      { x: 0.762, y: 0.322, rot: 0.04, scale: 1.0, persp: 0 },
      { x: 0.764, y: 0.400, rot: 0.06, scale: 1.0, persp: 0 }
    ]
  }
};

export function getGlassesAnchor(tier, animName, frameIdx) {
  const tierTable = CUSTOM_GLASSES_ANCHORS[tier] || CUSTOM_GLASSES_ANCHORS.medium;
  const frames = tierTable[animName] || tierTable.idle_profile;
  const safeIdx = Math.max(0, Math.min(frames.length - 1, frameIdx || 0));
  const raw = frames[safeIdx];
  return {
    x: raw.x,
    y: raw.y,
    rot: raw.rot || 0,
    scale: raw.scale || 1,
    persp: raw.persp || 0
  };
}

/**
 * Draws the equipped hat centered at (0, 0) where (0, 0) is the crown saddle
 * nestled between the ears. Width spans roughly [-radius, +radius].
 */
export function drawAccessoryHat(ctx, hatId, { radius = 15, animTime = 0, front = false } = {}) {
  if (!hatId || hatId === 'none') return;

  const r = Math.max(6, radius);
  const strokeW = Math.max(1.3, r * 0.115);

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (hatId === 'santa') {
    const sway = Math.sin(animTime * 4.2) * 0.06;
    const tailX = front ? -r * 0.76 : -r * 1.02;
    const tailY = -r * (1.28 + sway);

    // Drooping crimson velvet cone
    const coneGrad = ctx.createLinearGradient(-r * 0.8, -r * 1.8, r * 0.7, 0);
    coneGrad.addColorStop(0, '#EC5D54');
    coneGrad.addColorStop(0.55, '#D63D38');
    coneGrad.addColorStop(1, '#A92824');

    ctx.beginPath();
    ctx.moveTo(-r * 0.84, -r * 0.18);
    ctx.quadraticCurveTo(-r * 0.45, -r * 1.65, tailX, tailY);
    ctx.quadraticCurveTo(r * 0.18, -r * 1.55, r * 0.84, -r * 0.18);
    ctx.closePath();
    ctx.fillStyle = coneGrad;
    ctx.fill();
    ctx.strokeStyle = '#5C493E';
    ctx.lineWidth = strokeW;
    ctx.stroke();

    // Soft highlight crease on cone
    ctx.beginPath();
    ctx.moveTo(r * 0.35, -r * 0.48);
    ctx.quadraticCurveTo(r * 0.02, -r * 1.15, tailX * 0.65, tailY * 0.88);
    ctx.strokeStyle = 'rgba(255, 224, 214, 0.45)';
    ctx.lineWidth = strokeW * 0.75;
    ctx.stroke();

    // Fluffy white pom-pom at drooping tip
    ctx.beginPath();
    ctx.arc(tailX, tailY, r * 0.31, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFDF7';
    ctx.fill();
    ctx.strokeStyle = '#5C493E';
    ctx.lineWidth = strokeW;
    ctx.stroke();

    // Plush scalloped white cuff hugging the crown
    ctx.beginPath();
    ctx.moveTo(-r * 0.96, -r * 0.02);
    ctx.quadraticCurveTo(-r * 0.48, -r * 0.46, 0, -r * 0.44);
    ctx.quadraticCurveTo(r * 0.48, -r * 0.46, r * 0.96, -r * 0.02);
    ctx.quadraticCurveTo(r * 1.0, r * 0.24, r * 0.62, r * 0.24);
    ctx.quadraticCurveTo(0, r * 0.06, -r * 0.62, r * 0.24);
    ctx.quadraticCurveTo(-r * 1.0, r * 0.24, -r * 0.96, -r * 0.02);
    ctx.closePath();
    ctx.fillStyle = '#FFFDF7';
    ctx.fill();
    ctx.strokeStyle = '#5C493E';
    ctx.lineWidth = strokeW;
    ctx.stroke();
  } else if (hatId === 'propeller') {
    const domeW = r * 0.92;
    const domeH = r * 0.98;

    // Beanie dome clipped into colorful panels
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-domeW, r * 0.08);
    ctx.quadraticCurveTo(-domeW * 0.92, -domeH * 1.02, 0, -domeH);
    ctx.quadraticCurveTo(domeW * 0.92, -domeH * 1.02, domeW, r * 0.08);
    ctx.quadraticCurveTo(0, -r * 0.08, -domeW, r * 0.08);
    ctx.closePath();
    ctx.clip();

    // Left panel (red)
    ctx.fillStyle = '#EA5E5B';
    ctx.fillRect(-domeW * 1.1, -domeH * 1.1, domeW * 0.62, domeH * 1.3);
    // Mid-left panel (sunshine yellow)
    ctx.fillStyle = '#F6C651';
    ctx.fillRect(-domeW * 0.48, -domeH * 1.1, domeW * 0.48, domeH * 1.3);
    // Mid-right panel (sky blue)
    ctx.fillStyle = '#5DB5E6';
    ctx.fillRect(0, -domeH * 1.1, domeW * 0.5, domeH * 1.3);
    // Right panel (meadow green)
    ctx.fillStyle = '#79C769';
    ctx.fillRect(domeW * 0.5, -domeH * 1.1, domeW * 0.62, domeH * 1.3);

    // Panel seam lines
    ctx.strokeStyle = '#5C493E';
    ctx.lineWidth = strokeW * 0.72;
    ctx.beginPath();
    ctx.moveTo(0, -domeH);
    ctx.lineTo(0, r * 0.08);
    ctx.moveTo(-domeW * 0.46, -domeH * 0.85);
    ctx.quadraticCurveTo(-domeW * 0.42, -domeH * 0.35, -domeW * 0.44, r * 0.06);
    ctx.moveTo(domeW * 0.46, -domeH * 0.85);
    ctx.quadraticCurveTo(domeW * 0.42, -domeH * 0.35, domeW * 0.44, r * 0.06);
    ctx.stroke();
    ctx.restore();

    // Outer beanie outline
    ctx.beginPath();
    ctx.moveTo(-domeW, r * 0.08);
    ctx.quadraticCurveTo(-domeW * 0.92, -domeH * 1.02, 0, -domeH);
    ctx.quadraticCurveTo(domeW * 0.92, -domeH * 1.02, domeW, r * 0.08);
    ctx.quadraticCurveTo(0, -r * 0.08, -domeW, r * 0.08);
    ctx.closePath();
    ctx.strokeStyle = '#5C493E';
    ctx.lineWidth = strokeW;
    ctx.stroke();

    // Visor / cuff rim
    ctx.beginPath();
    ctx.ellipse(front ? 0 : r * 0.34, r * 0.05, r * 0.96, r * 0.19, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#4E98C8';
    ctx.fill();
    ctx.strokeStyle = '#5C493E';
    ctx.lineWidth = strokeW;
    ctx.stroke();

    // Propeller stem + spinning 2.5D blades
    const stemTopY = -domeH - r * 0.24;
    ctx.beginPath();
    ctx.moveTo(0, -domeH + r * 0.02);
    ctx.lineTo(0, stemTopY);
    ctx.strokeStyle = '#5C493E';
    ctx.lineWidth = strokeW * 1.1;
    ctx.stroke();

    const bladeSpan = Math.max(0.24, Math.abs(Math.cos(animTime * 11))) * r * 1.02;
    ctx.beginPath();
    ctx.ellipse(-bladeSpan * 0.52, stemTopY, bladeSpan * 0.52, r * 0.13, -0.05, 0, Math.PI * 2);
    ctx.fillStyle = '#FFE37A';
    ctx.fill();
    ctx.strokeStyle = '#5C493E';
    ctx.lineWidth = strokeW * 0.85;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(bladeSpan * 0.52, stemTopY, bladeSpan * 0.52, r * 0.13, 0.05, 0, Math.PI * 2);
    ctx.fillStyle = '#FF9C54';
    ctx.fill();
    ctx.stroke();

    // Center hub cap
    ctx.beginPath();
    ctx.arc(0, stemTopY, r * 0.15, 0, Math.PI * 2);
    ctx.fillStyle = '#E55A55';
    ctx.fill();
    ctx.strokeStyle = '#5C493E';
    ctx.lineWidth = strokeW * 0.85;
    ctx.stroke();
  } else if (hatId === 'crown') {
    const baseW = r * 0.84;
    const crownH = r * 1.08;

    // Crimson inner velvet cushion peeking behind prongs
    ctx.beginPath();
    ctx.ellipse(0, -crownH * 0.38, baseW * 0.72, crownH * 0.38, 0, Math.PI, Math.PI * 2);
    ctx.fillStyle = '#C43A3F';
    ctx.fill();
    ctx.strokeStyle = '#5C493E';
    ctx.lineWidth = strokeW * 0.85;
    ctx.stroke();

    // Golden crown silhouette
    const goldGrad = ctx.createLinearGradient(-baseW, -crownH, baseW, r * 0.1);
    goldGrad.addColorStop(0, '#FFE478');
    goldGrad.addColorStop(0.5, '#F5C042');
    goldGrad.addColorStop(1, '#DC9A22');

    ctx.beginPath();
    ctx.moveTo(-baseW * 0.92, r * 0.06);
    ctx.lineTo(-baseW * 1.06, -crownH * 0.76);
    ctx.lineTo(-baseW * 0.45, -crownH * 0.44);
    ctx.lineTo(0, -crownH);
    ctx.lineTo(baseW * 0.45, -crownH * 0.44);
    ctx.lineTo(baseW * 1.06, -crownH * 0.76);
    ctx.lineTo(baseW * 0.92, r * 0.06);
    ctx.quadraticCurveTo(0, r * 0.18, -baseW * 0.92, r * 0.06);
    ctx.closePath();
    ctx.fillStyle = goldGrad;
    ctx.fill();
    ctx.strokeStyle = '#5C493E';
    ctx.lineWidth = strokeW;
    ctx.stroke();

    // Subtle rim band
    ctx.beginPath();
    ctx.moveTo(-baseW * 0.86, -r * 0.12);
    ctx.quadraticCurveTo(0, -r * 0.02, baseW * 0.86, -r * 0.12);
    ctx.strokeStyle = 'rgba(92, 73, 62, 0.42)';
    ctx.lineWidth = strokeW * 0.7;
    ctx.stroke();

    // Prong tip pearls
    const tips = [
      [-baseW * 1.06, -crownH * 0.76, r * 0.14],
      [0, -crownH, r * 0.17],
      [baseW * 1.06, -crownH * 0.76, r * 0.14]
    ];
    for (const [tx, ty, pr] of tips) {
      ctx.beginPath();
      ctx.arc(tx, ty, pr, 0, Math.PI * 2);
      ctx.fillStyle = '#FFF5C4';
      ctx.fill();
      ctx.strokeStyle = '#5C493E';
      ctx.lineWidth = strokeW * 0.82;
      ctx.stroke();
    }

    // Center ruby & side sapphire/emerald gems
    ctx.beginPath();
    ctx.moveTo(0, -crownH * 0.50);
    ctx.lineTo(r * 0.16, -crownH * 0.34);
    ctx.lineTo(0, -crownH * 0.18);
    ctx.lineTo(-r * 0.16, -crownH * 0.34);
    ctx.closePath();
    ctx.fillStyle = '#E6464F';
    ctx.fill();
    ctx.strokeStyle = '#5C493E';
    ctx.lineWidth = strokeW * 0.75;
    ctx.stroke();

    for (const [gx, col] of [[-baseW * 0.56, '#57B2E6'], [baseW * 0.56, '#66C26E']]) {
      ctx.beginPath();
      ctx.arc(gx, -crownH * 0.28, r * 0.11, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.stroke();
    }
  }

  ctx.restore();
}

export function drawAccessoryPreview(canvas, hatId, animTime = 0) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Soft sunlit sky circle background
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#D9EFFB');
  grad.addColorStop(1, '#FDF4DF');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  if (!hatId || hatId === 'none') {
    drawNonePreviewMark(ctx, w, h);
    return;
  }

  ctx.save();
  const baseY = hatId === 'santa' ? h * 0.72 : hatId === 'propeller' ? h * 0.72 : h * 0.74;
  ctx.translate(w * 0.5, baseY);
  drawAccessoryHat(ctx, hatId, {
    radius: w * 0.24,
    animTime,
    front: true
  });
  ctx.restore();
}

function drawNonePreviewMark(ctx, w, h) {
  ctx.save();
  ctx.translate(w * 0.5, h * 0.5);
  ctx.strokeStyle = 'rgba(92, 73, 62, 0.38)';
  ctx.lineWidth = 3;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.arc(0, 0, w * 0.24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(-w * 0.15, w * 0.15);
  ctx.lineTo(w * 0.15, -w * 0.15);
  ctx.stroke();
  ctx.restore();
}

function traceHeartLens(ctx, r) {
  ctx.beginPath();
  ctx.moveTo(0, r * 0.44);
  ctx.bezierCurveTo(-r * 0.58, r * 0.08, -r * 0.58, -r * 0.42, -r * 0.24, -r * 0.42);
  ctx.bezierCurveTo(-r * 0.06, -r * 0.42, 0, -r * 0.24, 0, -r * 0.18);
  ctx.bezierCurveTo(0, -r * 0.24, r * 0.06, -r * 0.42, r * 0.24, -r * 0.42);
  ctx.bezierCurveTo(r * 0.58, -r * 0.42, r * 0.58, r * 0.08, 0, r * 0.44);
  ctx.closePath();
}

function traceStarLens(ctx, r) {
  const outer = r * 0.52;
  const inner = r * 0.23;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? outer : inner;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad + r * 0.04;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawSingleLens(ctx, glassesId, r, strokeW, { scaleX = 1, scaleY = 1 } = {}) {
  ctx.save();
  ctx.scale(scaleX, scaleY);

  if (glassesId === 'heart') {
    // Rim halo
    traceHeartLens(ctx, r * 1.18);
    ctx.fillStyle = '#FFF3DC';
    ctx.fill();
    ctx.strokeStyle = '#5C493E';
    ctx.lineWidth = strokeW * 1.05;
    ctx.stroke();

    // Tinted pink heart lens
    const grad = ctx.createLinearGradient(-r * 0.4, -r * 0.4, r * 0.4, r * 0.4);
    grad.addColorStop(0, '#FF7DA9');
    grad.addColorStop(0.55, '#EC4680');
    grad.addColorStop(1, '#BD225A');
    traceHeartLens(ctx, r * 0.94);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = '#5C493E';
    ctx.lineWidth = strokeW * 0.72;
    ctx.stroke();

    // Glossy diagonal shine
    ctx.beginPath();
    ctx.moveTo(-r * 0.28, -r * 0.14);
    ctx.lineTo(-r * 0.08, -r * 0.30);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = strokeW * 0.85;
    ctx.stroke();
  } else if (glassesId === 'star') {
    // Sunshine gold rim
    traceStarLens(ctx, r * 1.24);
    ctx.fillStyle = '#FFE468';
    ctx.fill();
    ctx.strokeStyle = '#5C493E';
    ctx.lineWidth = strokeW * 1.05;
    ctx.stroke();

    // Warm sunset tinted star lens
    const grad = ctx.createLinearGradient(0, -r * 0.45, 0, r * 0.45);
    grad.addColorStop(0, '#FFAE42');
    grad.addColorStop(1, '#E85D3F');
    traceStarLens(ctx, r * 0.94);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = '#5C493E';
    ctx.lineWidth = strokeW * 0.68;
    ctx.stroke();

    // Crisp sparkle highlight
    ctx.beginPath();
    ctx.moveTo(-r * 0.18, -r * 0.12);
    ctx.lineTo(-r * 0.03, -r * 0.26);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = strokeW * 0.8;
    ctx.stroke();
  } else if (glassesId === 'pixel') {
    const u = r * 0.15;
    // Chunky stepped 8-bit silhouette
    ctx.fillStyle = '#1E1B1A';
    ctx.beginPath();
    ctx.moveTo(-u * 3.5, -u * 2);
    ctx.lineTo(u * 3.5, -u * 2);
    ctx.lineTo(u * 3.5, u * 0.2);
    ctx.lineTo(u * 2.5, u * 0.2);
    ctx.lineTo(u * 2.5, u * 1.3);
    ctx.lineTo(u * 1.5, u * 1.3);
    ctx.lineTo(u * 1.5, u * 2.1);
    ctx.lineTo(-u * 1.5, u * 2.1);
    ctx.lineTo(-u * 1.5, u * 1.3);
    ctx.lineTo(-u * 2.5, u * 1.3);
    ctx.lineTo(-u * 2.5, u * 0.2);
    ctx.lineTo(-u * 3.5, u * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0D0B0A';
    ctx.lineWidth = Math.max(0.9, strokeW * 0.65);
    ctx.stroke();

    // Signature diagonal white pixel glints
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-u * 2.2, -u * 1.3, u * 0.9, u * 0.9);
    ctx.fillRect(-u * 1.3, -u * 0.4, u * 0.9, u * 0.9);
    ctx.fillRect(u * 0.5, -u * 1.3, u * 0.9, u * 0.9);
    ctx.fillRect(u * 1.4, -u * 0.4, u * 0.9, u * 0.9);
  }

  ctx.restore();
}

/**
 * Draws the equipped sunglasses centered at (0, 0):
 * - When persp = 0 (side profile): (0, 0) is the visible near eye; temple arm goes back (-X),
 *   small nose bridge & far rim edge peek forward (+X).
 * - When persp > 0 (3/4 or frontal): (0, 0) is the nose bridge between the two eyes.
 */
export function drawAccessoryGlasses(ctx, glassesId, { radius = 14, persp = 0 } = {}) {
  if (!glassesId || glassesId === 'none') return;

  const r = Math.max(6, radius);
  const strokeW = Math.max(1.2, r * 0.11);
  const p = Math.max(0, Math.min(1, persp));

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const frameColor =
    glassesId === 'pixel' ? '#1E1B1A' : glassesId === 'star' ? '#F5B82E' : '#F3DFC1';
  const outlineColor = glassesId === 'pixel' ? '#0D0B0A' : '#5C493E';

  if (p < 0.15) {
    // Far lens edge peeking past nose bridge
    ctx.save();
    ctx.translate(r * 0.62, -r * 0.06);
    drawSingleLens(ctx, glassesId, r * 0.88, strokeW, { scaleX: 0.24, scaleY: 0.9 });
    ctx.restore();

    // Short bridge stub forward
    ctx.beginPath();
    ctx.moveTo(r * 0.26, -r * 0.12);
    ctx.quadraticCurveTo(r * 0.44, -r * 0.22, r * 0.58, -r * 0.12);
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = strokeW * 1.9;
    ctx.stroke();
    ctx.strokeStyle = frameColor;
    ctx.lineWidth = strokeW * 1.05;
    ctx.stroke();

    // Temple arm going back (-X) toward the ear
    if (glassesId === 'pixel') {
      const u = r * 0.15;
      ctx.fillStyle = '#1E1B1A';
      ctx.fillRect(-r * 1.02, -u * 2.0, r * 0.66, u * 1.15);
      ctx.fillRect(-r * 1.10, -u * 1.2, r * 0.16, u * 0.90);
    } else {
      ctx.beginPath();
      ctx.moveTo(-r * 0.34, -r * 0.14);
      ctx.lineTo(-r * 0.98, -r * 0.20);
      ctx.lineTo(-r * 1.06, -r * 0.06);
      ctx.strokeStyle = outlineColor;
      ctx.lineWidth = strokeW * 2.1;
      ctx.stroke();
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = strokeW * 1.1;
      ctx.stroke();
    }

    // Main near lens centered right on the visible eye
    ctx.save();
    ctx.translate(r * 0.04, 0);
    drawSingleLens(ctx, glassesId, r, strokeW, { scaleX: 0.96, scaleY: 0.96 });
    ctx.restore();
  } else {
    // 3/4 (p ~ 0.35..0.75) to full frontal (p = 1.0): (0, 0) is the nose bridge between eyes
    const asym = 1 - p; // 0 in full front, ~0.35..0.65 in 3/4
    const nearX = -r * (0.62 - asym * 0.16);
    const farX = r * (0.62 - asym * 0.14);
    const nearScaleX = 0.96 - asym * 0.06;
    const farScaleX = 0.96 - asym * 0.42;
    const farScaleY = 0.96 - asym * 0.10;

    // Temple arm on near side when turned 3/4
    if (asym > 0.18) {
      if (glassesId === 'pixel') {
        const u = r * 0.15;
        ctx.fillStyle = '#1E1B1A';
        ctx.fillRect(nearX - r * 0.72, -u * 2.0, r * 0.44, u * 1.1);
      } else {
        ctx.beginPath();
        ctx.moveTo(nearX - r * 0.32, -r * 0.14);
        ctx.lineTo(nearX - r * (0.38 + asym * 0.44), -r * 0.20);
        ctx.strokeStyle = outlineColor;
        ctx.lineWidth = strokeW * 1.9;
        ctx.stroke();
        ctx.strokeStyle = frameColor;
        ctx.lineWidth = strokeW * 1.0;
        ctx.stroke();
      }
    }

    // Center bridge across (0, 0)
    if (glassesId === 'pixel') {
      const u = r * 0.15;
      ctx.fillStyle = '#1E1B1A';
      ctx.fillRect(-r * 0.28, -u * 2.0, r * 0.56, u * 1.05);
    } else {
      ctx.beginPath();
      ctx.moveTo(nearX + r * 0.26, -r * 0.12);
      ctx.quadraticCurveTo(0, -r * 0.24, farX - r * 0.26 * farScaleX, -r * 0.12);
      ctx.strokeStyle = outlineColor;
      ctx.lineWidth = strokeW * 2.0;
      ctx.stroke();
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = strokeW * 1.1;
      ctx.stroke();
    }

    // Far (right) lens
    ctx.save();
    ctx.translate(farX, -r * 0.02 * asym);
    drawSingleLens(ctx, glassesId, r * 0.94, strokeW, {
      scaleX: farScaleX,
      scaleY: farScaleY
    });
    ctx.restore();

    // Near (left) lens
    ctx.save();
    ctx.translate(nearX, r * 0.01 * asym);
    drawSingleLens(ctx, glassesId, r * 0.94, strokeW, {
      scaleX: nearScaleX,
      scaleY: 0.96
    });
    ctx.restore();
  }

  ctx.restore();
}

export function drawGlassesPreview(canvas, glassesId) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#D9EFFB');
  grad.addColorStop(1, '#FDF4DF');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  if (!glassesId || glassesId === 'none') {
    drawNonePreviewMark(ctx, w, h);
    return;
  }

  ctx.save();
  ctx.translate(w * 0.5, h * 0.52);
  drawAccessoryGlasses(ctx, glassesId, {
    radius: w * 0.28,
    persp: 1.0
  });
  ctx.restore();
}

