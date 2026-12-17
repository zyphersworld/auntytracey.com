// 1960s: a round, space-helmet TV on a tulip pedestal in an orange lounge.
// A starburst clock, circle-print wallpaper, the edge of an egg chair and a
// lava lamp doing its slow thing on a side table.
import { D } from '../common.js';

export default {
  W: 0.5, cab: { l: 0.08, r: 0.08, t: 0.08, b: 0.12 }, stand: 0.5, depth: 0.75, aspect: 0.8,
  radii: (sx, sy) => { const r = Math.min(sx, sy) * 0.42; return [r, r, r, r]; },
  knob: null,
  glow: [0.85, 0.85, 0.9],
  glsl: `
#define KEY_DIR vec3(0.45, 0.8, 0.6)
#define KEY_COL vec3(1.0, 0.9, 0.75)*1.3
#define AMB_TOP vec3(0.3, 0.25, 0.2)
#define AMB_BOT vec3(0.2, 0.12, 0.06)
#define LAMP_POS vec3(S.x + 0.3, uFloor + 0.72, -0.12)
#define LAMP_COL vec3(1.0, 0.45, 0.2)*0.5
#define LAMP_FALL 3.0
#define BACKDROP vec3(0.1, 0.06, 0.03)
#define GRADE(c) (c*vec3(1.03, 1.0, 0.94))
` + D + `
vec2 mapTV(vec3 p){
  float R = max(S.x, S.y) + 0.08;
  float bound = sdBox(p - vec3(0.0, (S.y + 0.15 + uFloor)*0.5, -0.2), vec3(R + 0.12, (S.y + 0.15 - uFloor)*0.5 + 0.04, R + 0.1));
  if (bound > 0.12) return vec2(bound, 0.0);
  // the helmet: a squashed sphere, sliced flat at the front for the screen
  vec3 hp = p - vec3(0.0, -0.01, -R*0.62);
  float shell = sdEll(hp, vec3(R, R*0.94, R*0.9));
  shell = max(shell, p.z - 0.012);
  float hole = sdRRect(p.xy, S, uSR);
  shell = max(shell, -extrude(p.z - 0.012, hole, 0.016));
  vec2 res = vec2(shell, 1.0);
  // a chrome ring around the face
  float ring = extrude(p.z - 0.004, abs(sdRRect(p.xy, S + 0.018, uSR + 0.018)) - 0.009, 0.006);
  res = U(res, vec2(ring - 0.002, 5.0));
  res = U(res, vec2(extrude(p.z + 0.004, screenD(p), 0.002), 3.0));
  // two little knobs under the screen and a speaker grille
  vec3 kp = p - vec3(0.0, -S.y - 0.065, 0.0); kp.x = abs(kp.x) - 0.08;
  res = U(res, vec2(sdCylZ(kp - vec3(0.0, 0.0, -0.02), 0.016, 0.03, 0.004), 2.0));
  float gr = sdBox(p - vec3(0.0, -S.y - 0.065, 0.0), vec3(0.035, 0.012, 0.03));
  gr = max(gr, -sdBox(vec3(mod(p.x, 0.008) - 0.004, p.y + S.y + 0.065, p.z - 0.01), vec3(0.0015, 0.01, 0.02)));
  res = U(res, vec2(gr, 2.0));
  // tulip pedestal: stem flaring into a round foot
  float stemTop = -R*0.9 - 0.01;
  vec3 sp = p - vec3(0.0, 0.0, -R*0.62);
  float stem = sdRoundCone(sp, vec3(0.0, uFloor + 0.02, 0.0), vec3(0.0, stemTop, 0.0), 0.04, 0.025);
  stem = smin(stem, sdCyl(sp - vec3(0.0, uFloor + 0.012, 0.0), 0.2, 0.012, 0.008), 0.06);
  res = U(res, vec2(stem, 1.0));
  return res;
}

vec2 mapRoom(vec3 p){
  vec2 res = vec2(p.y - uFloor, 8.0);
  res = U(res, vec2(p.z - uWall, 12.0));
  // starburst clock up and to the left
  vec3 cp = p - vec3(-S.x - 0.32, S.y + 0.12, uWall + 0.02);
  vec2 pq = polar2(cp.xy, 12.0);
  float rays = sdCap(vec3(pq, cp.z), vec3(0.06, 0.0, 0.0), vec3(0.2, 0.0, 0.0), 0.004);
  float balls = sdSph(vec3(pq, cp.z) - vec3(0.2, 0.0, 0.0), 0.012);
  res = U(res, vec2(min(rays, sdCylZ(cp, 0.065, 0.012, 0.006)), 14.0));
  res = U(res, vec2(balls, 15.0));
  // egg chair: a hollowed shell on a swivel foot, at the left edge
  vec3 ep = p - vec3(-S.x - 0.5, uFloor + 0.6, 0.05); ep.xz *= rot(0.75);
  float egg = sdEll(ep, vec3(0.42, 0.5, 0.42));
  egg = max(egg, -sdEll(ep - vec3(0.0, 0.04, 0.12), vec3(0.36, 0.44, 0.4)));
  egg = max(egg, -(dot(ep, normalize(vec3(0.0, -0.25, 1.0))) + 0.05));
  res = U(res, vec2(egg, 16.0));
  res = U(res, vec2(sdEll(ep - vec3(0.0, -0.18, 0.08), vec3(0.33, 0.12, 0.3)), 17.0));
  res = U(res, vec2(sdCap(ep, vec3(0.0, -0.62, 0.0), vec3(0.0, -0.45, 0.0), 0.03), 5.0));
  // side table with a lava lamp
  vec3 tp = p - vec3(S.x + 0.3, uFloor, -0.12);
  res = U(res, vec2(sdCyl(tp - vec3(0.0, 0.44, 0.0), 0.2, 0.014, 0.008), 7.0));
  res = U(res, vec2(sdCyl(tp - vec3(0.0, 0.22, 0.0), 0.02, 0.22, 0.01), 7.0));
  res = U(res, vec2(sdCyl(tp - vec3(0.0, 0.01, 0.0), 0.12, 0.01, 0.005), 7.0));
  vec3 lp = tp - vec3(0.0, 0.46, 0.0);
  res = U(res, vec2(sdCone(lp - vec3(0.0, 0.05, 0.0), 0.05, 0.06, 0.035), 5.0));
  res = U(res, vec2(sdCone(lp - vec3(0.0, 0.18, 0.0), 0.08, 0.034, 0.05), 18.0));
  res = U(res, vec2(sdCone(lp - vec3(0.0, 0.3, 0.0), 0.04, 0.05, 0.02), 5.0));
  // shaggy round rug
  res = U(res, vec2(sdCyl(p - vec3(0.1, uFloor, 0.35), 0.75, 0.008, 0.006), 13.0));
  return res;
}

void material(float id, vec3 p, vec3 n, inout vec3 alb, inout float rough, inout float spec, inout vec3 emi){
  if (id < 1.5){ alb = vec3(0.9, 0.88, 0.84); rough = 0.2; spec = 0.08;
  } else if (id < 2.5){ alb = vec3(0.85, 0.38, 0.1); rough = 0.35;
  } else if (id < 3.5){ alb = vec3(0.02); rough = 0.3; spec = 0.04;
  } else if (id < 5.5){ alb = vec3(0.6); rough = 0.12; spec = 0.6;
  } else if (id < 7.5){ alb = vec3(0.92, 0.9, 0.86); rough = 0.25; spec = 0.06;
  } else if (id < 8.5){
    float pl = planks(vec2(p.x, p.z), 0.12, 0.9);
    alb = vec3(0.4, 0.24, 0.12)*(0.85 + 0.2*vnoise(p*30.0))*(0.75 + 0.25*pl); rough = 0.4; spec = 0.06;
  } else if (id < 12.5){
    // circle-print wallpaper in burnt orange and mustard
    vec2 q = p.xy*11.0; vec2 c = fract(q) - 0.5; float cell = mod(floor(q.x) + floor(q.y), 2.0);
    float d = length(c);
    vec3 base = vec3(0.82, 0.45, 0.16);
    vec3 ring = mix(vec3(0.95, 0.72, 0.25), vec3(0.55, 0.26, 0.1), cell);
    alb = mix(ring, base, smoothstep(0.0, 0.02, abs(d - 0.3) - 0.07));
    alb = mix(vec3(0.98, 0.88, 0.62), alb, smoothstep(0.0, 0.02, d - 0.1));
    rough = 0.9;
  } else if (id < 13.5){ alb = vec3(0.92, 0.85, 0.65)*(0.8 + 0.2*vnoise(p*300.0)); rough = 1.0;
  } else if (id < 14.5){ alb = vec3(0.75, 0.6, 0.25); rough = 0.25; spec = 0.5;
  } else if (id < 15.5){ alb = vec3(0.35, 0.2, 0.1); rough = 0.4;
  } else if (id < 16.5){ alb = vec3(0.95, 0.94, 0.9); rough = 0.15; spec = 0.1;
  } else if (id < 17.5){ alb = vec3(0.85, 0.25, 0.1)*(0.92 + 0.08*vnoise(p*200.0)); rough = 0.95;
  } else {
    // lava lamp: warm wax blobs drifting in the glass
    float t = uTime*0.25;
    vec3 q = p*vec3(30.0, 18.0, 30.0) + vec3(0.0, -t*3.0, 0.0);
    float blob = smoothstep(0.55, 0.7, vnoise(q) + 0.3*vnoise(q*2.0 + t));
    alb = vec3(0.0); rough = 0.1; spec = 0.3;
    emi = mix(vec3(1.0, 0.35, 0.1)*0.9, vec3(1.0, 0.75, 0.2)*2.5, blob);
  }
}
`
};
