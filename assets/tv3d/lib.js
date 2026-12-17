// Shared GLSL for the TV rooms. Each era (eras.js) supplies mapTV, mapRoom,
// material() and a few light #defines; this file supplies everything else.
// World units are metres. The TV screen sits on the plane z = 0, centred on
// the origin, and the page's HTML screen is laid exactly over it.

export const VERT = `#version 300 es
in vec2 aPos;
void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;

export const HEAD = `#version 300 es
precision highp float;
out vec4 outColor;
uniform vec2 uRes;      // canvas size, device px
uniform float uPx;      // css px per device px
uniform vec2 uScreenC;  // screen centre, css px from canvas top-left
uniform float uPpm;     // css px per metre on the screen plane
uniform vec3 uEye;      // camera position, metres
uniform vec2 uSH;       // screen half size, metres
uniform vec4 uSR;       // screen corner radii (tr, br, tl, bl), metres
uniform float uFloor;   // floor height
uniform float uWall;    // back wall depth
uniform vec3 uKnobPos;  // channel knob centre
uniform float uKnob;    // channel knob turn, radians
uniform vec3 uGlow;     // light thrown by the screen
uniform float uAA;      // samples per axis (1 or 2)
uniform float uTime;
#define S uSH
#define PI 3.14159265
`;

export const LIB = `
float hash13(vec3 p){ p = fract(p*0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y)*p.z); }
float hash12(vec2 p){ vec3 q = fract(vec3(p.xyx)*0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y)*q.z); }
float vnoise(vec3 p){
  vec3 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f);
  return mix(mix(mix(hash13(i), hash13(i + vec3(1,0,0)), f.x), mix(hash13(i + vec3(0,1,0)), hash13(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash13(i + vec3(0,0,1)), hash13(i + vec3(1,0,1)), f.x), mix(hash13(i + vec3(0,1,1)), hash13(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++){ s += a*vnoise(p); p = p*2.03 + 7.1; a *= 0.5; } return s; }

mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
vec2 U(vec2 a, vec2 b){ return a.x < b.x ? a : b; }
float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.0)/k; return min(a, b) - h*h*k*0.25; }

float sdBox(vec3 p, vec3 b){ vec3 q = abs(p) - b; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0); }
float sdRBox(vec3 p, vec3 b, float r){ return sdBox(p, b - r) - r; }
float sdBox2(vec2 p, vec2 b){ vec2 q = abs(p) - b; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0); }
// rounded rectangle, r = (topRight, bottomRight, topLeft, bottomLeft)
float sdRRect(vec2 p, vec2 b, vec4 r){
  r.xy = (p.x > 0.0) ? r.xy : r.zw; r.x = (p.y > 0.0) ? r.x : r.y;
  vec2 q = abs(p) - b + r.x; return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r.x;
}
float extrude(float pz, float d2, float h){ vec2 w = vec2(d2, abs(pz) - h); return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)); }
float sdSph(vec3 p, float r){ return length(p) - r; }
float sdEll(vec3 p, vec3 r){ float k0 = length(p/r); float k1 = length(p/(r*r)); return k0*(k0 - 1.0)/k1; }
// cylinder along y: radius r, half height h, edge rounding rr
float sdCyl(vec3 p, float r, float h, float rr){
  vec2 d = vec2(length(p.xz) - r + rr, abs(p.y) - h + rr);
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)) - rr;
}
// cylinder along z (dials, speakers, records seen face-on)
float sdCylZ(vec3 p, float r, float h, float rr){ return sdCyl(p.xzy, r, h, rr); }
float sdCap(vec3 p, vec3 a, vec3 b, float r){ vec3 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba)/dot(ba, ba), 0.0, 1.0); return length(pa - ba*h) - r; }
float sdTorus(vec3 p, float R, float r){ return length(vec2(length(p.xz) - R, p.y)) - r; }
float sdTorusZ(vec3 p, float R, float r){ return length(vec2(length(p.xy) - R, p.z)) - r; }
// capped cone along y, half height h, bottom radius r1, top radius r2
float sdCone(vec3 p, float h, float r1, float r2){
  vec2 q = vec2(length(p.xz), p.y);
  vec2 k1 = vec2(r2, h), k2 = vec2(r2 - r1, 2.0*h);
  vec2 ca = vec2(q.x - min(q.x, (q.y < 0.0) ? r1 : r2), abs(q.y) - h);
  vec2 cb = q - k1 + k2*clamp(dot(k1 - q, k2)/dot(k2, k2), 0.0, 1.0);
  float s = (cb.x < 0.0 && ca.y < 0.0) ? -1.0 : 1.0;
  return s*sqrt(min(dot(ca, ca), dot(cb, cb)));
}
float sdRoundCone(vec3 p, vec3 a, vec3 b, float r1, float r2){
  vec3 ba = b - a; float l2 = dot(ba, ba); float rr = r1 - r2; float a2 = l2 - rr*rr; float il2 = 1.0/l2;
  vec3 pa = p - a; float y = dot(pa, ba); float z = y - l2;
  vec3 xv = pa*l2 - ba*y; float x2 = dot(xv, xv); float y2 = y*y*l2; float z2 = z*z*l2;
  float k = sign(rr)*rr*rr*x2;
  if (sign(z)*a2*z2 > k) return sqrt(x2 + z2)*il2 - r2;
  if (sign(y)*a2*y2 < k) return sqrt(x2 + y2)*il2 - r1;
  return (sqrt(x2*a2*il2) + y*rr)*il2 - r1;
}
// angular repetition around y; returns the point in the first sector
vec3 polarY(vec3 p, float n){ float a = atan(p.z, p.x); float s = 2.0*PI/n; a = mod(a + s*0.5, s) - s*0.5; float r = length(p.xz); return vec3(r*cos(a), p.y, r*sin(a)); }
vec2 polar2(vec2 p, float n){ float a = atan(p.y, p.x); float s = 2.0*PI/n; a = mod(a + s*0.5, s) - s*0.5; float r = length(p); return vec2(r*cos(a), r*sin(a)); }

