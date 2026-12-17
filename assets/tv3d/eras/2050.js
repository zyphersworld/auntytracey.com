// 2050s: a wraparound set in a lounge in low orbit. The frame's wings curve
// out towards you, the screen floats on a slim arm, and a round porthole
// looks back at Earth. A gum sapling grows under a glass dome (someone
// brought a bit of home), there's a handrail for when the gravity's off and
// a low curved couch that never quite sits flat.
import { D } from '../common.js';

export default {
  W: 1.0, cab: { l: 0.13, r: 0.13, t: 0.05, b: 0.05 }, stand: 0.5, depth: 0.9, aspect: 0.56,
  radii: (sx, sy) => { const r = Math.min(sx, sy); return [r * 0.28, r * 0.09, r * 0.27, r * 0.1]; },
  knob: null,
  glow: [1.0, 0.85, 1.0],
  glsl: `
#define KEY_DIR vec3(0.55, 0.45, 0.7)
#define KEY_COL vec3(1.0, 0.97, 0.92)*1.15
#define AMB_TOP vec3(0.3, 0.26, 0.36)
#define AMB_BOT vec3(0.14, 0.1, 0.18)
#define LAMP_POS vec3(-S.x - 0.6, S.y + 0.5, 0.3)
#define LAMP_COL vec3(1.0, 0.75, 0.9)*0.5
#define BACKDROP vec3(0.01, 0.01, 0.03)
#define GRADE(c) (c*vec3(1.02, 0.98, 1.04))
` + D + `
// the frame: flat around the screen, then wings that bend out towards you
vec2 frame(vec3 p){
  float hole = screenD(p);
  float face = sdRBox(p - vec3(0.0, 0.0, -0.025), vec3(S.x + 0.035, S.y + 0.045, 0.025), 0.02);
  face = max(face, -(hole + 0.002));
  vec2 r = vec2(face, 1.0);
  float R = 0.32, X = S.x + 0.02;
  vec3 q = vec3(abs(p.x) - X, p.y, p.z + 0.025);
  float shell = abs(length(vec2(q.x, q.z - R)) - R) - 0.022;
  shell = max(shell, -q.x);
  shell = max(shell, q.z - 0.1);
  shell = max(shell, abs(q.y) - (S.y + 0.045) + 0.1*smoothstep(0.0, 0.1, q.z));
  shell *= 0.7;
  return U(r, vec2(shell, 4.0));
}

vec2 mapTV(vec3 p){
  float bound = sdBox(p - vec3(0.0, (S.y + uFloor)*0.5, 0.0), vec3(S.x + 0.2, (S.y - uFloor)*0.5 + 0.08, 0.3));
  if (bound > 0.12) return vec2(bound, 0.0);
  vec2 res = frame(p);
  // a light seam along the inner edge of the wings
  vec3 q = vec3(abs(p.x) - S.x - 0.02, p.y, p.z);
  res = U(res, vec2(sdBox(q - vec3(0.0, 0.0, 0.0), vec3(0.004, S.y + 0.01, 0.004)), 3.0));
  // slim arm and a rounded foot
  float arm = sdCap(p, vec3(0.0, -S.y - 0.03, -0.06), vec3(0.0, uFloor + 0.05, -0.16), 0.022);
  res = U(res, vec2(arm, 2.0));
  res = U(res, vec2(sdEll(p - vec3(0.0, uFloor + 0.02, -0.16), vec3(0.22, 0.035, 0.16)), 1.0));
  return res;
}

vec2 mapRoom(vec3 p){
  vec2 res = vec2(p.y - uFloor, 8.0);
  // back wall with a round porthole
  vec2 pc = vec2(-S.x - 0.55, S.y*0.25);
  float wall = max(p.z - uWall, -(p.z - uWall + 0.2));
  wall = max(wall, -(length(p.xy - pc) - 0.42));
  res = U(res, vec2(wall, 9.0));
  res = U(res, vec2(sdTorusZ(p - vec3(pc, uWall + 0.01), 0.43, 0.035), 2.0));
  res = U(res, vec2(p.z - (uWall - 4.0), 10.0));
  // handrail along the wall
  vec3 hp = p - vec3(0.0, uFloor + 0.95, uWall + 0.08);
  res = U(res, vec2(sdCap(hp, vec3(-6.0, 0.0, 0.0), vec3(6.0, 0.0, 0.0), 0.02), 2.0));
  vec3 bp = hp; bp.x = mod(bp.x + 0.6, 1.2) - 0.6;
  res = U(res, vec2(sdCap(bp, vec3(0.0), vec3(0.0, 0.0, -0.08), 0.012), 2.0));
  // gum sapling under a glass dome, on the right
  vec3 gp = p - vec3(S.x + 0.5, uFloor, -0.1);
  res = U(res, vec2(sdCone(gp - vec3(0.0, 0.14, 0.0), 0.14, 0.09, 0.15) - 0.01, 11.0));
  res = U(res, vec2(sdCap(gp, vec3(0.0, 0.26, 0.0), vec3(0.015, 0.75, 0.01), 0.008), 13.0));
  vec3 lp = gp - vec3(0.0, 0.34, 0.0);
  float ly = floor(lp.y/0.055);
  lp.y = mod(lp.y, 0.055) - 0.0275;
  lp.xz *= rot(ly*1.3);
  lp = polarY(lp, 4.0);
  lp -= vec3(0.06, -0.012, 0.0);
  lp.xy *= rot(0.9 + 0.3*hash12(vec2(ly, 3.0)));
  float leaf = sdEll(lp, vec3(0.065, 0.004, 0.014));
  leaf = max(leaf, gp.y - 0.78); leaf = max(leaf, 0.32 - gp.y);
  res = U(res, vec2(leaf*0.8, 14.0));
  // low couch under the porthole, cushions puffed up a bit
  vec3 cp = p - vec3(-S.x - 0.8, uFloor, -0.12);
  float couch = sdRBox(cp - vec3(0.0, 0.16, 0.0), vec3(0.5, 0.1, 0.24), 0.09);
  couch = smin(couch, sdRBox(cp - vec3(0.0, 0.38, -0.2), vec3(0.5, 0.16, 0.06), 0.06), 0.06);
  vec3 cq = cp - vec3(0.0, 0.29, 0.02); cq.x = abs(cq.x) - 0.24;
  couch = smin(couch, sdEll(cq, vec3(0.23, 0.05, 0.2)), 0.04);
  res = U(res, vec2(couch, 15.0));
  return res;
}

void material(float id, vec3 p, vec3 n, inout vec3 alb, inout float rough, inout float spec, inout vec3 emi){
  if (id < 1.5){ alb = vec3(0.86, 0.78, 0.88); rough = 0.22; spec = 0.25;
  } else if (id < 2.5){ alb = vec3(0.8, 0.8, 0.84); rough = 0.25; spec = 0.6;
  } else if (id < 3.5){ alb = vec3(0.0); emi = vec3(1.0, 0.7, 0.95)*1.4;
  } else if (id < 4.5){
    // the wings are speakers: fine ribs and a lilac tint deepening outwards
    float t = clamp(p.z/0.1, 0.0, 1.0);
    alb = mix(vec3(0.82, 0.7, 0.86), vec3(0.6, 0.45, 0.68), t);
    alb *= 0.85 + 0.15*smoothstep(0.3, 0.5, abs(fract(p.y*90.0) - 0.5)); rough = 0.35; spec = 0.2;
  } else if (id < 8.5){
    vec2 g = abs(fract(p.xz*vec2(2.0, 2.0)) - 0.5);
    alb = vec3(0.42, 0.36, 0.48)*(1.0 - 0.15*step(0.48, max(g.x, g.y))); rough = 0.4; spec = 0.08;
  } else if (id < 9.5){
    vec2 g = abs(fract(vec2(p.x*1.6, p.y*1.1)) - 0.5);
    alb = vec3(0.7, 0.58, 0.72)*(1.0 - 0.12*step(0.485, max(g.x, g.y))); rough = 0.55;
  } else if (id < 10.5){
    // the view: stars, and the curve of the Earth along the bottom
    vec2 q = p.xy;
    float st = step(0.996, hash12(floor(q*90.0)))*(0.5 + 0.5*hash12(floor(q*90.0) + 7.0));
    vec3 col = vec3(0.01, 0.01, 0.03) + st*vec3(0.9, 0.9, 1.0);
    vec2 ec = vec2(0.6, -4.2); float r = length(q - ec) - 5.0;
    float land = smoothstep(0.55, 0.6, fbm(vec3(q*3.0, 1.0)));
    float cloud = smoothstep(0.55, 0.8, fbm(vec3(q*vec2(5.0, 9.0), 4.0)));
    vec3 earth = mix(vec3(0.05, 0.2, 0.5), vec3(0.55, 0.42, 0.22), land);
    earth = mix(earth, vec3(0.95), cloud*0.85);
    earth *= 0.35 + 0.65*smoothstep(-2.0, 0.0, r);
    col = mix(col, earth, step(r, 0.0));
    col += vec3(0.3, 0.55, 1.0)*exp(-abs(r)*14.0)*0.9;
    alb = vec3(0.0); emi = col*1.3;
  } else if (id < 11.5){ alb = vec3(0.92, 0.9, 0.9); rough = 0.3; spec = 0.2;
  } else if (id < 12.5){ alb = vec3(0.6, 0.7, 0.75)*0.25; rough = 0.02; spec = 0.9;
  } else if (id < 13.5){ alb = vec3(0.45, 0.32, 0.28); rough = 0.8;
  } else if (id < 14.5){ alb = mix(vec3(0.2, 0.33, 0.27), vec3(0.32, 0.42, 0.36), vnoise(p*60.0)); rough = 0.55;
  } else { alb = vec3(0.9, 0.68, 0.5)*(0.92 + 0.08*weave(p, 300.0)); rough = 0.85;
  }
}
`
};
