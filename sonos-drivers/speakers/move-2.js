/* Sonos Move 2: 160 wide, 241 tall, 127 deep. An upright column, so lofts are stacked along z and turned with upright(). */
addSpeaker('move-2', {
  target: [0, -2, 18],
  fit: { up: 202, side: 225, phone: 255 },
  floor: { y: -122, r: 262 },
  home: [12, 42],
  view: { side: [0, 68], woof: [78, 10] },
  slow: ['woof'],
  build({ T, V, dir, span, loft, upright, skin, outline, pill, detail }) {
    const O = { f: 0.12, n: 2.1 },
      TOP = 120.5,
      SEAM = -68.3,
      mix = (a, b, t) => a + (b - a) * t;
    const pow = (c, n) => Math.sign(c) * Math.pow(Math.abs(c) < 1e-6 ? 0 : Math.abs(c), 2 / n);
    /* Depth of the cabinet's surface at a given x, measured from its centre. */
    const surf = (x) => 63.5 * Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, (Math.abs(x) / 80 - O.f) / (1 - O.f)), O.n)), 1 / O.n);
    /* Surface through rows of [x,y,z] points, for panels that loft() cannot make. Grille dots are spaced 3.2 mm along the surface. */
    const sheet = (rows) => {
      const w = rows[0].length,
        g = new T.BufferGeometry(),
        ix = [],
        run = [0];
      rows[0].forEach((q, j, a) => {
        if (j) run.push(run[j - 1] + Math.hypot(...q.map((c, k) => c - a[j - 1][k])) / 3.2);
      });
      rows.forEach((r, i) =>
        r.forEach((_, j) => {
          if (i && j) {
            const a = (i - 1) * w + j - 1,
              b = i * w + j - 1;
            ix.push(a, a + 1, b, a + 1, b + 1, b);
          }
        }),
      );
      g.setAttribute('position', new T.Float32BufferAttribute(rows.flat(2), 3));
      g.setAttribute(
        'uv',
        new T.Float32BufferAttribute(
          rows.flatMap((r) => r.flatMap((q, j) => [run[j], q[1] / 3.2])),
          2,
        ),
      );
      g.setIndex(ix);
      g.computeVertexNormals();
      return g;
    };
    const column = (rings, grille) => skin(upright(loft(rings, O)), grille);

    /* Grille: wraps the front and sides and stops 59 mm either side of the back's centre line. */
    const turn = (47 * Math.PI) / 180;
    skin(
      sheet(
        span(SEAM, 114.9, 8).map((y) =>
          span(-turn, Math.PI + turn, 120).map((t) => {
            const c = Math.cos(t);
            return [80 * (O.f * Math.sign(c) + (1 - O.f) * pow(c, O.n)), y, 63.5 * pow(Math.sin(t), O.n)];
          }),
        ),
      ),
      [1, 1],
    );
    /* Smooth top band, flat top, rubber base. */
    column([
      [80, 63.5, 114.9],
      [80, 63.5, 119],
      [79.5, 63, 120.1],
      [78.5, 62, TOP],
    ]);
    column(span(1, 0.001, 8).map((t) => [78.5 * t, 62 * t, TOP]));
    column(
      span(SEAM, -TOP, 16).map((y) => {
        const i = 13 * Math.pow((SEAM - y) / (SEAM + TOP), 2.8);
        return [80 - i, 63.5 - i, y];
      }),
    );
    column(span(1, 0.001, 6).map((t) => [67 * t, 50.5 * t, -TOP]));
    [
      [79.5, 63, 120.1],
      [80, 63.5, SEAM],
      [67, 50.5, -TOP],
    ].forEach((r) => outline(r, O, true));

    /* Handle: an oval opening in the smooth back panel; its floor slopes, deepest at the top where the fingers go. */
    const HX = 46.3,
      HY = 31.3,
      HN = 2.2,
      half = (x) => 16 + 46 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / HX, HN)), 1 / HN),
      floor = (y) => 0.272 * y - 45.6;
    const back = (xs, lo, hi) => skin(sheet(span(0, 1, 8).map((r) => xs.map((x) => [x, mix(lo(x), hi(x), r), -surf(x)]))));
    const mid = span(-Math.PI / 2, Math.PI / 2, 48).map((a) => HX * Math.sin(a));
    back(
      mid,
      (x) => HY + half(x),
      () => 114.9,
    );
    back(
      mid,
      () => SEAM,
      (x) => HY - half(x),
    );
    [1, -1].forEach((s) =>
      back(
        span(HX * s, 59 * s, 5),
        () => SEAM,
        () => 114.9,
      ),
    );
    const rim = (n) =>
      Array.from({ length: n }, (_, j) => {
        const t = (j / 144) * 2 * Math.PI,
          s = Math.sin(t);
        return [HX * pow(Math.cos(t), HN), 16 * Math.sign(Math.abs(s) < 1e-6 ? 0 : s) + 46 * pow(s, HN)];
      });
    skin(
      sheet([
        ...span(0, 1, 10).map((q) =>
          rim(145).map(([x, y]) => {
            const k = 1 - 0.13 * q * q * q,
              Y = HY + y * k;
            return [x * k, Y, mix(-surf(x), floor(Y), Math.sin((q * Math.PI) / 2))];
          }),
        ),
        ...span(1, 0, 8).map((r) =>
          rim(145).map(([x, y]) => {
            const Y = HY + y * 0.87 * r;
            return [x * 0.87 * r, Y, floor(Y)];
          }),
        ),
      ]),
    );
    outline([1, 1, 0]).geometry.attributes.position.copyArray(rim(144).flatMap(([x, y]) => [x, HY + y, -surf(x) - 0.2]));

    /* Volume groove on top; power, Bluetooth and mic buttons in the handle; charging contacts; foot. */
    pill(85, 0.8, 10, 0, TOP, 25.8);
    pill(118, 1, 13.7, 0, -TOP, 0);
    const tilt = -Math.PI / 2 + Math.atan(0.272);
    detail(new T.CylinderGeometry(7.1, 7.1, 2, 36).rotateX(tilt).translate(0, 27.9, floor(27.9)));
    [
      [7.5, 3.7],
      [-9.8, 6],
    ].forEach(([y, d]) => {
      pill(9.4, 2, d, 0, y, floor(y)).rotation.x = tilt;
    });
    [-5.6, 5.6].forEach((x) => detail(new T.BoxGeometry(6, 8, 2).translate(x, -111, -55.6)));

    /* Tweeter, built from the exploded view: a dome in a cup behind a curved plate with a small shaped opening.
       Local x runs toward the middle of the cabinet; s flips y, which the engine turns over on the right side. */
    const plate = [
      [-25.7, 18],
      [-22.9, 21.6],
      [11, 21.6],
      [18.6, 17.6],
      [23, 11.5],
      [25.2, 5.6],
      [25.7, 1.6],
      [25.7, -18],
      [22.9, -21.6],
      [-11, -21.6],
      [-18.6, -17.6],
      [-23, -11.5],
      [-25.2, -5.6],
      [-25.7, -1.6],
    ];
    const reach = (a) => {
      const c = Math.cos(a),
        s = Math.sin(a);
      for (let i = 0; i < plate.length; i++) {
        const [x, y] = plate[i],
          [X, Y] = plate[(i + 1) % plate.length],
          u = X - x,
          v = Y - y,
          k = c * v - s * u,
          r = (x * v - y * u) / k,
          m = (x * s - y * c) / k;
        if (r > 0 && m >= -1e-6 && m <= 1 + 1e-6) return r;
      }
      return 20;
    };
    const oval = (a, x, y) => 1 / Math.hypot(Math.cos(a) / x, Math.sin(a) / y),
      slot = (a) => Math.max(oval(a, 5.7, 12), oval(a, 7.7, 3.8));
    const tweeter =
      (s) =>
      ({ add, cyl, cap, main, dark }) => {
        const ring = (t, z) =>
          span(0, 2 * Math.PI, 160).map((a) => {
            const r = mix(slot(a), reach(a), t),
              x = r * Math.cos(a);
            return [x, s * r * Math.sin(a), z - (x * x) / 124];
          });
        add(sheet([ring(0, -4), ...span(0, 1, 8).map((t) => ring(t, 0)), ring(1, -4)]), main);
        [
          [-20.4, 16.8],
          [20.8, -16.7],
        ].forEach(([x, y]) => add(cyl(3.6, 3.6, 0.8), dark, -3.1).position.set(x, s * y, -3.2));
        add(cap(9.5, 4), dark, -7.5);
        add(new T.TorusGeometry(11.5, 1.8, 12, 48), dark, -8);
        add(cyl(16.5, 16.5, 7), dark, -12);
        add(cyl(12.7, 12.7, 10), dark, -20);
      };
    const tw = (s, n, t) => ({
      r: 'side',
      n,
      s: t,
      p: V(-59.5 * s, 79, 41.9),
      d: dir(-45 * s, 0),
      lead: 8,
      len: 112,
      m: [11, 15],
      make: tweeter(s),
    });
    return [
      tw(1, 'Left tweeter', '~45° left'),
      tw(-1, 'Right tweeter', '~45° right'),
      {
        r: 'woof',
        kind: 'cone',
        n: 'Mid-woofer',
        s: 'straight ahead',
        p: V(0, 8, 45),
        d: dir(0, 0),
        lead: 25,
        len: 112,
        m: [44, 44],
        R: 47.7,
        depth: 52,
      },
    ];
  },
});
