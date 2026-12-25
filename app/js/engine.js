/* محرك الجسم ثلاثي الأبعاد: تحميل المجسم، الهيكل الحركي، تلوين العضلات، اللمس، الكاميرا */
(function () {
'use strict';
const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z), D2R = Math.PI / 180;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const b64 = (s, A) => { const r = atob(s), u = new Uint8Array(r.length); for (let i = 0; i < r.length; i++) u[i] = r.charCodeAt(i); return new A(u.buffer); };
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);

async function fetchJSON(url, onProgress) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('model ' + res.status);
  if (!res.body || !res.body.getReader) return res.json();
  const rd = res.body.getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; onProgress && onProgress(n); }
  return JSON.parse(await new Blob(parts).text());
}

class Body {
  constructor(m) {
    this.m = m; this.groups = m.groups;
    const [nv] = m.count, q = b64(m.pos, Uint16Array), pos = new Float32Array(nv * 3);
    for (let i = 0; i < nv * 3; i++) pos[i] = m.lo[i % 3] + q[i] / 65535 * (m.hi[i % 3] - m.lo[i % 3]);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.BufferAttribute(b64(m.nor, Int8Array), 3, true));
    g.setAttribute('skinIndex', new T.BufferAttribute(b64(m.ji, Uint8Array), 4));
    g.setAttribute('skinWeight', new T.BufferAttribute(b64(m.jw, Uint8Array), 4, true));
    g.setAttribute('grp', new T.BufferAttribute(Float32Array.from(b64(m.grp, Uint8Array)), 1));
    g.setAttribute('ao', new T.BufferAttribute(b64(m.ao, Uint8Array), 1, true));
    g.setIndex(new T.BufferAttribute(b64(m.idx, Uint16Array), 1));
    // العظام
    this.rest = {}; this.bone = {}; const bones = [];
    m.joints.forEach(([n, p, x, y, z]) => {
      const b = new T.Bone(); b.name = n; this.rest[n] = V(x, y, z); this.bone[n] = b; bones.push(b);
      if (p >= 0) { const pn = m.joints[p][0]; b.position.copy(this.rest[n]).sub(this.rest[pn]); this.bone[pn].add(b); }
    });
    this.restLocal = {}; for (const n in this.bone) this.restLocal[n] = this.bone[n].position.clone();
    const N = m.groups.length;
    this.tint = Array.from({ length: N }, () => new T.Vector4(1, 1, 1, 0));
    this.uni = { tint: { value: this.tint }, base: { value: new T.Color(0xe9e4de) }, boneC: { value: new T.Color(0xf7f4ee) }, skinC: { value: new T.Color(0xd9d3cc) }, glow: { value: 0 } };
    const patch = pick => sh => {
      Object.assign(sh.uniforms, this.uni);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
        attribute float grp; attribute float ao; uniform vec4 tint[${N}]; uniform vec3 base,boneC,skinC; varying vec3 vC; varying float vT; varying float vA; varying float vG;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
        int gi=int(grp+.5); vec4 tt=tint[gi]; vec3 bc=gi==0||gi==4?boneC:(gi==1||gi==2?skinC:base); vC=mix(bc,tt.rgb,tt.a); vT=tt.a; vA=ao; vG=grp;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vC; varying float vT; varying float vA; varying float vG; uniform float glow;')
        .replace('#include <color_fragment>', pick ? 'diffuseColor=vec4((vG+1.)/255.,0.,0.,1.);' : 'float a_=mix(.42,1.,smoothstep(.0,.8,vA)); diffuseColor.rgb*=vC*mix(a_,sqrt(a_),vT*.6);')
        .replace('#include <emissivemap_fragment>', pick ? '' : 'totalEmissiveRadiance+=vC*vT*glow;');
    };
    this.mat = new T.MeshStandardMaterial({ roughness: .78, metalness: 0, side: T.DoubleSide }); this.mat.onBeforeCompile = patch(false);
    this.pickMat = new T.MeshBasicMaterial({ toneMapped: false }); this.pickMat.onBeforeCompile = patch(true); this.pickMat.customProgramCacheKey = () => 'pick';
    this.mesh = new T.SkinnedMesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.add(this.bone.root); this.mesh.updateMatrixWorld(true);
    this.mesh.bind(new T.Skeleton(bones), new T.Matrix4());
    this.target = this.tint.map(v => v.clone());
    this._setup();
  }
  _setup() {
    const r = this.rest; this.side = {};
    for (const s of ['l', 'r']) {
      const o = { sg: s === 'l' ? 1 : -1 };
      const A = r['uarm_' + s], B = r['farm_' + s], C = r['hand_' + s], K = r['f20_' + s];
      o.L1 = A.distanceTo(B); o.L2 = B.distanceTo(C);
      o.a1 = B.clone().sub(A).normalize(); o.a2 = C.clone().sub(B).normalize(); o.h = K.clone().sub(C).normalize();
      o.palm = Z.clone().addScaledVector(o.h, -Z.dot(o.h)).normalize();
      o.nA = V(-1, 0, 0);
      const H = r['thigh_' + s], N = r['shin_' + s], F = r['foot_' + s];
      o.M1 = H.distanceTo(N); o.M2 = N.distanceTo(F); o.b1 = N.clone().sub(H).normalize(); o.b2 = F.clone().sub(N).normalize(); o.nL = V(1, 0, 0);
      this.side[s] = o;
    }
  }
  paint(map, instant) { // {group:[r,g,b,a]} بالألوان الخطية
    this.groups.forEach((g, i) => { const c = map[g]; if (c) { if (this.target[i].w < .01 || instant) this.tint[i].set(c[0], c[1], c[2], instant ? c[3] : this.tint[i].w); this.target[i].set(c[0], c[1], c[2], c[3]); } else this.target[i].w = 0; if (instant) this.tint[i].copy(this.target[i]); });
  }
  stepPaint(dt) { const k = 1 - Math.exp(-dt * 9); let moving = false; this.tint.forEach((t, i) => { const g = this.target[i]; if (Math.abs(t.w - g.w) + Math.abs(t.x - g.x) + Math.abs(t.y - g.y) + Math.abs(t.z - g.z) > .004) { t.lerp(g, k); moving = true; } }); return moving; }

  /* ---------- الوضعية ---------- */
  wq(n) { return this.bone[n].getWorldQuaternion(new T.Quaternion()); }
  wp(n) { this.bone[n].updateWorldMatrix(true, false); return V().setFromMatrixPosition(this.bone[n].matrixWorld); }
  static frame(x, z) { const X_ = x.clone().normalize(), Z_ = z.clone().addScaledVector(X_, -z.dot(X_)).normalize(), Y_ = Z_.clone().cross(X_); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X_, Y_, Z_)); }
  static ik(a, t, l1, l2, pole) {
    const D = t.clone().sub(a); let d = D.length(); const mx = (l1 + l2) * .9985; if (d > mx) { D.multiplyScalar(mx / d); d = mx; } if (d < .08) { D.setLength(.08); d = .08; }
    const u = D.clone().divideScalar(d), p = pole.clone().addScaledVector(u, -pole.dot(u)); if (p.lengthSq() < 1e-6) p.set(0, 0, -1).addScaledVector(u, u.z); p.normalize();
    const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    return { mid: a.clone().addScaledVector(u, x).addScaledVector(p, h), end: a.clone().add(D), n: p.clone().cross(u).normalize() };
  }
  setWorldQ(n, q) { const b = this.bone[n]; b.quaternion.copy(b.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q)); }
  pose(P) {
    const B = this.bone, Q = T.Quaternion, E = (x, y, z) => new Q().setFromEuler(new T.Euler((x || 0) * D2R, (y || 0) * D2R, (z || 0) * D2R, 'YXZ'));
    for (const n in B) B[n].quaternion.identity();
    B.pelvis.position.set(...P.root); B.pelvis.quaternion.copy(E(...(P.rot || [0, 0, 0])));
    const sp = P.sp || [0, 0, 0], tw = P.tw || 0, sb = P.sb || 0;
    B.sp1.quaternion.copy(E(sp[0], tw * .2, sb * .3)); B.sp2.quaternion.copy(E(sp[1], tw * .4, sb * .4)); B.sp3.quaternion.copy(E(sp[2], tw * .4, sb * .3));
    const nk = P.neck || 0; B.neck.quaternion.copy(E(nk * .5, (P.look || 0) * .5, 0)); B.head.quaternion.copy(E(nk * .5, (P.look || 0) * .5, 0));
    B.root.updateMatrixWorld(true);
    for (const s of ['l', 'r']) { this._arm(s, P.arms[s]); this._leg(s, P.legs[s]); }
    B.root.updateMatrixWorld(true);
  }
  _arm(s, A) {
    const o = this.side[s], B = this.bone, id = n => n + '_' + s, sg = o.sg;
    const pole = V(...(A.pole || [sg * .3, -.2, -1])), palm = V(...(A.palm || [-sg, 0, 0])).normalize();
    const chestQ = this.wq('sp3');
    const clav = B[id('clav')];
    const target = () => {
      const S = this.wp(id('uarm0'));
      if (A.dir) return { g: S.clone().addScaledVector(V(...A.dir).normalize(), (A.len || .93) * (o.L1 + o.L2) + (A.wrist ? 0 : .08)), S };
      if (A.on) return { g: V(...A.on[1]).applyMatrix4(this.bone[A.on[0]].matrixWorld), S };
      if (A.rel) return { g: S.clone().add(V(...A.rel)), S };
      return { g: V(...A.to), S };
    };
    let W = null, f = V(0, -1, 0);
    clav.quaternion.identity();
    for (let k = 0; k < 6; k++) {
      B.root.updateMatrixWorld(true);
      const { g, S } = target(); let w = g.clone();
      if (!A.wrist) { const fd = A.fingers ? V(...A.fingers).normalize() : f, pn = palm.clone().addScaledVector(fd, -palm.dot(fd)).normalize(); w.addScaledVector(fd, A.flat ? -.07 : -.082).addScaledVector(pn, A.flat ? -.012 : -.026); if (A.flat) w = g.clone().addScaledVector(fd, -.07).addScaledVector(pn, -.03); }
      W = Body.ik(S, w, o.L1, o.L2, pole); f = W.end.clone().sub(W.mid).normalize();
      if (k < 3) { // إيقاع لوح الكتف مع رفع الذراع
        const loc = W.mid.clone().sub(S).normalize().applyQuaternion(chestQ.clone().invert());
        const el = Math.acos(clamp(-loc.y, -1, 1)) / D2R, up = smooth(35, 175, el) * 34 + (A.shrug || 0), fw = clamp(loc.z, -1, 1) * smooth(20, 90, el) * 14 + (A.reach || 0);
        clav.quaternion.setFromEuler(new T.Euler(0, -sg * fw * D2R, sg * up * D2R, 'ZYX'));
      }
    }
    const S = this.wp(id('uarm0')), d1 = W.mid.clone().sub(S), d2 = W.end.clone().sub(W.mid);
    const qu = Body.frame(d1, W.n).multiply(Body.frame(o.a1, o.nA).invert());
    const cq = this.wq(id('clav')), loc = cq.clone().invert().multiply(qu);
    // فصل الدوران الطولي عن الميلان لمنع تشوه الكتف
    const a = o.a1, dot = loc.x * a.x + loc.y * a.y + loc.z * a.z, tw = new T.Quaternion(a.x * dot, a.y * dot, a.z * dot, loc.w); if (tw.lengthSq() < 1e-8) tw.identity(); tw.normalize(); if (tw.w < 0) { tw.x *= -1; tw.y *= -1; tw.z *= -1; tw.w *= -1; }
    const sw = loc.clone().multiply(tw.clone().invert());
    B[id('uarm0')].quaternion.copy(sw); B[id('uarm')].quaternion.copy(tw); B[id('uarmh')].quaternion.identity().slerp(sw, .5);
    const qf = Body.frame(d2, W.n).multiply(Body.frame(o.a2, o.nA).invert()), fl = qu.clone().invert().multiply(qf);
    B[id('farm')].quaternion.copy(fl); B[id('farmh')].quaternion.identity().slerp(fl, .5);
    // اليد
    const fd = d2.clone().normalize(); let qh;
    const pr = palm.clone().addScaledVector(fd, -palm.dot(fd)), p0 = o.palm.clone().applyQuaternion(qf); p0.addScaledVector(fd, -p0.dot(fd)).normalize();
    let ang = 0; if (pr.lengthSq() > 1e-4) { pr.normalize(); ang = Math.atan2(p0.clone().cross(pr).dot(fd), p0.dot(pr)); }
    // يميناً: الكب بالاتجاه الموجب، يساراً بالسالب. نمنع الالتفاف من الجهة الخاطئة
    if (sg * ang > 1.2) ang -= sg * 2 * Math.PI; 
    const tq = x => new T.Quaternion().setFromAxisAngle(o.a2, x);
    B[id('ftw')].quaternion.copy(tq(ang * .5));
    if (A.fingers) { const fr = V(...A.fingers).normalize(); qh = Body.frame(fr, palm).multiply(Body.frame(o.h, o.palm).invert()); }
    else { qh = qf.clone().multiply(tq(ang)); const hx = o.palm.clone().cross(o.h).normalize(); qh.multiply(new T.Quaternion().setFromAxisAngle(hx, (A.ext || 0) * D2R)); }
    B[id('ftw')].updateWorldMatrix(true, false); this.setWorldQ(id('hand'), qh);
    const c = A.curl == null ? 1 : A.curl, ax = o.h.clone().cross(o.palm).normalize(), F = [72, 88, 45];
    for (let k = 1; k < 5; k++) for (let q = 0; q < 3; q++) B[id('f' + k + q)].quaternion.setFromAxisAngle(ax, F[q] * c * D2R);
    const tx = o.h.clone().multiplyScalar(-sg).normalize(); B[id('f00')].quaternion.setFromAxisAngle(tx, 38 * c * D2R); B[id('f01')].quaternion.setFromAxisAngle(ax, 34 * c * D2R); B[id('f02')].quaternion.setFromAxisAngle(ax, 40 * c * D2R);
  }
  _leg(s, L) {
    const o = this.side[s], B = this.bone, id = n => n + '_' + s, sg = o.sg, yaw = (L.yaw == null ? 8 : L.yaw) * sg * D2R;
    let at, fq;
    if (L.foot) { // [x,z] موضع الكاحل على الأرض، lift: رفع الكعب، y: ارتفاع السطح
      const li = (L.lift || 0) * D2R, y0 = L.y || 0; fq = new T.Quaternion().setFromEuler(new T.Euler(li, yaw, 0, 'YXZ'));
      const toe = V(sg * .02, -.055, .092), piv = V(L.foot[0], y0 + .073, L.foot[1]);
      if (li > 0) { const p = toe.clone().applyEuler(new T.Euler(0, yaw, 0)).add(piv); at = p.sub(toe.clone().applyQuaternion(fq)); }
      else if (li < 0) { const h = V(0, -.07, -.03), p = h.clone().applyEuler(new T.Euler(0, yaw, 0)).add(piv); at = p.sub(h.clone().applyQuaternion(fq)); }
      else at = piv;
    } else if (L.rel) { at = this.wp(id('thigh')).add(V(...L.rel)); } else if (L.dir) { at = this.wp(id('thigh')).addScaledVector(V(...L.dir).normalize(), (L.len || .985) * (o.M1 + o.M2)); }
    else at = V(...L.at);
    const H = this.wp(id('thigh')), W = Body.ik(H, at, o.M1, o.M2, V(...(L.pole || [sg * .18, 0, 1])));
    const d1 = W.mid.clone().sub(H), d2 = W.end.clone().sub(W.mid);
    const qt = Body.frame(d1, W.n).multiply(Body.frame(o.b1, o.nL).invert()), pq = this.wq('pelvis'), loc = pq.clone().invert().multiply(qt);
    B[id('thigh')].quaternion.copy(loc); B[id('thighh')].quaternion.identity().slerp(loc, .5);
    const qs = Body.frame(d2, W.n).multiply(Body.frame(o.b2, o.nL).invert()), fl = qt.clone().invert().multiply(qs);
    B[id('shin')].quaternion.copy(fl); B[id('shinh')].quaternion.identity().slerp(fl, .5);
    B[id('shin')].updateWorldMatrix(true, false);
    if (!fq) fq = L.sole ? Body.frame(V(...L.sole.toe), V(...L.sole.up)).multiply(Body.frame(Z, Y).invert()) : qs.clone().multiply(new T.Quaternion().setFromAxisAngle(X, (L.point == null ? 25 : L.point) * D2R));
    this.setWorldQ(id('foot'), fq);
    if (L.lift > 0) B[id('toe')].quaternion.setFromAxisAngle(X, -L.lift * D2R); else if (L.toe) B[id('toe')].quaternion.setFromAxisAngle(X, -L.toe * D2R);
  }
}

