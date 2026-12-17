// 1950s: a mint bakelite table set with a cream grille on a blond sideboard,
// sitting on a crocheted doily (of course). Pale pink walls with a picture
// rail, a venetian blind half open on a sunny afternoon, a checked lino
// floor and a plate of lamingtons that nobody is allowed to touch yet.
import { D } from '../common.js';

export default {
  W: 0.44, cab: { l: 0.06, r: 0.19, t: 0.07, b: 0.08 }, stand: 0.82, depth: 0.7, aspect: 0.78,
  radii: (sx, sy) => { const r = Math.min(sx, sy) * 0.2; return [r, r, r, r]; },
  knob: (sx, sy) => [sx + 0.115, sy * 0.66, 0.024],
  glow: [0.85, 0.88, 0.9],
  glsl: `
#define KEY_DIR vec3(-0.6, 0.65, 0.65)
#define KEY_COL vec3(1.0, 0.92, 0.78)*1.45
#define AMB_TOP vec3(0.32, 0.29, 0.29)
#define AMB_BOT vec3(0.2, 0.15, 0.12)
#define LAMP_POS vec3(-S.x - 0.6, S.y + 0.2, 0.0)
#define LAMP_COL vec3(1.0, 0.9, 0.7)*0.7
#define BACKDROP vec3(0.12, 0.09, 0.08)
#define GRADE(c) (c*vec3(1.02, 1.0, 0.97))
` + D + `
vec2 mapTV(vec3 p){
  float L = -S.x - 0.06, R = S.x + 0.19, T = S.y + 0.07, B = -S.y - 0.08;
  vec3 c = vec3((L + R)*0.5, (T + B)*0.5, -0.18);
  vec3 hb = vec3((R - L)*0.5, (T - B)*0.5, 0.19);
  float bound = sdBox(p - c - vec3(0.0, 0.15, 0.0), hb + vec3(0.06, 0.21, 0.06));
  if (bound > 0.12) return vec2(bound, 0.0);
  // rounded bakelite body, a bit fuller at the front
  float body = sdRBox(p - c, hb, 0.06);
  body = smin(body, sdRBox(p - vec3(c.x, c.y, -0.06), vec3(hb.x - 0.01, hb.y - 0.01, 0.06), 0.05), 0.03);
  float hole = sdRRect(p.xy, S + 0.012, uSR + 0.012);
  body = max(body, -extrude(p.z - 0.01, hole, 0.03));
  vec2 res = vec2(body, 1.0);
  res = U(res, vec2(extrude(p.z + 0.01, screenD(p), 0.004), 3.0));
  // chrome trim ring around the screen
  float ring = extrude(p.z - 0.0, abs(sdRRect(p.xy, S + 0.016, uSR + 0.016)) - 0.005, 0.006);
  res = U(res, vec2(ring, 5.0));
  // cream grille on the right with gold bars
  vec2 gc = vec2(S.x + 0.115, -S.y*0.42);
  float grille = sdRRect(p.xy - gc, vec2(0.058, S.y*0.44), vec4(0.03));
  res = U(res, vec2(extrude(p.z - 0.008, grille, 0.008), 6.0));
  vec2 gb = p.xy - gc; gb.y = mod(gb.y, 0.028) - 0.014;
  float bars = max(sdBox2(gb, vec2(0.056, 0.0035)), grille);
  res = U(res, vec2(extrude(p.z - 0.017, bars, 0.003), 7.0));
  // channel knob that turns, and a smaller volume knob below it
  vec3 q = p - uKnobPos;
  float kn = sdCylZ(q - vec3(0.0, 0.0, -0.004), 0.034, 0.022, 0.01);
  vec2 qr = q.xy*rot(uKnob);
  kn = smin(kn, sdRBox(vec3(qr, q.z - 0.018), vec3(0.006, 0.028, 0.005), 0.003), 0.006);
  res = U(res, vec2(kn, 2.0));
  res = U(res, vec2(sdCylZ(q - vec3(0.0, -0.075, -0.006), 0.022, 0.016, 0.008), 2.0));
  // a little set of rabbit ears
  vec3 ap = p - vec3(c.x, T - 0.01, c.z);
  res = U(res, vec2(sdEll(ap, vec3(0.05, 0.022, 0.04)), 2.0));
  vec3 ae = ap; ae.x = abs(ae.x);
  res = U(res, vec2(sdCap(ae, vec3(0.008, 0.015, 0.0), vec3(0.16, 0.3, -0.04), 0.003), 5.0));
  res = U(res, vec2(sdSph(ae - vec3(0.16, 0.3, -0.04), 0.007), 5.0));
  return res;
}

vec2 mapRoom(vec3 p){
  float B = -S.y - 0.08;
  vec2 res = vec2(p.y - uFloor, 8.0);
  // wall with a window on the left
  vec2 wc = vec2(-S.x - 0.62, S.y + 0.02), wh = vec2(0.3, 0.34);
  float wall = max(p.z - uWall, -(p.z - uWall + 0.12));
  wall = max(wall, -sdBox2(p.xy - wc, wh));
  res = U(res, vec2(wall, 12.0));
  res = U(res, vec2(p.z - (uWall - 1.2), 15.0));
  float frame = max(abs(sdBox2(p.xy - wc, wh + 0.02)) - 0.02, abs(p.z - uWall - 0.01) - 0.022);
  res = U(res, vec2(frame, 16.0));
  // venetian blind: tilted slats, half open
  vec3 bp = p - vec3(wc.x, wc.y, uWall - 0.03);
  float row = 0.03;
  vec3 sl = bp; sl.y = mod(sl.y + 0.6, row) - row*0.5;
  sl.yz *= rot(0.75);
  float slats = sdBox(sl, vec3(wh.x - 0.005, 0.0012, 0.013));
  slats = max(slats, abs(bp.y) - wh.y + 0.005);
  res = U(res, vec2(slats, 18.0));
  // picture rail and skirting
  res = U(res, vec2(sdBox(p - vec3(0.0, S.y + 0.48, uWall + 0.01), vec3(20.0, 0.012, 0.012)), 16.0));
  res = U(res, vec2(sdBox(p - vec3(0.0, uFloor + 0.06, uWall + 0.01), vec3(20.0, 0.06, 0.012)), 16.0));
  // blond sideboard on tapered legs
  float top = B - 0.003, sbw = S.x + 0.42;
  vec3 sp = p - vec3(0.06, top - 0.2, -0.18);
  float sb = sdRBox(sp, vec3(sbw, 0.2, 0.24), 0.012);
  vec3 dq = sp; dq.x = abs(dq.x);
  float doors = abs(sdBox2(vec2(mod(dq.x, sbw*0.5) - sbw*0.25, dq.y), vec2(sbw*0.25 - 0.006, 0.18))) - 0.0015;
  sb = max(sb, -max(doors, abs(sp.z - 0.24) - 0.004));
  res = U(res, vec2(sb, 9.0));
  vec3 lg = sp - vec3(0.0, -0.2, 0.0); lg.x = abs(lg.x) - sbw + 0.08; lg.z = abs(lg.z) - 0.16;
  res = U(res, vec2(sdRoundCone(lg, vec3(0.0), vec3(0.03, uFloor - (top - 0.4), 0.03), 0.016, 0.009), 9.0));
  // crocheted doily under the set
  vec3 dp = p - vec3(0.05, top + 0.002, -0.16);
  res = U(res, vec2(sdCyl(dp, 0.3, 0.0015, 0.001), 13.0));
  // plate of lamingtons on the right of the sideboard
  vec3 pl = p - vec3(S.x + 0.31, top, 0.02);
  res = U(res, vec2(sdCyl(pl - vec3(0.0, 0.006, 0.0), 0.11, 0.004, 0.003), 14.0));
  float lam = 1e5;
  for (int i = 0; i < 5; i++){
    float fi = float(i);
    vec3 lq = pl - vec3(cos(fi*1.26)*0.055*step(0.5, fi), 0.03 + 0.04*step(4.5, fi), sin(fi*1.26)*0.055*step(0.5, fi));
    if (i == 4) lq = pl - vec3(0.0, 0.065, 0.0);
    lq.xz *= rot(fi*0.7);
    lam = min(lam, sdRBox(lq, vec3(0.024), 0.006));
  }
  res = U(res, vec2(lam, 10.0));
  // vase of flowers on the left of the sideboard
  vec3 vp = p - vec3(-S.x - 0.2, top, -0.15);
  res = U(res, vec2(sdRoundCone(vp, vec3(0.0, 0.02, 0.0), vec3(0.0, 0.14, 0.0), 0.04, 0.022), 17.0));
  float fl = 1e5, stem = 1e5;
  for (int i = 0; i < 5; i++){
    float fi = float(i), a = fi*1.26;
    vec3 tip = vec3(cos(a)*0.07, 0.3 + 0.03*sin(fi*2.1), sin(a)*0.05);
    stem = min(stem, sdCap(vp, vec3(0.0, 0.12, 0.0), tip, 0.003));
    fl = min(fl, sdSph(vp - tip, 0.026));
  }
  res = U(res, vec2(stem, 19.0));
  res = U(res, vec2(fl, 20.0));
  return res;
}

void material(float id, vec3 p, vec3 n, inout vec3 alb, inout float rough, inout float spec, inout vec3 emi){
  if (id < 1.5){ alb = vec3(0.55, 0.78, 0.66); rough = 0.18; spec = 0.08;
  } else if (id < 2.5){ alb = vec3(0.9, 0.86, 0.74); rough = 0.22; spec = 0.08;
  } else if (id < 3.5){ alb = vec3(0.02); rough = 0.05; spec = 0.08;
  } else if (id < 5.5){ alb = vec3(0.7); rough = 0.1; spec = 0.8;
  } else if (id < 6.5){ alb = vec3(0.86, 0.8, 0.66)*(0.85 + 0.15*step(0.5, fract(p.x*300.0))); rough = 0.95;
  } else if (id < 7.5){ alb = vec3(0.8, 0.62, 0.25); rough = 0.25; spec = 0.8;
  } else if (id < 8.5){
    // checked lino
    float c = checker(p.xz, 0.15);
    alb = mix(vec3(0.85, 0.82, 0.74), vec3(0.25, 0.35, 0.32), c)*(0.92 + 0.08*vnoise(p*40.0)); rough = 0.35; spec = 0.06;
  } else if (id < 9.5){
    float g = woodGrain(p, 0.9);
    alb = mix(vec3(0.66, 0.5, 0.3), vec3(0.8, 0.66, 0.44), g); rough = 0.35; spec = 0.06;
  } else if (id < 10.5){
    // chocolate and coconut
    float coco = step(0.62, hash13(floor(p*900.0)));
    alb = mix(vec3(0.22, 0.12, 0.06), vec3(0.95, 0.92, 0.85), coco); rough = 0.9;
  } else if (id < 12.5){ alb = vec3(0.9, 0.76, 0.74)*(0.95 + 0.05*vnoise(p*30.0)); rough = 0.9;
  } else if (id < 13.5){
    vec2 q = p.xz - vec2(0.05, -0.16); float r = length(q), a = atan(q.y, q.x);
    float lace = step(0.5, fract(r*60.0 + 0.5*sin(a*12.0))) * step(0.3, fract(a*24.0/6.2832));
    alb = mix(vec3(0.66, 0.5, 0.3), vec3(0.97, 0.95, 0.9), lace); rough = 1.0;
  } else if (id < 14.5){ alb = vec3(0.95, 0.95, 0.92); rough = 0.12; spec = 0.2;
  } else if (id < 15.5){
    // sunny backyard through the blinds: sky, a paling fence and a lemon tree
    vec2 q = p.xy - vec2(-S.x - 0.62, S.y);
    vec3 sky = mix(vec3(1.0, 0.92, 0.75), vec3(0.5, 0.72, 0.95), smoothstep(-0.3, 0.6, q.y));
    float fence = step(q.y, -0.12)*(0.8 + 0.2*step(0.5, fract(q.x*25.0)));
    vec3 col = mix(sky, vec3(0.6, 0.5, 0.38)*fence, step(q.y, -0.12));
    float tree = length((q - vec2(0.18, 0.08))*vec2(1.0, 1.3)) - 0.2 + 0.05*fbm(vec3(q*12.0, 2.0));
    col = mix(vec3(0.25, 0.4, 0.2), col, smoothstep(0.0, 0.01, tree));
    float lemons = step(0.93, hash12(floor(q*40.0)))*step(tree, 0.0);
    col = mix(col, vec3(1.0, 0.85, 0.2), lemons);
    alb = vec3(0.0); emi = col*1.6;
  } else if (id < 16.5){ alb = vec3(0.95, 0.93, 0.88); rough = 0.4; spec = 0.05;
  } else if (id < 17.5){ alb = vec3(0.3, 0.45, 0.7); rough = 0.1; spec = 0.4;
  } else if (id < 18.5){ alb = vec3(0.93, 0.9, 0.82); rough = 0.5;
  } else if (id < 19.5){ alb = vec3(0.2, 0.4, 0.15); rough = 0.6;
  } else { alb = mix(vec3(0.95, 0.5, 0.6), vec3(1.0, 0.85, 0.3), step(0.5, hash13(floor(p*30.0)))); rough = 0.6;
  }
}
`
};
