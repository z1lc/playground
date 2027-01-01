/* Sonos Arc Ultra: 1178 wide, 75 tall (78.6 with its feet), 110.6 deep.
   Lofts are stacked along z, so turn() lays them along x and moves them to the grille tube's centre line. */
addSpeaker('arc-ultra', {
  target: [0, 10, 30],
  fit: { up: 400, side: 740, phone: 720 },
  floor: { y: -44, r: 760 },
  home: [38, 27],
  size: 1.7,
  view: { front: [24, 20], side: [38, 50], up: [32, 10], mid: [24, 20], woof: [34, 26] },
  slow: ['woof'],
  build({ T, V, dir, span, halfAt, loft, skin, outline, pill, detail, guide }) {
    const O = { f: 0.2, n: 2.2 },
      A = 49.7,
      B = 37.25,
      Z = 4.6,
      END = 586,
      turn = (g) => g.rotateY(Math.PI / 2).translate(0, 0, Z);
    /* Grille tube, rounded rims, perforated ends */
    const tube = loft(
        span(-END, END, 24).map((x) => [A, B, x]),
        O,
      ),
      q = tube.attributes.position,
      uv = tube.attributes.uv,
      N = q.count / 25;
    /* Space the dots by distance around the tube, as the flat top and bottom are one long step of the loft */
    for (let i = 0; i < 25; i++) {
      const at = [0];
      for (let j = 1; j < N; j++) {
        const k = i * N + j;
        at.push(at[j - 1] + Math.hypot(q.getX(k) - q.getX(k - 1), q.getY(k) - q.getY(k - 1)));
      }
      at.forEach((v, j) => uv.setX(i * N + j, v / at[N - 1]));
    }
    skin(turn(tube), [75, 308]);
    [-1, 1].forEach((s) => {
      skin(
        turn(
          loft(
            span(0, Math.PI / 2, 6).map((t) => [A - 3 + 3 * Math.cos(t), B - 3 + 3 * Math.cos(t), s * (END + 3 * Math.sin(t))]),
            O,
          ),
        ),
      );
      turn(
        skin(
          loft(
            span(0.001, 1, 4).map((t) => [(A - 3) * t, (B - 3) * t, s * (END + 3)]),
            O,
          ),
          'xy',
        ).geometry,
      );
      const l = outline([A, B, s * END], O);
      l.rotation.y = Math.PI / 2;
      l.position.z = Z;
    });
    /* Ledge and back panel: 762 wide, hugging the back and underside of the tube */
    const hug = span(0.767, 1.529, 30).map((t) => {
      const c = Math.cos(t * Math.PI),
        s = Math.sin(t * Math.PI);
      return [Z + Math.sign(c) * A * (O.f + (1 - O.f) * Math.pow(Math.abs(c), 2 / O.n)), Math.sign(s) * B * Math.pow(Math.abs(s), 2 / O.n)];
    });
    const prof = (b) => [[b, 27], [-35.7, 27], ...hug, [19, -39.4], [b, -40]];
    const back = (x) => {
      const q = Math.max(0, Math.abs(x) - 371);
      return -55.3 + 10 - Math.sqrt(Math.max(0, 100 - q * q));
    };
    const xs = [...span(-381, -371, 8), ...span(371, 381, 8)],
      P = [],
      m = prof(0).length;
    xs.slice(1).forEach((x1, i) => {
      const x0 = xs[i],
        a = prof(back(x0)),
        b = prof(back(x1));
      for (let j = 0; j < m; j++) {
        const k = (j + 1) % m,
          v = (x, q) => [x, q[1], q[0]];
        P.push(...v(x0, a[j]), ...v(x1, b[j]), ...v(x0, a[k]), ...v(x1, b[j]), ...v(x1, b[k]), ...v(x0, a[k]));
      }
    });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.computeVertexNormals();
    skin(g);
    [-381, 381].forEach((x) =>
      skin(new T.ShapeGeometry(new T.Shape(prof(back(x)).map((q) => new T.Vector2(-q[0], q[1])))).rotateY(Math.PI / 2).translate(x, 0, 0)),
    );
    /* Volume groove, status light, cable recess, vents, feet */
    pill(88, 1, 13, 330, 27.1, -45.5);
    pill(8, 0.8, 2, 0, 32.3, 37).rotation.x = 0.75;
    const r = new T.Shape();
    r.moveTo(-86, -39);
    r.lineTo(-86, 5);
    r.quadraticCurveTo(-86, 12.7, -78, 12.7);
    r.lineTo(78, 12.7);
    r.quadraticCurveTo(86, 12.7, 86, 5);
    r.lineTo(86, -39);
    detail(new T.ShapeGeometry(r).rotateY(Math.PI).translate(0, 0, -55.8));
    [-233, 233].forEach((x) => {
      pill(232, 1, 4.5, x, 12.7, -55.3).rotation.x = Math.PI / 2;
    });
    [-371, 371].forEach((x) => {
      pill(66, 1.8, 10, x, -40.6, -18).rotation.y = Math.PI / 2;
    });
    /* Ribbed waveguide around each front tweeter; the nearest midrange drivers play through the ribs */
    const face = (y) => Z + halfAt(y, A, B, O.f, O.n) - 4,
      R = [];
    [-506, 0, 506].forEach((x) =>
      span(0, 15, 15).forEach((i) => {
        const a = ((i + 0.5) * Math.PI) / 8,
          c = Math.cos(a),
          s = Math.sin(a),
          e = [62 * c, 24 * s],
          b = [12 * c, 15 * s],
          h = Math.hypot(e[0] - b[0], e[1] - b[1]),
          n = [(-(e[1] - b[1]) / h) * 1.2, ((e[0] - b[0]) / h) * 1.2];
        const v = (p, k, z) => [x + p[0] + k * n[0], p[1] + k * n[1], z],
          q = [v(b, 1, 45), v(b, -1, 45), v(e, -1, face(e[1])), v(e, 1, face(e[1]))];
        R.push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]);
      }),
    );
    const rib = new T.BufferGeometry();
    rib.setAttribute('position', new T.Float32BufferAttribute(R, 3));
    rib.computeVertexNormals();
    guide(rib);

    /* Sound Motion woofer: a flat box, 242 x 44 x 70, open at the front, with one cone on top and one underneath */
    const woofer = function ({ T, add, main, dark }) {
      const steel = new T.MeshStandardMaterial({ color: 0xb4b8bd, roughness: 0.4, metalness: 0.3, side: T.DoubleSide });
      this.mats.push(steel);
      const track = (S, w, d) => {
        const q = (w - d) / 2,
          e = d / 2;
        S.moveTo(-q, -e);
        S.lineTo(q, -e);
        S.absarc(q, 0, e, -Math.PI / 2, Math.PI / 2);
        S.lineTo(-q, e);
        S.absarc(-q, 0, e, Math.PI / 2, Math.PI * 1.5);
        return S;
      };
      const flat = (S, h, y) =>
        new T.ExtrudeGeometry(S, { depth: h, bevelEnabled: false, curveSegments: 24 }).rotateX(-Math.PI / 2).translate(0, y, -35);
      const box = (w, h, d, x, y, z) => new T.BoxGeometry(w, h, d).translate(x, y, z);
      [1, -1].forEach((s) => {
        const top = new T.Shape();
        top.moveTo(-121, -35);
        top.lineTo(121, -35);
        top.lineTo(121, 35);
        top.lineTo(-121, 35);
        top.holes.push(track(new T.Path(), 146, 58));
        add(flat(top, 3, s > 0 ? 19 : -22), dark);
        add(flat(track(new T.Shape(), 140, 52), 1.5, s * 19 - 0.75), dark);
        add(flat(track(new T.Shape(), 122, 38), 3, s > 0 ? 19.5 : -22.5), main);
        add(new T.ConeGeometry(8, 8, 28).rotateX(s > 0 ? 0 : Math.PI).translate(0, s * 31.5, -35), steel);
        add(new T.CylinderGeometry(3, 3, 6, 20).translate(0, s * 25, -35), steel);
        [-98, 98].forEach((x) =>
          add(
            flat(track(new T.Shape(), 56, 20), 1.5, s > 0 ? 22 : -23.5)
              .translate(0, 0, 35)
              .rotateY(Math.PI / 2)
              .translate(x, 0, -35),
            steel,
          ),
        );
      });
      [-119.5, 119.5].forEach((x) => add(box(3, 38, 70, x, 0, -35), dark));
      add(box(242, 38, 3, 0, 0, -68.5), dark);
      [-62, 62].forEach((x) => add(box(4, 38, 3, x, 0, -1.5), dark));
      [-98, 98].forEach((x) =>
        [-17, -53].forEach((z) => {
          add(new T.CylinderGeometry(7, 7, 36, 24).translate(x, 0, z), steel);
          add(new T.CylinderGeometry(9.5, 9.5, 9, 24).translate(x, 0, z), main);
        }),
      );
    };

    /* One label per role, as fourteen would collide. */
    const list = [],
      add = (r, x, o) => list.push({ r, ...o, ...(x || {}) });
    const front = (x, o) => add('front', o, { p: V(x, 0, 46), d: V(0, 0, 1), R: 6, horn: 9, lead: 14, len: 185, m: [11, 15] });
    const mid = (x, o) =>
      add('mid', o, { kind: 'cone', p: V(x, 0, 33), d: V(0, 0, 1), R: 20.3, depth: 24, lead: 26, len: 125, m: [18, 18], size: 1.25 });
    front(-506);
    front(0, { n: 'Front tweeters (3)', s: 'straight ahead' });
    front(506);
    mid(-463);
    mid(-394);
    mid(-44);
    mid(44);
    mid(394, { n: 'Midrange (6)', s: 'straight ahead' });
    mid(463);
    [-1, 1].forEach((s) => {
      add('side', null, { p: V(s * 583, 0, 5), d: dir(s * 80, 0), R: 6, horn: 21, lead: 10, len: 130, m: [19, 19] });
      add('up', s > 0 && { n: 'Up tweeters (2)', s: 'straight up' }, {
        p: V(s * 432, 30, 11),
        d: V(0, 1, 0),
        R: 6,
        horn: 20,
        lead: 10,
        len: 150,
        m: [21, 21],
      });
    });
    Object.assign(
      list.find((o) => o.r === 'side' && o.p.x > 0),
      { n: 'Side tweeters (2)', s: 'out, ~10° forward' },
    );
    add('woof', null, {
      n: 'Woofer',
      s: 'likely out the front',
      p: V(221, 0, 46),
      d: V(0, 0, 1),
      lead: 14,
      len: 185,
      m: [88, 14],
      make: woofer,
    });
    return list;
  },
});
