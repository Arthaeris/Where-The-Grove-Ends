// THE MATERIAL OF ALL PLANTS AND STONES: soft wrapped light, sky light from each thing's own up, a rim, light through leaves,
// moss or snow on top, a painted grain and wind. One material for everything
import * as THREE from 'three';
import { GRAIN, grain } from './grain.js';

export const FEET = 4;
export function matter() {
  const U = { uT: { value: 0 }, uWind: { value: new THREE.Vector3(0.8, 0.25, 0.55) }, uFeet: { value: Array.from({ length: FEET }, () => new THREE.Vector4(0, 1e5, 0, 1)) }, uRim: { value: new THREE.Color('#cfe8ff') }, uRimK: { value: 0.5 }, uFar: { value: 60 }, uCap: { value: new THREE.Vector4(1, 1, 1, 0) }, uSee: { value: new THREE.Vector4(0, 0, 0, 0) } };
  const MOVE = `
    vec3 transformed = position; mat3 iM = mat3(instanceMatrix); float is2 = dot(iM[1], iM[1]);
    vec3 iAt = instanceMatrix[3].xyz, wAt = (instanceMatrix * vec4(position, 1.0)).xyz; float iPh = dot(iAt, vec3(2.37, 1.91, 3.11));
    if (aAux.x + aAux.y > 0.0) {
      float g1 = sin(uT * 0.9 + dot(wAt, vec3(0.23, 0.19, 0.27))), g2 = sin(uT * 2.1 + iPh + wAt.x * 0.6 + wAt.z * 0.5), gust = 0.35 + 0.45 * g1 * g1 + 0.35 * g2;
      vec3 w = uWind * gust * aAux.x;
      vec3 lw = (w * iM) / is2; lw.y = lw.y * 0.5 - dot(lw.xz, lw.xz) * 0.55 / max(position.y, 0.3); transformed += lw;
      transformed += normal * sin(uT * 3.4 + iPh + position.x * 9.0 + position.y * 6.0 + position.z * 7.0) * aAux.y * 0.16;
    }`;
  const HEAD = `uniform float uT, uFar; uniform vec4 uCap; uniform vec3 uWind; attribute vec4 aAux;`;
  // two paints that look the same: m can let a plant fade away in front of the eye, solid cannot. A graphics chip has far less to do with what is solid, as it may leave out at once what lies behind
  // Whoever changes m (realms have colours of their own) changes solid with it
  const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), solid = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }); m.userData.loose = true;
  m.onBeforeCompile = s => {
    grain(Object.assign(s.uniforms, U));
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${HEAD}\nattribute vec4 aTone, aCap; attribute float aGone; varying float vGone; varying vec3 vTone, vObj, vUp, vCapC; varying vec4 vX; varying vec3 vAt;`)
      .replace('#include <color_vertex>', '').replace('#include <begin_vertex>', MOVE + `
        vec3 tone = aTone.rgb * aTone.rgb;
        #ifdef USE_INSTANCING_COLOR
          tone *= mix(vec3(1.0), instanceColor.rgb, aTone.a);
        #endif
        vGone = aGone; vTone = tone; vCapC = mix(aCap.rgb * aCap.rgb, uCap.rgb, uCap.a); vX = vec4(aCap.a, aAux.z * 4.0 * (0.86 + 0.14 * sin(uT * 1.7 + iPh)), aAux.w, dot(normal, vec3(0.0, 1.0, 0.0))); vObj = position + fract(iAt * 0.37) * 9.0; vAt = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz; vUp = normalize((viewMatrix * vec4(iM[1], 0.0)).xyz);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vTone, vObj, vUp, vCapC; varying vec4 vX; uniform vec3 uRim; uniform float uRimK; varying vec3 vAt; varying float vGone; uniform vec4 uSee;
      ${GRAIN}`)
      .replace('#include <clipping_planes_fragment>', s.solid_ ? '' : `if (vGone > 0.001 && vGone >= fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) * 0.998) discard; if (uSee.w > 0.5 && vGone < -0.5) { // what stands between the eye and the player is thinned out, dot by dot
          vec3 q = vAt - cameraPosition, l = uSee.xyz - cameraPosition; float L = length(l), a = dot(q, l) / L, r = length(q - l * (a / L)), keep = min(smoothstep(3.0, 3.9, length(q)), max(smoothstep(1.05, 1.4, r), smoothstep(L - 1.5, L - 0.9, a)));
          if (keep < 0.999 && keep <= fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) + 0.001) discard; }`)
      .replace('#include <color_fragment>', `float grain = n3(vObj * vec3(5.0, 3.0, 5.0)) * 0.6 + n3(vObj * 13.0) * 0.4 - 0.5; vec3 tone = vTone * (1.0 + grain * 0.2);
        if (vX.x > 0.004) { float up = vX.w + (n3(vObj * 3.6) + 0.5 * n3(vObj * 8.0) - 0.75) * 0.5, e = 1.0 - vX.x * 1.45, k = smoothstep(e, e + 0.13, up); tone *= 1.0 - 0.32 * smoothstep(e - 0.22, e, up) * (1.0 - k); tone = mix(tone, vCapC * (0.86 + 0.2 * k * smoothstep(e, 1.1, up) + grain * 0.22), k); }
        diffuseColor.rgb *= tone;`)
      .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal), nonPerturbedNormal = normal; float faceDirection = 1.0;')
      .replace('#include <lights_lambert_pars_fragment>', THREE.ShaderChunk.lights_lambert_pars_fragment.replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );', `float raw = dot(geometryNormal, directLight.direction), dotNL = smoothstep(-0.32, 1.05, raw) * 1.04;
        reflectedLight.directDiffuse += vX.z * directLight.color * BRDF_Lambert(material.diffuseColor) * vec3(0.95, 1.05, 0.45) * (0.35 * pow(saturate(dot(geometryViewDir, -directLight.direction) * 0.5 + 0.5), 2.0) + 0.2 * saturate(-raw));`))
      .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace(/getHemisphereLightIrradiance\( hemisphereLights\[ i \], geometryNormal \)/g, 'mix(hemisphereLights[i].groundColor, hemisphereLights[i].skyColor, 0.5 + 0.5 * dot(geometryNormal, vUp))'))
      .replace('#include <opaque_fragment>', `float fres = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0) * (0.35 + 0.65 * smoothstep(-0.3, 0.7, dot(normal, vUp)));
        outgoingLight += uRim * uRimK * fres * max(0.0, 1.0 - 1.7 * vX.z) * (0.25 + 0.75 * tone); float mx = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b)); if (mx > 0.5) outgoingLight *= (0.5 + 0.3 * (1.0 - exp((0.5 - mx) / 0.3))) / mx; outgoingLight += tone * vX.y;\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'grove-matter-8'; solid.onBeforeCompile = (s, r) => { s.solid_ = true; m.onBeforeCompile(s, r); }; solid.customProgramCacheKey = () => m.customProgramCacheKey() + ' solid';
  // shadows: the loose leaves cast none, their body does
  const d = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
  d.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${HEAD}`).replace('#include <begin_vertex>', MOVE + ' if (aAux.y > 0.02) transformed = vec3(0.0);'); };
  d.customProgramCacheKey = () => 'grove-matter-depth-2';
  return { m, solid, d, U };
}
