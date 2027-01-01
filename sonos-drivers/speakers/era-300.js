/* Sonos Era 300: 260 wide, 185 tall, 160 deep. */
addSpeaker('era-300', {
  target: [0, 34, 0],
  fit: { up: 225, side: 270, phone: 318 },
  floor: { y: -94, r: 310 },
  view: { front: [28, 12], side: [0, 10], up: [62, 12], woof: [0, 72] },
  slow: ['woof'],
  build({ V, dir, span, halfAt, loft, skin, outline, pill, guide }) {
    const O = { f: 0.33, n: 2.1 },
      WAIST = 14,
      REAR = -80,
      RIM = 71;
    const size = (z) => {
      const s = Math.pow(z < WAIST ? (WAIST - z) / (WAIST - REAR) : (z - WAIST) / (RIM - WAIST), 1.15);
      return [122.5 + 7.5 * s, 83 + 8 * s];
    };
    const sec = (z) => [...size(z), z];
    skin(loft(span(REAR, WAIST, 16).map(sec), O), [190, 26]);
    skin(loft(span(WAIST, RIM, 12).map(sec), O));
    skin(
      loft(
        span(1, 0.001, 14).map((t) => [130 * t, 91 * t, RIM + 9 * (1 - t * t)]),
        O,
      ),
      'xy',
    );
    skin(
      loft(
        span(0.001, 1, 4).map((t) => [130 * t, 91 * t, REAR]),
        O,
      ),
    );
    [REAR, WAIST, RIM].forEach((z) => outline(sec(z), O));
    pill(86, 4, 9, 0, -91, -64);
    pill(86, 4, 9, 0, -90, 54);
    pill(80, 1.2, 7, 0, 87.4, 44).rotation.x = 0.13;
    guide(
      loft(
        span(0, 1, 22).map((t) => [10 + 112 * t, 10 + 74 * t, 34 + 32 * (1 - Math.pow(1 - t, 3)), 6 * (1 - t), 0.33 * t]),
        { n: 2.1 },
      ),
    );
    const y = 47,
      z = -27,
      x = halfAt(y, ...size(z), O.f, O.n) - 3;
    return [
      { r: 'front', n: 'Front tweeter', s: 'straight ahead', p: V(0, 6, 34), d: dir(0, 0), lead: 50, len: 120, m: [24, 24] },
      { r: 'side', n: 'Left tweeter', s: 'out, ~30° up', p: V(-x, y, z), d: dir(-87, 31), lead: 8, len: 115, m: [35, 20], horn: 28 },
      { r: 'side', n: 'Right tweeter', s: 'out, ~30° up', p: V(x, y, z), d: dir(87, 31), lead: 8, len: 115, m: [35, 20], horn: 28 },
      { r: 'up', n: 'Up tweeter', s: 'straight up', p: V(0, 83, -28), d: V(0, 1, 0), lead: 8, len: 115, m: [33, 16], horn: 66 },
      {
        r: 'woof',
        kind: 'cone',
        n: 'Left woofer',
        s: 'out, ~10° forward',
        p: V(-88, -27, -6),
        d: dir(-80, 0),
        lead: 38,
        len: 110,
        m: [36, 36],
      },
      {
        r: 'woof',
        kind: 'cone',
        n: 'Right woofer',
        s: 'out, ~10° forward',
        p: V(88, -27, -6),
        d: dir(80, 0),
        lead: 38,
        len: 110,
        m: [36, 36],
      },
    ];
  },
});
