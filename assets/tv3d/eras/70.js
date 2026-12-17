// 1970s: woodgrain console in a panelled lounge, orange globe lamp, shag rug,
// beanbag, sunburst clock and a window onto the backyard clothesline.
import { D } from '../common.js';

export default {
  W: 0.62, cab: { l: 0.065, r: 0.31, t: 0.08, b: 0.11 }, stand: 0.24, depth: 0.95, aspect: 0.7,
  radii: (sx, sy) => { const r = Math.min(sx, sy) * 0.16; return [r, r, r, r]; },
  knob: (sx, sy) => [sx + 0.185, sy * 0.42, 0.017],
  glow: [0.9, 0.7, 0.5],
  glsl: D + `
#define KEY_DIR vec3(-0.55, 0.75, 0.7)
#define KEY_COL vec3(1.0, 0.82, 0.6)*1.55
#define AMB_TOP vec3(0.30, 0.25, 0.21)
#define AMB_BOT vec3(0.20, 0.11, 0.05)
#define LAMP_POS vec3(S.x + 0.78, S.y + 0.5, -0.45)
#define LAMP_COL vec3(1.0, 0.55, 0.2)*0.9
#define BACKDROP vec3(0.1, 0.06, 0.04)
#define GRADE(c) (c*vec3(1.04, 1.0, 0.9) + vec3(0.015, 0.008, 0.0))

// TV: woodgrain console, brass control panel on the right, splayed legs
vec2 mapTV(vec3 p){
  float L = -S.x - 0.065, R = S.x + 0.31, T = S.y + 0.08, B = -S.y - 0.11;
  vec3 c = vec3((L + R)*0.5, (T + B)*0.5, -0.215);
  vec3 hb = vec3((R - L)*0.5, (T - B)*0.5, 0.235);
  float bound = sdBox(p - vec3(c.x, (T + uFloor)*0.5 + 0.05, c.z + 0.04), vec3(hb.x + 0.06, (T - uFloor)*0.5 + 0.12, hb.z + 0.1));
  if (bound > 0.12) return vec2(bound, 0.0);
  float cab = sdRBox(p - c, hb, 0.035);
  float hole = sdRRect(p.xy, S + 0.032, uSR + 0.028);
  cab = max(cab, -extrude(p.z - 0.05, hole, 0.05));
  // control panel recess
  vec2 pc = vec2(S.x + 0.185, -0.005);
  float panel = sdRRect(p.xy - pc, vec2(0.095, S.y + 0.02), vec4(0.022));
  cab = max(cab, -extrude(p.z - 0.05, panel, 0.04));
  vec2 res = vec2(cab, 1.0);
  // trim line along the base
  res = U(res, vec2(sdRBox(p - vec3(c.x, B + 0.03, 0.02), vec3(hb.x - 0.02, 0.006, 0.006), 0.004), 7.0));
  // dark bezel ring and the glass
  float ring = max(extrude(p.z - 0.008, hole, 0.008), -screenD(p));
  res = U(res, vec2(ring, 2.0));
  res = U(res, vec2(extrude(p.z + 0.006, screenD(p), 0.006), 3.0));
  // brass plate and the speaker cloth
  res = U(res, vec2(extrude(p.z - 0.004, panel, 0.004), 7.0));
  float spk = sdRRect(p.xy - vec2(pc.x, -S.y*0.42), vec2(0.07, S.y*0.48), vec4(0.014));
  res = U(res, vec2(extrude(p.z - 0.009, spk, 0.002), 6.0));
  // channel knob (turns) and volume knob
  vec3 q = p - uKnobPos;
  res = U(res, vec2(sdCylZ(q - vec3(0, 0, 0.004), 0.047, 0.004, 0.002), 4.0));
  float kn = sdCylZ(q - vec3(0, 0, 0.026), 0.036, 0.02, 0.007);
  vec2 qr = q.xy*rot(uKnob);
  kn = smin(kn, sdRBox(vec3(qr, q.z - 0.048), vec3(0.009, 0.033, 0.007), 0.004), 0.006);
  res = U(res, vec2(kn, 5.0));
  vec3 q2 = q + vec3(0.0, 0.125, 0.0);
  res = U(res, vec2(sdCylZ(q2 - vec3(0, 0, 0.004), 0.032, 0.004, 0.002), 4.0));
  res = U(res, vec2(sdCylZ(q2 - vec3(0, 0, 0.02), 0.025, 0.016, 0.006), 5.0));
  // legs: one leg folded into four
  vec3 lp = p - vec3(c.x, 0.0, c.z); lp.x = abs(lp.x); lp.z = abs(lp.z);
  float leg = sdRoundCone(lp, vec3(hb.x - 0.09, B + 0.02, hb.z - 0.08), vec3(hb.x - 0.03, uFloor + 0.012, hb.z - 0.03), 0.022, 0.012);
  res = U(res, vec2(leg, 1.0));
  res = U(res, vec2(sdCyl(lp - vec3(hb.x - 0.031, uFloor + 0.022, hb.z - 0.031), 0.014, 0.022, 0.004), 7.0));
  // rabbit-ear antenna on top
  vec3 ap = p - vec3(c.x + hb.x*0.35, T, c.z + 0.05);
  float ant = sdEll(ap, vec3(0.07, 0.03, 0.05));
  res = U(res, vec2(ant, 5.0));
  vec3 ae = ap; ae.x = abs(ae.x);
  res = U(res, vec2(sdCap(ae, vec3(0.012, 0.02, 0.0), vec3(0.2, 0.36, -0.03), 0.0035), 4.0));
  res = U(res, vec2(sdSph(ae - vec3(0.2, 0.36, -0.03), 0.008), 4.0));
  return res;
}

// Room: timber panelling, shag rug, beanbag, a sunburst clock, a window onto
// the backyard, an orange globe lamp, a pot plant and a pair of thongs
vec2 mapRoom(vec3 p){
  vec2 res = vec2(p.y - uFloor, 8.0);
  float T = S.y + 0.08;
  // back wall with a window cut into it
  vec2 wc = vec2(-S.x - 0.72, T + 0.05);
  vec2 wh = vec2(0.36, 0.3);
  float wall = max(p.z - uWall, -(p.z - uWall + 0.12));
  wall = max(wall, -sdBox2(p.xy - wc, wh));
  res = U(res, vec2(wall, 9.0));
  float frame = max(abs(sdBox2(p.xy - wc, wh + 0.02)) - 0.022, abs(p.z - uWall - 0.01) - 0.025);
  frame = min(frame, sdBox(p - vec3(wc.x, wc.y, uWall - 0.02), vec3(0.012, wh.y, 0.012)));
  frame = min(frame, sdBox(p - vec3(wc.x, wc.y - wh.y - 0.03, uWall + 0.03), vec3(wh.x + 0.06, 0.012, 0.05)));
  res = U(res, vec2(frame, 16.0));
  res = U(res, vec2(p.z - (uWall - 1.4), 15.0));
  // skirting board
  res = U(res, vec2(sdBox(p - vec3(0.0, uFloor + 0.05, uWall + 0.01), vec3(20.0, 0.05, 0.012)), 17.0));
  // sunburst clock above the set
  vec3 cp = p - vec3(0.12, T + 0.42, uWall + 0.02);
  float clock = sdCylZ(cp, 0.085, 0.018, 0.008);
  vec2 rays = polar2(cp.xy, 16.0);
  clock = min(clock, extrude(cp.z, sdBox2(rays - vec2(0.15, 0.0), vec2(0.07, 0.006)), 0.005));
  clock = min(clock, sdSph(vec3(rays - vec2(0.225, 0.0), cp.z), 0.013));
  res = U(res, vec2(clock, 7.0));
  res = U(res, vec2(sdCylZ(cp - vec3(0, 0, 0.02), 0.06, 0.003, 0.001), 18.0));
  vec3 hp = cp - vec3(0, 0, 0.026);
  res = U(res, vec2(sdCap(hp, vec3(0), vec3(0.0, 0.045, 0.0), 0.004), 5.0));
  res = U(res, vec2(sdCap(hp, vec3(0), vec3(0.032, -0.012, 0.0), 0.004), 5.0));
  // shag rug
  vec3 rp = p - vec3(0.05, uFloor, 0.62);
  res = U(res, vec2(max(sdEll(rp, vec3(1.25, 0.04, 0.78)), -rp.y) - 0.002, 10.0));
  // beanbag
  vec3 bp = p - vec3(-S.x - 0.62, uFloor, 0.62);
  float bean = sdEll(bp - vec3(0, 0.2, 0), vec3(0.34, 0.24, 0.31));
  bean = smin(bean, sdEll(bp - vec3(0.04, 0.33, -0.1), vec3(0.24, 0.16, 0.2)), 0.12);
  bean = max(bean, -bp.y);
  res = U(res, vec2(bean, 11.0));
  // pot plant to the right
  vec3 pp = p - vec3(S.x + 0.68, uFloor, -0.15);
  res = U(res, vec2(sdCone(pp - vec3(0, 0.15, 0), 0.15, 0.1, 0.135) - 0.004, 13.0));
  vec3 lf = pp - vec3(0.0, 0.3, 0.0);
  float leaves = 1e5;
  for (int i = 0; i < 9; i++){
    float a = float(i)*2.4;
    float tilt = 0.45 + 0.25*sin(float(i)*1.7);
    vec3 q = lf; q.xz *= rot(a); q.xy *= rot(-tilt);
    leaves = min(leaves, sdEll(q - vec3(0.0, 0.2 + 0.04*cos(float(i)), 0.0), vec3(0.035, 0.21, 0.012)));
  }
  res = U(res, vec2(leaves, 12.0));
  // pendant globe lamp
  vec3 gp = p - LAMP_POS;
  res = U(res, vec2(sdSph(gp, 0.13), 14.0));
  res = U(res, vec2(sdCap(gp, vec3(0.0, 0.1, 0.0), vec3(0.0, 2.0, 0.0), 0.005), 5.0));
  // thongs on the rug
  vec3 tp = p - vec3(-0.22, uFloor + 0.045, 0.98);
  tp.x = abs(tp.x + 0.0) - 0.07;
  vec3 so = tp; so.xz *= rot(0.12*sign(p.x + 0.22));
  float sole = sdRBox(so, vec3(0.04, 0.006, 0.115), 0.006);
  sole = smin(sole, sdEll(so - vec3(0.0, 0.0, 0.05), vec3(0.046, 0.008, 0.07)), 0.02);
  res = U(res, vec2(sole, 19.0));
  vec3 st = so - vec3(0.0, 0.006, 0.04);
  float strap = abs(sdTorus(st.xzy*vec3(1.0, 1.0, 1.0), 0.04, 0.0)) ;
  strap = max(sdTorus(vec3(st.x, st.y, st.z*0.8), 0.038, 0.005), -st.z - 0.0);
  res = U(res, vec2(strap, 20.0));
  return res;
}

// outside the window: sky, a gum tree and a rotary clothesline
vec3 backyard(vec3 p){
  vec2 q = p.xy - vec2(-S.x - 0.72, S.y);
  vec3 sky = mix(vec3(1.0, 0.86, 0.6), vec3(0.45, 0.68, 0.95), smoothstep(-0.2, 0.7, q.y));
  float hill = q.y + 0.25 - 0.06*sin(q.x*4.0) - 0.03*sin(q.x*11.0);
  vec3 col = mix(vec3(0.45, 0.5, 0.25), sky, smoothstep(-0.005, 0.005, hill));
  float trunk = sdBox2(q - vec2(0.38, -0.1), vec2(0.03, 0.3));
  float canopy = length((q - vec2(0.4, 0.32))*vec2(1.0, 1.5)) - 0.28 + 0.08*fbm(vec3(q*9.0, 1.0));
  col = mix(vec3(0.62, 0.58, 0.5), col, smoothstep(0.0, 0.006, trunk));
  col = mix(vec3(0.32, 0.4, 0.3), col, smoothstep(0.0, 0.01, canopy));
  vec2 cq = q - vec2(-0.25, -0.02);
  float pole = sdBox2(cq - vec2(0.0, -0.2), vec2(0.006, 0.22));
  float arms = min(abs(cq.y - abs(cq.x)*0.25) - 0.004, abs(cq.y + 0.0) - 0.003);
  arms = max(arms, abs(cq.x) - 0.32);
  float lines = max(abs(abs(cq.x) - 0.16) - 0.002, abs(cq.y - 0.02) - 0.03);
  col = mix(vec3(0.55, 0.57, 0.6), col, smoothstep(0.0, 0.003, min(pole, arms)));
  return col*1.6;
}

void material(float id, vec3 p, vec3 n, inout vec3 alb, inout float rough, inout float spec, inout vec3 emi){
  if (id < 1.5){
    float g = woodGrain(p, 1.0);
    alb = mix(vec3(0.30, 0.13, 0.05), vec3(0.52, 0.25, 0.10), g); rough = 0.32; spec = 0.06;
  } else if (id < 2.5){ alb = vec3(0.04, 0.03, 0.025); rough = 0.25; spec = 0.08;
  } else if (id < 3.5){ alb = vec3(0.01); rough = 0.05; spec = 0.08;
  } else if (id < 4.5){ alb = vec3(0.85); rough = 0.12; spec = 0.9;
  } else if (id < 5.5){ alb = vec3(0.035); rough = 0.3; spec = 0.06;
  } else if (id < 6.5){ alb = vec3(0.24, 0.14, 0.07)*(0.7 + 0.3*step(0.5, fract(p.x*260.0))*step(0.5, fract(p.y*260.0))); rough = 0.95;
  } else if (id < 7.5){ alb = vec3(0.78, 0.55, 0.22); rough = 0.28; spec = 0.85;
  } else if (id < 8.5){ alb = vec3(0.30, 0.17, 0.07)*(0.8 + 0.4*vnoise(p*120.0)); rough = 1.0;
  } else if (id < 9.5){
    float groove = smoothstep(0.0, 0.004, min(fract(p.x*7.0), 1.0 - fract(p.x*7.0))/7.0);
    float g = woodGrain(vec3(p.y, p.x, p.z), 0.6);
    alb = mix(vec3(0.20, 0.11, 0.06), vec3(0.34, 0.19, 0.09), g)*(0.55 + 0.45*groove); rough = 0.5; spec = 0.05;
  } else if (id < 10.5){
    float f = vnoise(p*vec3(260.0, 40.0, 260.0));
    alb = mix(vec3(0.62, 0.36, 0.12), vec3(0.88, 0.70, 0.45), f)*(0.75 + 0.35*hash13(floor(p*400.0))); rough = 1.0;
  } else if (id < 11.5){ alb = vec3(0.75, 0.25, 0.04); rough = 0.22; spec = 0.12;
  } else if (id < 12.5){ alb = mix(vec3(0.08, 0.22, 0.06), vec3(0.2, 0.38, 0.1), vnoise(p*30.0)); rough = 0.5; spec = 0.05;
  } else if (id < 13.5){ alb = vec3(0.92, 0.88, 0.8); rough = 0.2; spec = 0.08;
  } else if (id < 14.5){ alb = vec3(1.0, 0.6, 0.25); emi = vec3(1.0, 0.5, 0.15)*1.3; rough = 0.15;
  } else if (id < 15.5){ alb = vec3(0.0); emi = backyard(p);
  } else if (id < 16.5){ alb = vec3(0.42, 0.24, 0.12); rough = 0.4;
  } else if (id < 17.5){ alb = vec3(0.16, 0.09, 0.05); rough = 0.4;
  } else if (id < 18.5){ alb = vec3(0.95, 0.9, 0.78); rough = 0.3;
  } else if (id < 19.5){ alb = vec3(0.12, 0.35, 0.75); rough = 0.6;
  } else { alb = vec3(0.9, 0.8, 0.1); rough = 0.5; }
}
`
};
