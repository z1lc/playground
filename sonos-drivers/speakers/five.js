/* Sonos Five lying flat: 364 wide, 203 tall, 154 deep. Built square to its own axes, then leaned back LEAN degrees as it stands on a table. */
addSpeaker('five', {
  target: [0, -8, 40],
  fit: { up: 250, side: 345, phone: 350 },
  floor: { y: -99.5, r: 345 },
  size: 1.25,
  home: [12, 38],
  view: { front: [32, 14], side: [0, 62], woof: [0, 80] },
  slow: ['woof'],
  build({ T, V, dir, span, skin, outline, pill, detail, guide, shell }) {
    const LEAN = (4.6 * Math.PI) / 180,
      CURVE = 1760,
      X = V(1, 0, 0),
      lean = (v) => v.applyAxisAngle(X, -LEAN);
    shell.rotation.x = -LEAN;
    /* Rounded rectangle [halfWidth, halfHeight, cornerRadius], starting bottom centre. */
    const ring = ([a, b, r]) => {
      const p = [],
        arc = (x, y, t) =>
          span(0, 1, 10).forEach((k) => p.push([x + r * Math.cos(t + (k * Math.PI) / 2), y + r * Math.sin(t + (k * Math.PI) / 2)])),
        line = (x0, y0, x1, y1, n) =>
          span(0, 1, n)
            .slice(1, -1)
            .forEach((k) => p.push([x0 + (x1 - x0) * k, y0 + (y1 - y0) * k]));
      p.push([0, -b]);
      line(0, -b, a - r, -b, 16);
      arc(a - r, r - b, -Math.PI / 2);
      line(a, r - b, a, b - r, 12);
      arc(a - r, b - r, 0);
      line(a - r, b, r - a, b, 32);
      arc(r - a, b - r, Math.PI / 2);
      line(-a, b - r, -a, r - b, 12);
      arc(r - a, r - b, Math.PI);
      line(r - a, -b, 0, -b, 16);
      p.push([0, -b]);
      return p;
    };
    /* Skin through sections {s:[a,b,r], z, w, k}: w = how much of the front curve it follows, k = shrink toward the middle. */
    const pts = ({ s, z, w = 1, k = 1 }) => ring(s).map(([x, y]) => [x * k, y * k, z - (w * (x * k) ** 2) / CURVE]);
    const sheet = (list) => {
      const R = list.map(pts),
        n = R[0].length,
        p = [],
        uv = [],
        ix = [];
      R.forEach((q, i) =>
        q.forEach((c, j) => {
          p.push(...c);
          uv.push(j / (n - 1), i / (R.length - 1));
          if (i && j < n - 1) {
            const a = (i - 1) * n + j,
              b = i * n + j;
            ix.push(a, b, a + 1, a + 1, b, b + 1);
          }
        }),
      );
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(ix);
      g.computeVertexNormals();
      const N = g.attributes.normal,
        f = V(0, 0, 0),
        l = V(0, 0, 0);
      R.forEach((_, i) => {
        const a = i * n,
          b = a + n - 1;
        f.fromBufferAttribute(N, a).add(l.fromBufferAttribute(N, b)).normalize();
        N.setXYZ(a, f.x, f.y, f.z);
        N.setXYZ(b, f.x, f.y, f.z);
      });
      return g;
    };
    const edge = (c) => {
      const o = outline([9, 9, 0], {});
      o.geometry = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pts(c).slice(1).flat(), 3));
    };
    const F = [182, 101.5, 32],
      B = [165.5, 90, 27],
      G = [178.5, 98, 28.5],
      mix = (t) => F.map((v, i) => v + (B[i] - v) * t);
    skin(
      sheet([
        { s: G, z: 76.6 },
        { s: [180.6, 100.1, 30.6], z: 77 },
        { s: F, z: 75.4 },
        ...span(0, 1, 14)
          .slice(1)
          .map((t) => ({ s: mix(t), z: 75.4 - 145.9 * t, w: 1 - t })),
        { s: [162.5, 87, 24], z: -73, w: 0 },
      ]),
    );
    skin(sheet(span(1, 0.001, 16).map((k) => ({ s: G, z: 76.6, k }))), 'xy');
    skin(sheet(span(1, 0.001, 8).map((k) => ({ s: [162.5, 87, 24], z: -73 - 4 * (1 - k * k), w: 0, k }))));
    edge({ s: F, z: 75.4 });
    edge({ s: G, z: 76.6 });
    edge({ s: B, z: -70.5, w: 0 });
    /* Feet on the underside and both ends, touch controls on top. */
    const foot = (x, y, z, up) => {
      const g = new T.CylinderGeometry(3.2, 3.6, 5, 20);
      if (!up) g.rotateZ(Math.PI / 2);
      detail(g.translate(x, y, z));
    };
    [-96, 96].forEach((x) => foot(x, -99, 56 - (x * x) / CURVE, 1));
    pill(16, 5, 4, 0, -89.5, -67);
    [-1, 1].forEach((s) => {
      [-70, 70].forEach((y) => foot(s * 178.5, y, 49 - 8, 0));
      pill(16, 4, 4, s * 166, 0, -65).rotation.z = Math.PI / 2;
    });
    [
      [-38, 7],
      [0, 7],
      [38, 7],
    ].forEach(([x, w]) => pill(w, 1, 4, x, 101, 67 - (x * x) / CURVE));
    pill(9, 1, 1.6, 0, 100.4, 58);
    /* The inner front panel follows the same curve as the grille. Strips between the driver openings. */
    const face = (x) => 56 - (x * x) / CURVE,
      TY = 62.5,
      WY = -31.5,
      MX = 103,
      MA = 46.5,
      MB = 23,
      P = 2.6;
    const holes = [
      [0, WY, 54, 54, 2],
      [-113, WY, 54, 54, 2],
      [113, WY, 54, 54, 2],
      [0, TY, 21, 21, 2],
      [-MX, TY, MA, MB, P],
      [MX, TY, MA, MB, P],
    ];
    const at = ([, y, a, b, n], d) => b * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(d) / a), n)), 1 / n),
      top = (x) => 92 - Math.max(0, 24 - Math.sqrt(Math.max(0, 24 * 24 - Math.max(0, Math.abs(x) - 148) ** 2)));
    const cuts = [...new Set([...span(-172, 172, 172), ...holes.flatMap((h) => [h[0] - h[2], h[0] + h[2]])])].sort((a, b) => a - b),
      v = [];
    cuts.slice(1).forEach((x1, i) => {
      const x0 = cuts[i],
        m = (x0 + x1) / 2,
        H = holes.filter((h) => Math.abs(m - h[0]) < h[2]).sort((a, b) => a[1] - b[1]),
        lv = (x) => [-top(x), ...H.flatMap((h) => [h[1] - at(h, x - h[0]), h[1] + at(h, x - h[0])]), top(x)],
        a = lv(x0),
        b = lv(x1);
      for (let j = 0; j < a.length; j += 2)
        v.push(
          x0,
          a[j],
          face(x0),
          x1,
          b[j],
          face(x1),
          x1,
          b[j + 1],
          face(x1),
          x0,
          a[j],
          face(x0),
          x1,
          b[j + 1],
          face(x1),
          x0,
          a[j + 1],
          face(x0),
        );
    });
    const panel = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(v, 3));
    panel.computeVertexNormals();
    guide(panel).rotation.x = -LEAN;
    /* Side tweeter: dome at the throat of a horn that starts SIDE degrees off the front and opens flush with the panel. */
    const SIDE = 60,
      rot = new T.Matrix4().makeRotationX(-LEAN);
    const horn =
      (s) =>
      ({ add, cyl, cap, main, dark, body }) => {
        const n = dir(s * SIDE, 0),
          u = dir(s * (SIDE + 90), 0),
          c = V(s * 60, TY, 37),
          N = 72,
          M = 18,
          p = [],
          ix = [],
          e = (q) => Math.sign(q) * Math.pow(Math.abs(q), 2 / P);
        for (let i = 0; i <= M; i++)
          for (let j = 0; j <= N; j++) {
            const t = i / M,
              a = (j / N) * 2 * Math.PI,
              co = Math.cos(a),
              si = Math.sin(a),
              A = c
                .clone()
                .addScaledVector(u, 12 * co)
                .add(V(0, 12 * si, 0)),
              x = s * (MX + MA * e(co)),
              E = V(x, TY + MB * e(si), face(x)),
              K = A.clone().addScaledVector(n, 0.45 * A.distanceTo(E));
            p.push(
              ...A.multiplyScalar((1 - t) ** 2)
                .addScaledVector(K, 2 * t * (1 - t))
                .addScaledVector(E, t * t)
                .toArray(),
            );
            if (i && j < N) {
              const q = (i - 1) * (N + 1) + j,
                r = i * (N + 1) + j;
              ix.push(q, q + 1, r, q + 1, r + 1, r);
            }
          }
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
        g.setIndex(ix);
        body.parent.updateMatrixWorld();
        g.applyMatrix4(rot).applyMatrix4(body.parent.matrixWorld.clone().invert());
        g.computeVertexNormals();
        add(g, main);
        add(cap(10, 6), dark);
        add(cyl(14.5, 14.5, 4), dark, -3);
        add(cyl(16, 16, 5), dark, -8);
        add(cyl(13, 13, 8), dark, -14);
      };
    const at3 = (x, y, z) => lean(V(x, y, z)),
      aim = (a) => lean(dir(a, 0)),
      WOOF = 7;
    const side = (s, n, t) => ({
      r: 'side',
      n,
      s: t,
      p: at3(s * 60, TY, 37),
      d: aim(s * SIDE),
      across: aim(s * (SIDE + 90)),
      lead: 76,
      len: 135,
      m: [27, 23],
      make: horn(s),
    });
    const woof = (x, a, n, t) => ({
      r: 'woof',
      kind: 'cone',
      R: 48.6,
      depth: 70,
      n,
      s: t,
      p: at3(x, WY, face(x) + 1),
      d: aim(a),
      lead: 27,
      len: 135,
      m: [46, 46],
    });
    return [
      {
        r: 'front',
        n: 'Centre tweeter',
        s: 'straight ahead',
        p: at3(0, TY, 56),
        d: aim(0),
        lead: 27,
        len: 135,
        R: 11.5,
        horn: 8,
        m: [21, 21],
      },
      side(-1, 'Left tweeter', '~60° left'),
      side(1, 'Right tweeter', '~60° right'),
      woof(-113, -WOOF, 'Left woofer', '~7° left'),
      woof(0, 0, 'Centre woofer', 'straight ahead'),
      woof(113, WOOF, 'Right woofer', '~7° right'),
    ];
  },
});
