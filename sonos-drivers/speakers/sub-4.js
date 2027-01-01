/* Sonos Sub 4: 402 wide, 389 tall with its feet, 158 deep. A box with a slot straight through the middle;
   the two woofers face each other across the slot, and a bent port opens into it from above and below. */
addSpeaker('sub-4', {
  target: [0, 0, 20],
  fit: { up: 268, side: 345, phone: 320 },
  floor: { y: -199.5, r: 350 },
  home: [24, 17],
  view: { woof: [14, 24], exit: [62, 14] },
  slow: ['woof', 'exit'],
  build({ T, V, span, loft, skin, outline, pill, guide }) {
    const [W, H, D, CORNER, EDGE] = [201, 190.5, 79, 48, 7]; // half-sizes of the box, then its corner and edge radius
    const SLOT = [33, 106, 1];
    const FRAME = D - 1.5; // the frame round the slot sits just below the face
    const BEZEL = [52, 125, 20];
    const right = Math.PI / 2;

    // Rounded rectangle from half-sizes and corner radius, as [x, y] points
    const rounded = ([w, h, r]) =>
      [
        [1, -1, -1],
        [1, 1, 0],
        [-1, 1, 1],
        [-1, -1, 2],
      ].flatMap(([sx, sy, turn]) =>
        span(0, 1, 12).map((t) => [sx * (w - r) + r * Math.cos((turn + t) * right), sy * (h - r) + r * Math.sin((turn + t) * right)]),
      );
    const shape = (points, hole) => {
      const s = new T.Shape(points.map((q) => new T.Vector2(...q)));
      if (hole) s.holes.push(new T.Path(hole.map((q) => new T.Vector2(...q))));
      return s;
    };
    // Surface through closed rings of [x, y, z] points
    const sheet = (rings) => {
      const n = rings[0].length;
      const index = [];
      rings.slice(1).forEach((_, i) => {
        for (let j = 0; j < n; j++) {
          const [a, b] = [i * n + j, i * n + ((j + 1) % n)];
          index.push(a, b, a + n, b, b + n, a + n);
        }
      });
      const geometry = new T.BufferGeometry();
      geometry.setAttribute('position', new T.Float32BufferAttribute(rings.flat(2), 3));
      geometry.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(rings.length * n * 2), 2));
      geometry.setIndex(index);
      geometry.computeVertexNormals();
      return geometry;
    };
    const line = (points, z) => {
      const loop = outline([9, 9, 0]);
      loop.geometry = new T.BufferGeometry().setFromPoints(points.map(([x, y]) => V(x, y, z)));
    };
    // Racetrack outline: half-length along y, half-width along x
    const racetrack = (length, width) =>
      span(0, 1, 48)
        .slice(1)
        .map((t) => {
          const a = t * 2 * Math.PI;
          return [width * Math.cos(a), width * Math.sin(a) + Math.sign(Math.sin(a) + 1e-9) * (length - width)];
        });

    /* Box: sides with softened edges, front and back with a raised frame round the slot */
    const ring = (inset, z) => rounded([W - inset, H - inset, CORNER - inset]).map(([x, y]) => [x, y, z]);
    const soft = span(0, right, 5).map((t) => [EDGE * (1 - Math.sin(t)), D - EDGE * (1 - Math.cos(t))]);
    skin(sheet([...soft.map(([inset, z]) => ring(inset, -z)), ...soft.reverse().map(([inset, z]) => ring(inset, z))]));
    [-1, 1].forEach((side) => {
      const face = rounded([W - EDGE, H - EDGE, CORNER - EDGE]);
      skin(new T.ShapeGeometry(shape(face, rounded(BEZEL)))).position.z = side * D;
      skin(new T.ShapeGeometry(shape(rounded(BEZEL), rounded(SLOT)))).position.z = side * FRAME;
      line(rounded([W, H, CORNER]), side * (D - EDGE));
      skin(sheet([D, FRAME].map((z) => rounded(BEZEL).map(([x, y]) => [x, y, side * z]))));
      line(rounded(BEZEL), side * (D + 0.5));
      line(rounded(SLOT), side * (FRAME + 0.5));
      // Slot walls: an opening for a woofer on each side, for a port above and below
      const wall = shape(
        [
          [-FRAME, -106],
          [FRAME, -106],
          [FRAME, 106],
          [-FRAME, 106],
        ],
        racetrack(100, 62),
      );
      skin(new T.ShapeGeometry(wall).rotateY(right)).position.x = side * SLOT[0];
      const cap = shape(
        [
          [-FRAME, -33],
          [FRAME, -33],
          [FRAME, 33],
          [-FRAME, 33],
        ],
        racetrack(60, 26).map(([x, y]) => [y, x]),
      );
      skin(new T.ShapeGeometry(cap).rotateZ(right).rotateX(right)).position.y = side * SLOT[1];
    });
    [-131, 131].forEach((x) => [-60, 60].forEach((z) => pill(45, 9, 26, x, -194.5, z)));
    pill(44, 1, 24, -W - 0.3, -103, 0).rotation.z = right; // pairing button

    /* Ports: up from the slot and round a bend to the left; the lower one is the same turned upside down */
    const port = (turn) =>
      guide(
        sheet(
          span(0, 1, 16).map((t) => {
            const a = t * right;
            const [x, y] = [-45 * (1 - Math.cos(a)), SLOT[1] + 33 * Math.sin(a)];
            const along = Math.hypot(45 * Math.sin(a), 33 * Math.cos(a));
            const across = [(33 * Math.cos(a)) / along, (45 * Math.sin(a)) / along];
            return racetrack(60 - 26 * t, 26 - 3 * t).map(([u, z]) => [turn * (x + u * across[0]), turn * (y + u * across[1]), z]);
          }),
        ),
      );
    port(1);
    port(-1);

    /* Woofer, 127 by 203 (5 by 8 in), long side upright: ribbed surround, shallow cone, frame, basket, round magnet */
    const oval = (steps) => loft(steps.map(([inset, z]) => [101.5 - inset, 63.5 - inset, z, 0, 38 / (101.5 - inset)])).rotateZ(right);
    const woofer = ({ add, cyl, main, dark }) => {
      add(oval(span(0, 1, 10).map((t) => [15 * t, 6 * Math.sin(Math.PI * t)])), dark);
      add(
        oval([
          [15, 0],
          [19, -3],
          [40, -2],
          [63.4, -1],
        ]),
        main,
      );
      const plate = shape(rounded([71, 112, 8]), racetrack(98, 60));
      add(new T.ExtrudeGeometry(plate, { depth: 3, bevelEnabled: false }), dark, -6);
      add(
        loft([
          [98, 60, -6, 0, 0.39],
          [74, 56, -28, 0, 0.24],
          [56, 56, -48],
        ]).rotateZ(right),
        dark,
      );
      add(cyl(62, 62, 32), dark, -64);
      add(cyl(30, 30, 3), dark, -81);
      // The arrow in the slot is mostly hidden, so a bigger one behind the magnet shows the same direction
      add(cyl(3.4, 3.4, 62), main, -143);
      add(new T.ConeGeometry(11, 27, 32).rotateX(right), main, -99);
    };
    const side = (x, n) => ({
      r: 'woof',
      n,
      s: 'faces inward',
      p: V(x, 0, 0),
      d: V(-Math.sign(x), 0, 0),
      lead: 7,
      len: 27,
      size: 0.7,
      m: [26, 52],
      labelAt: -174,
      make: woofer,
    });
    const exit = (z, n) => ({
      r: 'exit',
      n,
      s: 'bass comes out',
      p: V(0, 0, z),
      d: V(0, 0, Math.sign(z)),
      lead: 6,
      len: 120,
      size: 1.3,
      m: [27, 88],
      make() {},
    });
    return [side(-39, 'Left woofer'), side(39, 'Right woofer'), exit(D, 'Front of slot'), exit(-D, 'Back of slot')];
  },
});
