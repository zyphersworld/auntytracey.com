// 1940s: a tall walnut console with an arched top and a fretwork speaker,
// a small round-cornered valve screen, two bakelite knobs. Striped floral
// wallpaper, a gum-tree landscape in a gilt frame, a fringed standard lamp
// and the arm of a good chair with a lace antimacassar.
import { D } from '../common.js';

export default {
  W: 0.36, cab: { l: 0.09, r: 0.09, t: 0.15, b: 0.34 }, stand: 0.14, depth: 0.72, aspect: 0.8,
  radii: (sx, sy) => { const r = Math.min(sx, sy) * 0.3; return [r, r, r, r]; },
  knob: (sx, sy) => [-0.07, -sy - 0.075, 0.026],
  glow: [0.85, 0.85, 0.8],
  glsl: `
#define KEY_DIR vec3(0.5, 0.75, 0.6)
#define KEY_COL vec3(1.0, 0.85, 0.62)*1.3
#define AMB_TOP vec3(0.25, 0.22, 0.18)
#define AMB_BOT vec3(0.16, 0.1, 0.06)
#define LAMP_POS vec3(-S.x - 0.42, S.y + 0.18, 0.0)
#define LAMP_COL vec3(1.0, 0.7, 0.4)*0.9
#define LAMP_FALL 3.0
#define BACKDROP vec3(0.08, 0.06, 0.04)
#define GRADE(c) (c*vec3(1.04, 1.0, 0.9) + vec3(0.012, 0.008, 0.0))
` + D + `
vec2 mapTV(vec3 p){
  float L = -S.x - 0.09, R = S.x + 0.09, T = S.y + 0.15, B = -S.y - 0.34;
  float hw = (R - L)*0.5;
  vec3 c = vec3(0.0, (T + B)*0.5, -0.2);
  float bound = sdBox(p - vec3(0.0, (T + uFloor)*0.5, -0.2), vec3(hw + 0.06, (T - uFloor)*0.5 + 0.05, 0.28));
  if (bound > 0.12) return vec2(bound, 0.0);
  // body: a box whose top is a half-round arch
  float archY = T - hw;
  vec3 bp = p - vec3(0.0, 0.0, -0.2);
  float box = sdBox(bp - vec3(0.0, (archY + B)*0.5, 0.0), vec3(hw, (archY - B)*0.5, 0.21));
  float arch = max(length(bp.xy - vec2(0.0, archY)) - hw, abs(bp.z) - 0.21);
  arch = max(arch, archY - bp.y);
  float body = min(box, arch) - 0.006;
  // a stepped plinth and a carved crown moulding
  body = min(body, sdRBox(bp - vec3(0.0, B + 0.03, 0.01), vec3(hw + 0.025, 0.03, 0.225), 0.008));
  vec2 res = vec2(body, 1.0);
  float crown = max(abs(length(p.xy - vec2(0.0, archY)) - hw - 0.012) - 0.012, abs(p.z - 0.012) - 0.012);
  crown = max(crown, archY - p.y);
  res = U(res, vec2(crown, 2.0));
  // screen set into a darker veneer panel
  float panel = sdRRect(p.xy - vec2(0.0, 0.0), S + 0.045, uSR + 0.04);
  res = U(res, vec2(max(extrude(p.z - 0.012, panel, 0.004), -extrude(p.z - 0.012, sdRRect(p.xy, S + 0.004, uSR), 0.02)), 2.0));
  float hole = sdRRect(p.xy, S + 0.002, uSR);
  res.x = max(res.x, -extrude(p.z - 0.01, hole, 0.025));
  res = U(res, vec2(extrude(p.z + 0.012, screenD(p), 0.004), 3.0));
  // a thin brass bezel
  res = U(res, vec2(extrude(p.z - 0.016, abs(sdRRect(p.xy, S + 0.008, uSR + 0.006)) - 0.004, 0.003), 7.0));
  // two bakelite knobs, the left one turns
  vec3 q = p - uKnobPos;
  float kn = sdCylZ(q - vec3(0.0, 0.0, -0.004), 0.026, 0.02, 0.008);
  vec2 qr = q.xy*rot(uKnob);
  kn = smin(kn, sdRBox(vec3(qr, q.z - 0.014), vec3(0.005, 0.022, 0.004), 0.002), 0.005);
  res = U(res, vec2(kn, 4.0));
  res = U(res, vec2(sdCylZ(q - vec3(0.14, 0.0, -0.004), 0.026, 0.02, 0.008), 4.0));
  // fretwork speaker: a sunrise of slots in a lighter panel
  vec2 sc = vec2(0.0, -S.y - 0.215);
  vec3 sp = p - vec3(sc, 0.0);
  float sframe = sdBox2(sp.xy, vec2(hw - 0.05, 0.085));
  res = U(res, vec2(extrude(p.z - 0.006, sframe, 0.006), 2.0));
  vec2 pr = polar2(sp.xy + vec2(0.0, 0.08), 13.0);
  float slot = sdBox2(pr - vec2(0.1, 0.0), vec2(0.06, 0.004));
  slot = max(slot, sframe + 0.015);
  res.x = max(res.x, -max(slot, abs(p.z - 0.01) - 0.03));
  res = U(res, vec2(max(sframe + 0.01, p.z - 0.0) , 6.0));
  // short turned feet
  vec3 fp = p - vec3(0.0, 0.0, -0.2); fp.x = abs(fp.x) - hw + 0.04; fp.z = abs(fp.z) - 0.16;
  res = U(res, vec2(sdRoundCone(fp, vec3(0.0, B, 0.0), vec3(0.0, uFloor + 0.005, 0.0), 0.026, 0.016), 1.0));
  return res;
}

vec2 mapRoom(vec3 p){
  float T = S.y + 0.2;
  vec2 res = vec2(p.y - uFloor, 8.0);
  res = U(res, vec2(p.z - uWall, 12.0));
  // dado rail, skirting and picture rail
  res = U(res, vec2(sdBox(p - vec3(0.0, uFloor + 0.36, uWall + 0.01), vec3(20.0, 0.014, 0.014)), 9.0));
  res = U(res, vec2(sdBox(p - vec3(0.0, uFloor + 0.08, uWall + 0.012), vec3(20.0, 0.08, 0.014)), 9.0));
  // gum-tree landscape in a gilt frame
  vec3 fp = p - vec3(0.5, T + 0.1, uWall + 0.025);
  vec2 fh = vec2(0.24, 0.16);
  float frame = extrude(fp.z, abs(sdBox2(fp.xy, fh)) - 0.022, 0.016) - 0.004;
  res = U(res, vec2(frame, 7.0));
  res = U(res, vec2(extrude(fp.z, sdBox2(fp.xy, fh), 0.006), 15.0));
  // fringed standard lamp on the left
  vec3 lp = p - vec3(LAMP_POS.x, uFloor, LAMP_POS.z);
  res = U(res, vec2(sdCyl(lp - vec3(0.0, 0.012, 0.0), 0.12, 0.012, 0.006), 9.0));
  res = U(res, vec2(sdCap(lp, vec3(0.0), vec3(0.0, LAMP_POS.y - uFloor, 0.0), 0.012), 9.0));
  vec3 sh = p - LAMP_POS - vec3(0.0, 0.04, 0.0);
  float shade = sdCone(sh, 0.09, 0.2, 0.11);
  res = U(res, vec2(shade, 13.0));
  vec3 fr = sh - vec3(0.0, -0.11, 0.0);
  float fringe = max(length(fr.xz) - 0.2, abs(fr.y + 0.02) - 0.03);
  fringe = max(fringe, -(length(fr.xz) - 0.19));
  res = U(res, vec2(fringe, 14.0));
  // armchair arm with a lace antimacassar, right foreground
  vec3 ap = p - vec3(S.x + 0.42, uFloor + 0.3, 0.35);
  float chair = sdRBox(ap, vec3(0.12, 0.3, 0.38), 0.08);
  vec3 rp = ap - vec3(0.0, 0.3, 0.0);
  chair = smin(chair, sdCylZ(rp, 0.13, 0.38, 0.06), 0.06);
  res = U(res, vec2(chair, 10.0));
  res = U(res, vec2(max(sdCylZ(rp - vec3(0.0, 0.004, 0.08), 0.137, 0.16, 0.01), -rp.y + 0.02), 11.0));
  // a cup of tea on the floor by the console
  vec3 tp = p - vec3(-S.x - 0.08, uFloor, 0.2);
  res = U(res, vec2(sdCyl(tp - vec3(0.0, 0.005, 0.0), 0.055, 0.004, 0.003), 11.0));
  float cup = sdCone(tp - vec3(0.0, 0.03, 0.0), 0.028, 0.028, 0.04);
  cup = max(cup, -sdCone(tp - vec3(0.0, 0.034, 0.0), 0.028, 0.024, 0.036));
  res = U(res, vec2(cup, 11.0));
  res = U(res, vec2(sdTorusZ(tp - vec3(0.046, 0.032, 0.0), 0.012, 0.003), 11.0));
  res = U(res, vec2(sdCyl(tp - vec3(0.0, 0.05, 0.0), 0.034, 0.001, 0.0), 16.0));
  // rug
  res = U(res, vec2(sdRBox(p - vec3(0.0, uFloor, 0.3), vec3(0.75, 0.005, 0.5), 0.004), 17.0));
  return res;
}

void material(float id, vec3 p, vec3 n, inout vec3 alb, inout float rough, inout float spec, inout vec3 emi){
  if (id < 1.5){
    float g = woodGrain(vec3(p.x*0.6, p.y, p.z), 2.4);
    alb = mix(vec3(0.1, 0.055, 0.03), vec3(0.2, 0.11, 0.06), g); rough = 0.22; spec = 0.08;
  } else if (id < 2.5){
    float g = woodGrain(vec3(p.y, p.x*1.4, p.z), 2.8);
    alb = mix(vec3(0.06, 0.035, 0.02), vec3(0.13, 0.07, 0.04), g); rough = 0.22; spec = 0.08;
  } else if (id < 3.5){ alb = vec3(0.02); rough = 0.05; spec = 0.08;
  } else if (id < 4.5){ alb = vec3(0.08, 0.04, 0.02); rough = 0.2; spec = 0.1;
  } else if (id < 6.5){ alb = vec3(0.5, 0.42, 0.3)*(0.85 + 0.15*step(0.5, fract(p.x*260.0 + p.y*260.0))); rough = 1.0;
  } else if (id < 7.5){ alb = vec3(0.8, 0.6, 0.25)*(0.85 + 0.2*vnoise(p*90.0)); rough = 0.3; spec = 0.8;
  } else if (id < 8.5){
    float pl = planks(vec2(p.x, p.z), 0.1, 1.2);
    alb = vec3(0.3, 0.17, 0.08)*(0.8 + 0.3*vnoise(p*vec3(6.0, 30.0, 60.0)))*(0.7 + 0.3*pl); rough = 0.3; spec = 0.07;
  } else if (id < 9.5){ alb = vec3(0.26, 0.13, 0.06); rough = 0.3; spec = 0.06;
  } else if (id < 10.5){ alb = vec3(0.4, 0.22, 0.24)*(0.85 + 0.15*vnoise(p*200.0)); rough = 0.95;
  } else if (id < 11.5){ alb = vec3(0.95, 0.93, 0.88); rough = 0.3; spec = 0.1;
  } else if (id < 12.5){
    // striped wallpaper with little sprigs; plain dado below the rail
    float stripe = smoothstep(0.0, 0.004, abs(fract(p.x*6.0) - 0.5) - 0.18);
    vec2 cell = vec2(fract(p.x*6.0) - 0.5, fract(p.y*8.0) - 0.5);
    float sprig = smoothstep(0.03, 0.0, length(cell*vec2(1.0, 0.75)) - 0.07)*step(0.5, 1.0 - stripe);
    alb = mix(vec3(0.62, 0.68, 0.55), vec3(0.88, 0.84, 0.7), stripe);
    alb = mix(alb, vec3(0.7, 0.38, 0.35), sprig);
    if (p.y < uFloor + 0.36) alb = vec3(0.4, 0.3, 0.2);
    rough = 0.9;
  } else if (id < 13.5){ alb = vec3(0.92, 0.78, 0.55); rough = 0.9; emi = vec3(1.0, 0.7, 0.4)*0.25;
  } else if (id < 14.5){ alb = vec3(0.6, 0.35, 0.12)*(0.7 + 0.3*step(0.5, fract(atan(p.z - LAMP_POS.z, p.x - LAMP_POS.x)*40.0))); rough = 1.0;
  } else if (id < 15.5){
    // painted gum trees on a hillside, in the plein-air style
    vec2 q = (p.xy - vec2(0.5, S.y + 0.25))/vec2(0.24, 0.16);
    vec3 sky = mix(vec3(0.95, 0.85, 0.65), vec3(0.6, 0.72, 0.82), smoothstep(-0.2, 0.9, q.y));
    float hill = q.y + 0.35 - 0.15*sin(q.x*2.0 + 1.0);
    vec3 col = mix(vec3(0.72, 0.6, 0.35), sky, smoothstep(-0.02, 0.02, hill));
    float trunk = abs(q.x - 0.3 - 0.05*sin(q.y*6.0)) - 0.025 + 0.015*q.y;
    col = mix(vec3(0.9, 0.85, 0.78), col, smoothstep(0.0, 0.02, max(trunk, q.y - 0.4)));
    float canopy = length((q - vec2(0.32, 0.55))*vec2(0.9, 1.6)) - 0.35 + 0.15*fbm(vec3(q*6.0, 3.0));
    col = mix(vec3(0.4, 0.48, 0.35), col, smoothstep(0.0, 0.04, canopy));
    float brush = 0.92 + 0.08*vnoise(vec3(q*vec2(40.0, 15.0), 1.0));
    alb = col*brush; rough = 0.7;
  } else if (id < 16.5){ alb = vec3(0.45, 0.25, 0.1); rough = 0.05; spec = 0.3;
  } else {
    vec2 q = p.xz - vec2(0.0, 0.3);
    float border = step(0.68, abs(q.x)/0.75*0.75) + step(0.43, abs(q.y));
    float pat = step(0.5, fract((abs(q.x) + abs(q.y))*12.0));
    alb = mix(vec3(0.5, 0.15, 0.12), vec3(0.75, 0.6, 0.4), pat*0.5 + 0.5*min(border, 1.0)); rough = 1.0;
  }
}
`
};
