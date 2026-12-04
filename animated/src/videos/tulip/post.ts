// Hand-rolled lens pass (no EffectComposer: that renders blank on CI): the scene is drawn into a multisampled render
// target with a depth texture, then one full-screen shader does a depth-aware bokeh gather (sharp things in front never
// smear into the blurred background) plus a directional motion blur for whip-pans, then three's tone mapping and sRGB.
import * as THREE from "three";

const VS = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const FS = /* glsl */ `
#include <common>
varying vec2 vUv;
uniform sampler2D tColor; uniform sampler2D tDepth; uniform vec2 res; uniform float cNear; uniform float cFar;
uniform float focus; uniform float maxR; uniform vec2 motion; uniform float glow;
float linz(float d) { float z = d * 2.0 - 1.0; return 2.0 * cNear * cFar / (cFar + cNear - z * (cFar - cNear)); }
float coc(float z) { return clamp(abs(1.0 / focus - 1.0 / z) * focus * 1.15, 0.0, 1.0); }
void main() {
  float zc = linz(texture2D(tDepth, vUv).r); float cc = coc(zc) * maxR;
  float mlen = length(motion);
  vec4 acc = vec4(0.0); float wsum = 0.0;
  const int N = 40; const float GA = 2.39996323;
  for (int i = 0; i < N; i++) {
    float fi = float(i) + 0.5; float r = sqrt(fi / float(N)); float a = fi * GA;
    vec2 off = vec2(cos(a), sin(a)) * r * cc + motion * (fi / float(N) - 0.5);
    vec2 uv = vUv + off / res;
    float zs = linz(texture2D(tDepth, uv).r); float cs = coc(zs) * maxR;
    float d = r * cc;
    // a sample counts if its own blur reaches this pixel, or if it lies behind (background never bleeds over sharp fronts)
    float w = clamp(cs - d + 1.0, 0.0, 1.0);
    if (mlen > 0.5) w = max(w, 0.35);
    vec3 col = texture2D(tColor, uv).rgb;
    acc += vec4(col * w, 0.0); wsum += w;
  }
  vec3 c0 = texture2D(tColor, vUv).rgb;
  vec3 col = wsum > 0.001 ? acc.rgb / wsum : c0;
  if (cc < 0.6 && mlen < 0.5) col = c0;
  // soft glow: lift the brightest warm pixels (lamps, windows) a touch
  vec3 b = max(col - 0.85, 0.0); col += b * glow;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export class LensPass {
  rt: THREE.WebGLRenderTarget | null = null; mat: THREE.ShaderMaterial; quad: THREE.Mesh; qs = new THREE.Scene(); qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  constructor() {
    this.mat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, depthTest: false, depthWrite: false, toneMapped: true,
      uniforms: { tColor: { value: null }, tDepth: { value: null }, res: { value: new THREE.Vector2(1080, 1920) }, cNear: { value: 0.05 }, cFar: { value: 900 }, focus: { value: 5 }, maxR: { value: 0 }, motion: { value: new THREE.Vector2() }, glow: { value: 0.35 } } });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat); this.quad.frustumCulled = false; this.qs.add(this.quad);
  }
  private ensure(gl: THREE.WebGLRenderer) {
    const v = gl.getDrawingBufferSize(new THREE.Vector2()); const w = v.x, h = v.y;
    if (this.rt && this.rt.width === w && this.rt.height === h) return;
    this.rt?.dispose(); const ctx = gl.getContext() as WebGL2RenderingContext; const half = !!ctx.getExtension("EXT_color_buffer_float") || !!ctx.getExtension("EXT_color_buffer_half_float");
    const dt = new THREE.DepthTexture(w, h); dt.type = THREE.UnsignedIntType;
    this.rt = new THREE.WebGLRenderTarget(w, h, { type: half ? THREE.HalfFloatType : THREE.UnsignedByteType, samples: 4, depthTexture: dt, depthBuffer: true });
    this.mat.uniforms.res.value.set(w, h);
  }
  /** focus = distance to the subject (m); blur = max radius in px at 1080 wide; motion = screen-space blur vector in px */
  render(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera, focus: number, blur: number, motion: [number, number]) {
    this.ensure(gl); const rt = this.rt!; const k = rt.width / 1080;
    gl.setRenderTarget(rt); gl.clear(); gl.render(scene, camera);
    const u = this.mat.uniforms; u.tColor.value = rt.texture; u.tDepth.value = rt.depthTexture; u.cNear.value = camera.near; u.cFar.value = camera.far; u.focus.value = Math.max(0.15, focus);
    u.maxR.value = blur * k; u.motion.value.set(motion[0] * k, motion[1] * k);
    gl.setRenderTarget(null); gl.render(this.qs, this.qc);
  }
}
