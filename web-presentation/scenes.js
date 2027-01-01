'use strict';
/* Which slides come alive, and how. Coordinates are in the slide's own pixels (1600 x 900).
   Parts (sprites, masks, inpainted bases) are produced by tools/build_scenes.py. */
const SEA = [[0, 0], [600, 0], [588, 120], [532, 250], [506, 420], [514, 600], [560, 760], [625, 900], [0, 900]];
window.SCENES = {
  1: {
    ambience: 'island',
    sprites: [
      { part: 'parrot', idle: 'breathe', dur: 3.2, tap: { call: 'parrot', label: 'بَبَّغَاءُ' } }
    ],
    fx: [
      { type: 'clouds', mask: 'sky', n: 4, y: [40, 170], speed: [5, 10], scale: [0.5, 0.9] },
      { type: 'sun', at: [587, 94], r: 95 },
      { type: 'ripple', part: 'water', amp: 1.4, glints: 14 },
      { type: 'gulls', region: [40, 30, 560, 180], n: 3 }
    ]
  },
  7: {
    ambience: 'meadow',
    base: true,
    sprites: [
      { part: 'world1', idle: 'float', dur: 5.2, delay: 0, amp: 2.2, link: 8 },
      { part: 'world2', idle: 'float', dur: 5.8, delay: -1.3, amp: 2.2, link: 10 },
      { part: 'world3', idle: 'float', dur: 5.4, delay: -2.6, amp: 2.2, link: 12 },
      { part: 'world4', idle: 'float', dur: 6.0, delay: -3.9, amp: 2.2, link: 14 }
    ],
    fx: [
      { type: 'twinkles', region: [40, 190, 1020, 420], n: 18, color: '#ffd45c', front: true },
      { type: 'leaves', region: [1100, 0, 500, 700], n: 5 }
    ]
  },
  8: {
    ambience: 'island',
    base: true,
    sprites: [
      { part: 'palm', idle: 'sway', dur: 4.6, amp: 1.3, pivot: [0.39, 1] },
      { part: 'boat', idle: 'bob', dur: 3.4, amp: 4, pivot: [0.5, 0.9] },
      { part: 'jeem', tap: { call: 'boing', label: 'جِيم' }, idle: 'wiggle', dur: 9, delay: -1 },
      { part: 'baa', tap: { call: 'boing', label: 'بَاء' }, idle: 'wiggle', dur: 9, delay: -4 },
      { part: 'alif', tap: { call: 'boing', label: 'أَلِف' }, idle: 'wiggle', dur: 9, delay: -7 },
      { part: 'star', tap: { call: 'sparkle', label: 'نَجْمُ البَحْرِ' } }
    ],
    fx: [
      { type: 'clouds', mask: 'sky', n: 4, y: [30, 200], speed: [5, 11], scale: [0.6, 1] },
      { type: 'ripple', part: 'water', amp: 1.5, glints: 10 },
      { type: 'gulls', region: [380, 40, 380, 200], n: 2 },
      { type: 'foam', region: [20, 800, 700, 60], n: 10 }
    ]
  },
  10: {
    ambience: 'farm',
    base: true,
    sprites: [
      { part: 'bluebird', idle: 'hop', dur: 4.8, delay: -1, tap: { call: 'chirp', label: 'عُصْفُورٌ' } },
      { part: 'yellowbird', idle: 'hop', dur: 6.2, delay: -3.5, tap: { call: 'trill', label: 'عُصْفُورٌ' } },
      { part: 'hoopoe', tap: { call: 'hoopoe', label: 'هُدْهُدٌ' } },
      { part: 'bull', idle: 'breathe', dur: 3.6, tap: { call: 'bull', label: 'ثَوْرٌ' } },
      { part: 'redbird', tap: { call: 'whistle', label: 'عُصْفُورٌ' } },
      { part: 'monkey', tap: { call: 'monkey', label: 'قِرْدٌ' } }
    ],
    fx: [
      { type: 'mill', from: 'mill', speed: 0.55 },
      { type: 'clouds', mask: 'sky', n: 3, y: [60, 250], speed: [4, 8], scale: [0.5, 0.8] },
      { type: 'rays', from: [760, -120], spread: [1.9, 2.75], region: [0, 0, 770, 900], color: '255,244,200', alpha: 0.13 },
      { type: 'butterflies', region: [20, 520, 700, 330], n: 3 },
      { type: 'leaves', region: [0, 0, 720, 120], n: 6, fall: 760 }
    ]
  },
  12: {
    ambience: 'space',
    base: true,
    sprites: [
      { part: 'astronauts', idle: 'drift', dur: 7, amp: 1.2 },
      { part: 'saturn', idle: 'float', dur: 8, amp: 4, delay: -2 }
    ],
    fx: [
      { type: 'twinkles', region: [0, 0, 760, 560], n: 26, color: '#ffffff', avoid: [[110, 170, 540, 500]] },
      { type: 'shooting', region: [0, 0, 700, 300] }
    ]
  },
  14: {
    ambience: 'sea',
    base: true,
    sprites: [
      { part: 'divers', idle: 'swim', dur: 6.5, amp: 1 },
      { part: 'chest', tap: { call: 'sparkle', label: 'صُنْدُوقُ الكَنْزِ' }, idle: 'breathe', dur: 4 }
    ],
    fx: [
      { type: 'rays', from: [330, -160], spread: [1.15, 2.0], region: [0, 0, 780, 900], color: '210,245,255', alpha: 0.16, clip: SEA },
      { type: 'fish', lanes: [[40, 110], [170, 240]], x: [-40, 640], n: 5, clip: SEA },
      { type: 'bubbles', region: [0, 0, 600, 880], sources: [[265, 330], [330, 360]], n: 18, front: true, clip: SEA }
    ]
  },
  20: {
    ambience: 'farm',
    sprites: [
      { part: 'camel', tap: { call: 'camel', label: 'جَمَلٌ' } },
      { part: 'goat', tap: { call: 'goat', label: 'تَيْسٌ' } },
      { part: 'duck', tap: { call: 'duck', label: 'بَطَّةٌ' } },
      { part: 'sheep', tap: { call: 'sheep', label: 'خَرُوفٌ' } },
      { part: 'ladybug', tap: { call: 'ladybug', label: 'دُعْسُوقَةٌ' } },
      { part: 'rabbit', tap: { call: 'rabbit', label: 'أَرْنَبٌ' } },
      { part: 'cow', tap: { call: 'cow', label: 'بَقَرَةٌ' } },
      { part: 'bull', tap: { call: 'bull', label: 'ثَوْرٌ' } },
      { part: 'cat', tap: { call: 'cat', label: 'قِطَّةٌ' } },
      { part: 'parrot', tap: { call: 'parrot', label: 'بَبَّغَاءُ' } }
    ],
    fx: [{ type: 'hint', every: 5 }]
  }
};
window.SCENES[3] = { ambience: 'meadow', fx: [{ type: 'leaves', region: [900, 0, 700, 200], n: 6, fall: 900 }, { type: 'butterflies', region: [880, 560, 700, 300], n: 3 }] };
window.SCENES[63] = {
  ambience: 'meadow', base: true,
  sprites: [
    { part: 'books1', idle: 'float', dur: 5.6, delay: 0, amp: 2, link: 8 },
    { part: 'books2', idle: 'float', dur: 6.1, delay: -1.5, amp: 2, link: 10 },
    { part: 'books3', idle: 'float', dur: 5.8, delay: -3, amp: 2, link: 12 },
    { part: 'books4', idle: 'float', dur: 6.3, delay: -4.4, amp: 2, link: 14 }
  ],
  fx: [{ type: 'twinkles', region: [30, 200, 1550, 380], n: 14, color: '#ffffff', front: true }]
};
window.SCENES[29] = {
  ambience: 'island',
  sprites: [{ part: 'parrot', idle: 'breathe', dur: 3.4, tap: { call: 'parrot', label: 'بَبَّغَاءُ' } }],
  fx: [
    { type: 'sun', at: [545, 76], r: 80 },
    { type: 'gulls', region: [40, 30, 760, 140], n: 2 },
    { type: 'twinkles', region: [190, 610, 470, 200], n: 16, color: '#ffe27a', front: true }
  ]
};
window.SCENES[46] = Object.assign({}, window.SCENES[20], { partsFrom: 20 });
/* Soft ambience for the other slides of each world (no moving layers). */
window.SCENE_AMBIENCE = { 55: 'island', 59: 'island', 63: 'meadow', 19: 'meadow', 45: 'meadow', 21: 'meadow', 47: 'meadow' };
