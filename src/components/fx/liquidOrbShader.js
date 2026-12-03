// Liquid-glass orb: a raymarched SDF body with three satellite droplets that merge
// into it (smooth union), refracting a procedural studio environment — white strip
// lights, a small gold (#FFC204) softbox and a dark cyclorama — with chromatic
// dispersion, fresnel reflections and a gold rim. Output is premultiplied alpha.

export const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() { vUv = aPos; gl_Position = vec4(aPos, 0.0, 1.0); }
`

export const FRAG = `
precision highp float;
varying vec2 vUv;
uniform vec2 uRes;
uniform float uTime;
uniform mat3 uRot;
uniform vec3 uPtr;     // pointer in view space (object radius = 1)
uniform float uPull;   // 0..1, how strongly the nearest droplet reaches for the pointer
uniform float uView;   // half-size of the canvas in object units

const vec3 GOLD = vec3(1.0, 0.761, 0.016);

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

vec3 satA, satB, satC;

void satellites() {
  float t = uTime;
  satA = vec3(cos(t * 0.53), 0.42 * sin(t * 0.71), sin(t * 0.53)) * 0.8;
  satB = vec3(cos(t * 0.41 + 2.1) * 0.7, cos(t * 0.37 + 1.0) * 0.58, sin(t * 0.41 + 2.1) * 0.7);
  satC = vec3(sin(t * 0.29 + 4.0) * 0.5, -0.62 + 0.08 * sin(t * 0.6), cos(t * 0.29 + 4.0) * 0.5);
  // One droplet leans toward the pointer. The pointer is given in view space and
  // brought into object space with the same rotation map() applies.
  vec3 ptr = uRot * uPtr;
  vec3 reach = normalize(ptr + vec3(0.0001)) * 0.86;
  satA = mix(satA, reach, uPull);
}

float map(vec3 p) {
  vec3 q = uRot * p;
  float t = uTime;
  float body = length(q) - 0.64;
  body += 0.022 * sin(q.x * 5.0 + t * 1.1) * sin(q.y * 4.3 + t * 0.9) * sin(q.z * 4.7 + t * 0.7);
  float a = length(q - satA) - 0.2;
  float b = length(q - satB) - 0.15;
  float c = length(q - satC) - 0.12;
  float d = smin(body, a, 0.3);
  d = smin(d, b, 0.26);
  return smin(d, c, 0.24);
}

vec3 normalAt(vec3 p) {
  const vec2 k = vec2(1.0, -1.0);
  const float e = 0.0015;
  return normalize(k.xyy * map(p + k.xyy * e) + k.yyx * map(p + k.yyx * e) + k.yxy * map(p + k.yxy * e) + k.xxx * map(p + k.xxx * e));
}

// Studio environment (linear light). Mostly black so the orb reads as dark chrome
// glass on the black page: crisp white strips, a horizon band, one small gold box.
vec3 env(vec3 d, float g) {
  float phi = atan(d.x, d.z);
  float th = d.y;
  vec3 c = vec3(0.004) + vec3(0.018) * smoothstep(-0.1, 0.7, th);
  // horizon line: the classic chrome reflection band
  c += vec3(0.55) * smoothstep(0.035, 0.0, abs(th - 0.02)) * smoothstep(2.6, 1.2, abs(phi));
  // tall white strip, front-right
  c += vec3(2.6) * smoothstep(0.09, 0.04, abs(phi - 0.95)) * smoothstep(-0.55, -0.25, th) * smoothstep(0.92, 0.6, th);
  // second strip, front-left, dimmer
  c += vec3(1.1) * smoothstep(0.05, 0.02, abs(phi + 0.7)) * smoothstep(-0.2, 0.1, th) * smoothstep(0.8, 0.45, th);
  // thin white strip, back-left
  c += vec3(1.6) * smoothstep(0.06, 0.02, abs(phi + 2.2)) * smoothstep(-0.3, 0.0, th) * smoothstep(0.85, 0.5, th);
  // overhead softbox
  c += vec3(1.0) * smoothstep(0.72, 0.95, th) * smoothstep(-0.7, 0.5, d.z);
  // small gold softbox, low-left: the brand accent, not the fill
  c += g * GOLD * 1.05 * smoothstep(0.24, 0.07, length(vec2((phi + 1.25) * 0.8, th + 0.38)));
  // gold kicker from behind, picked up by the rim
  c += g * GOLD * 0.4 * smoothstep(0.35, 0.05, abs(abs(phi) - 2.95)) * smoothstep(-0.3, 0.1, th) * smoothstep(0.6, 0.2, th);
  return c;
}