// the screen hole every TV shares
float screenD(vec3 p){ return sdRRect(p.xy, S, uSR); }

// surface patterns
float woodGrain(vec3 p, float scale){ float n = fbm(p*vec3(1.2, 18.0, 18.0)*scale); return 0.5 + 0.5*sin((p.y*90.0 + p.z*40.0)*scale + n*9.0); }
float planks(vec2 p, float w, float len){ float row = floor(p.y/w); float x = p.x + hash12(vec2(row, 3.0))*len; float seam = min(fract(p.y/w), 1.0 - fract(p.y/w))*w; float end = min(fract(x/len), 1.0 - fract(x/len))*len; return smoothstep(0.0, 0.0025, min(seam, end)); }
float checker(vec2 p, float s){ vec2 q = floor(p/s); return mod(q.x + q.y, 2.0); }
float weave(vec3 p, float f){ return 0.75 + 0.25*sin(p.x*f)*sin(p.y*f + p.z*f); }
`;

// lighting, raymarching and post; needs the era's map functions above it
export const MAIN = `
vec2 map(vec3 p){ return U(mapTV(p), mapRoom(p)); }

vec3 calcNormal(vec3 p, float t){
  float e = 0.0004*max(1.0, t);
  vec2 k = vec2(1.0, -1.0);
  return normalize(k.xyy*map(p + k.xyy*e).x + k.yyx*map(p + k.yyx*e).x + k.yxy*map(p + k.yxy*e).x + k.xxx*map(p + k.xxx*e).x);
}
float softShadow(vec3 ro, vec3 rd, float k){
  float res = 1.0, t = 0.012;
  for (int i = 0; i < 64; i++){
    float h = map(ro + rd*t).x;
    res = min(res, k*h/t);
    t += clamp(h, 0.006, 0.08);
    if (res < 0.003 || t > 4.0) break;
  }
  res = clamp(res, 0.0, 1.0);
  return res*res*(3.0 - 2.0*res);
}
float calcAO(vec3 p, vec3 n){
  float o = 0.0, s = 1.0;
  for (int i = 0; i < 5; i++){ float h = 0.012 + 0.05*float(i); o += (h - map(p + n*h).x)*s; s *= 0.8; }
  return clamp(1.0 - 2.4*o, 0.0, 1.0);
}
vec3 aces(vec3 x){ return clamp((x*(2.51*x + 0.03))/(x*(2.43*x + 0.59) + 0.14), 0.0, 1.0); }

