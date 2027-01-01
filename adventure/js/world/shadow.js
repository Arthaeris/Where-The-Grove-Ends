// SHADOWS WITH HALF THE WORK. What moves (creatures, gates, lifts) casts its shadow anew in every picture. The land, its cliffs and its plants (STILL) do so in every second one and are kept in between:
// both lie in the same light, so nothing trembles. As soon as the light or the place jumps, everything is made anew at once
import * as THREE from 'three';
import { SHADE } from '../../../game/creatures/src/engine/thrift.js';
import { STILL, see, leafy, quilts, stitch, shown } from './unseen.js';
// only the distance counts. The colours that came with it were painted for nobody
THREE.Object3D.prototype.onBeforeShadow = (r, o, c, sc, g, m) => { m.colorWrite = false; };
export function shadows(gl, LOOK) {
  const all = gl.shadowMap.render, at = new THREE.Vector3(1e9, 0, 0), dir = new THREE.Vector3(), D = new THREE.Vector3(), nop = () => {}; let kept = null, odd = false, size = 0; const few = { isScene: true, visible: true, layers: new THREE.Layers(), children: [], traverse() {} };
  // a shadow is only a distance. The empty colours that belong to its picture need not be written into the memory
  const pale = x => { const g = gl.getContext(); gl.state.bindFramebuffer(g.FRAMEBUFFER, gl.properties.get(x).__webglFramebuffer); g.invalidateFramebuffer(g.FRAMEBUFFER, [g.COLOR_ATTACHMENT0]); };
  const copy = (a, b) => { const g = gl.getContext(), s = gl.state, f = x => gl.properties.get(x).__webglFramebuffer; s.bindFramebuffer(g.READ_FRAMEBUFFER, f(a)); s.bindFramebuffer(g.DRAW_FRAMEBUFFER, f(b)); g.blitFramebuffer(0, 0, a.width, a.height, 0, 0, a.width, a.height, g.DEPTH_BUFFER_BIT, g.NEAREST); s.bindFramebuffer(g.READ_FRAMEBUFFER, null); s.bindFramebuffer(g.DRAW_FRAMEBUFFER, null); };
  gl.shadowMap.render = function (lights, scene, camera) {
    if (LOOK.off.shadows) return;
    if (!lights.length) return; const mask = camera.layers.mask, color = gl.state.buffers.color;
    if (scene !== window.world?.scene || lights.length > 1) { camera.layers.enable(SHADE); all.call(this, lights, scene, camera); camera.layers.mask = mask; color.setMask(true); return; }
    const sun = lights[0], sh = sun.shadow, to = sun.target.position, back = gl.getRenderTarget(); D.copy(sun.position).sub(to).normalize(); odd = !odd;
    const anew = !sh.map || !kept || see.all || see.check || !odd || to.distanceToSquared(at) > 0.5 || D.dot(dir) < 0.9997 || sh.camera.right !== size;
    if (anew) {
      odd = false; at.copy(to); dir.copy(D); size = sh.camera.right; color.setMask(true); sh.updateMatrices(sun, camera); stitch(sh.getFrustum()); few.children.length = 0;
      for (const m of leafy) if (shown(m) && m.count) { m.full = m.geometry; m.geometry = m.bare; few.children.push(m); } for (const m of quilts) if (shown(m) && m.castShadow) { m.full = m.geometry; m.geometry = m.quilt.shade; few.children.push(m); }
      camera.layers.mask = 1 << STILL; try { all.call(this, lights, few, camera); } finally { for (const m of few.children) m.geometry = m.full; }
      if (LOOK.off.keep) { kept = null; } else { const t = sh.map.depthTexture; if (!kept || kept.width !== sh.map.width) { kept?.depthTexture.dispose(); kept?.dispose(); const d = new THREE.DepthTexture(sh.map.width, sh.map.height, t.type); d.format = t.format; kept = new THREE.WebGLRenderTarget(sh.map.width, sh.map.height, { depthTexture: d }); gl.initRenderTarget(kept); } copy(sh.map, kept); }
    } else copy(kept, sh.map);
    const turn = sh.updateMatrices, clear = gl.clear; sh.updateMatrices = nop; gl.clear = nop; camera.layers.mask = 1 | 1 << SHADE; few.children.length = 0; for (const o of scene.children) if (o.visible && !o.quilt && !o.userData.plants) few.children.push(o); try { all.call(this, lights, few, camera); } finally { sh.updateMatrices = turn; gl.clear = clear; camera.layers.mask = mask; color.setMask(true); pale(sh.map); gl.setRenderTarget(back); }
  };
}
