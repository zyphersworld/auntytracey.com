// 1980s: a silver CRT on a laminate video cabinet in a brick rumpus room.
// The video recorder is flashing 12:00, a cricket bat leans on the wall and
// the tapes are stacked by the cabinet.
import { D } from '../common.js';

export default {
  W: 0.56, cab: { l: 0.045, r: 0.14, t: 0.055, b: 0.075 }, stand: 0.52, depth: 0.85, aspect: 0.72,
  radii: (sx, sy) => { const r = Math.min(sx, sy) * 0.09; return [r, r, r, r]; },
  knob: (sx, sy) => [sx + 0.07, sy * 0.55, 0.012],
  glow: [0.75, 0.78, 0.95],
  glsl: `
#define KEY_DIR vec3(0.5, 0.8, 0.6)
#define KEY_COL vec3(1.0, 0.9, 0.78)*1.35
#define AMB_TOP vec3(0.26, 0.24, 0.24)
#define AMB_BOT vec3(0.16, 0.1, 0.08)
#define LAMP_POS vec3(-S.x - 0.62, S.y + 0.2, -0.35)
#define LAMP_COL vec3(1.0, 0.75, 0.45)*0.8
#define BACKDROP vec3(0.08, 0.05, 0.04)
#define GRADE(c) (c*vec3(1.0, 0.98, 1.02))
` + D + `
float seg(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba)/dot(ba, ba), 0.0, 1.0); return length(pa - ba*h) - 0.0016; }
// seven-segment digit, segments a..g as bits
float digit(vec2 p, int m){
  float d = 1e5; float w = 0.006, h = 0.008;
  if ((m & 1) != 0) d = min(d, seg(p, vec2(-w, h), vec2(w, h)));
  if ((m & 2) != 0) d = min(d, seg(p, vec2(w, h), vec2(w, 0.0)));
  if ((m & 4) != 0) d = min(d, seg(p, vec2(w, 0.0), vec2(w, -h)));
  if ((m & 8) != 0) d = min(d, seg(p, vec2(-w, -h), vec2(w, -h)));
  if ((m & 16) != 0) d = min(d, seg(p, vec2(-w, -h), vec2(-w, 0.0)));
  if ((m & 32) != 0) d = min(d, seg(p, vec2(-w, 0.0), vec2(-w, h)));
  if ((m & 64) != 0) d = min(d, seg(p, vec2(-w, 0.0), vec2(w, 0.0)));
  return d;
}
float clockFace(vec2 p){
  float d = digit(p + vec2(0.03, 0.0), 6);
  d = min(d, digit(p + vec2(0.012, 0.0), 91));
  d = min(d, length(p - vec2(0.0, 0.004)) - 0.0018);
  d = min(d, length(p - vec2(0.0, -0.004)) - 0.0018);
  d = min(d, digit(p - vec2(0.014, 0.0), 63));
  d = min(d, digit(p - vec2(0.032, 0.0), 63));
  return d;
}

vec2 mapTV(vec3 p){
  float L = -S.x - 0.045, R = S.x + 0.14, T = S.y + 0.055, B = -S.y - 0.075;
  // video cabinet
  float cw = (R - L)*0.5 + 0.05, cx = (L + R)*0.5;
  vec3 cp = p - vec3(cx, (B + uFloor)*0.5, -0.2);
  float bound = sdBox(p - vec3(cx, (T + uFloor)*0.5, -0.2), vec3(cw + 0.05, (T - uFloor)*0.5 + 0.05, 0.36));
  if (bound > 0.04) return vec2(bound, 0.0);
  float ch = (B - uFloor)*0.5;
  float cab = sdRBox(cp, vec3(cw, ch, 0.27), 0.01);
  float shelf = sdBox(cp - vec3(0.0, ch*0.38, 0.27), vec3(cw - 0.03, ch*0.42, 0.14));
  float shelf2 = sdBox(cp - vec3(0.0, -ch*0.5, 0.27), vec3(cw - 0.03, ch*0.36, 0.14));
  cab = max(cab, -min(shelf, shelf2));
  vec2 res = vec2(cab, 7.0);
  // VCR in the top of the cabinet, tapes on the shelf
  vec3 vp = cp - vec3(-cw*0.28, ch*0.38 - ch*0.42 + 0.046, 0.08);
  res = U(res, vec2(sdRBox(vp, vec3(0.22, 0.045, 0.12), 0.006), 10.0));
  res = U(res, vec2(sdBox(vp - vec3(-0.07, 0.008, 0.12), vec3(0.09, 0.012, 0.004)), 4.0));
  res = U(res, vec2(extrude(vp.z - 0.121, clockFace(vp.xy - vec2(0.12, 0.012)), 0.002), 11.0));
  vec3 tp = cp - vec3(0.0, -ch*0.86, 0.16);
  float row = clamp(floor((tp.x + 0.5)/0.032), 0.0, 40.0);
  tp.x = mod(tp.x + 0.016, 0.032) - 0.016;
  float tapes = sdRBox(tp - vec3(0.0, 0.1, 0.0), vec3(0.0135, 0.095 + 0.004*hash12(vec2(row)), 0.05), 0.002);
  tapes = max(tapes, max(cp.x - cw*0.55, -cw + 0.06 - cp.x));
  res = U(res, vec2(tapes, 14.0));
  // the set: boxy silver body tapering back
  vec3 c = vec3((L + R)*0.5, (T + B)*0.5, -0.2);
  vec3 hb = vec3((R - L)*0.5, (T - B)*0.5, 0.21);
  float taper = 1.0 - 0.18*clamp(-(p.z + 0.05)/0.35, 0.0, 1.0);
  vec3 q = p - c; q.xy /= taper;
  float body = sdRBox(q, hb, 0.02)*taper;
  float hole = sdRRect(p.xy, S + 0.012, uSR + 0.01);
  body = max(body, -extrude(p.z - 0.02, hole, 0.02));
  res = U(res, vec2(body, 1.0));
  res = U(res, vec2(max(extrude(p.z + 0.002, hole, 0.006), -screenD(p)), 2.0));
  res = U(res, vec2(extrude(p.z + 0.008, screenD(p), 0.006), 3.0));
  // control strip: dial, push buttons, speaker slots
  vec2 sc = vec2(S.x + 0.07, 0.0);
  float strip = sdRRect(p.xy - sc, vec2(0.052, S.y), vec4(0.008));
  res = U(res, vec2(extrude(p.z - 0.011, strip, 0.003), 2.0));
  vec3 k = p - uKnobPos;
  float kn = sdCylZ(k - vec3(0, 0, 0.012), 0.03, 0.012, 0.004);
  vec2 kr = k.xy*rot(uKnob);
  kn = max(kn, -sdBox(vec3(kr, k.z - 0.025), vec3(0.003, 0.03, 0.004)));
  res = U(res, vec2(kn, 5.0));
  vec3 bp = p - vec3(sc.x, sc.y - 0.02, 0.016); bp.y = mod(bp.y + 0.017, 0.034) - 0.017;
  float btn = max(sdRBox(bp, vec3(0.03, 0.01, 0.006), 0.003), abs(p.y - (sc.y - 0.07)) - 0.07);
  res = U(res, vec2(btn, 4.0));
  vec3 gp = p - vec3(sc.x, -S.y*0.62, 0.014);
  float slots = max(sdBox(gp, vec3(0.04, S.y*0.3, 0.004)), abs(fract(gp.y*120.0) - 0.5)*2.0/120.0 - 0.003);
  res = U(res, vec2(slots, 6.0));
  // rabbit ears again, chrome this time
  vec3 ap = p - vec3(c.x - hb.x*0.3, T, c.z);
  res = U(res, vec2(sdCyl(ap, 0.035, 0.012, 0.006), 4.0));
  vec3 ae = ap; ae.x = abs(ae.x);
  res = U(res, vec2(sdCap(ae, vec3(0.0, 0.01, 0.0), vec3(0.17, 0.4, 0.0), 0.003), 5.0));
  return res;
}

vec2 mapRoom(vec3 p){
  vec2 res = vec2(p.y - uFloor, 8.0);
  res = U(res, vec2(p.z - uWall, 9.0));
  res = U(res, vec2(sdBox(p - vec3(0.0, uFloor + 0.04, uWall + 0.01), vec3(20.0, 0.04, 0.012)), 17.0));
  // cricket bat leaning on the wall
  vec3 bp = p - vec3(S.x + 0.42, uFloor, uWall + 0.12);
  bp.xy *= rot(0.18);
  float blade = sdRBox(bp - vec3(0.0, 0.3, 0.0), vec3(0.054, 0.28, 0.022), 0.012);
  blade = max(blade, dot(bp - vec3(0.0, 0.3, 0.0), normalize(vec3(0.0, 0.0, -1.0))) - 0.016 - 0.01*bp.y);
  res = U(res, vec2(blade, 12.0));
  res = U(res, vec2(sdCap(bp, vec3(0.0, 0.57, 0.0), vec3(0.0, 0.86, 0.0), 0.016), 13.0));
  // ball by the bat
  res = U(res, vec2(sdSph(p - vec3(S.x + 0.62, uFloor + 0.036, uWall + 0.3), 0.036), 15.0));
  // standard lamp
  vec3 lp = p - vec3(LAMP_POS.x, uFloor, LAMP_POS.z);
  res = U(res, vec2(sdCyl(lp - vec3(0.0, 0.012, 0.0), 0.14, 0.012, 0.005), 5.0));
  res = U(res, vec2(sdCap(lp, vec3(0.0), vec3(0.0, LAMP_POS.y - uFloor, 0.0), 0.011), 5.0));
  vec3 sh = p - LAMP_POS;
  float shade = sdCone(sh - vec3(0.0, 0.08, 0.0), 0.13, 0.2, 0.12);
  res = U(res, vec2(shade, 16.0));
  // abstract print on the wall
  vec3 pp = p - vec3(-S.x - 0.12, S.y + 0.2, uWall + 0.015);
  res = U(res, vec2(sdBox(pp, vec3(0.26, 0.19, 0.012)), 18.0));
  return res;
}

void material(float id, vec3 p, vec3 n, inout vec3 alb, inout float rough, inout float spec, inout vec3 emi){
  if (id < 1.5){ alb = vec3(0.62, 0.62, 0.66)*(0.92 + 0.08*vnoise(p*400.0)); rough = 0.35; spec = 0.25;
  } else if (id < 2.5){ alb = vec3(0.04); rough = 0.3; spec = 0.06;
  } else if (id < 3.5){ alb = vec3(0.012); rough = 0.05; spec = 0.08;
  } else if (id < 4.5){ alb = vec3(0.08, 0.08, 0.09); rough = 0.4; spec = 0.1;
  } else if (id < 5.5){ alb = vec3(0.8); rough = 0.12; spec = 0.9;
  } else if (id < 6.5){ alb = vec3(0.05); rough = 0.8;
  } else if (id < 7.5){
    float g = woodGrain(vec3(p.y*0.3, p.x, p.z), 0.8);
    alb = mix(vec3(0.16, 0.08, 0.04), vec3(0.3, 0.15, 0.07), g); rough = 0.25; spec = 0.08;
  } else if (id < 8.5){
    alb = vec3(0.35, 0.24, 0.14)*(0.75 + 0.4*vnoise(p*180.0)); rough = 1.0;
  } else if (id < 9.5){
    vec2 b = vec2(p.x/0.23, p.y/0.076);
    b.x += 0.5*mod(floor(b.y), 2.0);
    vec2 f = fract(b);
    float mortar = smoothstep(0.003, 0.007, min(min(f.x, 1.0 - f.x)*0.23, min(f.y, 1.0 - f.y)*0.076));
    vec3 brick = vec3(0.46, 0.19, 0.12)*(0.8 + 0.3*hash12(floor(b)))*(0.85 + 0.2*vnoise(p*60.0));
    alb = mix(vec3(0.55, 0.5, 0.44), brick, mortar); rough = 0.95;
  } else if (id < 10.5){ alb = vec3(0.03); rough = 0.35; spec = 0.1;
  } else if (id < 11.5){ alb = vec3(0.0); emi = vec3(0.3, 1.0, 0.45)*1.6;
  } else if (id < 12.5){ alb = vec3(0.86, 0.74, 0.52)*(0.9 + 0.1*woodGrain(p, 2.0)); rough = 0.5;
  } else if (id < 13.5){ alb = vec3(0.6, 0.05, 0.05); rough = 0.8;
  } else if (id < 14.5){
    alb = vec3(0.03); rough = 0.4;
    float tid = hash12(vec2(floor((p.x + 0.5)/0.032), 9.0));
    if (n.z > 0.5 && abs(fract(p.y*5.5 + 0.3) - 0.5) < 0.12) alb = mix(vec3(0.85, 0.8, 0.7), tid > 0.7 ? vec3(0.8, 0.2, 0.15) : vec3(0.15, 0.35, 0.7), step(0.45, tid)*0.8);
  } else if (id < 15.5){ alb = vec3(0.55, 0.06, 0.05); rough = 0.3; spec = 0.1;
  } else if (id < 16.5){ alb = vec3(0.9, 0.82, 0.62); emi = vec3(1.0, 0.75, 0.4)*0.5; rough = 0.8;
  } else if (id < 17.5){ alb = vec3(0.2, 0.12, 0.08); rough = 0.4;
  } else {
    vec2 q = p.xy - vec2(-S.x - 0.12, S.y + 0.2);
    float circ = length(q - vec2(-0.06, 0.03)) - 0.1;
    float tri = max(abs(q.x - 0.1) - 0.08 + q.y*0.5, abs(q.y) - 0.14);
    alb = vec3(0.92, 0.9, 0.85);
    alb = mix(vec3(0.95, 0.35, 0.55), alb, step(0.0, circ));
    alb = mix(vec3(0.1, 0.65, 0.7), alb, step(0.0, tri));
    if (abs(q.x) > 0.245 || abs(q.y) > 0.175) alb = vec3(0.04);
    rough = 0.4;
  }
}
`
};
