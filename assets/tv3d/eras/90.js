// 1990s: a rounded purple CRT on a black TV unit in the kids' playroom.
// A game console and controller on the carpet, a beanbag, glow-in-the-dark
// stars on the ceiling side of the wall, and a mozzie coil on its saucer.
import { D } from '../common.js';

export default {
  W: 0.6, cab: { l: 0.07, r: 0.07, t: 0.07, b: 0.15 }, stand: 0.42, depth: 0.9, aspect: 0.74,
  radii: (sx, sy) => { const r = Math.min(sx, sy) * 0.13; return [r, r, r, r]; },
  knob: (sx, sy) => [sx - 0.06, -sy - 0.085, 0.03],
  glow: [0.8, 0.7, 0.95],
  glsl: `
#define KEY_DIR vec3(-0.4, 0.85, 0.65)
#define KEY_COL vec3(1.0, 0.94, 0.86)*1.3
#define AMB_TOP vec3(0.22, 0.26, 0.34)
#define AMB_BOT vec3(0.1, 0.16, 0.1)
#define LAMP_POS vec3(S.x + 0.55, S.y + 0.1, -0.5)
#define LAMP_COL vec3(1.0, 0.85, 0.5)*0.55
#define BACKDROP vec3(0.05, 0.07, 0.1)
#define GRADE(c) (c*vec3(1.0, 1.0, 1.03))
` + D + `
vec2 mapTV(vec3 p){
  float L = -S.x - 0.07, R = S.x + 0.07, T = S.y + 0.07, B = -S.y - 0.15;
  float bound = sdBox(p - vec3(0.0, (T + uFloor)*0.5, -0.22), vec3(R + 0.12, (T - uFloor)*0.5 + 0.05, 0.4));
  if (bound > 0.04) return vec2(bound, 0.0);
  // TV unit with a glass door and the console's spot on top shelf
  float uh = (B - uFloor)*0.5;
  vec3 up = p - vec3(0.0, uFloor + uh, -0.2);
  float unit = sdRBox(up, vec3(R + 0.08, uh, 0.25), 0.012);
  unit = max(unit, -sdBox(up - vec3(0.0, -0.02, 0.25), vec3(R + 0.04, uh - 0.05, 0.2)));
  vec2 res = vec2(unit, 7.0);
  res = U(res, vec2(sdBox(up - vec3(0.0, -0.02, 0.235), vec3(R + 0.04, uh - 0.05, 0.004)), 9.0));
  // a VCR-shaped box behind the glass, and a stack of game boxes
  res = U(res, vec2(sdRBox(up - vec3(-0.12, -uh + 0.09, 0.05), vec3(0.2, 0.04, 0.13), 0.005), 10.0));
  // the set: soft rounded body, deep back
  vec3 c = vec3(0.0, (T + B)*0.5, -0.22);
  vec3 hb = vec3((R - L)*0.5, (T - B)*0.5, 0.24);
  float taper = 1.0 - 0.3*clamp(-(p.z + 0.12)/0.34, 0.0, 1.0);
  vec3 q = p - c; q.xy /= taper;
  float body = sdRBox(q, hb, 0.07)*taper;
  float hole = sdRRect(p.xy, S + 0.016, uSR + 0.014);
  body = max(body, -extrude(p.z - 0.03, hole, 0.03));
  res = U(res, vec2(body, 1.0));
  res = U(res, vec2(max(extrude(p.z + 0.004, hole, 0.008), -screenD(p)), 2.0));
  res = U(res, vec2(extrude(p.z + 0.012, screenD(p), 0.006), 3.0));
  // speaker grilles either side under the screen, power button and LED
  vec3 sg = p - vec3(0.0, B + 0.075, 0.02); sg.x = abs(sg.x) - S.x*0.55;
  float grille = max(sdRRect(sg.xy, vec2(S.x*0.28, 0.035), vec4(0.02)), abs(sg.z) - 0.006);
  grille = max(grille, -(abs(fract(sg.x*90.0) - 0.5)*2.0/90.0 - 0.0035));
  res = U(res, vec2(grille, 6.0));
  vec3 k = p - uKnobPos;
  res = U(res, vec2(sdCylZ(k, 0.016, 0.006, 0.003), 4.0));
  res = U(res, vec2(sdSph(k - vec3(-0.04, 0.0, 0.0), 0.004), 11.0));
  return res;
}

vec2 mapRoom(vec3 p){
  vec2 res = vec2(p.y - uFloor, 8.0);
  res = U(res, vec2(p.z - uWall, 12.0));
  res = U(res, vec2(sdBox(p - vec3(0.0, uFloor + 0.035, uWall + 0.01), vec3(20.0, 0.035, 0.01)), 17.0));
  // game console and controller on the carpet in front of the unit
  vec3 gp = p - vec3(S.x + 0.38, uFloor, -0.02);
  gp.xz *= rot(-0.35);
  float cons = sdRBox(gp - vec3(0.0, 0.03, 0.0), vec3(0.14, 0.03, 0.1), 0.012);
  cons = max(cons, -sdBox(gp - vec3(0.0, 0.065, -0.01), vec3(0.06, 0.008, 0.04)));
  res = U(res, vec2(cons, 13.0));
  res = U(res, vec2(sdCylZ(gp - vec3(-0.08, 0.035, 0.1), 0.008, 0.004, 0.002), 14.0));
  vec3 cp = p - vec3(S.x + 0.3, uFloor, 0.2); cp.xz *= rot(0.6);
  float pad = sdRBox(cp - vec3(0.0, 0.016, 0.0), vec3(0.075, 0.014, 0.035), 0.012);
  vec3 cq = cp; cq.x = abs(cq.x) - 0.06;
  pad = smin(pad, sdEll(cq - vec3(0.0, 0.014, 0.018), vec3(0.03, 0.016, 0.035)), 0.02);
  res = U(res, vec2(pad, 13.0));
  vec3 bt = cp - vec3(0.04, 0.03, -0.005);
  res = U(res, vec2(min(sdSph(bt, 0.008), sdSph(bt - vec3(0.018, 0.0, 0.01), 0.008)), 15.0));
  // cable from controller to console, lying on the carpet
  vec3 w = p - vec3(0.0, uFloor + 0.004, 0.0);
  float cable = sdCap(w, vec3(S.x + 0.3, 0.0, 0.17), vec3(S.x + 0.34, 0.0, 0.04), 0.003);
  res = U(res, vec2(cable, 10.0));
  // beanbag
  vec3 bb = p - vec3(-S.x - 0.55, uFloor, 0.35);
  float bean = sdEll(bb - vec3(0.0, 0.2, 0.0), vec3(0.36, 0.22, 0.32));
  bean = smin(bean, sdEll(bb - vec3(-0.06, 0.32, -0.12), vec3(0.24, 0.16, 0.18)), 0.12);
  res = U(res, vec2(max(bean, -bb.y), 16.0));
  // mozzie coil on a saucer
  vec3 mp = p - vec3(-S.x - 0.12, uFloor, 0.16);
  res = U(res, vec2(sdCyl(mp - vec3(0.0, 0.006, 0.0), 0.075, 0.006, 0.004), 18.0));
  vec2 pol = vec2(length(mp.xz), atan(mp.z, mp.x));
  float sp = mod(pol.x - pol.y/(2.0*PI)*0.012, 0.012) - 0.006;
  float coil = max(length(vec2(sp, mp.y - 0.016)) - 0.0035, pol.x - 0.06);
  res = U(res, vec2(coil, 19.0));
  // poster on the wall
  vec3 pp = p - vec3(S.x + 0.2, S.y + 0.25, uWall + 0.004);
  res = U(res, vec2(sdBox(pp, vec3(0.2, 0.28, 0.003)), 20.0));
  return res;
}

void material(float id, vec3 p, vec3 n, inout vec3 alb, inout float rough, inout float spec, inout vec3 emi){
  if (id < 1.5){ alb = vec3(0.34, 0.24, 0.5); rough = 0.38; spec = 0.08;
  } else if (id < 2.5){ alb = vec3(0.05, 0.04, 0.07); rough = 0.35;
  } else if (id < 3.5){ alb = vec3(0.012); rough = 0.05; spec = 0.08;
  } else if (id < 4.5){ alb = vec3(0.12, 0.1, 0.16); rough = 0.3;
  } else if (id < 6.5){ alb = vec3(0.07, 0.06, 0.1); rough = 0.7;
  } else if (id < 7.5){ alb = vec3(0.04); rough = 0.25; spec = 0.1;
  } else if (id < 8.5){
    alb = mix(vec3(0.12, 0.38, 0.22), vec3(0.18, 0.48, 0.3), vnoise(p*140.0))*(0.85 + 0.25*hash13(floor(p*500.0))); rough = 1.0;
  } else if (id < 9.5){ alb = vec3(0.02); rough = 0.05; spec = 0.5;
  } else if (id < 10.5){ alb = vec3(0.05); rough = 0.4;
  } else if (id < 11.5){ alb = vec3(0.0); emi = vec3(0.2, 1.0, 0.3)*2.0;
  } else if (id < 12.5){
    alb = vec3(0.26, 0.42, 0.66);
    vec2 g = p.xy*vec2(1.0, 1.0);
    vec2 cell = floor(g/0.18); vec2 f = fract(g/0.18) - 0.5;
    float h = hash12(cell);
    vec2 o = (vec2(hash12(cell + 3.0), hash12(cell + 7.0)) - 0.5)*0.5;
    vec2 sp = polar2((f - o)*rot(h*6.0), 5.0);
    float star = sdBox2(sp - vec2(0.05, 0.0), vec2(0.05, 0.016));
    if (h > 0.55 && star < 0.0) { alb = vec3(0.88, 0.95, 0.62); emi = vec3(0.2, 0.3, 0.1); }
    rough = 0.9;
  } else if (id < 13.5){ alb = vec3(0.55, 0.55, 0.58); rough = 0.4; spec = 0.08;
  } else if (id < 14.5){ alb = vec3(0.8, 0.1, 0.1); rough = 0.4;
  } else if (id < 15.5){ alb = vec3(0.6, 0.1, 0.5); rough = 0.3;
  } else if (id < 16.5){ alb = vec3(0.9, 0.7, 0.1)*(0.85 + 0.15*vnoise(p*40.0)); rough = 0.3; spec = 0.12;
  } else if (id < 17.5){ alb = vec3(0.85); rough = 0.5;
  } else if (id < 18.5){ alb = vec3(0.85, 0.8, 0.7); rough = 0.3; spec = 0.08;
  } else if (id < 19.5){ alb = vec3(0.1, 0.25, 0.12); rough = 0.9;
  } else {
    vec2 q = (p.xy - vec2(S.x + 0.2, S.y + 0.25))/vec2(0.2, 0.28);
    alb = mix(vec3(0.95, 0.5, 0.1), vec3(0.9, 0.2, 0.5), smoothstep(-1.0, 1.0, q.y));
    float zig = abs(q.y - 0.3*sin(q.x*9.0)) - 0.12;
    alb = mix(vec3(0.1, 0.9, 0.9), alb, step(0.0, zig));
    float dots = length(fract(q*4.0) - 0.5) - 0.18;
    if (q.y < -0.4) alb = mix(vec3(0.15, 0.1, 0.3), alb, step(0.0, dots));
    rough = 0.6;
  }
}
`
};
