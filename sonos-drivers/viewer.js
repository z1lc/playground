/* Tabs, saved settings and the 3D viewer. The speakers themselves are in speakers/*.js.

   Units are millimetres: x = right as you face the speaker, y = up, z = toward the listener.
   addSpeaker(id, {
     target: [x, y, z]          what the camera looks at
     fit: { up, side, phone }   half-sizes that must stay in frame (phone replaces side on narrow screens)
     floor: { y, r }            height and radius of the compass disc
     home: [az, el]             opening camera angle in degrees, 35, 20 if left out
     view: { role: [az, el] }   angle that best shows each driver role
     slow: [roles]              roles whose waves pulse slowly
     size                       arrow thickness, 1 = Era 300
     build(kit) -> drivers      adds the cabinet with the kit below and returns the drivers:
       { r: role, n: label, s: direction in words, p: position, d: direction,
         lead: gap before the arrow starts, len: arrow length, m: [mouth half-sizes],
         kind: 'cone' for a woofer, R, depth, horn, size, across, make: custom shape,
         labelAt: where along d the label hangs if not at the arrow tip, negative = behind the driver }
   }) */
{
  const STORE_KEY = 'sonos-drivers';
  const ROLES = ['front', 'side', 'up', 'mid', 'woof', 'exit'];
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  const ids = Object.keys(SPEAKERS);
  const tabs = $$('[role="tab"]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- saved settings ---------- */
  // cameras: speaker -> [az, el, zoom], picked: speaker -> highlighted role
  const state = { speaker: ids[0], shell: 'glass', waves: true, spin: false, cameras: {}, picked: {} };
  try {
    Object.assign(state, JSON.parse(localStorage.getItem(STORE_KEY)));
  } catch {
    // Unreadable or blocked storage: start from the defaults.
  }
  if (state.shell !== 'solid') state.shell = 'glass'; // an early version could save a third option
  const save = () => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {
      // Private browsing can refuse; the page still works.
    }
  };
  const idFromHash = () => ids.find((id) => id === location.hash.slice(1));
  state.speaker = idFromHash() ?? (ids.includes(state.speaker) ? state.speaker : ids[0]);

  /* ---------- 3D viewer ---------- */
  const createViewer = () => {
    const T = THREE;
    const rad = Math.PI / 180;
    const V = (x, y, z) => new T.Vector3(x, y, z);
    const stage = $('#stage');
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    stage.prepend(renderer.domElement);
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(30, 1, 10, 20000);
    const target = V(0, 0, 0);
    const controls = new T.OrbitControls(camera, renderer.domElement);
    Object.assign(controls, { target, enablePan: false, enableDamping: !reducedMotion, dampingFactor: 0.09, autoRotateSpeed: 1.6 });
    scene.add(new T.HemisphereLight(0xffffff, 0x777777, 0.75));
    [
      [0.75, 260, 500, 420],
      [0.35, -400, 200, -400],
    ].forEach(([strength, ...at]) => {
      const light = new T.DirectionalLight(0xffffff, strength);
      light.position.set(...at);
      scene.add(light);
    });
    const rootStyle = getComputedStyle(document.documentElement);
    const COLOURS = Object.fromEntries(ROLES.map((role) => [role, new T.Color(rootStyle.getPropertyValue(`--${role}`).trim())]));

    /* ---------- materials shared by every speaker ---------- */
    const glass = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms: { c: { value: new T.Color() }, k: { value: V(0.05, 0.6, 0) } },
      vertexShader: `varying vec3 n, v;
        void main() { vec4 m = modelViewMatrix * vec4(position, 1.); n = normalMatrix * normal; v = -m.xyz; gl_Position = projectionMatrix * m; }`,
      fragmentShader: `uniform vec3 c, k; varying vec3 n, v;
        void main() { float f = pow(1. - abs(dot(normalize(n), normalize(v))), 2.4); gl_FragColor = vec4(c, k.x + k.y * f); }`,
    });
    const edge = new T.LineBasicMaterial({ transparent: true, opacity: 0.75 });
    const trim = new T.MeshStandardMaterial({ roughness: 0.8 });
    const guideMaterial = new T.MeshStandardMaterial({
      roughness: 0.7,
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const dots = document.createElement('canvas');
    {
      dots.width = dots.height = 32;
      const x = dots.getContext('2d');
      x.fillStyle = '#fff';
      x.fillRect(0, 0, 32, 32);
      x.fillStyle = '#8a8a8a';
      x.beginPath();
      x.arc(16, 16, 9, 0, 7);
      x.fill();
    }
    const perforated = (u, v) => {
      const texture = new T.CanvasTexture(dots);
      texture.wrapS = texture.wrapT = T.RepeatWrapping;
      texture.repeat.set(u, v);
      texture.anisotropy = 8;
      return texture;
    };

    /* ---------- geometry helpers ---------- */
    const SEG = 144;
    const span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
    const dir = (az, el) => V(Math.sin(az * rad) * Math.cos(el * rad), Math.sin(el * rad), Math.cos(az * rad) * Math.cos(el * rad));
    // Half-width of a section at height y: a, b = half sizes, f = flat share of the width, n = corner power (2 = ellipse, bigger = boxier).
    const halfAt = (y, a, b, f = 0, n = 2) => a * (f + (1 - f) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(y) / b, n)), 1 / n));
    // Skin through rings [halfWidth, halfHeight, z, yOffset = 0, flat = opt.f, power = opt.n], stacked along z.
    const loft = (rings, opt = {}) => {
      const points = [];
      const uvs = [];
      const index = [];
      rings.forEach(([a, b, z, y0 = 0, f = opt.f || 0, n = opt.n || 2], i) => {
        for (let j = 0; j <= SEG; j++) {
          const t = -Math.PI / 2 + (j / SEG) * 2 * Math.PI;
          const c = Math.cos(t);
          const s = Math.sin(t);
          const x = Math.abs(c) < 1e-6 ? 0 : Math.sign(c) * a * (f + (1 - f) * Math.pow(Math.abs(c), 2 / n));
          points.push(x, y0 + Math.sign(s) * b * Math.pow(Math.abs(s), 2 / n), z);
          uvs.push(j / SEG, i / (rings.length - 1));
          if (i && j < SEG) {
            const q = (i - 1) * (SEG + 1) + j;
            const r = i * (SEG + 1) + j;
            index.push(q, q + 1, r, q + 1, r + 1, r);
          }
        }
      });
      const geometry = new T.BufferGeometry();
      geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3));
      geometry.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
      geometry.setIndex(index);
      geometry.computeVertexNormals();
      return geometry;
    };
    // Turn a z-stacked geometry upright, for speakers built as a vertical column.
    const upright = (geometry) => geometry.rotateX(-Math.PI / 2);

    /* ---------- one speaker ---------- */
    const build = (id) => {
      const model = SPEAKERS[id];
      const root = new T.Group();
      const shell = new T.Group();
      const skins = [];
      root.add(shell);
      root.visible = false; // show() turns it on, so a model that fails to build stays hidden
      scene.add(root);

      const kit = { T, V, dir, span, halfAt, loft, upright, shell };
      // One panel of the cabinet. grille: none = smooth, [u, v] = dot repeats around and along a loft, 'xy' = dots laid flat on a front or back face.
      kit.skin = (geometry, grille) => {
        if (grille === 'xy') {
          const { position, uv } = geometry.attributes;
          for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / 3.2, position.getY(i) / 3.2);
        }
        const map = grille ? perforated(...(grille === 'xy' ? [1, 1] : grille)) : null;
        const mesh = new T.Mesh(geometry, glass);
        mesh.userData.solid = new T.MeshStandardMaterial({ roughness: 0.62, metalness: 0.05, side: T.DoubleSide, map });
        mesh.renderOrder = 5;
        shell.add(mesh);
        skins.push(mesh);
        return mesh;
      };
      // Thin outline along one loft ring. Pass up = true if the cabinet was turned upright.
      kit.outline = (ring, opt, up) => {
        const ringGeometry = up ? upright(loft([ring, ring], opt)) : loft([ring, ring], opt);
        const geometry = new T.BufferGeometry();
        geometry.setAttribute('position', new T.BufferAttribute(ringGeometry.attributes.position.array.slice(0, SEG * 3), 3));
        const line = new T.LineLoop(geometry, edge);
        shell.add(line);
        return line;
      };
      // Rounded bar lying along x (feet, touch strips).
      kit.pill = (width, height, depth, x, y, z) => {
        const bar = new T.Group();
        bar.add(new T.Mesh(new T.BoxGeometry(width - depth, height, depth), trim));
        [-1, 1].forEach((side) => {
          const end = new T.Mesh(new T.CylinderGeometry(depth / 2, depth / 2, height, 20), trim);
          end.position.x = (side * (width - depth)) / 2;
          bar.add(end);
        });
        bar.position.set(x, y, z);
        shell.add(bar);
        return bar;
      };
      // Any other exterior detail, in the trim colour.
      kit.detail = (geometry) => {
        const mesh = new T.Mesh(geometry, trim);
        shell.add(mesh);
        return mesh;
      };
      // Translucent internal part (waveguide, baffle).
      kit.guide = (geometry) => {
        const mesh = new T.Mesh(geometry, guideMaterial);
        mesh.renderOrder = 3;
        root.add(mesh);
        return mesh;
      };

      const drivers = model.build(kit);
      const labels = document.createElement('div');
      labels.className = 'labels';
      labels.hidden = true;
      stage.append(labels);
      const targets = []; // meshes that can be clicked
      drivers.forEach((o) => addDriver(o, { model, root, labels, targets }));
      return { id, model, root, skins, drivers, labelled: drivers.filter((o) => o.tag), labels, targets };
    };

    // Each driver is a group whose local +z is the direction it fires.
    const addDriver = (o, { model, root, labels, targets }) => {
      const group = (o.g = new T.Group());
      const W = o.d.clone().normalize();
      const U = o.across ? o.across.clone() : Math.abs(W.z) > 0.9 ? V(1, 0, 0) : V(0, 0, 1);
      U.addScaledVector(W, -U.dot(W)).normalize();
      group.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(U, W.clone().cross(U), W));
      group.position.copy(o.p);
      root.add(group);

      const shade = (amount) => COLOURS[o.r].clone().multiplyScalar(amount);
      const main = new T.MeshStandardMaterial({ color: shade(0.75), emissive: shade(0.22), roughness: 0.6, side: T.DoubleSide });
      const dark = new T.MeshStandardMaterial({ color: 0x4a4c50, roughness: 0.45, metalness: 0.3, side: T.DoubleSide });
      const arrow = new T.MeshLambertMaterial({ color: shade(0.45), emissive: shade(0.62) });
      o.mats = [main, dark, arrow];

      const body = new T.Group();
      group.add(body);
      const add = (geometry, material, z = 0, parent = body) => {
        const mesh = new T.Mesh(geometry, material);
        mesh.position.z = z;
        mesh.userData.role = o.r;
        parent.add(mesh);
        targets.push(mesh);
        return mesh;
      };
      const cyl = (r1, r2, h) => new T.CylinderGeometry(r1, r2, h, 40).rotateX(Math.PI / 2);
      const lathe = (points, n = 48) =>
        new T.LatheGeometry(
          points.map((q) => new T.Vector2(...q)),
          n,
        ).rotateX(Math.PI / 2);
      const cap = (r, h) =>
        lathe(
          span(0, 1, 10).map((t) => [r * t, h * (1 - t * t)]),
          40,
        );

      if (o.make) {
        o.make({ T, add, cyl, cap, lathe, loft, span, main, dark, body });
      } else if (o.kind === 'cone') {
        add(new T.TorusGeometry(34, 4, 14, 60), dark);
        add(
          lathe([
            [31, 0],
            [24, -5],
            [16, -10],
            [11, -13],
          ]),
          main,
        );
        add(cap(11.5, 5), main, -12);
        add(new T.RingGeometry(37, 43, 56), dark, -2);
        add(
          lathe(
            [
              [43, -2],
              [40, -8],
              [33, -26],
              [31, -36],
            ],
            10,
          ),
          dark,
        );
        add(cyl(32, 32, 24), dark, -50);
        const k = (o.R || 38) / 38;
        body.scale.set(k, k, o.depth ? o.depth / 62 : k);
      } else {
        const k = (o.R || 8) / 8;
        const horn = (o.horn || 0) / k;
        if (horn) {
          const [a, b] = [o.m[0] / k, o.m[1] / k];
          add(loft(span(0, 1, 14).map((t) => [8 + (a - 8) * t ** 1.5, 8 + (b - 8) * t ** 1.5, -horn * (1 - t)])), main);
          add(new T.TorusGeometry(1, 0.05, 10, 64), dark).scale.set(a, b, 30);
        }
        add(cap(8, 5), horn ? dark : main, -horn);
        add(cyl(13, 13, 4), dark, -horn - 3);
        add(cyl(11, 11, 11), dark, -horn - 10);
        body.scale.setScalar(k);
      }

      o.thick = o.size || model.size || 1;
      const shaft = o.len - 24 * o.thick;
      add(cyl(3.2 * o.thick, 3.2 * o.thick, shaft), arrow, o.lead + shaft / 2, group);
      add(new T.ConeGeometry(10 * o.thick, 26 * o.thick, 32).rotateX(Math.PI / 2), arrow, o.lead + shaft + 12 * o.thick, group);
      add(cyl(16 * o.thick, 16 * o.thick, o.len), arrow, o.lead + o.len / 2, group).visible = false; // easier to click than the thin arrow
      o.waves = [0, 1, 2].map(() => {
        const material = new T.MeshBasicMaterial({ color: COLOURS[o.r], transparent: true, depthWrite: false, side: T.DoubleSide });
        const ring = new T.Mesh(new T.RingGeometry(0.955, 1, 72), material);
        ring.renderOrder = 6;
        group.add(ring);
        return ring;
      });
      o.tip = V(0, 0, o.labelAt ?? o.lead + o.len + 4 * o.thick);

      if (!o.n) return;
      o.tag = document.createElement('button');
      o.tag.type = 'button';
      o.tag.tabIndex = -1; // the same choice is in the side panel for keyboards
      o.tag.style.setProperty('--c', `var(--${o.r})`);
      const direction = document.createElement('small');
      direction.textContent = o.s;
      o.tag.append(document.createElement('i'), o.n, direction);
      o.tag.onclick = () => pick(o.r);
      labels.append(o.tag);
    };

    /* ---------- floor compass ---------- */
    const floorCanvas = document.createElement('canvas');
    floorCanvas.width = floorCanvas.height = 1024;
    const floorTexture = new T.CanvasTexture(floorCanvas);
    floorTexture.anisotropy = 8;
    const floor = new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.MeshBasicMaterial({ map: floorTexture, transparent: true, depthWrite: false }),
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);
    const drawFloor = (ink) => {
      const x = floorCanvas.getContext('2d');
      x.clearRect(0, 0, 1024, 1024);
      x.save();
      x.translate(512, 512);
      x.fillStyle = x.strokeStyle = ink;
      x.globalAlpha = 0.05;
      x.beginPath();
      x.arc(0, 0, 490, 0, 7);
      x.fill();
      x.globalAlpha = 0.3;
      x.lineWidth = 3;
      x.stroke();
      x.globalAlpha = 0.7;
      x.font = '500 42px "Hanken Grotesk", system-ui, sans-serif';
      x.textAlign = 'center';
      [
        ['Front (listener)', 0],
        ['Right', -90],
        ['Back', 180],
        ['Left', 90],
      ].forEach(([text, angle]) => {
        x.save();
        x.rotate(angle * rad);
        x.fillText(text, 0, 462);
        x.restore();
      });
      x.restore();
      floorTexture.needsUpdate = true;
    };

    /* ---------- what is on screen ---------- */
    const built = {};
    let current = null;
    let flight = null;
    let fitDistance = 1100;
    let width = 1;
    let height = 1;

    const darkMode = matchMedia('(prefers-color-scheme: dark)');
    const paint = () => {
      const night = darkMode.matches;
      glass.uniforms.c.value.set(night ? 0xe8eaec : 0x16181b);
      glass.uniforms.k.value.set(night ? 0.035 : 0.06, night ? 0.5 : 0.62, 0);
      trim.color.set(night ? 0xa9abad : 0x17181a);
      edge.color.set(night ? 0xffffff : 0x17181a);
      guideMaterial.color.set(night ? 0x8f9296 : 0x6d7075);
      Object.values(built).forEach(({ skins }) => skins.forEach((mesh) => mesh.userData.solid.color.set(night ? 0xd5d6d6 : 0x26282b)));
      drawFloor(getComputedStyle(document.body).color);
    };
    const applySettings = () => {
      current.skins.forEach((mesh) => {
        mesh.material = state.shell === 'solid' ? mesh.userData.solid : glass;
      });
      controls.autoRotate = state.spin;
      const picked = state.picked[current.id];
      current.drivers.forEach((o) => {
        const dim = Boolean(picked) && o.r !== picked;
        o.mats.forEach((material) => Object.assign(material, { transparent: dim, opacity: dim ? 0.13 : 1, depthWrite: !dim }));
        o.tag?.classList.toggle('dim', dim);
      });
      $$('#shells button').forEach((button) => button.setAttribute('aria-pressed', button.dataset.shell === state.shell));
      $('#waves').setAttribute('aria-pressed', state.waves);
      $('#spin').setAttribute('aria-pressed', state.spin);
      $$(`#info-${current.id} .row`).forEach((row) => row.setAttribute('aria-pressed', row.dataset.r === picked));
    };
    const change = (settings) => {
      Object.assign(state, settings);
      applySettings();
      save();
    };
    const pick = (role, clickedRow) => {
      const picked = state.picked[current.id] === role ? undefined : role;
      const rows = $$(`#info-${current.id} .row`);
      const before = rows.map((row) => row.getBoundingClientRect());
      change({ picked: { ...state.picked, [current.id]: picked } });
      // The picked row is now first, see .row[aria-pressed] in index.html. Scroll before animating, which moves the rows.
      $('aside').scrollTop = 0;
      if (picked) clickedRow?.scrollIntoView({ block: 'nearest' }); // on phones it may have moved up out of sight
      if (!reducedMotion) {
        rows.forEach((row, i) => {
          const { left, top } = row.getBoundingClientRect();
          const from = `translate(${before[i].left - left}px, ${before[i].top - top}px)`;
          row.animate([{ transform: from }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
        });
      }
      if (picked) fly(...current.model.view[picked]);
    };

    /* ---------- camera ---------- */
    const place = (az, el, distance) => {
      camera.position.copy(dir(az, el).multiplyScalar(distance)).add(target);
      controls.update();
    };
    const whereNow = () => {
      const s = new T.Spherical().setFromVector3(camera.position.clone().sub(target));
      return [s.theta / rad, 90 - s.phi / rad, s.radius];
    };
    const rememberCamera = () => {
      if (!current) return;
      const [az, el, distance] = flight ? flight.to : whereNow();
      state.cameras[current.id] = [az, el, distance / fitDistance].map((value) => Number(value.toFixed(3)));
      save();
    };
    const fly = (az, el, distance = fitDistance) => {
      const from = whereNow();
      const turn = ((((az - from[0]) % 360) + 540) % 360) - 180;
      flight = { from, to: [from[0] + turn, el, distance], start: performance.now(), length: reducedMotion ? 1 : 650 };
      rememberCamera();
    };
    const zoom = (factor) => {
      const [az, el, distance] = flight ? flight.to : whereNow();
      fly(az, el, clamp(distance * factor, controls.minDistance, controls.maxDistance));
    };

    /* ---------- labels ---------- */
    const point = V(0, 0, 0);
    const toScreen = (o, local) => {
      point.copy(local);
      o.g.localToWorld(point).project(camera);
      return [((point.x + 1) / 2) * width, ((1 - point.y) / 2) * height];
    };
    const placeLabels = () => {
      const keepInside = (a) => {
        a.x = clamp(a.x, 6, width - a.w - 6);
        a.y = clamp(a.y, 6, height - a.h - 6);
      };
      const facing = camera.position.clone().sub(target).normalize();
      const list = current.labelled.map((o) => {
        const w = o.tag.offsetWidth;
        const h = o.tag.offsetHeight;
        const [tipX, tipY] = toScreen(o, o.tip);
        const [startX, startY] = toScreen(o, V(0, 0, o.labelAt ? 0 : o.lead));
        const length = Math.hypot(tipX - startX, tipY - startY);
        const headOn = length < 14; // pointing at the viewer: put the label underneath
        const dx = headOn ? 0 : (tipX - startX) / length;
        const dy = headOn ? 1 : (tipY - startY) / length;
        const label = { o, w, h, x: tipX + dx * (w / 2 + 5) - w / 2, y: tipY + dy * (h / 2 + (headOn ? 20 : 5)) - h / 2 };
        const { x, y } = label;
        keepInside(label);
        const pushed = label.x !== x || label.y !== y;
        // Only a label pushed back by the stage edge can land on its own arrowhead; slide it above or below.
        // Behind a driver (labelAt), keep clear of the outer half of the line to it instead.
        const head = o.labelAt ? length / 2 : Math.min(length, (26 * o.thick * length) / o.len + 6);
        const [left, right] = [tipX, tipX - dx * head].sort((a, b) => a - b);
        const [top, bottom] = [tipY, tipY - dy * head].sort((a, b) => a - b);
        const covers = label.x < right + 9 && label.x + w > left - 9 && label.y < bottom + 9 && label.y + h > top - 9;
        if (!headOn && pushed && covers) label.y = dy < -0.35 ? top - h - 11 : bottom + 11;
        o.tag.classList.toggle('far', o.d.dot(facing) * (o.labelAt < 0 ? -1 : 1) < -0.75);
        return label;
      });
      list.sort((a, b) => a.y - b.y);
      for (let round = 0; round < 8; round++) {
        list.forEach((a, i) =>
          list.slice(i + 1).forEach((b) => {
            const overlap = a.y + a.h + 4 - b.y;
            if (a.x < b.x + b.w + 4 && b.x < a.x + a.w + 4 && overlap > 0 && b.y + b.h + 4 > a.y) {
              a.y -= overlap / 2;
              b.y += overlap / 2;
            }
          }),
        );
        list.forEach(keepInside);
      }
      list.forEach(({ o, x, y }) => {
        o.tag.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
      });
    };

    /* ---------- drawing ---------- */
    const draw = (now) => {
      if (flight) {
        const k = clamp((now - flight.start) / flight.length, 0, 1);
        const eased = 1 - (1 - k) ** 3;
        place(...flight.from.map((value, i) => value + (flight.to[i] - value) * eased));
        if (k === 1) flight = null;
      } else {
        controls.update();
      }
      const picked = state.picked[current.id];
      current.drivers.forEach((o) =>
        o.waves.forEach((ring, i) => {
          ring.visible = state.waves && (!picked || picked === o.r);
          if (!ring.visible) return;
          const period = current.model.slow?.includes(o.r) ? 2600 : 1700;
          const t = reducedMotion ? (i + 0.6) / 3 : (now / period + i / 3) % 1;
          ring.position.z = o.lead - 4 + t * (o.len - 6);
          ring.scale.set(o.m[0] * (1 + t * 0.85), o.m[1] * (1 + t * 0.85) + t * 8, 1);
          ring.material.opacity = 0.75 * (1 - t) * Math.min(1, t * 8);
        }),
      );
      camera.updateMatrixWorld();
      renderer.render(scene, camera);
      placeLabels();
    };
    // Size the canvas and find the distance at which the speaker and its arrows fill the stage.
    const measure = () => {
      width = stage.clientWidth || 1;
      height = stage.clientHeight || 1;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      const { up, side, phone } = current.model.fit;
      fitDistance = Math.max(up / Math.sin(15 * rad), (width < 520 ? phone : side) / (Math.tan(15 * rad) * camera.aspect));
      controls.minDistance = fitDistance * 0.35;
      controls.maxDistance = fitDistance * 2.4;
    };
    const show = (id) => {
      if (current) {
        rememberCamera();
        current.root.visible = false;
        current.labels.hidden = true;
      }
      flight = null;
      const isNew = !built[id];
      current = built[id] ??= build(id);
      current.root.visible = true;
      current.labels.hidden = false;
      if (isNew) paint();
      target.set(...current.model.target);
      floor.position.y = current.model.floor.y;
      floor.scale.setScalar(current.model.floor.r);
      measure();
      const [az, el, zoomed] = state.cameras[id] ?? [...(current.model.home ?? [35, 20]), 1];
      place(az, el, fitDistance * zoomed);
      scene.updateMatrixWorld(true);
      applySettings();
      draw(performance.now());
    };
    new ResizeObserver(() => {
      if (!current) return;
      const [az, el, distance] = whereNow();
      const zoomed = distance / fitDistance;
      measure();
      place(az, el, fitDistance * zoomed);
      draw(performance.now());
    }).observe(stage);
    darkMode.addEventListener('change', paint);
    document.fonts.ready.then(paint);

    /* ---------- controls ---------- */
    $('#shells').onclick = ({
      target: {
        dataset: { shell },
      },
    }) => {
      if (shell) change({ shell });
    };
    $('#waves').onclick = () => change({ waves: !state.waves });
    $('#spin').onclick = () => change({ spin: !state.spin });
    $('#zoom-in').onclick = () => zoom(0.8);
    $('#zoom-out').onclick = () => zoom(1.25);
    $$('.row').forEach((row) => {
      row.onclick = () => pick(row.dataset.r, row);
    });
    stage.addEventListener('keydown', (event) => {
      const turn = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, 12], ArrowDown: [0, -12] }[event.key];
      if (turn) {
        event.preventDefault();
        const [az, el, distance] = flight ? flight.to : whereNow();
        fly(az + turn[0], clamp(el + turn[1], -85, 89.9), distance);
      } else if (event.key === '+' || event.key === '=') zoom(0.8);
      else if (event.key === '-') zoom(1.25);
    });
    // In the stacked layout a plain wheel scrolls the page; ctrl or a pinch zooms the model.
    stage.addEventListener(
      'wheel',
      (event) => {
        controls.enableZoom = innerWidth >= 900 || event.ctrlKey;
      },
      { capture: true, passive: true },
    );
    let pressedAt = null;
    stage.addEventListener(
      'pointerdown',
      (event) => {
        controls.enableZoom = true;
        flight = null;
        pressedAt = [event.clientX, event.clientY];
      },
      true,
    );
    controls.addEventListener('end', () => setTimeout(rememberCamera, 600)); // after the glide settles
    addEventListener('pagehide', rememberCamera);

    const ray = new T.Raycaster();
    const roleUnder = (event) => {
      const box = renderer.domElement.getBoundingClientRect();
      ray.setFromCamera({ x: ((event.clientX - box.left) / width) * 2 - 1, y: 1 - ((event.clientY - box.top) / height) * 2 }, camera);
      return ray.intersectObjects(current.targets)[0]?.object.userData.role;
    };
    renderer.domElement.addEventListener('click', (event) => {
      if (!pressedAt || Math.hypot(event.clientX - pressedAt[0], event.clientY - pressedAt[1]) > 5) return; // that was a drag
      const role = roleUnder(event) ?? state.picked[current.id];
      if (role) pick(role);
    });
    renderer.domElement.addEventListener('pointermove', (event) => {
      if (!event.buttons) stage.style.cursor = roleUnder(event) ? 'pointer' : '';
    });
    const loop = (now) => {
      if (current) draw(now);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    return { show };
  };

  /* ---------- tabs ---------- */
  const FAILED = 'This 3D model did not load. Check your connection and reload. The driver positions are still listed on this page.';
  const NO_WEBGL = 'The 3D model needs WebGL, which this browser has turned off. The driver positions are still listed on this page.';
  let viewer = null;
  const say = (text) => {
    $('#message').textContent = text;
    $('#message').hidden = !text;
  };
  const openTab = (id) => {
    state.speaker = id;
    tabs.forEach((tab) => {
      const open = tab.dataset.speaker === id;
      tab.setAttribute('aria-selected', open);
      tab.tabIndex = open ? 0 : -1;
      if (open) tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
    $$('.speaker').forEach((info) => {
      info.hidden = info.id !== `info-${id}`;
    });
    $('#panel').setAttribute('aria-labelledby', `tab-${id}`);
    $('#title').textContent = $(`#info-${id}`).dataset.title;
    $('aside').scrollTop = 0;
    if (viewer) {
      try {
        viewer.show(id);
        say('');
      } catch (error) {
        console.error(error);
        say(FAILED);
      }
    }
    save();
  };
  const choose = (id) => {
    if (id !== state.speaker) openTab(id);
    history.replaceState(null, '', `#${id}`);
  };
  tabs.forEach((tab, i) => {
    tab.onclick = () => choose(tab.dataset.speaker);
    tab.onkeydown = (event) => {
      const to = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: tabs.length - 1 }[event.key];
      if (to === undefined) return;
      event.preventDefault();
      const next = tabs[(to + tabs.length) % tabs.length];
      next.focus();
      choose(next.dataset.speaker);
    };
  });
  addEventListener('hashchange', () => {
    const id = idFromHash();
    if (id && id !== state.speaker) openTab(id);
  });

  try {
    viewer = createViewer();
  } catch (error) {
    console.error(error);
    say(document.createElement('canvas').getContext('webgl') ? FAILED : NO_WEBGL);
  }
  openTab(state.speaker);
}
