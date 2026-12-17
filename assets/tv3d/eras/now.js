// Current: a near-bezel-less OLED on a timber easel stand in a warm, limey
// lounge. A monstera in a terracotta pot, the arm of a linen sofa, a jute
// rug, a rattan pendant and a remote that's slipped down between the cushions.
import { D } from '../common.js';

export default {
  W: 1.0, cab: { l: 0.008, r: 0.008, t: 0.008, b: 0.008 }, stand: 0.95, depth: 0.55, aspect: 0.56,
  radii: () => [0.003, 0.003, 0.003, 0.003],
  knob: null,
  glow: [0.85, 0.85, 1.0],
  glsl: `
#define KEY_DIR vec3(-0.6, 0.7, 0.55)
#define KEY_COL vec3(1.0, 0.92, 0.8)*1.3
#define AMB_TOP vec3(0.32, 0.31, 0.29)
#define AMB_BOT vec3(0.2, 0.15, 0.1)
#define LAMP_POS vec3(-S.x - 0.4, S.y + 0.02, 0.3)
#define LAMP_COL vec3(1.0, 0.8, 0.55)*0.6
#define BACKDROP vec3(0.12, 0.11, 0.1)
#define GRADE(c) (c*vec3(1.02, 1.0, 0.96))
` + D + `
vec2 mapTV(vec3 p){
  float bound = sdBox(p - vec3(0.0, (S.y + uFloor)*0.5, -0.12), vec3(S.x + 0.06, (S.y - uFloor)*0.5 + 0.04, 0.34));
  if (bound > 0.12) return vec2(bound, 0.0);
  // the panel: a few millimetres of glass and a slightly thicker back hump
  float panel = sdRBox(p - vec3(0.0, 0.0, -0.006), vec3(S.x + 0.008, S.y + 0.008, 0.006), 0.003);
  panel = min(panel, sdRBox(p - vec3(0.0, -S.y*0.15, -0.045), vec3(S.x*0.9, S.y*0.8, 0.035), 0.02));
  panel = max(panel, -extrude(p.z - 0.0, sdRRect(p.xy, S, uSR), 0.002));
  vec2 res = vec2(panel, 1.0);
  res = U(res, vec2(extrude(p.z + 0.002, screenD(p), 0.001), 3.0));
  // timber easel: two front legs leaning back, one rear leg, a shelf bar
  vec3 e = p - vec3(0.0, 0.0, -0.06);
  vec3 lg = e; lg.x = abs(lg.x) - S.x*0.62;
  float legs = sdCap(lg, vec3(0.0, uFloor, 0.1), vec3(0.0, S.y + 0.12, -0.06), 0.014);
  legs = min(legs, sdCap(e, vec3(0.0, uFloor, -0.45), vec3(0.0, S.y + 0.1, -0.08), 0.013));
  legs = min(legs, sdCap(e, vec3(-S.x*0.62, -S.y - 0.02, 0.05), vec3(S.x*0.62, -S.y - 0.02, 0.05), 0.012));
  res = U(res, vec2(legs, 7.0));
  return res;
}

vec2 mapRoom(vec3 p){
  vec2 res = vec2(p.y - uFloor, 8.0);
  res = U(res, vec2(p.z - uWall, 12.0));
  // jute rug
  res = U(res, vec2(sdRBox(p - vec3(0.0, uFloor, 0.25), vec3(1.2, 0.006, 0.7), 0.004), 13.0));
  // arm of a linen sofa coming in from the left, with a cushion and a remote
  vec3 so = p - vec3(-S.x - 0.75, uFloor + 0.25, 0.45);
  float sofa = sdRBox(so, vec3(0.42, 0.25, 0.42), 0.08);
  sofa = smin(sofa, sdRBox(so - vec3(0.3, 0.14, 0.0), vec3(0.12, 0.24, 0.42), 0.09), 0.04);
  res = U(res, vec2(sofa, 14.0));
  vec3 cu = so - vec3(0.05, 0.33, 0.05); cu.xy *= rot(0.35);
  res = U(res, vec2(sdRBox(cu, vec3(0.05, 0.15, 0.15), 0.06), 15.0));
  vec3 rm = so - vec3(0.17, 0.26, 0.2); rm.xz *= rot(0.4); rm.xy *= rot(-0.5);
  res = U(res, vec2(sdRBox(rm, vec3(0.012, 0.004, 0.07), 0.004), 2.0));
  // monstera in a terracotta pot
  vec3 mp = p - vec3(S.x + 0.45, uFloor, 0.05);
  res = U(res, vec2(sdCone(mp - vec3(0.0, 0.14, 0.0), 0.14, 0.11, 0.15) - 0.004, 16.0));
  float leaves = 1e5, stems = 1e5;
  for (int i = 0; i < 9; i++){
    float fi = float(i), a = fi*2.39996;
    vec3 tip = vec3(cos(a)*(0.16 + 0.03*fi), 0.42 + fi*0.06, sin(a)*(0.16 + 0.02*fi));
    stems = min(stems, sdCap(mp, vec3(0.0, 0.25, 0.0), tip, 0.005));
    vec3 q = mp - tip; q.xz *= rot(-a); q.xy *= rot(0.75 + 0.05*fi);
    float lf = sdEll(q - vec3(0.12, 0.0, 0.0), vec3(0.12, 0.006, 0.1));
    // the famous splits
    float ang = atan(q.z, q.x - 0.03);
    lf = max(lf, -(abs(fract(ang*1.3) - 0.5) - 0.07 + 0.25*step(length(q.xz - vec2(0.03, 0.0)), 0.05)));
    leaves = min(leaves, lf);
  }
  res = U(res, vec2(stems, 18.0));
  res = U(res, vec2(leaves*0.7, 17.0));
  // rattan pendant
  vec3 pl = p - LAMP_POS;
  float shade = sdSph(pl, 0.13);
  shade = max(shade, -(pl.y + 0.08));
  res = U(res, vec2(shade, 19.0));
  res = U(res, vec2(sdSph(pl - vec3(0.0, -0.02, 0.0), 0.04), 11.0));
  res = U(res, vec2(sdCap(pl, vec3(0.0, 0.12, 0.0), vec3(0.0, 2.0, 0.0), 0.004), 2.0));
  return res;
}

void material(float id, vec3 p, vec3 n, inout vec3 alb, inout float rough, inout float spec, inout vec3 emi){
  if (id < 1.5){ alb = vec3(0.03); rough = 0.4; spec = 0.05;
  } else if (id < 2.5){ alb = vec3(0.03); rough = 0.4;
  } else if (id < 3.5){ alb = vec3(0.005); rough = 0.3; spec = 0.04;
  } else if (id < 7.5){
    float g = woodGrain(vec3(p.y*0.2, p.x, p.z), 0.8);
    alb = mix(vec3(0.5, 0.33, 0.18), vec3(0.66, 0.47, 0.28), g); rough = 0.5; spec = 0.04;
  } else if (id < 8.5){
    float pl = planks(vec2(p.x, p.z), 0.2, 1.8);
    alb = vec3(0.48, 0.36, 0.24)*(0.88 + 0.15*vnoise(p*25.0))*(0.7 + 0.3*pl); rough = 0.5; spec = 0.05;
  } else if (id < 11.5){ alb = vec3(0.0); emi = vec3(1.0, 0.8, 0.55)*3.0;
  } else if (id < 12.5){
    // limewash: a soft, cloudy terracotta pink
    alb = vec3(0.78, 0.6, 0.5)*(0.9 + 0.12*fbm(p*vec3(2.5, 3.5, 2.5)));  rough = 0.95;
  } else if (id < 13.5){ alb = vec3(0.66, 0.55, 0.38)*weave(p, 180.0); rough = 1.0;
  } else if (id < 14.5){ alb = vec3(0.82, 0.78, 0.7)*(0.92 + 0.08*vnoise(p*300.0)); rough = 1.0;
  } else if (id < 15.5){ alb = vec3(0.55, 0.6, 0.38)*(0.92 + 0.08*vnoise(p*300.0)); rough = 1.0;
  } else if (id < 16.5){ alb = vec3(0.7, 0.36, 0.2)*(0.9 + 0.1*vnoise(p*40.0)); rough = 0.85;
  } else if (id < 17.5){ alb = mix(vec3(0.05, 0.22, 0.08), vec3(0.1, 0.33, 0.12), vnoise(p*20.0)); rough = 0.3; spec = 0.1;
  } else if (id < 18.5){ alb = vec3(0.15, 0.3, 0.1); rough = 0.6;
  } else { alb = vec3(0.7, 0.55, 0.32)*weave(p, 320.0); rough = 0.9;
  }
}
`
};