/* ---------- المسرح ---------- */
class Stage {
  constructor(canvas) {
    this.cv = canvas; const R = this.R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    // الرسم يصير عند التغيير فقط، والتلفون قد يسحب ذاكرة الرسم ثم يرجعها: عندها نعيد الرسم حتى لا تبقى الشاشة فارغة
    const again = () => { this.need = true; }; canvas.addEventListener('webglcontextrestored', again); document.addEventListener('visibilitychange', again); addEventListener('pageshow', again);
    R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NoToneMapping;
    const S = this.S = new T.Scene(); this.C = new T.PerspectiveCamera(24, 1, .05, 40);
    this.hemi = new T.HemisphereLight(0xffffff, 0x8a7f78, 1.55); S.add(this.hemi);
    const k = this.key = new T.DirectionalLight(0xffffff, 2.5); k.position.set(1.6, 3.4, 2.4); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); k.shadow.bias = -.0006; k.shadow.normalBias = .012; k.shadow.radius = 5;
    const c = k.shadow.camera; c.left = c.bottom = -1.7; c.right = c.top = 1.7; c.near = .5; c.far = 8; S.add(k, k.target);
    this.rim = new T.DirectionalLight(0xffffff, 1.5); this.rim.position.set(-2, 1.6, -2.6); S.add(this.rim);
    // منصة داكنة بحافة ملوّنة: تُظهر الظل على الخلفية السوداء
    this.floorMat = new T.MeshStandardMaterial({ color: 0x181b18, roughness: .95 }); const f = new T.Mesh(new T.CircleGeometry(1.3, 96), this.floorMat); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; S.add(f);
    this.edge = new T.MeshBasicMaterial({ color: 0x1fc95f }); const e = new T.Mesh(new T.RingGeometry(1.3, 1.325, 96), this.edge); e.rotation.x = -Math.PI / 2; S.add(e);
    this.props = new T.Group(); S.add(this.props);
    this.view = { az: .35, el: .06, dist: 5, tx: 0, ty: .9, tz: 0 }; this.goal = { ...this.view }; this.need = true; this.spin = 0; this.blank = 0;
    this.pickRT = new T.WebGLRenderTarget(1, 1); this._bind(); this._ro = new ResizeObserver(() => this.resize()); this._ro.observe(canvas.parentElement); this.resize();
  }
  resize() { const p = this.cv.parentElement, w = p.clientWidth, h = p.clientHeight; if (!w || !h) return; this.R.setSize(w, h, false); this.C.aspect = w / h; this.C.updateProjectionMatrix(); this.w = w; this.h = h; this.fit(); this.need = true; }
  // إطار: مركز ونصف ارتفاع ونصف عرض يجب أن تظهر كاملة، مع هامش سفلي تغطيه اللوحة
  frame(o, instant) { this.fr = o; this.fit(); if (o.az != null) { let d = o.az - this.goal.az; d = ((d + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; this.goal.az += d; } if (o.el != null) this.goal.el = o.el; if (instant) Object.assign(this.view, this.goal); this.need = true; }
  fit() { const o = this.fr; if (!o || !this.h) return; const t = Math.tan(this.C.fov * D2R / 2), hh = o.hh || 1, hw = o.hw || .5; this.goal.dist = Math.max(hh / t, hw / (t * this.C.aspect)) * 1.06 * (o.zoom || 1); [this.goal.tx, this.goal.ty, this.goal.tz] = o.c || [0, .9, 0]; }
  _bind() {
    const el = this.cv, pts = new Map(); let moved = 0, pinch = 0, last = 0; el.style.touchAction = 'none';
    el.addEventListener('pointerdown', e => { try { el.setPointerCapture(e.pointerId); } catch (_) { } pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) moved = 0; this.spin = 0; this.touched = true; });
    el.addEventListener('pointermove', e => {
      const p = pts.get(e.pointerId); if (!p) { if (e.pointerType === 'mouse') this.onhover && this.onhover(e); return; }
      const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
      if (pts.size === 1) { if (moved > 6) { this.goal.az -= dx * .0085; this.goal.el = clamp(this.goal.el + dy * .005, -.25, 1.1); this.need = true; } }
      else if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) this.zoom(pinch / d); pinch = d; }
    });
    const up = e => { if (!pts.has(e.pointerId)) return; const n = pts.size; pts.delete(e.pointerId); pinch = 0; if (n === 1 && moved <= 6 && e.type === 'pointerup') { this.ontap && this.ontap(this.pick(e), e); } };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { e.preventDefault(); this.zoom(Math.exp(e.deltaY * .001)); }, { passive: false });
  }
  zoom(f) { if (!this.fr) return; this.fr.zoom = clamp((this.fr.zoom || 1) * f, .38, 1.5); this.fit(); this.need = true; }
  pick(e) {
    if (!this.body) return null; const r = this.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, R = this.R, b = this.body;
    const px = new Uint8Array(4), one = (x, y) => { this.C.setViewOffset(this.w, this.h, Math.floor(x), Math.floor(y), 1, 1); R.render(this.S, this.C); R.readRenderTargetPixels(this.pickRT, 0, 0, 1, 1, px); return px[0] - 1; };
    const hide = []; this.S.traverse(o => { if (o.isMesh && o !== b.mesh || o.isLine) { if (o.visible) { o.visible = false; hide.push(o); } } });
    const sh = R.shadowMap.enabled, cc = R.getClearColor(new T.Color()), ca = R.getClearAlpha(); R.shadowMap.autoUpdate = false; b.mesh.material = b.pickMat; R.setRenderTarget(this.pickRT); R.setClearColor(0, 0);
    const ok = i => i >= 0 && b.groups[i] && !['bone', 'skin', 'eye', 'tendon', 'neck'].includes(b.groups[i]); let hit = one(x, y);
    if (!ok(hit)) for (const [dx, dy] of [[9, 0], [-9, 0], [0, 9], [0, -9], [15, 11], [-15, 11], [15, -11], [-15, -11]]) { const h = one(x + dx, y + dy); if (ok(h)) { hit = h; break; } }
    if (!ok(hit) && b.groups[hit] === 'tendon') hit = b.groups.indexOf('quads');
    R.setRenderTarget(null); R.setClearColor(cc, ca); this.C.clearViewOffset(); b.mesh.material = b.mat; hide.forEach(o => o.visible = true); R.shadowMap.enabled = sh; R.shadowMap.autoUpdate = true; this.need = true;
    return ok(hit) ? b.groups[hit] : null;
  }
  tick(dt) {
    const v = this.view, g = this.goal, k = this.still ? 1 : 1 - Math.exp(-dt * 7); if (this.spin) g.az += this.spin * dt;
    let d = 0; for (const n in v) { const e = g[n] - v[n]; d += Math.abs(e); v[n] += e * k; }
    if (d > .0004 || this.spin) this.need = true; if (this.body && this.body.stepPaint(this.still ? 9 : dt)) this.need = true;
    if (!this.need) return; this.need = false;
    const ce = Math.cos(v.el), C = this.C; C.position.set(v.tx + v.dist * ce * Math.sin(v.az), Math.max(.12, v.ty + v.dist * Math.sin(v.el)), v.tz + v.dist * ce * Math.cos(v.az)); C.lookAt(v.tx, v.ty, v.tz);
    // الإضاءة تتبع الكاميرا جزئياً حتى تبقى العضلات واضحة من كل الجهات
    const a = v.az; this.key.position.set(v.tx + 3.2 * Math.sin(a + .75), 3.6, v.tz + 3.2 * Math.cos(a + .75)); this.key.target.position.set(v.tx, .7, v.tz); this.rim.position.set(3 * Math.sin(a + 2.7), 2, 3 * Math.cos(a + 2.7));
    this.R.render(this.S, C); if (this.blank != null) this.prove();
  }
  // بعض الأجهزة تعطي لوحة رسم ميتة: كل شيء يعمل بلا خطأ ولا يظهر شيء. نقرأ سطراً من أول الرسمات، وإذا بقي فارغاً نطلب لوحة جديدة
  prove() {
    const g = this.R.getContext(), w = g.drawingBufferWidth, b = new Uint8Array(w * 4); if (g.isContextLost()) return;
    g.readPixels(0, g.drawingBufferHeight >> 1, w, 1, g.RGBA, g.UNSIGNED_BYTE, b);
    for (let i = 3; i < b.length; i += 4) if (b[i]) { this.blank = null; return; }
    this.need = true; if (++this.blank > 5) { this.blank = null; this.ondead && this.ondead(); }
  }
  dispose() { this._ro.disconnect(); this.R.dispose(); this.R.forceContextLoss(); }
}
window.Engine = { Body, Stage, fetchJSON, V, clamp, lerp, smooth, D2R };
})();
