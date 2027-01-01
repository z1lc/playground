/* Sonos Era 100: 120 wide, 182.5 tall, 130.5 deep. Seen from above it is two half circles of radius 60 with 10.5 of straight side between them. */
addSpeaker('era-100', {
  target: [0, -20, 24],
  fit: { up: 165, side: 222, phone: 215 },
  floor: { y: -93, r: 215 },
  view: { side: [0, 62], woof: [62, 14] },
  slow: ['woof'],
  size: 0.85,
  build({ T, V, dir, span, loft, skin, outline, pill, detail, guide, shell }) {
    const R = 60,
      S = 5.25,
      TOP = 91.25,
      LOW = -80.7,
      TW = { y: 58, az: 50 };
    /* Rings are drawn with depth first, then turned so depth = z, width = x and the stack runs up y. */
    const turn = new T.Matrix4().set(0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1),
      col = (rings, o) => loft(rings, o).applyMatrix4(turn);
    const ring = (y, k = 1, r = R, s = S) => [(r + s) * k, r * k, y, 0, s / (r + s)],
      wall = (...ys) => col(ys.map((y) => ring(y)));
    /* Keep only part of the way round: the grille wraps the front and sides, the back is a smooth strip 64 wide. */
    const part = (g, keep) => {
        const a = g.index.array,
          ix = [];
        for (let i = 0; i < a.length; i += 3) if (keep(Math.floor(i / 6) % 144)) ix.push(a[i], a[i + 1], a[i + 2]);
        g.setIndex(ix);
        return g;
      },
      strip = (j) => j >= 95 && j < 121;
    skin(
      part(wall(-76.1, 86.1), (j) => !strip(j)),
      [124, 51],
    );
    skin(part(wall(-76.1, 86.1), strip));
    skin(wall(86.1, TOP - 0.6));
    skin(col([ring(TOP - 0.6), ring(TOP, 0.99), ring(TOP, 0.5), ring(TOP, 0.001)]));
    skin(wall(LOW, -76.1));
    const foot = ring(-TOP, 1, 49.8, 0);
    skin(col([ring(LOW), foot]));
    skin(col([foot, ring(-TOP, 0.001, 49.8, 0)]));
    const line = (r) => {
      const o = outline(r);
      o.geometry.applyMatrix4(turn);
      return o;
    };
    line(ring(TOP));
    line(ring(LOW));
    const ink = line(foot).material,
      bx = 32.2,
      bz = -S - Math.sqrt(R * R - bx * bx);
    shell.add(new T.LineSegments(new T.BufferGeometry().setFromPoints([-bx, bx].flatMap((x) => [V(x, LOW, bz), V(x, 88, bz)])), ink));
    /* Top: volume groove and touch points. Back: Bluetooth button, mic switch, USB-C, cable notch. */
    pill(85, 0.6, 10, 0, TOP + 0.1, 0);
    [-27.7, 0, 27.7].forEach((x) => detail(new T.CylinderGeometry(1.5, 1.5, 0.6, 20)).position.set(x, TOP + 0.1, 42.5));
    const up = new T.Matrix4().makeBasis(V(0, 1, 0), V(0, 0, 1), V(1, 0, 0));
    [
      [10.5, 75],
      [9, -47.4],
      [8.6, -65],
    ].forEach(([h, y]) => pill(h, 1.2, 3, 0, y, -R - S).quaternion.setFromRotationMatrix(up));
    const notch = detail(new T.BoxGeometry(10.5, 14, 0.8));
    notch.rotation.x = -0.972;
    notch.position.set(0, -87, -56);
    /* Waveguide cover over each tweeter: a curved plate with a four-part opening and a scatter of small holes. */
    const cover = (s) => {
      const c = document.createElement('canvas');
      c.width = c.height = 512;
      const x = c.getContext('2d');
      x.fillRect(0, 0, 512, 512);
      x.translate(256, 256);
      x.scale(s * 10.6, -10.6);
      x.fillStyle = x.strokeStyle = '#fff';
      x.beginPath();
      [
        [-24, 19.5],
        [24, 19.5],
        [24, -24],
        [-24, -13],
      ].forEach((q) => x.lineTo(...q));
      x.fill();
      x.fillStyle = '#000';
      const hole = (u, v, a, b) => {
        x.beginPath();
        x.ellipse(u, v, a, b, 0, 0, 7);
        x.fill();
      };
      hole(0, 0, 6.8, 11.6);
      [
        [0, 16.6],
        [7.4, 12.7],
        [16, 9.5],
        [10.4, 6],
        [12.7, 0],
        [18.5, 0],
        [10.4, -6],
        [16, -9],
        [7.4, -12.6],
        [0, -16.5],
      ].forEach(([u, v]) => {
        hole(u, v, 1.35, 1.35);
        hole(-u, v, 1.35, 1.35);
      });
      x.lineWidth = 1.4;
      x.beginPath();
      x.moveTo(-7, -8);
      x.lineTo(7, 8);
      x.moveTo(-7, 8);
      x.lineTo(7, -8);
      x.stroke();
      const g = new T.PlaneGeometry(48.3, 48.3, 32, 1),
        p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const a = (s * TW.az * Math.PI) / 180 + p.getX(i) / 57.5;
        p.setXYZ(i, 57.5 * Math.sin(a), TW.y + p.getY(i), S + 57.5 * Math.cos(a));
      }
      g.computeVertexNormals();
      const m = guide(g),
        base = m.material;
      m.material = base.clone();
      m.material.alphaMap = new T.CanvasTexture(c);
      m.material.alphaTest = 0.3;
      m.material.opacity = 0.75;
      m.onBeforeRender = () => m.material.color.copy(base.color);
    };
    cover(-1);
    cover(1);
    const tw = (s) => ({
      r: 'side',
      p: dir(s * TW.az, 0)
        .multiplyScalar(51)
        .add(V(0, TW.y, S)),
      d: dir(s * TW.az, 0),
      lead: 13,
      len: 110,
      m: [17, 17],
    });
    /* Oval cone, 90.8 wide and 111.9 tall, on a round magnet. */
    const make = ({ T, add, cyl, cap, lathe, loft, main, dark }) => {
      const oval = (g, m, z = 0) => add(g, m, z).scale.set(45.4, 55.95, 1);
      oval(new T.RingGeometry(0.84, 1, 64), dark, -2);
      oval(
        lathe([
          [0.9, -2],
          [0.87, 1.5],
          [0.82, 3],
          [0.77, 1.5],
          [0.74, -1],
        ]),
        dark,
      );
      oval(
        lathe([
          [0.74, -1],
          [0.55, -6],
          [0.4, -10],
          [0.3, -13],
        ]),
        main,
      );
      add(cap(15, 6), main, -12);
      add(
        loft([
          [45.4, 55.95, -2],
          [43, 52, -10],
          [36, 38, -30],
        ]),
        dark,
      );
      add(cyl(40, 40, 26), dark, -44);
    };
    return [
      { ...tw(-1), n: 'Left tweeter', s: '50° left, level' },
      { ...tw(1), n: 'Right tweeter', s: '50° right, level' },
      { r: 'woof', n: 'Mid-woofer', s: 'straight ahead', p: V(0, -12.5, 36), d: dir(0, 0), lead: 34, len: 110, m: [30, 42], make },
    ];
  },
});