void main() {
  satellites();
  float pix = 2.0 * uView / uRes.y;
  vec3 ro = vec3(0.0, 0.0, 6.0);
  vec3 rd = normalize(vec3(vUv * uView, 0.0) - ro);

  // bounding sphere
  float bR = 1.12;
  float bb = dot(ro, rd), cc = dot(ro, ro) - bR * bR, h = bb * bb - cc;
  vec3 col = vec3(0.0);
  float alpha = 0.0;
  float minD = max(length(cross(ro, rd)) - 0.66, 0.0); // approx. distance for the halo

  if (h > 0.0) {
    float t = -bb - sqrt(h), tEnd = -bb + sqrt(h);
    bool hit = false;
    float m = 1e3;
    for (int i = 0; i < 56; i++) {
      float d = map(ro + rd * t);
      m = min(m, d);
      if (d < 0.0008) { hit = true; break; }
      t += d * 0.95;
      if (t > tEnd) break;
    }
    minD = m;
    if (hit) {
      vec3 p = ro + rd * t;
      vec3 n = normalAt(p);
      float ndv = clamp(dot(n, -rd), 0.0, 1.0);
      float fr = 0.08 + 0.92 * pow(1.0 - ndv, 4.0);
      vec3 refl = env(reflect(rd, n), 1.0);

      // through the glass: march to the far wall, refract out with dispersion
      vec3 rdIn = refract(rd, n, 1.0 / 1.47);
      vec3 q = p - n * 0.01;
      float travel = 0.0;
      for (int i = 0; i < 20; i++) {
        float d = -map(q);
        if (d < 0.001) break;
        float s = max(d, 0.006);
        q += rdIn * s;
        travel += s;
      }
      vec3 nOut = -normalAt(q);
      vec3 rR = refract(rdIn, nOut, 1.44); if (dot(rR, rR) < 0.01) rR = reflect(rdIn, nOut);
      vec3 rG = refract(rdIn, nOut, 1.47); if (dot(rG, rG) < 0.01) rG = reflect(rdIn, nOut);
      vec3 rB = refract(rdIn, nOut, 1.51); if (dot(rB, rB) < 0.01) rB = reflect(rdIn, nOut);
      // gold is kept to reflections and the rim; seen through the lens it would flood the body
      vec3 refr = vec3(env(rR, 0.3).r, env(rG, 0.3).g, env(rB, 0.3).b);
      refr *= exp(-travel * vec3(0.5, 0.53, 0.6)); // smoked glass, barely warm

      // key light that follows the pointer
      vec3 L = normalize(vec3(uPtr.xy * 0.9, 1.4) + vec3(0.25, 0.35, 0.0));
      float spec = pow(max(dot(reflect(rd, n), L), 0.0), 90.0) * 2.2;
      float rim = pow(1.0 - ndv, 3.0) * (0.55 + 0.45 * smoothstep(-0.6, 0.8, -n.x - n.y * 0.4));

      col = mix(refr, refl, fr) + vec3(spec) + GOLD * rim * 0.22;
      alpha = 1.0;
    }
  }
  // anti-aliased silhouette (a thin gold edge where the body meets the page)
  if (alpha < 1.0) {
    alpha = 1.0 - smoothstep(0.0, pix * 1.5, minD);
    col = vec3(0.32) + GOLD * 0.12;
  }
  vec3 base = pow(1.0 - exp(-col * 1.15), vec3(1.0 / 2.2)); // tone curve + gamma
  // soft gold halo, fading to nothing well inside the canvas edge
  float halo = exp(-max(minD, 0.0) * 6.0) * 0.08 * (1.0 - alpha);
  gl_FragColor = vec4(base * alpha + GOLD * halo, alpha + halo * 0.7);
}
`
