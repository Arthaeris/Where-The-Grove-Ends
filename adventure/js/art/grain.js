// GRAIN FROM A TABLE. Ground, rock, plants and paths are painted with soft noise. To work it out for every point of the picture, 60 times a second, was most of what the graphics chip had to do.
// Here the same random numbers stand ready in two small blocks of 64 x 64 x 64, and the chip blends between them by itself.
//   GRAIN: the GLSL for h3(p) one random number, n3(p) soft noise from 0 to 1, lattice(i) four random numbers of a place. grain(uniforms) hands over the tables
import * as THREE from 'three';
const N = 64, H = N / 2, fr = x => x - Math.floor(x), h3 = (x, y, z) => { x = fr(Math.fround(x * 0.3183099 + 0.1)) * 17; y = fr(Math.fround(y * 0.3183099 + 0.1)) * 17; z = fr(Math.fround(z * 0.3183099 + 0.1)) * 17; return fr(x * y * z * (x + y + z)); };
let made = null;
function tables() {
  if (made) return made; const a = new Uint8Array(N ** 3), b = new Uint8Array(N ** 3 * 4); let o = 0;
  for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++, o++) { const x = i < H ? i : i - N, y = j < H ? j : j - N, z = k < H ? k : k - N, v = h3(x, y, z); a[o] = v * 255.99; b[o * 4] = v * 255.99; b[o * 4 + 1] = h3(x + 7.3, y + 7.3, z + 7.3) * 255.99; b[o * 4 + 2] = h3(x + 13.1, y + 13.1, z + 13.1) * 255.99; b[o * 4 + 3] = h3(x + 3.7, y + 3.7, z + 3.7) * 255.99; }
  const tex = (d, f, l) => { const t = new THREE.Data3DTexture(d, N, N, N); t.format = f; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.minFilter = t.magFilter = l ? THREE.LinearFilter : THREE.NearestFilter; t.unpackAlignment = 1; t.generateMipmaps = false; t.needsUpdate = true; return { value: t }; };
  return made = { grainA: tex(a, THREE.RedFormat, true), grainB: tex(b, THREE.RGBAFormat, false) };
}
export const grain = U => Object.assign(U, tables());
const BARE = /[?&]speed.*maths/.test(location.search); // the speed test compares the tables with the long sums of before
export const GRAIN = BARE ? `
float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
vec4 lattice(vec3 i) { return vec4(h3(i), h3(i + 7.3), h3(i + 13.1), h3(i + 3.7)); }
` : `
uniform highp sampler3D grainA, grainB;
float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x) { vec3 i = floor(x), f = x - i; return textureLod(grainA, (i + f * f * (3.0 - 2.0 * f) + 0.5) * ${(1 / N).toFixed(6)}, 0.0).r; }
vec4 lattice(vec3 i) { return texelFetch(grainB, ivec3(i) & ${N - 1}, 0); }
`;
// distance to the nearest of many points, to the second nearest, and a number for the nearest. room, edge: where in its cell a point may lie.
// Of the 27 cells around only those are asked that could still hold a nearer one
export const cellsOf = (room, edge) => `vec3 cell(vec3 x) { vec3 i = floor(x), f = x - i; float a = 9.0, b = 9.0, id = 0.0; for (int k = 0; k < 3; k++) for (int j = 0; j < 3; j++) for (int l = 0; l < 3; l++) { vec3 g = vec3(l == 2 ? -1 : l, j == 2 ? -1 : j, k == 2 ? -1 : k), q = max(max(g + ${edge.toFixed(3)} - f, f - g - ${(room + edge).toFixed(3)}), 0.0); if (dot(q, q) >= b) continue; vec4 h = lattice(i + g); vec3 r = g + h.xyz * ${room.toFixed(3)} + ${edge.toFixed(3)} - f; float d = dot(r, r); if (d < a) { b = a; a = d; id = h.w; } else if (d < b) b = d; } return vec3(sqrt(a), sqrt(b), id); }`;
