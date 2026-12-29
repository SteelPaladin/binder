/* 3D stage: cards rendered with three.js and a view-dependent foil shader. */
const Stage = (() => {
  const CW = 2.5, CH = 3.5, R = .127, T = .035, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let gl, scene, cam, host, raf = 0, leanX = 0, leanY = 0, seen = true, onEdge = null, active = null, onTap = null, tweens = [], last = 0, fixedSize = null;
  const VS = 'varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}';
  const FS = `precision highp float;varying vec2 u;varying vec3 n,v;uniform sampler2D map;uniform float foil,rare,alpha;uniform vec2 tilt;uniform vec4 win;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){vec4 t=texture2D(map,u);if(t.a<.02)discard;vec3 N=normalize(n);float d=max(dot(N,normalize(vec3(-.35,.5,1.))),0.);vec3 c=t.rgb*(.6+.41*d);
  float a=(u.x+u.y*.7)*1.6+tilt.x*1.7+tilt.y*1.3;vec3 rb=.5+.5*cos(6.283*(a+vec3(0.,.33,.67)));
  float s=u.x*.9+u.y*.45-.65+tilt.x*1.5-tilt.y*.8;float band=exp(-s*s*14.);
  float m=step(win.x,u.x)*step(u.x,win.z)*step(win.y,u.y)*step(u.y,win.w);float pn=(1.-smoothstep(.36,.5,u.y))*step(2.5,rare);float k=foil*mix(.04,1.,m)*(1.-.94*pn);
  if(rare>3.5){float e=abs(sin((u.x+u.y)*70.)*sin((u.x-u.y*1.4)*70.));k*=.62+.6*smoothstep(.55,.95,e);}
  vec3 f=rb*k*(.2+.75*band);
  if(rare>2.5){vec2 g=floor(u*vec2(75.,105.));float h=hash(g);vec2 q=fract(u*vec2(75.,105.))-.5;float tw=pow(max(0.,sin(h*40.+tilt.x*16.+tilt.y*13.)),12.);f+=vec3(1.)*step(.93,h)*tw*smoothstep(.35,.0,length(q))*m*foil*(1.-pn);}
  c=1.-(1.-c)*(1.-clamp(f,0.,1.));float bd=1.-step(.021,u.x)*step(u.x,.979)*step(.015,u.y)*step(u.y,.985);c+=band*(.05+.05*foil)+bd*band*.35;c+=pow(1.-max(dot(N,v),0.),3.)*.1;
  vec3 r=reflect(-v,N);c+=pow(max(dot(r,normalize(vec3(-.3,.45,1.))),0.),60.)*.13;gl_FragColor=vec4(c,t.a*alpha);}`;
  function init() {
    if (gl) return true; if (!window.THREE) return false;
    try { gl = new THREE.WebGLRenderer({ alpha: true, antialias: true }); } catch (e) { return false; }
    gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(28, 1, .1, 60); cam.position.z = 9.6;
    scene.add(new THREE.AmbientLight(0xffffff, .8)); const l = new THREE.DirectionalLight(0xffffff, .5); l.position.set(-2, 3, 6); scene.add(l);
    const e = gl.domElement; e.tabIndex = 0; e.setAttribute('role', 'img'); let p = null, moved = 0;
    e.addEventListener('pointerdown', ev => { p = { x: ev.clientX, y: ev.clientY }; moved = 0; try { e.setPointerCapture(ev.pointerId); } catch (_) { } if (active) active.held = true; });
    e.addEventListener('pointermove', ev => { if (!p) return; const dx = ev.clientX - p.x, dy = ev.clientY - p.y; moved += Math.abs(dx) + Math.abs(dy); p = { x: ev.clientX, y: ev.clientY }; if (active) { active.vy = dx * .011; const side = Math.cos(active.yaw) > 0; active.yaw += active.vy; if (side != Math.cos(active.yaw) > 0 && onEdge) onEdge(); active.pitch = Math.max(-1.1, Math.min(1.1, active.pitch + dy * .009)); } });
    const up = ev => { if (!p) return; p = null; if (active) { active.held = false; if (moved > 8) { const spin = active.yaw + active.vy * 9; active.goal = Math.round(spin / Math.PI) * Math.PI; } } if (moved <= 8 && ev.type == 'pointerup' && onTap) onTap(); };
    e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up);
    e.addEventListener('keydown', ev => { if (ev.key == 'Enter' || ev.key == ' ') { ev.preventDefault(); onTap && onTap(); } if (!active) return; if (ev.key == 'ArrowLeft') active.goal -= Math.PI; if (ev.key == 'ArrowRight') active.goal += Math.PI; });
    return true;
  }
  function size() { if (!host || fixedSize) return; const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; gl.setSize(w, h); fit(w / h); }
  function fit(asp) { cam.aspect = asp; const t = Math.tan(cam.fov * Math.PI / 360), need = Math.max(CH * 1.16 / 2 / t, CW * 1.13 / 2 / t / asp); cam.position.z = Math.min(16, need); cam.updateProjectionMatrix(); }
  const ro = new ResizeObserver(size);
  const eye = new IntersectionObserver(e => seen = e[e.length - 1].isIntersecting);
  function lean(x, y) { leanX = x; leanY = y; }
  function mount(el, tap, pan) { if (!init()) return false; host = el; gl.domElement.style.touchAction = pan ? 'pan-y' : 'none'; eye.disconnect(); eye.observe(el); seen = true; el.append(gl.domElement); ro.disconnect(); ro.observe(el); onTap = tap; size(); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); return true; }
  function clear() { tweens = []; active = null; if (!scene) return; for (const o of [...scene.children]) if (o.isGroup) remove(o); }
  function remove(o) { o.traverse(m => { if (m.isMesh) { m.geometry.dispose(); [].concat(m.material).forEach(x => { x.uniforms && x.uniforms.map.value.dispose(); x.dispose(); }); } }); scene.remove(o); }
  function stop() { cancelAnimationFrame(raf); ro.disconnect(); eye.disconnect(); clear(); if (gl) gl.domElement.remove(); host = null; onTap = null; }
  function shape() { const s = new THREE.Shape(), w = CW / 2, h = CH / 2; s.moveTo(-w + R, -h); s.lineTo(w - R, -h); s.absarc(w - R, -h + R, R, -Math.PI / 2, 0); s.lineTo(w, h - R); s.absarc(w - R, h - R, R, 0, Math.PI / 2); s.lineTo(-w + R, h); s.absarc(-w + R, h - R, R, Math.PI / 2, Math.PI); s.lineTo(-w, -h + R); s.absarc(-w + R, -h + R, R, Math.PI, Math.PI * 1.5); return s; }
  function tex(cv) { const t = new THREE.CanvasTexture(cv); t.anisotropy = 8; return t; }
  function mat(cv, foil, rare, win) { return new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, uniforms: { map: { value: tex(cv) }, foil: { value: foil }, rare: { value: rare }, alpha: { value: 1 }, tilt: { value: new THREE.Vector2() }, win: { value: new THREE.Vector4(...win) } } }); }
  function face() { return new THREE.PlaneGeometry(CW, CH); }
  const EDGE = ['#4a4540', '#aab3bd', '#b98a34', '#c9d6f0', '#e8c060'];
  function card(front, back, rare, plain) {
    const g = new THREE.Group(), F = plain ? 0 : [0, .16, .6, .78, .92][rare], win = rare > 2 ? [0, 0, 1, 1] : [.048, .3905, .952, .92];
    const f = new THREE.Mesh(face(), mat(front, F, rare, win)); f.position.z = T / 2 + .002; const b = new THREE.Mesh(face(), mat(back, 0, 0, [0, 0, 1, 1])); b.rotation.y = Math.PI; b.position.z = -T / 2 - .002;
    const e = new THREE.Mesh(new THREE.ExtrudeGeometry(shape(), { depth: T, bevelEnabled: false, curveSegments: 10 }), new THREE.MeshLambertMaterial({ color: EDGE[rare] })); e.position.z = -T / 2; e.scale.set(.998, .998, 1);
    g.add(e, f, b); Object.assign(g, { yaw: 0, pitch: 0, goal: 0, vy: 0, held: false, front: f, back: b, sway: Math.random() * 6 }); scene.add(g); return g;
  }
  function swapBack(g, cv) { const u = g.back.material.uniforms.map; u.value.dispose(); u.value = tex(cv); }
  function swapFront(g, cv) { const u = g.front.material.uniforms.map; u.value.dispose(); u.value = tex(cv); }
  function tween(ms, fn, ease = t => 1 - (1 - t) ** 3) { return new Promise(done => { if (reduce) { fn(1); return done(); } tweens.push({ t: 0, ms, fn, ease, done }); }); }
  function pose(g, sway) { const k = leanX || leanY ? .3 : 1, on = g === active; g.rotation.set(g.pitch + (sway ? Math.sin(g.sway * .8) * .05 * k : 0) + (on ? leanX : 0), g.yaw + (sway ? Math.sin(g.sway) * .13 * k : 0) + (on ? leanY : 0), 0); g.traverse(m => { if (m.isMesh && m.material.uniforms) { const s = Math.cos(g.rotation.y) >= 0 ? 1 : -1; m.material.uniforms.tilt.value.set(Math.sin(g.rotation.y) * s, Math.sin(g.rotation.x)); } }); }
  function loop(now) {
    const dt = Math.min(50, now - last); last = now; raf = requestAnimationFrame(loop); if (document.hidden || !seen) return;
    for (const w of [...tweens]) { w.t = Math.min(1, w.t + dt / w.ms); w.fn(w.ease(w.t)); if (w.t >= 1) { tweens.splice(tweens.indexOf(w), 1); w.done(); } }
    for (const g of scene.children) if (g.isGroup) { if (!g.held) { const k = 1 - Math.exp(-dt / 130); g.yaw += (g.goal - g.yaw) * k; g.pitch += -g.pitch * k; } if (!reduce) g.sway += dt / 1000; pose(g, g === active && !g.held && !reduce); }
    gl.render(scene, cam);
  }
  function snapshot(front, back, rare, yaw, pitch, w, h) { // a still of the 3D card for sharing
    if (!init()) return null; const keep = active, ratio = gl.getPixelRatio(), pz = cam.position.z, old = gl.getSize(new THREE.Vector2()); const hid = scene.children.filter(o => o.isGroup && o.visible); hid.forEach(o => o.visible = false);
    const g = card(front, back, rare); g.yaw = yaw; g.pitch = pitch; pose(g, false); gl.setPixelRatio(1); gl.setSize(w, h, false); fit(w / h); gl.render(scene, cam); const k = document.createElement('canvas'); k.width = w; k.height = h; k.getContext('2d').drawImage(gl.domElement, 0, 0); remove(g); hid.forEach(o => o.visible = true); gl.setPixelRatio(ratio); active = keep; cam.position.z = pz; if (host) size(); else gl.setSize(old.x || 1, old.y || 1); return k;
  }
  return { mount, stop, clear, card, tween, lean, set edge(f) { onEdge = f; }, remove, swapBack, swapFront, snapshot, get active() { return active; }, set active(g) { active = g; }, set tap(f) { onTap = f; }, label(t) { gl && gl.domElement.setAttribute('aria-label', t); }, reduce, init };
})();
