// 2000s: a silver plasma with side speakers on a smoked-glass stand.
// DVD player and a flip phone on the shelves, a DVD tower, lucky bamboo
// and a beach print on a beige feature wall over floating timber floors.
import { D } from '../common.js';

export default {
  W: 0.92, cab: { l: 0.13, r: 0.13, t: 0.05, b: 0.07 }, stand: 0.62, depth: 0.8, aspect: 0.56,
  radii: (sx, sy) => { const r = 0.006; return [r, r, r, r]; },
  knob: null,
  glow: [0.7, 0.8, 0.95],
  glsl: `
#define KEY_DIR vec3(-0.3, 0.9, 0.55)
#define KEY_COL vec3(1.0, 0.96, 0.9)*1.25
#define AMB_TOP vec3(0.3, 0.3, 0.32)
#define AMB_BOT vec3(0.2, 0.16, 0.12)
#define LAMP_POS vec3(0.0, S.y + 0.9, 0.3)
#define LAMP_COL vec3(1.0, 0.92, 0.8)*0.6
#define LAMP_FALL 2.0
#define BACKDROP vec3(0.1, 0.1, 0.1)
#define GRADE(c) (c*vec3(0.98, 1.0, 1.04))
` + D + `
vec2 mapTV(vec3 p){
  float L = -S.x - 0.13, R = S.x + 0.13, T = S.y + 0.05, B = -S.y - 0.07;
  float bound = sdBox(p - vec3(0.0, (T + uFloor)*0.5, -0.2), vec3(R + 0.1, (T - uFloor)*0.5 + 0.05, 0.35));
  if (bound > 0.12) return vec2(bound, 0.0);
  // the panel: glossy black bezel inside a brushed silver frame
  float panelD = sdRBox(p - vec3(0.0, (T + B)*0.5, -0.05), vec3(S.x + 0.04, (T - B)*0.5, 0.05), 0.012);
  float hole = sdRRect(p.xy, S, uSR);
  panelD = max(panelD, -extrude(p.z - 0.004, hole, 0.006));
  vec2 res = vec2(panelD, 2.0);
  float frame = sdRBox(p - vec3(0.0, (T + B)*0.5, -0.052), vec3(S.x + 0.05, (T - B)*0.5 + 0.008, 0.044), 0.01);
  frame = max(frame, -sdBox(p - vec3(0.0, (T + B)*0.5, 0.0), vec3(S.x + 0.035, (T - B)*0.5 - 0.006, 0.06)));
  res = U(res, vec2(frame, 1.0));
  res = U(res, vec2(extrude(p.z + 0.001, screenD(p), 0.002), 3.0));
  // side speakers
  vec3 sp = p - vec3(0.0, (T + B)*0.5, -0.05); sp.x = abs(sp.x) - (S.x + 0.095);
  float spk = sdRBox(sp, vec3(0.035, (T - B)*0.5 - 0.01, 0.04), 0.012);
  res = U(res, vec2(spk, 1.0));
  res = U(res, vec2(max(sdRBox(sp - vec3(0.0, 0.0, 0.04), vec3(0.026, (T - B)*0.5 - 0.03, 0.003), 0.003), 0.0), 6.0));
  // a little blue power light
  res = U(res, vec2(sdSph(p - vec3(S.x - 0.03, B + 0.025, 0.002), 0.003), 11.0));
  // pedestal neck and foot onto the stand
  float top = uFloor + 0.5;
  res = U(res, vec2(sdRBox(p - vec3(0.0, (B + top)*0.5, -0.07), vec3(0.06, (B - top)*0.5, 0.02), 0.008), 1.0));
  res = U(res, vec2(sdRBox(p - vec3(0.0, top + 0.01, -0.07), vec3(0.22, 0.01, 0.1), 0.008), 1.0));
  // smoked glass stand: three shelves on chrome posts
  vec3 gp = p - vec3(0.0, 0.0, -0.12);
  for (int i = 0; i < 3; i++){
    float y = uFloor + 0.04 + float(i)*0.225;
    res = U(res, vec2(sdRBox(gp - vec3(0.0, y, 0.0), vec3(R + 0.05, 0.007, 0.22), 0.004), 9.0));
  }
  vec3 pp = gp; pp.x = abs(pp.x) - (R + 0.02); pp.z = abs(pp.z) - 0.19;
  res = U(res, vec2(sdCyl(pp - vec3(0.0, uFloor + 0.25, 0.0), 0.011, 0.25, 0.004), 5.0));
  // DVD player on the middle shelf, flip phone beside it
  vec3 dv = gp - vec3(-0.08, uFloor + 0.265 + 0.03, 0.02);
  res = U(res, vec2(sdRBox(dv, vec3(0.21, 0.028, 0.15), 0.005), 1.0));
  res = U(res, vec2(sdBox(dv - vec3(-0.06, 0.004, 0.15), vec3(0.09, 0.004, 0.002)), 2.0));
  res = U(res, vec2(sdBox(dv - vec3(0.13, 0.004, 0.15), vec3(0.035, 0.008, 0.002)), 11.0));
  vec3 ph = gp - vec3(0.3, uFloor + 0.272 + 0.01, 0.06); ph.xz *= rot(0.4);
  res = U(res, vec2(sdRBox(ph, vec3(0.025, 0.009, 0.05), 0.006), 10.0));
  // subwoofer on the bottom shelf
  res = U(res, vec2(sdRBox(gp - vec3(0.18, uFloor + 0.047 + 0.12, 0.0), vec3(0.13, 0.12, 0.14), 0.01), 2.0));
  return res;
}

vec2 mapRoom(vec3 p){
  vec2 res = vec2(p.y - uFloor, 8.0);
  res = U(res, vec2(p.z - uWall, 12.0));
  res = U(res, vec2(sdBox(p - vec3(0.0, uFloor + 0.05, uWall + 0.01), vec3(20.0, 0.05, 0.01)), 17.0));
  // DVD tower
  vec3 tp = p - vec3(S.x + 0.5, uFloor, uWall + 0.25);
  tp.xz *= rot(0.5);
  float tower = sdCyl(tp - vec3(0.0, 0.6, 0.0), 0.12, 0.6, 0.004);
  tower = max(tower, -sdCyl(tp - vec3(0.0, 0.6, 0.0), 0.1, 0.56, 0.0));
  tower = max(tower, -sdBox(tp - vec3(-0.06, 0.6, 0.08), vec3(0.09, 0.56, 0.1)));
  res = U(res, vec2(tower, 5.0));
  vec3 cd = tp - vec3(0.0, 0.06, 0.0); cd = polarY(cd, 18.0);
  float row = floor(cd.y/0.14 + 0.5);
  cd.y -= clamp(row, 0.0, 7.0)*0.14;
  res = U(res, vec2(sdBox(cd - vec3(0.085, 0.06, 0.0), vec3(0.03, 0.065, 0.007)), 14.0));
  // lucky bamboo in a glass vase
  vec3 bp = p - vec3(-S.x - 0.42, uFloor, uWall + 0.3);
  res = U(res, vec2(sdCyl(bp - vec3(0.0, 0.18, 0.0), 0.07, 0.18, 0.01), 13.0));
  vec3 st = bp; st.x = abs(st.x) - 0.025;
  float stalk = sdCyl(st - vec3(0.0, 0.5, 0.0), 0.009, 0.45 - 0.08*sign(bp.x), 0.002);
  res = U(res, vec2(stalk, 15.0));
  vec3 lf = st - vec3(0.0, 0.92 - 0.08*sign(bp.x), 0.0);
  float leaf = 1e5;
  for (int i = 0; i < 4; i++){ vec3 q = lf; q.xz *= rot(float(i)*1.6); q.xy *= rot(0.9); leaf = min(leaf, sdEll(q - vec3(0.0, 0.07, 0.0), vec3(0.016, 0.08, 0.004))); }
  res = U(res, vec2(leaf, 16.0));
  // beach print in a thin silver frame
  vec3 pp = p - vec3(0.0, S.y + 0.32, uWall + 0.012);
  res = U(res, vec2(sdBox(pp, vec3(0.42, 0.13, 0.01)), 18.0));
  return res;
}

void material(float id, vec3 p, vec3 n, inout vec3 alb, inout float rough, inout float spec, inout vec3 emi){
  if (id < 1.5){ alb = vec3(0.68, 0.7, 0.74)*(0.95 + 0.05*sin(p.x*3000.0)); rough = 0.3; spec = 0.5;
  } else if (id < 2.5){ alb = vec3(0.015); rough = 0.08; spec = 0.12;
  } else if (id < 3.5){ alb = vec3(0.01); rough = 0.04; spec = 0.08;
  } else if (id < 5.5){ alb = vec3(0.85); rough = 0.1; spec = 0.9;
  } else if (id < 6.5){ alb = vec3(0.25, 0.26, 0.28)*(0.8 + 0.2*step(0.5, fract(p.y*300.0))); rough = 0.7;
  } else if (id < 8.5){
    float pl = planks(vec2(p.x, p.z), 0.14, 1.2);
    float g = woodGrain(vec3(p.y, p.z*0.2, p.x), 0.5);
    alb = mix(vec3(0.45, 0.3, 0.16), vec3(0.62, 0.44, 0.26), g)*(0.88 + 0.12*hash12(floor(vec2(p.x/1.2, p.z/0.14))))*(0.7 + 0.3*pl); rough = 0.35; spec = 0.06;
  } else if (id < 9.5){ alb = vec3(0.03, 0.035, 0.035); rough = 0.04; spec = 0.4;
  } else if (id < 10.5){ alb = vec3(0.6, 0.62, 0.68); rough = 0.25; spec = 0.6;
  } else if (id < 11.5){ alb = vec3(0.0); emi = vec3(0.2, 0.5, 1.0)*2.0;
  } else if (id < 12.5){ alb = vec3(0.78, 0.72, 0.62)*(0.95 + 0.05*vnoise(p*50.0)); rough = 0.9;
  } else if (id < 13.5){ alb = vec3(0.45, 0.6, 0.55); rough = 0.05; spec = 0.4;
  } else if (id < 14.5){ alb = mix(vec3(0.1, 0.1, 0.15), vec3(0.6, 0.1, 0.1), hash12(floor(p.xy*30.0))); rough = 0.2; spec = 0.2;
  } else if (id < 15.5){ alb = vec3(0.45, 0.6, 0.2)*(0.8 + 0.2*step(0.5, fract(p.y*7.0))); rough = 0.4;
  } else if (id < 16.5){ alb = vec3(0.2, 0.45, 0.1); rough = 0.5;
  } else if (id < 17.5){ alb = vec3(0.92); rough = 0.4;
  } else {
    vec2 q = (p.xy - vec2(0.0, S.y + 0.32))/vec2(0.42, 0.13);
    float sea = q.y + 0.1 + 0.05*sin(q.x*6.0);
    alb = mix(vec3(0.15, 0.5, 0.7), vec3(0.65, 0.82, 0.95), smoothstep(-0.1, 0.9, q.y));
    alb = mix(vec3(0.95, 0.85, 0.6), alb, smoothstep(-0.02, 0.02, q.y + 0.45 - 0.08*sin(q.x*3.0)));
    alb = mix(alb, vec3(0.92, 0.97, 1.0), smoothstep(0.02, 0.0, abs(sea + 0.05)) * 0.7);
    if (abs(q.x) > 0.975 || abs(q.y) > 0.92) alb = vec3(0.7, 0.72, 0.76);
    rough = 0.4;
  }
}
`
};
