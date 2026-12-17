// 2030s: a rollable microLED that rises out of a low, iridescent pebble of a
// base. Curved plaster walls with an arched niche, terrazzo floor, a
// mushroom lamp, a rounded sofa and a robot vacuum that has wedged itself
// under the TV base again.
import { D } from '../common.js';

export default {
  W: 0.92, cab: { l: 0.008, r: 0.008, t: 0.012, b: 0.02 }, stand: 0.25, depth: 0.9, aspect: 0.56,
  radii: () => [0.004, 0.004, 0.004, 0.004],
  knob: null,
  glow: [0.85, 0.8, 1.0],
  glsl: `
#define KEY_DIR vec3(0.5, 0.8, 0.55)
#define KEY_COL vec3(1.0, 0.95, 0.92)*1.2
#define AMB_TOP vec3(0.34, 0.32, 0.36)
#define AMB_BOT vec3(0.22, 0.18, 0.2)
#define LAMP_POS vec3(-S.x - 0.3, uFloor + 0.42, -0.1)
#define LAMP_COL vec3(1.0, 0.75, 0.6)*0.6
#define BACKDROP vec3(0.12, 0.1, 0.12)
#define GRADE(c) (c*vec3(1.0, 0.98, 1.03))
` + D + `
vec3 thinFilm(float c){ return 0.5 + 0.5*cos(6.2832*(c + vec3(0.0, 0.33, 0.67))); }

vec2 mapTV(vec3 p){
  float B = -S.y - 0.02;
  float bound = sdBox(p - vec3(0.0, (S.y + uFloor)*0.5, -0.12), vec3(S.x + 0.12, (S.y - uFloor)*0.5 + 0.05, 0.3));
  if (bound > 0.12) return vec2(bound, 0.0);
  // the rolled-up panel: a hair-thin sheet with a slim top rail
  float sheet = sdBox(p - vec3(0.0, (S.y + 0.012 + uFloor + 0.25)*0.5, -0.012), vec3(S.x + 0.008, (S.y + 0.012 - uFloor - 0.25)*0.5, 0.008));
  sheet = max(sheet, -extrude(p.z, sdRRect(p.xy, S, uSR), 0.003));
  vec2 res = vec2(sheet, 2.0);
  res = U(res, vec2(sdRBox(p - vec3(0.0, S.y + 0.008, -0.014), vec3(S.x + 0.01, 0.007, 0.012), 0.005), 1.0));
  res = U(res, vec2(extrude(p.z + 0.003, screenD(p), 0.001), 3.0));
  // the base: a long rounded pebble with a slot in its top
  vec3 bp = p - vec3(0.0, uFloor + 0.13, -0.05);
  float base = sdEll(bp, vec3(S.x + 0.1, 0.13, 0.2));
  base = max(base, -bp.y - 0.11);
  base = max(base, -sdBox(bp - vec3(0.0, 0.12, 0.04), vec3(S.x + 0.012, 0.03, 0.012)));
  res = U(res, vec2(base, 1.0));
  // a soft light strip along the front of the base
  res = U(res, vec2(sdCap(bp - vec3(0.0, -0.02, 0.2), vec3(-S.x*0.7, 0.0, 0.0), vec3(S.x*0.7, 0.0, -0.0), 0.003), 11.0));
  return res;
}

vec2 mapRoom(vec3 p){
  vec2 res = vec2(p.y - uFloor, 8.0);
  // softly curved back wall with an arched niche on the right
  float wall = p.z - uWall - 0.06*smoothstep(1.2, 2.2, abs(p.x));
  vec2 nc = vec2(S.x + 0.42, uFloor + 0.62);
  float niche = min(sdBox2(p.xy - nc + vec2(0.0, 0.08), vec2(0.16, 0.22)), length(p.xy - nc - vec2(0.0, 0.14)) - 0.16);
  wall = max(wall, -max(niche, -(p.z - uWall + 0.12)));
  res = U(res, vec2(wall, 12.0));
  // a little bonsai in the niche
  vec3 np = p - vec3(nc.x, nc.y - 0.3, uWall - 0.06);
  res = U(res, vec2(sdRBox(np - vec3(0.0, 0.025, 0.0), vec3(0.06, 0.025, 0.04), 0.008), 15.0));
  res = U(res, vec2(sdCap(np, vec3(0.0, 0.04, 0.0), vec3(-0.02, 0.16, 0.0), 0.007), 16.0));
  float crown = sdEll(np - vec3(-0.03, 0.19, 0.0), vec3(0.09, 0.05, 0.06)) + 0.012*vnoise(np*80.0);
  res = U(res, vec2(crown*0.8, 17.0));
  // mushroom lamp
  vec3 lp = p - vec3(LAMP_POS.x, uFloor, LAMP_POS.z);
  res = U(res, vec2(sdRoundCone(lp, vec3(0.0, 0.0, 0.0), vec3(0.0, 0.38, 0.0), 0.07, 0.035), 13.0));
  vec3 dome = p - LAMP_POS;
  res = U(res, vec2(max(sdEll(dome, vec3(0.18, 0.12, 0.18)), -dome.y), 14.0));
  // rounded sofa on the left
  vec3 sp = p - vec3(-S.x - 0.75, uFloor + 0.2, 0.4); sp.xz *= rot(0.35);
  float sofa = sdRBox(sp, vec3(0.5, 0.2, 0.4), 0.16);
  sofa = smin(sofa, sdRBox(sp - vec3(0.0, 0.24, -0.3), vec3(0.5, 0.2, 0.1), 0.1), 0.08);
  res = U(res, vec2(sofa, 18.0));
  // the robot vacuum, stuck under the base
  vec3 vp = p - vec3(S.x*0.5, uFloor + 0.022, 0.16); vp.xz *= rot(0.4);
  res = U(res, vec2(sdCyl(vp, 0.11, 0.022, 0.012), 19.0));
  res = U(res, vec2(sdCyl(vp - vec3(0.0, 0.024, -0.04), 0.03, 0.004, 0.003), 20.0));
  res = U(res, vec2(sdSph(vp - vec3(0.0, 0.03, 0.06), 0.006), 11.0));
  return res;
}

void material(float id, vec3 p, vec3 n, inout vec3 alb, inout float rough, inout float spec, inout vec3 emi){
  vec3 v = normalize(uEye - p);
  if (id < 1.5){
    // iridescent pearl: the hue slides with the viewing angle
    float c = dot(n, v)*1.4 + p.x*0.6 + 0.2*n.y;
    alb = mix(vec3(0.85, 0.84, 0.88), thinFilm(c), 0.4); rough = 0.12; spec = 0.25;
  } else if (id < 2.5){ alb = vec3(0.06, 0.06, 0.08); rough = 0.3; spec = 0.08;
  } else if (id < 3.5){ alb = vec3(0.005); rough = 0.2; spec = 0.04;
  } else if (id < 8.5){
    // terrazzo
    vec3 q = p*vec3(28.0, 1.0, 28.0);
    vec2 cell = floor(q.xz); vec2 f = fract(q.xz) - 0.5;
    float h = hash12(cell);
    float chip = step(length(f + (vec2(hash12(cell + 3.1), hash12(cell + 7.7)) - 0.5)*0.4), 0.18 + 0.12*h);
    vec3 chipCol = h < 0.33 ? vec3(0.85, 0.5, 0.42) : h < 0.66 ? vec3(0.45, 0.55, 0.5) : vec3(0.95, 0.85, 0.6);
    alb = mix(vec3(0.88, 0.86, 0.84), chipCol, chip*step(0.35, hash12(cell + 1.3)));
    rough = 0.25; spec = 0.06;
  } else if (id < 11.5){ alb = vec3(0.0); emi = thinFilm(p.x*1.2 + 0.2)*1.2;
  } else if (id < 12.5){ alb = vec3(0.86, 0.8, 0.8)*(0.95 + 0.06*fbm(p*4.0)); rough = 0.95;
  } else if (id < 13.5){ alb = vec3(0.9, 0.55, 0.45); rough = 0.3; spec = 0.08;
  } else if (id < 14.5){ alb = vec3(1.0, 0.8, 0.65); rough = 0.4; emi = vec3(1.0, 0.7, 0.5)*0.6;
  } else if (id < 15.5){ alb = vec3(0.3, 0.32, 0.34); rough = 0.6;
  } else if (id < 16.5){ alb = vec3(0.3, 0.2, 0.12); rough = 0.8;
  } else if (id < 17.5){ alb = mix(vec3(0.15, 0.3, 0.12), vec3(0.3, 0.45, 0.2), vnoise(p*60.0)); rough = 0.8;
  } else if (id < 18.5){ alb = vec3(0.62, 0.66, 0.58)*(0.92 + 0.08*vnoise(p*250.0)); rough = 1.0;
  } else if (id < 19.5){ alb = vec3(0.12, 0.12, 0.14); rough = 0.25; spec = 0.1;
  } else { alb = vec3(0.6); rough = 0.2; spec = 0.4;
  }
}
`
};