vec3 render(vec2 fc){
  vec2 css = vec2(fc.x, uRes.y - fc.y)*uPx;
  vec3 P = vec3((css.x - uScreenC.x)/uPpm, (uScreenC.y - css.y)/uPpm, 0.0);
#ifndef SEE_THROUGH
  if (screenD(P) < -2.0/uPpm) return vec3(0.02);
#endif
  vec3 ro = uEye, rd = normalize(P - uEye);
  float t = max(0.0, (uEye.z - FRONT)/max(-rd.z, 0.05));
  vec2 h = vec2(1.0, 0.0);
  float pix = uPx/(uPpm*uEye.z);
  bool hit = false;
  for (int i = 0; i < 150; i++){
    h = map(ro + rd*t);
    if (h.x < 0.35*pix*t){ hit = true; break; }
    t += h.x*0.92;
    if (t > 16.0) break;
  }
  if (!hit) return BACKDROP;
  vec3 p = ro + rd*t;
  vec3 n = calcNormal(p, t);
  vec3 alb = vec3(0.5); float rough = 0.6; float spec = 0.04; vec3 emi = vec3(0.0);
  material(h.y, p, n, alb, rough, spec, emi);
  vec3 L = normalize(KEY_DIR);
  float dif = max(dot(n, L), 0.0);
  if (dif > 0.0) dif *= softShadow(p + n*0.003, L, SHADOW_K);
  float ao = calcAO(p, n);
  vec3 hv = normalize(L - rd);
  float gloss = mix(500.0, 6.0, rough);
  float spe = pow(max(dot(n, hv), 0.0), gloss)*dif*(gloss + 8.0)/40.0;
  float fre = spec + (1.0 - spec)*pow(1.0 - max(dot(n, -rd), 0.0), 5.0);
  vec3 amb = mix(AMB_BOT, AMB_TOP, n.y*0.5 + 0.5)*ao;
  vec3 lv = LAMP_POS - p; float ld = length(lv); lv /= ld;
  float lamp = max(dot(n, lv), 0.0)/(1.0 + ld*ld*LAMP_FALL)*mix(0.55, 1.0, ao);
  vec3 sq = vec3(clamp(p.x, -S.x, S.x), clamp(p.y, -S.y, S.y), 0.01) - p;
  float sd = length(sq); sq /= sd;
  float glow = max(dot(n, sq), 0.0)*max(-sq.z, 0.0)/(1.0 + sd*sd*5.0)*ao;
  vec3 col = alb*(KEY_COL*dif + amb + LAMP_COL*lamp + uGlow*glow);
  col += KEY_COL*spe*mix(0.04, 1.0, spec)*(1.0 - rough*0.6);
  col += fre*(1.0 - rough)*mix(AMB_BOT, AMB_TOP*1.6, clamp(reflect(rd, n).y*0.5 + 0.6, 0.0, 1.0))*ao;
  col += emi;
  return col;
}

void main(){
  vec3 col = vec3(0.0);
  for (int j = 0; j < 2; j++){
    for (int i = 0; i < 2; i++){
      if (float(i) >= uAA || float(j) >= uAA) continue;
      col += render(gl_FragCoord.xy + (vec2(i, j) + 0.5)/uAA - 0.5);
    }
  }
  col /= uAA*uAA;
  col = aces(col*EXPOSURE);
  col = pow(col, vec3(1.0/2.2));
  vec2 uv = gl_FragCoord.xy/uRes;
  col *= mix(1.0, smoothstep(1.25, 0.35, length((uv - 0.5)*vec2(1.0, 1.25))), VIGNETTE);
  col = GRADE(col);
  col += (hash12(gl_FragCoord.xy + uTime) - 0.5)/255.0*2.0;
  outColor = vec4(col, 1.0);
}
`;
