/* ---------- cena 3D (three.js r128) ----------
   Eixo x: sucção (−x) → motor (+x); y para cima; plano z = 0 é o plano de corte (a metade da frente, z > 0, some).
   1 unidade = 1 m nas elevações (z_s). A bomba é desenhada ampliada em relação às alturas. */
function criarCena3D(cv, lab) {
  const V3 = THREE.Vector3, PI = Math.PI, TAU = 2 * PI;
  const E = 0.05;                                   // cm do modelo da bomba → unidades da cena
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1.4, 0.05, 200);
  const controls = new THREE.OrbitControls(camera, cv);
  controls.enableDamping = true; controls.dampingFactor = 0.08; controls.minDistance = 1.2; controls.maxDistance = 45;
  controls.maxPolarAngle = PI * 0.56; controls.enableZoom = false;

  /* ---- ambiente e luzes ---- */
  (function ambiente() {
    const room = new THREE.Scene(), bx = new THREE.BoxGeometry(1, 1, 1);
    const add = (c, i, p, s) => { const m = new THREE.Mesh(bx, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) })); m.position.set(...p); m.scale.set(...s); room.add(m); };
    const wall = new THREE.Mesh(bx, new THREE.MeshBasicMaterial({ color: 0x1b2836, side: THREE.BackSide })); wall.scale.set(30, 18, 30); room.add(wall);
    add('#33414f', 1, [0, -8.9, 0], [30, 0.2, 30]);
    add('#ffffff', 9, [-5, 8.6, 3], [7, 0.2, 3]); add('#ffffff', 9, [6, 8.6, -4], [7, 0.2, 3]);
    add('#cfe3ff', 5, [-14.6, 2, 2], [0.2, 6, 8]); add('#fff0d8', 4, [14.6, 3, 4], [0.2, 5, 7]); add('#dbe9ff', 3, [0, 3, 14.6], [14, 4, 0.2]);
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(room, 0.03).texture; pm.dispose();
    const g = document.createElement('canvas'); g.width = 8; g.height = 256; const q = g.getContext('2d'), gr = q.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#16263a'); gr.addColorStop(0.5, '#2b4560'); gr.addColorStop(1, '#1a2c40'); q.fillStyle = gr; q.fillRect(0, 0, 8, 256);
    const t = new THREE.CanvasTexture(g); t.encoding = THREE.sRGBEncoding; scene.background = t;
  })();
  scene.add(new THREE.HemisphereLight(0xdfeaff, 0x26303a, 0.25));
  const sun = new THREE.DirectionalLight(0xfff4e4, 1.9); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -13, right: 11, top: 11, bottom: -12, near: 1, far: 50 });
  scene.add(sun, sun.target);

  /* ---- materiais ---- */
  const corte = new THREE.Plane(new V3(0, 0, -1), 0);
  const std = o => new THREE.MeshStandardMaterial(Object.assign({ envMapIntensity: 1 }, o));
  const M = {
    tinta: new THREE.MeshPhysicalMaterial({ color: '#1546b8', roughness: 0.42, metalness: 0.05, clearcoat: 0.5, clearcoatRoughness: 0.25, side: THREE.DoubleSide }),
    usinado: std({ color: '#b9bfc6', roughness: 0.32, metalness: 0.85, side: THREE.DoubleSide }),
    fundido: std({ color: '#a9b0b6', roughness: 0.48, metalness: 0.7, side: THREE.DoubleSide }),
    base: std({ color: '#34393f', roughness: 0.55, metalness: 0.5, side: THREE.DoubleSide }),
    rotor: std({ color: '#d2a45a', roughness: 0.3, metalness: 0.9, side: THREE.DoubleSide }),
    secao: std({ color: '#c8452f', roughness: 0.75, metalness: 0.1, side: THREE.DoubleSide }),
    tubo: std({ color: '#8d979f', roughness: 0.38, metalness: 0.8, side: THREE.DoubleSide }),
    parafuso: std({ color: '#d7dade', roughness: 0.3, metalness: 0.9 }),
    tanque: std({ color: '#76828c', roughness: 0.5, metalness: 0.65, side: THREE.DoubleSide }),
    concreto: std({ color: '#7d8287', roughness: 0.95, metalness: 0 }),
    piso: std({ color: '#39434d', roughness: 0.9, metalness: 0 }),
    vidro: new THREE.MeshStandardMaterial({ color: '#bfe0f5', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.1, depthWrite: false }),
    agua: std({ color: '#2b8fd0', roughness: 0.08, metalness: 0, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide }),
    superf: std({ color: '#5db4e6', roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.72, side: THREE.DoubleSide, flatShading: false }),
    veio: new THREE.MeshStandardMaterial({ color: '#2b8fd0', roughness: 0.15, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }),
    gota: std({ color: '#3f9fe0', roughness: 0.3, metalness: 0, emissive: '#2f8fd8', emissiveIntensity: 0.7 }),
    bolha: std({ color: '#ffffff', roughness: 0.04, metalness: 0, transparent: true, opacity: 0.55, emissive: '#9fc6dd', emissiveIntensity: 0.4, depthWrite: false }),
    vapor: new THREE.MeshStandardMaterial({ color: '#f4fbff', roughness: 0.25, transparent: true, vertexColors: true, depthWrite: false, side: THREE.DoubleSide, emissive: '#9db9c9', emissiveIntensity: 0.4 }),
    pite: std({ color: '#2a1a0c', roughness: 1, metalness: 0 }),
    lodo: std({ color: '#5b4020', roughness: 1, metalness: 0 }),
    seta: new THREE.MeshStandardMaterial({ color: '#58aef0', emissive: '#1d6fb0', emissiveIntensity: 0.6, roughness: 0.5 }),
    cota: new THREE.MeshBasicMaterial({ color: '#f2f6fb' })
  };
  for (const k in M) { M[k].color.convertSRGBToLinear(); if (M[k].emissive) M[k].emissive.convertSRGBToLinear(); }   // r128 não converte sozinho
  const sombra = (m, c = true, r = true) => { m.castShadow = c; m.receiveShadow = r; return m; };
  const grupo = new THREE.Group(); scene.add(grupo);          // bomba inteira (vibra)

  /* ---- geometria real da bomba ---- */
  const bytes = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
  function peca(g) {
    const q = new Int16Array(bytes(g.v)), n = new Int8Array(bytes(g.n)), p = new Float32Array(q.length), nn = new Float32Array(n.length), k = g.s * E;
    for (let i = 0; i < p.length; i++) { p[i] = q[i] * k; nn[i] = n[i] / 127; }
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(p, 3)); b.setAttribute('normal', new THREE.BufferAttribute(nn, 3));
    b.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(g.i)), 1)); return b;
  }
  function plana(g, z) {
    const p = []; for (let i = 0; i < g.v.length; i += 2) p.push(g.v[i] * E, g.v[i + 1] * E, z);
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.setIndex(g.i); b.computeVertexNormals(); return b;
  }
  const carcaca = [sombra(new THREE.Mesh(peca(BOMBA_GEO.voluta), M.tinta)), sombra(new THREE.Mesh(peca(BOMBA_GEO.usinado), M.usinado.clone()))];
  grupo.add(...carcaca);
  grupo.add(sombra(new THREE.Mesh(peca(BOMBA_GEO.mancal), M.fundido)), sombra(new THREE.Mesh(peca(BOMBA_GEO.motor), M.tinta.clone())), sombra(new THREE.Mesh(peca(BOMBA_GEO.base), M.base)));
  const face = new THREE.Mesh(plana(BOMBA_GEO.corte, -0.0005), M.secao); face.receiveShadow = true; grupo.add(face);
  const aguaVol = new THREE.Mesh(plana(BOMBA_GEO.agua, -0.003), M.agua.clone()); aguaVol.material.opacity = 0.16; aguaVol.renderOrder = 3;
  grupo.add(aguaVol);
  // eixo entre o mancal e o rotor
  const eixo = sombra(new THREE.Mesh(new THREE.CylinderGeometry(2.3 * E, 2.3 * E, 9 * E, 32), M.parafuso)); eixo.rotation.z = PI / 2; eixo.position.x = 11.5 * E; grupo.add(eixo);

  /* ---- rotor helicocentrífugo de uma pá (modelado: não vem no arquivo) ---- */
  const curva = pts => new THREE.CatmullRomCurve3(pts.map(p => new V3(p[0], p[1], 0)));
  const cCubo = curva([[-15, 0.9], [-9, 2.6], [-2.5, 4.9], [3.2, 9.6], [6.4, 15.5], [7.6, 21.6]]);
  const cCoroa = curva([[-22, 11.7], [-15.5, 11.8], [-9.6, 12.2], [-6.2, 15.2], [-4.6, 18.6], [-4.0, 21.6]]);
  const VOLTAS = 1.3, envol = s => VOLTAS * TAU * (0.16 * s + 0.84 * (s * (2 - s)) * 0.5 + 0.42 * s);
  const tab = 120, tCubo = cCubo.getPoints(tab), tCoroa = cCoroa.getPoints(tab);
  function pa(s, q, dphi, out) {       // s: entrada→saída; q: cubo→coroa; ângulo extra dphi. Coordenadas em cm.
    const f = clamp(s, 0, 1) * tab, i = Math.min(tab - 1, f | 0), t = f - i, a = tCubo[i], b = tCubo[i + 1], c = tCoroa[i], d = tCoroa[i + 1];
    const x = (a.x + (b.x - a.x) * t) * (1 - q) + (c.x + (d.x - c.x) * t) * q, r = (a.y + (b.y - a.y) * t) * (1 - q) + (c.y + (d.y - c.y) * t) * q, p = envol(s) + dphi;
    return out.set(x, r * Math.cos(p), r * Math.sin(p));
  }
  const rotor = new THREE.Group(); rotor.scale.setScalar(E); grupo.add(rotor);
  const NS = 150, NQ = 14, tmpA = new V3(), tmpB = new V3(), tmpC = new V3(), nrm = new V3();
  function normalPa(s, q, out) {
    const h = 0.004; pa(Math.min(1, s + h), q, 0, tmpA).sub(pa(Math.max(0, s - h), q, 0, tmpB)); const ds = tmpC.copy(tmpA);
    pa(s, Math.min(1, q + 0.02), 0, tmpA).sub(pa(s, Math.max(0, q - 0.02), 0, tmpB)); return out.crossVectors(ds, tmpA).normalize();
  }
  (function construirRotor() {
    const esp = s => 0.5 * 1.15 * Math.min(1, 0.25 + Math.sqrt(Math.min(s, 1 - s * 0.97) * 14) * 0.6);   // meia espessura, afinada na entrada
    const pos = [], idx = [], W = NQ + 1, lado = (NS + 1) * W, v = new V3();
    for (const sg of [1, -1]) for (let i = 0; i <= NS; i++) for (let j = 0; j <= NQ; j++) { const s = i / NS, q = j / NQ; normalPa(s, q, nrm); pa(s, q, 0, v).addScaledVector(nrm, sg * esp(s)); pos.push(v.x, v.y, v.z); }
    const quad = (a, b, c, d) => idx.push(a, b, c, b, d, c);
    for (let i = 0; i < NS; i++) for (let j = 0; j < NQ; j++) { const a = i * W + j; quad(a, a + W, a + 1, a + W + 1); quad(lado + a, lado + a + 1, lado + a + W, lado + a + W + 1); }
    for (let i = 0; i < NS; i++) { const a = i * W + NQ; quad(a, a + W, lado + a, lado + a + W); }
    for (let j = 0; j < NQ; j++) { quad(j, j + 1, lado + j, lado + j + 1); const a = NS * W + j; quad(a, lado + a, a + 1, lado + a + 1); }
    let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    rotor.add(sombra(new THREE.Mesh(g, M.rotor)));
    const per = [new THREE.Vector2(0, -15.6), new THREE.Vector2(0.55, -15.4)]; tCubo.forEach((p, i) => { if (i % 3 === 0) per.push(new THREE.Vector2(p.y, p.x)); });
    per.push(new THREE.Vector2(21.6, 8.9), new THREE.Vector2(4, 8.9), new THREE.Vector2(0, 8.9));
    const cubo = new THREE.Mesh(new THREE.LatheGeometry(per, 72), M.rotor); cubo.rotation.z = -PI / 2; rotor.add(sombra(cubo));
  })();
  // folha de vapor colada no dorso da pá (lado de baixa pressão: atrás do movimento)
  const folha = (function () {
    const pos = [], cor = [], idx = [], n = 60, W = NQ + 1, v = new V3();
    for (let i = 0; i <= n; i++) for (let j = 0; j <= NQ; j++) { const s = i / n * 0.75, q = 0.12 + 0.86 * j / NQ; normalPa(s, q, nrm); if (nrm.x > 0) nrm.negate(); pa(s, q, 0, v).addScaledVector(nrm, 0.95); pos.push(v.x, v.y, v.z); cor.push(1, 1, 1, 0); }
    for (let i = 0; i < n; i++) for (let j = 0; j < NQ; j++) { const a = i * W + j; idx.push(a, a + W, a + 1, a + 1, a + W, a + W + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 4)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, M.vapor); m.renderOrder = 4; rotor.add(m); return { m, n, W };
  })();

  /* ---- tubos: varredura de um perfil anular ao longo de um caminho plano ---- */
  function arco(pts, cx, cy, R, a0, a1, n = 12) { for (let i = 1; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); } }
  function caminhoSuccao(yE, xFim) {       // do crivo até a bomba; duas curvas de raio Rc ligadas por um trecho vertical
    const Rc = 1.0, xv = -4.1, d = Math.abs(yE), sg = Math.sign(-yE) || 1, al = d >= 2 * Rc ? PI / 2 : Math.acos(1 - d / (2 * Rc)), pts = [[-6.7, yE]], curvas = [];
    if (d < 0.02) { pts.push([xFim, 0]); return { pts, xv, curvas }; }
    const hx = Rc * Math.sin(al), dy = Rc * (1 - Math.cos(al));
    pts.push([-5.6, yE], [xv - hx, yE]); arco(pts, xv - hx, yE + sg * Rc, Rc, -sg * PI / 2, -sg * PI / 2 + sg * al); curvas.push(pts.length - 1);
    if (d > 2 * Rc + 0.01) pts.push([xv, -sg * dy]);
    curvas.push(pts.length - 1); arco(pts, xv + hx, -sg * Rc, Rc, sg * (PI / 2 + al), sg * PI / 2);
    pts.push([xFim, 0]); return { pts, xv, curvas };
  }
  function tuboGeo(pts, rExt, rInt, meio) {       // rExt/rInt: número ou função do índice
    const nA = meio ? 20 : 36, a0 = meio ? PI : 0, a1 = TAU, fe = typeof rExt === 'function' ? rExt : () => rExt, fi = typeof rInt === 'function' ? rInt : () => rInt;
    const pos = [], idx = [], W = nA + 1, N = pts.length;
    const nor = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
    for (const f of [fe, fi]) for (let i = 0; i < N; i++) for (let j = 0; j <= nA; j++) { const a = a0 + (a1 - a0) * j / nA, r = f(i); pos.push(pts[i][0] + nor[i][0] * r * Math.cos(a), pts[i][1] + nor[i][1] * r * Math.cos(a), r * Math.sin(a)); }
    const o = N * W, q = (a, b, c, d) => idx.push(a, b, c, b, d, c);
    for (let i = 0; i < N - 1; i++) for (let j = 0; j < nA; j++) { const a = i * W + j; q(a, a + 1, a + W, a + W + 1); q(o + a, o + a + W, o + a + 1, o + a + W + 1); }
    for (const i of [0, N - 1]) for (let j = 0; j < nA; j++) { const a = i * W + j; q(a, a + 1, o + a, o + a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    // bordas do corte (faces planas em z = 0), em geometria separada para pintar de vermelho
    let b = null;
    if (meio) { const p2 = [], i2 = []; for (const s of [1, -1]) { const o2 = p2.length / 3; for (let i = 0; i < N; i++) for (const r of [fe(i), fi(i)]) p2.push(pts[i][0] + nor[i][0] * r * s, pts[i][1] + nor[i][1] * r * s, 0.001); for (let i = 0; i < N - 1; i++) { const a = o2 + i * 2; i2.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p2, 3)); b.setIndex(i2); b.computeVertexNormals(); }
    return { g, b };
  }
  function fitaGeo(pts, rInt) {                  // lâmina de água no plano de corte, com uv ao longo do caminho
    const p = [], uv = [], ix = []; let L = 0; const N = pts.length, f = typeof rInt === 'function' ? rInt : () => rInt;
    for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, r = f(i);
      if (i) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      p.push(pts[i][0] + nx * r, pts[i][1] + ny * r, -0.004, pts[i][0] - nx * r, pts[i][1] - ny * r, -0.004); uv.push(L / 2.2, 1, L / 2.2, 0); if (i) { const k = 2 * i; ix.push(k - 2, k - 1, k, k - 1, k + 1, k); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
  }
  const texFluxo = (function () {                // filetes claros que correm com a velocidade da água
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const q = c.getContext('2d'); q.fillStyle = '#8fbfe0'; q.fillRect(0, 0, 512, 128);
    let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 90; i++) { const x = rnd() * 512, y = rnd() * 128, w = 40 + rnd() * 120; for (const dx of [0, -512]) { const g = q.createLinearGradient(x + dx, 0, x + dx + w, 0), a = 0.15 + rnd() * 0.4; g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.7, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(x + dx, y, w, 1 + rnd() * 2.5); } }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; return t;
  })();
  M.veio.map = texFluxo; const veioR = M.veio.clone(); veioR.map = texFluxo.clone(); veioR.map.needsUpdate = true;

  // partes dinâmicas (sucção) e fixas (recalque)
  const din = new THREE.Group(); scene.add(din);
  const novo = (pai, mat) => { const m = sombra(new THREE.Mesh(new THREE.BufferGeometry(), mat)); pai.add(m); return m; };
  const suc = { tubo: novo(din, M.tubo), borda: novo(din, M.secao), fl: novo(din, M.usinado), flB: novo(din, M.secao), fita: novo(din, M.veio) };
  suc.fita.castShadow = suc.fita.receiveShadow = false; suc.fita.renderOrder = 3;
  const troca = (m, g) => { m.geometry.dispose(); m.geometry = g || new THREE.BufferGeometry(); m.visible = !!g; };
  function juntar(gs) { const p = [], n = [], ix = []; let o = 0; for (const g of gs) { if (!g) continue; p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); for (const i of g.index.array) ix.push(i + o); o += g.attributes.position.count; }
    const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); r.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); r.setIndex(ix); return r; }
  const rec = { pts: [[0, 2.375]] }; rec.pts.push([0, 3.6]); arco(rec.pts, 1.0, 3.6, 1.0, PI, PI / 2, 14); rec.pts.push([6.4, 4.6]);
  const RB = 0.625, recM = { tubo: novo(scene, M.tubo), borda: novo(scene, M.secao), fl: novo(scene, M.usinado), flB: novo(scene, M.secao), fita: novo(scene, veioR) };
  recM.fita.castShadow = recM.fita.receiveShadow = false; recM.fita.renderOrder = 3;
  function construirRecalque() {
    const t = tuboGeo(rec.pts, RB + 0.055, RB, emCorte), f = [[[0, 2.375], [0, 2.51]], [[2.6, 4.6], [2.73, 4.6]], [[2.74, 4.6], [2.87, 4.6]]].map(p => tuboGeo(p, 1.02, RB + 0.05, emCorte));
    troca(recM.tubo, t.g); troca(recM.borda, t.b); troca(recM.fl, juntar(f.map(x => x.g))); troca(recM.flB, emCorte ? juntar(f.map(x => x.b)) : null); troca(recM.fita, fitaGeo(rec.pts, RB));
  }

  /* ---- tanque, água, crivo, obra civil ---- */
  const TX0 = -11.2, TX1 = -5.6, TZ = 2.3, cx = (TX0 + TX1) / 2, lw = TX1 - TX0;
  const tanque = new THREE.Group(); scene.add(tanque);
  const cubo = (w, h, d, mat, x, y, z, pai = tanque) => { const m = sombra(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)); m.position.set(x, y, z); pai.add(m); return m; };
  const HT = 3.5, yFundo = -2.35;                // tanque: origem na superfície da água
  const ym = yFundo + HT / 2;
  cubo(lw, HT, 0.08, M.tanque, cx, ym, -TZ); cubo(0.08, HT, 2 * TZ, M.tanque, TX0, ym, 0); cubo(lw + 0.08, 0.1, 2 * TZ + 0.08, M.tanque, cx, yFundo, 0);
  // parede direita com furo para o tubo
  (function () { const s = new THREE.Shape([[-TZ, yFundo], [TZ, yFundo], [TZ, yFundo + HT], [-TZ, yFundo + HT]].map(p => new THREE.Vector2(...p))), h = new THREE.Path(); h.absarc(0, -1, 0.5, 0, TAU); s.holes.push(h);
    const m = sombra(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false, curveSegments: 32 }), M.tanque)); m.rotation.y = PI / 2; m.position.x = TX1 - 0.04; tanque.add(m); })();
  const vidro = new THREE.Mesh(new THREE.BoxGeometry(lw, HT, 0.04), M.vidro); vidro.position.set(cx, ym, TZ); vidro.renderOrder = 6; tanque.add(vidro);
  for (const z of [-TZ - 0.07, TZ]) cubo(lw + 0.3, 0.12, 0.14, M.tubo, cx, yFundo + HT, z); for (const x of [TX0, TX1]) cubo(0.14, 0.12, 2 * TZ + 0.2, M.tubo, x, yFundo + HT, 0);
  for (const x of [TX0 - 0.02, TX1 + 0.02]) cubo(0.12, HT, 0.14, M.tubo, x, ym, TZ);
  const volume = new THREE.Mesh(new THREE.BoxGeometry(lw - 0.1, -yFundo - 0.06, 2 * TZ - 0.1), M.agua.clone()); volume.material.opacity = 0.4; volume.position.set(cx, (yFundo) / 2, 0); volume.renderOrder = 4; tanque.add(volume);
  const ond = new THREE.PlaneGeometry(lw - 0.1, 2 * TZ - 0.1, 40, 24); ond.rotateX(-PI / 2); const superf = new THREE.Mesh(ond, M.superf); superf.position.set(cx, 0, 0); superf.receiveShadow = true; superf.renderOrder = 5; tanque.add(superf);
  // crivo perfurado
  const crivo = new THREE.Group(); tanque.add(crivo);
  (function () { const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'); q.fillStyle = '#fff'; q.fillRect(0, 0, 64, 64); q.fillStyle = '#000'; for (const [x, y] of [[16, 16], [48, 48]]) { q.beginPath(); q.arc(x, y, 11, 0, TAU); q.fill(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(16, 5);
    const mt = std({ color: '#8f989f', roughness: 0.35, metalness: 0.85, alphaMap: t, alphaTest: 0.5, side: THREE.DoubleSide });
    const a = sombra(new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1.1, 40, 1, true), mt)); a.rotation.z = PI / 2; const t2 = mt.clone(); t2.alphaMap = t.clone(); t2.alphaMap.repeat.set(7, 7); t2.alphaMap.needsUpdate = true;
    const b = sombra(new THREE.Mesh(new THREE.CircleGeometry(1, 40), t2)); b.rotation.y = -PI / 2; b.position.x = -0.55;
    const e = sombra(new THREE.Mesh(new THREE.RingGeometry(0.62, 1, 40), M.tubo)); e.rotation.y = PI / 2; e.position.x = 0.55; crivo.add(a, b, e); crivo.position.set(-7.2, -1, 0); })();
  (function () { const c = document.createElement('canvas'); c.width = c.height = 256; const q = c.getContext('2d'), g = q.createRadialGradient(128, 128, 20, 128, 128, 127); g.addColorStop(0, '#fff'); g.addColorStop(0.45, '#bbb'); g.addColorStop(1, '#000'); q.fillStyle = g; q.fillRect(0, 0, 256, 256); M.piso.alphaMap = new THREE.CanvasTexture(c); M.piso.transparent = true; })();
  const fixos = new THREE.Group(); scene.add(fixos);
  const piso = sombra(new THREE.Mesh(new THREE.CircleGeometry(24, 64), M.piso), false); piso.rotation.x = -PI / 2; piso.position.x = -3; piso.renderOrder = -1; fixos.add(piso);
  const pedBomba = cubo(6.4, 1, 3.2, M.concreto, 3.2, 0, 0, fixos), pedTanque = cubo(lw + 0.5, 1, 2 * TZ + 0.5, M.concreto, cx, 0, 0, fixos);

  /* ---- manômetros ---- */
  function manometro(min, max, passo) {
    const g = new THREE.Group(), c = document.createElement('canvas'); c.width = c.height = 256; const q = c.getContext('2d'), A0 = PI * 0.75, A1 = PI * 2.25;
    q.fillStyle = '#f7f8f6'; q.fillRect(0, 0, 256, 256); q.strokeStyle = q.fillStyle = '#16202b'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = '600 23px IBM Plex Sans, sans-serif';
    for (let v = min; v <= max; v += passo / 5) { const a = A0 + (A1 - A0) * (v - min) / (max - min), big = Math.abs(v / passo - Math.round(v / passo)) < 1e-6; q.lineWidth = big ? 5 : 2; q.beginPath(); q.moveTo(128 + 112 * Math.cos(a), 128 + 112 * Math.sin(a)); q.lineTo(128 + (big ? 92 : 100) * Math.cos(a), 128 + (big ? 92 : 100) * Math.sin(a)); q.stroke(); if (big) q.fillText(String(Math.round(v)).replace('-', '−'), 128 + 70 * Math.cos(a), 128 + 70 * Math.sin(a)); }
    q.font = '500 20px IBM Plex Sans, sans-serif'; q.fillText('kPa', 128, 186);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4;
    const corpo = sombra(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.16, 48), M.parafuso)); corpo.rotation.x = PI / 2;
    const fc = new THREE.Mesh(new THREE.CircleGeometry(0.355, 48), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); fc.position.z = 0.082;
    const pont = new THREE.Group(), ag = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.022, 0.008), new THREE.MeshBasicMaterial({ color: '#d0281c' })); ag.position.x = 0.11; pont.add(ag); pont.position.z = 0.095;
    const ht = sombra(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 16), M.parafuso)); g.add(corpo, fc, pont, ht);
    return { g, ht, set: v => { pont.rotation.z = -(A0 + (A1 - A0) * clamp((v - min) / (max - min), -0.02, 1.02)); } };
  }
  const mS = manometro(-100, 100, 50), mR = manometro(0, 500, 100); scene.add(mS.g, mR.g);
  mR.g.position.set(-1.35, 3.25, 0.1); mR.ht.rotation.z = PI / 2; mR.ht.scale.y = 0.4; mR.ht.position.set(0.55, 0, -0.1);

  /* ---- setas (pressão atmosférica e cota z_s) ---- */
  function seta(mat, r = 0.05) { const g = new THREE.Group(), h = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 14), mat), p = new THREE.Mesh(new THREE.ConeGeometry(r * 2.6, r * 6, 20), mat); g.add(h, p); return { g, set(a, b) { const d = new V3().subVectors(b, a), L = d.length(); g.visible = L > 0.05; if (!g.visible) return; g.position.copy(a); g.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize()); const k = Math.min(1, L / (r * 9)); p.scale.setScalar(k); p.position.y = L - r * 3 * k; h.scale.y = Math.max(0.001, L - r * 6 * k); h.position.y = h.scale.y / 2; } }; }
  const atm = []; for (let i = 0; i < 6; i++) { const s = seta(M.seta, 0.055); scene.add(s.g); atm.push(s); }
  const cot = [seta(M.cota, 0.022), seta(M.cota, 0.022)]; cot.forEach(s => scene.add(s.g));
  const lin = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.018, 0.018), M.cota); scene.add(m); return m; });

  /* ---- partículas, bolhas e pites (instanciadas) ---- */
  const esf = new THREE.SphereGeometry(1, 12, 8), esfB = new THREE.SphereGeometry(1, 16, 12), mat4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), esc = new V3(), pv = new V3();
  const inst = (g, m, n, pai = scene) => { const i = new THREE.InstancedMesh(g, m, n); i.instanceMatrix.setUsage(THREE.DynamicDrawUsage); i.frustumCulled = false; i.count = 0; pai.add(i); return i; };
  const NP = 420, NB = 420, gotas = inst(esf, M.gota, NP), bolhasI = inst(esfB, M.bolha, NB), pitI = inst(esf, M.pite, 260, rotor), lodoI = inst(esf, M.lodo, 260, crivo);
  bolhasI.renderOrder = 5;
  const poe = (I, i, p, sx, sy = sx, sz = sx) => { esc.set(sx, sy, sz); mat4.compose(p, qt, esc); I.setMatrixAt(i, mat4); };
  let sd = 5; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  (function () { for (let i = 0; i < 260; i++) { const a = rnd() * TAU, x = -0.55 + rnd() * 1.1, tampa = rnd() < 0.3, r = tampa ? Math.sqrt(rnd()) : 1; pv.set(tampa ? -0.57 : x, Math.cos(a) * r, Math.sin(a) * r); const s = 0.06 + rnd() * 0.12; poe(lodoI, i, pv, tampa ? 0.04 : s, s, s); } lodoI.instanceMatrix.needsUpdate = true; })();
  // vapor sobre a água quente
  const fumo = (function () { const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), g = q.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c), L = [];
    for (let i = 0; i < 26; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0 })); s.userData = { f: i / 26, x: TX0 + 0.5 + rnd() * (lw - 1), z: (rnd() - 0.5) * 2 * (TZ - 0.5) }; s.renderOrder = 7; tanque.add(s); L.push(s); } return L; })();

  const gota = []; for (let i = 0; i < NP; i++) gota.push({ f: rnd(), a: rnd() * TAU, r: Math.sqrt(rnd()) * 0.86, q: 0.15 + rnd() * 0.75, d: 0.6 + rnd() * 4.6, k: 0.75 + rnd() * 0.5, p: rnd() * TAU });
  const bol = [], fl = []; let acum = 0;

  /* ---- estado geométrico ---- */
  let emCorte = true, rotulos = true, cam = '', suct = null, sLen = null, geoKey = '', alvo = null, yPiso = -4, larg = 0, alt = 0;
  const rTubo = D => 0.625 * D / 80;
  function comprimentos(pts) { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return L; }
  function noCaminho(pts, L, s, o) { let i = 1; while (i < pts.length - 1 && L[i] < s) i++; const t = clamp((s - L[i - 1]) / (L[i] - L[i - 1] || 1), 0, 1), a = pts[i - 1], b = pts[i], l = L[i] - L[i - 1] || 1; o.x = a[0] + (b[0] - a[0]) * t; o.y = a[1] + (b[1] - a[1]) * t; o.nx = -(b[1] - a[1]) / l; o.ny = (b[0] - a[0]) / l; return o; }
  const recL = comprimentos(rec.pts), noP = {};
  function reconstruir(c) {
    const key = [c.zs.toFixed(3), S.D.toFixed(2), emCorte].join(); if (key === geoKey) return; geoKey = key;
    const ri = rTubo(S.D), yE = c.zs - 1, xf = -1.7, cone = 0.55, { pts, curvas } = caminhoSuccao(yE, xf - 0.14 - cone);
    const n0 = pts.length; pts.push([xf - 0.14, 0], [xf, 0]);
    const fi = i => i < n0 ? ri : RB, fe = i => fi(i) + 0.05;
    suct = { pts, ri, n0 }; sLen = comprimentos(pts);
    const t = tuboGeo(pts, fe, fi, emCorte); troca(suc.tubo, t.g); troca(suc.borda, t.b); troca(suc.fita, fitaGeo(pts, fi));
    // flanges: bomba, curvas e parede do tanque
    const F = [[[xf - 0.14, 0], [xf, 0], 1.0, RB + 0.04], [[TX1 + 0.05, yE], [TX1 + 0.17, yE], ri + 0.34, ri + 0.04]];
    for (const i of curvas) { const a = pts[i - 1], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / l * 0.1, dy = (b[1] - a[1]) / l * 0.1; if (Math.abs(yE) > 2.25) F.push([[pts[i][0] - dx, pts[i][1] - dy], [pts[i][0] + dx, pts[i][1] + dy], ri + 0.3, ri + 0.04]); }
    const gs = F.map(f => tuboGeo([f[0], f[1]], f[2], f[3], emCorte)); troca(suc.fl, juntar(gs.map(x => x.g))); troca(suc.flB, emCorte ? juntar(gs.map(x => x.b)) : null);
    crivo.scale.set(1, ri * 1.45, ri * 1.45); tanque.position.y = c.zs;
    mS.g.position.set(-2.1, ri * 0.5 + RB * 0.5 + 0.95, 0.02); mS.ht.scale.y = 0.95; mS.ht.position.set(0, -0.5, -0.03);
    yPiso = Math.min(-1.84, c.zs + yFundo - 0.05) - 0.35; piso.position.y = yPiso;
    const h1 = -1.84 - yPiso, h2 = c.zs + yFundo - 0.05 - yPiso; pedBomba.scale.y = h1; pedBomba.position.y = yPiso + h1 / 2; pedTanque.scale.y = h2; pedTanque.position.y = yPiso + h2 / 2;
    if (cam === 'geral' && alvo === null && !mexeu) enquadrar('geral', true);
  }
  function corteLiga() { const p = emCorte ? [corte] : []; carcaca.forEach(m => { m.material.clippingPlanes = p; m.material.clipShadows = false; m.material.needsUpdate = true; }); face.visible = aguaVol.visible = emCorte; suc.fita.material.opacity = 0.5; construirRecalque(); geoKey = ''; }

  /* ---- câmera ---- */
  let mexeu = false; controls.addEventListener('start', () => { mexeu = true; alvo = null; controls.enableZoom = true; });
  cv.addEventListener('pointerleave', () => { controls.enableZoom = false; });
  function enquadrar(nome, direto) {
    const zs = S.zs, v = { geral: null, bomba: [[0.9, 0.55, 0], [-3.6, 2.6, 9.2]], rotor: [[-0.45, 0.02, 0], [-1.5, 0.75, 3.9]], tanque: [[-7.4, zs - 0.6, 0], [-5.2, zs + 2.2, 10]] }[nome]; let t, p;
    if (v) { t = new V3(...v[0]); p = new V3(...v[1]); if (camera.aspect < 1.2) p.sub(t).multiplyScalar(1.25).add(t); }
    else { const y0 = yPiso, y1 = Math.max(5.3, zs + 2.2), x0 = -11.6, x1 = 6.6, h = y1 - y0, w = x1 - x0, k = Math.tan(camera.fov * PI / 360), d = Math.max(h / 2 / k, w / 2 / k / camera.aspect) * 1.04 + 2.4; t = new V3((x0 + x1) / 2, (y0 + y1) / 2, 0); p = new V3(-0.2, 0.2, 0.96).normalize().multiplyScalar(d).add(t); }
    cam = nome; mexeu = false; if (direto) { alvo = null; controls.target.copy(t); camera.position.copy(p); } else alvo = { t, p };
  }

  /* ---- rótulos ---- */
  const ctx = lab.getContext('2d');
  function rot(p, s, col, dx, dy, al = 'left', w = '600', tam = 13) {
    const q = pv.copy(p).project(camera); if (q.z > 1 || Math.abs(q.x) > 1.02 || Math.abs(q.y) > 1.02) return; const k = clamp(larg / 760, 0.78, 1);
    const x = (q.x + 1) / 2 * larg + dx * k, y = (1 - q.y) / 2 * alt + dy * k; ctx.font = `${w} ${tam * k}px ${FS}`; const L = ctx.measureText(s).width, h = 20 * k, pad = 7 * k, x0 = al === 'left' ? x : al === 'right' ? x - L - 2 * pad : x - L / 2 - pad, xx = clamp(x0, 4, larg - L - 2 * pad - 4);
    ctx.fillStyle = 'rgba(8,14,23,.78)'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(xx, y - h / 2, L + 2 * pad, h, 5); else ctx.rect(xx, y - h / 2, L + 2 * pad, h); ctx.fill();
    ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, xx + pad, y + 0.5);
  }
  const at = new V3(), a2 = new V3(), a3 = new V3();

  function atualizar(c, dt, t, dtReal) {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (w !== larg || h !== alt) { larg = w; alt = h; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); lab.width = Math.round(w * dpr); lab.height = Math.round(h * dpr); if (!mexeu) enquadrar(cam || 'geral', true); }
    reconstruir(c);
    const yE = c.zs - 1, ri = suct.ri, grave = c.I > 0.25 ? (c.I - 0.25) : 0;
    rotor.rotation.x = theta; grupo.position.set(0, (Math.random() - 0.5) * grave * 0.02 * (dt > 0), (Math.random() - 0.5) * grave * 0.02 * (dt > 0));
    sun.position.set(-7, 15, 13); sun.target.position.set(-2, -1, 0);

    // superfície com ondulação e cor pela temperatura
    const P0 = ond.attributes.position; for (let i = 0; i < P0.count; i++) { const x = P0.getX(i), z = P0.getZ(i); P0.setY(i, 0.018 * Math.sin(x * 2.1 + t * 1.9) + 0.014 * Math.sin(z * 2.7 - t * 1.5 + x)); } P0.needsUpdate = true; ond.computeVertexNormals();
    const q = clamp((c.T - 40) / 55, 0, 1); for (const m of [M.superf, volume.material, aguaVol.material]) m.color.setRGB(0.03 + 0.1 * q, 0.2 + 0.05 * q, 0.5 - 0.22 * q);
    const fm = clamp((c.T - 55) / 40, 0, 1); for (const s of fumo) { const u = (s.userData.f + t * 0.16) % 1; s.position.set(s.userData.x + Math.sin(u * 7 + s.userData.f * 9) * 0.22, 0.1 + u * 2.1, s.userData.z); s.scale.setScalar(0.5 + u * 1.5); s.material.opacity = fm * 0.5 * Math.sin(PI * u); }
    lodoI.count = Math.round(260 * c.clog);

    // filetes e partículas de água
    texFluxo.offset.x -= c.v * 0.33 * dt / 2.2; veioR.map.offset.x -= (c.Q / 40) * 0.75 * c.hfac * dt / 2.2;
    const Ls = sLen[sLen.length - 1], Lr = recL[recL.length - 1], vS = c.v * 0.33, vR = c.Q / 40 * 0.75 * c.hfac, tR = 1.9 / Math.max(0.15, c.Q / 40), tV = 1.3 / Math.max(0.15, c.Q / 40 * c.hfac);
    const tS = Ls / Math.max(0.05, vS), tD = Lr / Math.max(0.03, vR), T = tS + tR + tV + tD; let n = 0;
    for (const g of gota) {
      g.f = (g.f + dt * g.k / T) % 1; let u = g.f * T, x, y, z, s = 0.024;
      if (u < tS) { noCaminho(suct.pts, sLen, u * vS, noP); const r = ri * g.r, ca = r * Math.cos(g.a), sa = -Math.abs(r * Math.sin(g.a)) * (emCorte ? 1 : 1); x = noP.x + noP.nx * ca; y = noP.y + noP.ny * ca; z = sa; }
      else if ((u -= tS) < tR) { const e = u / tR; pa(e, g.q, theta + g.d, at); g.p = envol(1) + g.d + theta; x = at.x * E; y = at.y * E; z = at.z * E; s = 0.013; }
      else if ((u -= tR) < tV) {          // voluta: da saída do rotor até o bocal (+y), no sentido do giro
        const e = u / tV, p1 = ((g.p % TAU) + TAU) % TAU, ph = p1 * (1 - e), r = (21.6 + (28 + 3 * g.q - 21.6) * Math.min(1, e * 2.2)) * E; x = (-4 + 9 * g.q) * E * (1 - 0.4 * e); y = r * Math.cos(ph) + e * e * 0.95; z = r * Math.sin(ph) * (1 - e * e); s = 0.013; }
      else { u -= tV; noCaminho(rec.pts, recL, u * vR, noP); const r = RB * g.r, ca = r * Math.cos(g.a); x = noP.x + noP.nx * ca; y = noP.y + noP.ny * ca; z = -Math.abs(r * Math.sin(g.a)); }
      poe(gotas, n++, pv.set(x, y, z), s);
    }
    gotas.count = emCorte ? n : 0; gotas.instanceMatrix.needsUpdate = true; suc.fita.visible = recM.fita.visible = emCorte;

    // cavitação: nasce na borda de entrada, no dorso da pá; implode adiante, onde a pressão volta a subir
    const I = c.I, sc0 = 0.1 + 0.5 * I; acum += (I > 0 ? 10 + 190 * I : 0) * dt;
    while (acum >= 1) { acum--; if (bol.length < 330) bol.push({ s: 0.005 + Math.random() * 0.05, q: 0.35 + 0.63 * Math.sqrt(Math.random()), h: 0.7 + Math.random() * (0.8 + 2.4 * I), r: 0.1, m: 0.28 + 0.75 * I * (0.4 + Math.random() * 0.8), f: sc0 * (0.65 + Math.random() * 0.6), c: 0 }); }
    n = 0;
    for (let i = bol.length - 1; i >= 0; i--) { const b = bol[i];
      if (b.c > 0) { b.c += dt; if (b.c > 0.12) { normalPa(b.s, b.q, nrm); pa(b.s, b.q, 0, at); if (nrm.x > 0) nrm.negate(); fl.push({ s: b.s, q: b.q, h: b.h, t: 0 }); if (Math.random() < 0.22 && pits.length < 260) { pits.push(1); at.addScaledVector(nrm, 0.52); const k = 0.16 + Math.random() * 0.26; poe(pitI, pits.length - 1, at, k); pitI.instanceMatrix.needsUpdate = true; } crack(0.05 + 0.25 * I); bol.splice(i, 1); continue; } }
      else { b.s += (0.09 + 0.07 * I) * dt; b.r = Math.min(b.m, b.r + 1.4 * dt); if (b.s > b.f || b.s > 0.95) b.c = 1e-6; }
      normalPa(b.s, b.q, nrm); if (nrm.x > 0) nrm.negate(); pa(b.s, b.q, 0, at).addScaledVector(nrm, b.h + b.r); at.applyAxisAngle(a2.set(1, 0, 0), theta).multiplyScalar(E); poe(bolhasI, n++, at, (b.c > 0 ? b.r * (1 - b.c / 0.12) : b.r) * E + 1e-5);
    }
    for (let i = fl.length - 1; i >= 0; i--) { const f = fl[i]; f.t += dt; if (f.t > 0.16) { fl.splice(i, 1); continue; } if (n < NB) { normalPa(f.s, f.q, nrm); if (nrm.x > 0) nrm.negate(); pa(f.s, f.q, 0, at).addScaledVector(nrm, f.h); at.applyAxisAngle(a2.set(1, 0, 0), theta).multiplyScalar(E); const k = (0.2 + f.t * 9) * E; poe(bolhasI, n++, at, k, k * 0.12, k); } }
    if (c.flash) { const i0 = sLen[1], i1 = Ls; for (let i = 0; i < 60 && n < NB; i++) { const u = (i * 0.0618 * 2.7 + t * 0.22) % 1; noCaminho(suct.pts, sLen, i0 + (i1 - i0) * (0.35 + 0.65 * u), noP); const r = ri * 0.8 * ((i * 0.37) % 1), a = i * 2.4; pv.set(noP.x + noP.nx * r * Math.cos(a), noP.y + noP.ny * r * Math.cos(a), -Math.abs(r * Math.sin(a))); poe(bolhasI, n++, pv, 0.03 + 0.08 * u); } }
    bolhasI.count = n; bolhasI.instanceMatrix.needsUpdate = true; pitI.count = pits.length;
    const cor = folha.m.geometry.attributes.color, iF = clamp((I - 0.2) / 0.8, 0, 1); folha.m.visible = iF > 0;
    if (iF > 0) { for (let i = 0; i <= folha.n; i++) { const s = i / folha.n * 0.75; for (let j = 0; j < folha.W; j++) { const q = j / NQ, e = clamp((sc0 * (0.55 + 0.5 * q) - s) / 0.12, 0, 1); cor.setW(i * folha.W + j, e * iF * (0.35 + 0.45 * q) * (0.8 + 0.2 * Math.sin(i * 1.3 + j * 2.1 + t * 9))); } } cor.needsUpdate = true; }

    // instrumentos, setas e cota
    const pg = (c.pflange * c.r * g - c.Pa) / 1000, pd = pg + c.r * g * c.H / 1000; mS.set(pg); mR.set(pd);
    const ta = 1.15 * c.Pa / 101325; atm.forEach((s, i) => { const x = TX0 + 0.7 + (i % 3) * 2.1, z = i < 3 ? -1.1 : 1.1; s.g.visible = rotulos; if (rotulos) s.set(at.set(x, c.zs + 0.12 + ta, z), a2.set(x, c.zs + 0.08, z)); });
    const xc = -5.0, zc = 1.25, mm = c.zs / 2, temCota = rotulos && Math.abs(c.zs) > 0.3; cot.forEach((s, i) => { s.g.visible = temCota; if (temCota) s.set(at.set(xc, mm, zc), a2.set(xc, i ? 0 : c.zs, zc)); });
    lin.forEach((m, i) => { m.visible = rotulos && cam !== 'rotor' && Math.abs(c.zs) > 0.3; m.position.set(i ? -3.6 : -5.3, i ? 0 : c.zs, zc); m.scale.x = i ? 3.4 : 1.0; });

    // câmera
    if (alvo) { const k = 1 - Math.exp(-dtReal * 4.5); controls.target.lerp(alvo.t, k); camera.position.lerp(alvo.p, k); if (camera.position.distanceTo(alvo.p) < 0.01) alvo = null; }
    controls.update(); renderer.render(scene, camera);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    if (rotulos) {
      const perto = cam === 'rotor' && !mexeu;
      if (!perto) {
        rot(at.set(TX0 + 0.3, c.zs - 2.25, TZ), `água ${Math.round(c.T)} °C · ferve a ${fmt(c.Pv / 1000, 1)} kPa`, '#ffd3cb', 0, 0);
        rot(at.set(TX0 + 2.8, c.zs + 0.2 + ta, 0), `p atm ${fmt(c.Pa / 1000, 0)} kPa`, '#9fd2ff', 0, -14, 'center');
        if (temCota) rot(at.set(xc, mm, zc), `zₛ = ${c.zs >= 0 ? '+' : '−'}${fmt(Math.abs(c.zs), 1)} m`, '#ffffff', 8, 0);
        if (larg > 560 || cam === 'tanque' || c.clog > 0.02) rot(at.set(-7.2, yE - ri * 1.5, 0.6), c.clog > 0.02 ? `crivo ${Math.round(c.clog * 100)} % entupido` : 'crivo', '#d8c7ac', 0, 12, 'center', '500', 12);
        rot(at.set(3.6, 4.6, 0), `H = ${fmt(c.H, 1)} m${c.hfac < 0.985 ? ` (−${fmt((1 - c.hfac) * 100, 0)} %)` : ''}`, c.hfac < 0.985 ? '#ff9a8a' : '#dfe9f4', 0, -48, 'center');
      }
      rot(at.copy(mS.g.position), `sucção ${pg >= 0 ? '+' : '−'}${fmt(Math.abs(pg), 0)} kPa`, '#dfe9f4', 0, perto ? 0 : -40, 'center', '500', 12);
      if (!perto) rot(at.copy(mR.g.position), `recalque ${fmt(pd, 0)} kPa`, '#dfe9f4', 0, -40, 'center', '500', 12);
      if (emCorte && (cam === 'rotor' || cam === 'bomba')) {
        rot(at.set(-1.0, -0.42, 0.35), c.I > 0 ? 'baixa pressão: bolhas nascem aqui' : 'borda de entrada da pá', c.I > 0 ? '#ff9a8a' : '#ffe2ad', -6, 26, 'center', '500', 12);
        if (c.I > 0) rot(at.set(-0.42, 0.66, 0.2), 'pressão sobe: bolhas implodem', '#ffe2ad', 0, -14, 'center', '500', 12);
        if (pits.length) rot(at.set(0.35, -1.25, 0.3), `erosão: ${pits.length} pites na pá`, '#e0b88a', 0, 26, 'center', '500', 12);
      }
    }
  }
  corteLiga(); cam = 'geral';
  return {
    atualizar, ver: n => enquadrar(n), get cam() { return cam; },
    corte: v => { emCorte = v; corteLiga(); }, rotulos: v => { rotulos = v; }
  };
}
