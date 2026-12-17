// 2040s: no set at all, just a hologram hanging over a floating emitter.
// The room shows through the picture. Dark teal walls, a glowing
// hydroponic column of herbs, a low lounge chair and a wide window onto a
// city at night, plus the faint beams from the emitter to the corners.
import { D } from '../common.js';

export default {
  W: 0.95, cab: { l: 0.02, r: 0.02, t: 0.02, b: 0.02 }, stand: 0.62, depth: 1.0, aspect: 0.56,
  radii: (sx, sy) => { const r = 0.02; return [r * 3, r * 2, r, r]; },
  knob: null,
  glow: [0.5, 1.0, 0.95],
  glsl: `
#define SEE_THROUGH
#define KEY_DIR vec3(-0.4, 0.8, 0.5)
#define KEY_COL vec3(0.55, 0.7, 0.85)*0.8
#define AMB_TOP vec3(0.12, 0.2, 0.24)
#define AMB_BOT vec3(0.06, 0.08, 0.1)
#define LAMP_POS vec3(0.0, -S.y - 0.25, 0.05)
#define LAMP_COL vec3(0.3, 1.0, 0.9)*0.7
#define LAMP_FALL 2.5
#define BACKDROP vec3(0.02, 0.04, 0.06)
#define EXPOSURE 1.1
#define GRADE(c) (c*vec3(0.95, 1.02, 1.05))
` + D + `
vec2 mapTV(vec3 p){
  float ey = -S.y - 0.3;
  float bound = sdBox(p - vec3(0.0, (S.y + uFloor)*0.5, -0.1), vec3(S.x + 0.1, (S.y - uFloor)*0.5 + 0.05, 0.3));
  if (bound > 0.12) return vec2(bound, 0.0);
  // floating emitter: a disc with a glowing lens, hovering over its foot
  vec3 ep = p - vec3(0.0, ey, -0.05);
  vec2 res = vec2(sdCyl(ep, 0.16, 0.025, 0.02), 1.0);
  res = U(res, vec2(sdCyl(ep - vec3(0.0, 0.026, 0.0), 0.07, 0.004, 0.003), 11.0));
  res = U(res, vec2(sdTorus(ep - vec3(0.0, 0.0, 0.0), 0.16, 0.006), 12.0));
  res = U(res, vec2(sdCyl(p - vec3(0.0, uFloor + 0.03, -0.05), 0.12, 0.03, 0.025), 1.0));
  // faint beams from the lens to each corner of the picture
  vec3 lens = vec3(0.0, ey + 0.03, -0.05);
  vec3 q = p; q.x = abs(q.x);
  float beam = min(sdCap(q, lens, vec3(S.x, -S.y, 0.0), 0.0015), sdCap(q, lens, vec3(S.x, S.y, 0.0), 0.0015));
  res = U(res, vec2(beam, 13.0));
  // a hairline of light around the picture's edge
  res = U(res, vec2(extrude(p.z, abs(screenD(p) - 0.004) - 0.0015, 0.0015), 13.0));
  return res;
}

vec2 mapRoom(vec3 p){
  vec2 res = vec2(p.y - uFloor, 8.0);
  // back wall with a wide window
  vec2 wc = vec2(0.0, S.y + 0.15), wh = vec2(S.x + 0.6, 0.5);
  float wall = max(p.z - uWall, -(p.z - uWall + 0.15));
  wall = max(wall, -sdBox2(p.xy - wc, wh));
  res = U(res, vec2(wall, 12.0));
  res = U(res, vec2(p.z - (uWall - 3.0), 15.0));
  float mull = max(abs(mod(p.x + 0.4, 0.8) - 0.4) - 0.012, abs(p.z - uWall + 0.04) - 0.02);
  mull = max(mull, sdBox2(p.xy - wc, wh));
  res = U(res, vec2(mull, 2.0));
  // a soft light line along the skirting
  res = U(res, vec2(sdBox(p - vec3(0.0, uFloor + 0.01, uWall + 0.01), vec3(20.0, 0.004, 0.004)), 14.0));
  // hydroponic column on the right
  vec3 hp = p - vec3(S.x + 0.45, uFloor, -0.25);
  float col = sdCyl(hp - vec3(0.0, 0.7, 0.0), 0.09, 0.7, 0.03);
  res = U(res, vec2(col, 16.0));
  // dark caps top and bottom, and a grow-light strip up the back
  res = U(res, vec2(sdCyl(hp - vec3(0.0, 0.03, 0.0), 0.11, 0.03, 0.015), 1.0));
  res = U(res, vec2(sdCyl(hp - vec3(0.0, 1.42, 0.0), 0.11, 0.025, 0.015), 1.0));
  res = U(res, vec2(sdBox(hp - vec3(0.0, 0.72, -0.1), vec3(0.012, 0.62, 0.008)), 19.0));
  vec3 pod = hp; pod.y = mod(pod.y - 0.12, 0.2) - 0.1;
  vec3 pp = polarY(pod, 4.0);
  float pods = sdSph(pp - vec3(0.1, 0.0, 0.0), 0.035) + 0.01*vnoise(p*120.0);
  pods = max(pods, hp.y - 1.32); pods = max(pods, 0.1 - hp.y);
  res = U(res, vec2(pods*0.8, 17.0));
  // low lounge chair on the left
  vec3 cp = p - vec3(-S.x - 0.75, uFloor, 0.05); cp.xz *= rot(-0.6);
  float seat = sdRBox(cp - vec3(0.0, 0.22, 0.0), vec3(0.32, 0.06, 0.3), 0.05);
  seat = smin(seat, sdRBox(cp - vec3(0.0, 0.42, -0.26), vec3(0.32, 0.2, 0.05), 0.05), 0.06);
  res = U(res, vec2(seat, 18.0));
  res = U(res, vec2(sdCyl(cp - vec3(0.0, 0.08, 0.0), 0.04, 0.08, 0.02), 2.0));
  return res;
}

void material(float id, vec3 p, vec3 n, inout vec3 alb, inout float rough, inout float spec, inout vec3 emi){
  if (id < 1.5){ alb = vec3(0.06, 0.08, 0.1); rough = 0.15; spec = 0.3;
  } else if (id < 2.5){ alb = vec3(0.05, 0.06, 0.07); rough = 0.3; spec = 0.1;
  } else if (id < 8.5){
    alb = vec3(0.08, 0.1, 0.11)*(0.9 + 0.1*vnoise(p*20.0)); rough = 0.08; spec = 0.15;
  } else if (id < 11.5){ alb = vec3(0.0); emi = vec3(0.4, 1.0, 0.95)*3.0;
  } else if (id < 12.5){ alb = vec3(0.1, 0.22, 0.24)*(0.95 + 0.05*vnoise(p*12.0)); rough = 0.7;
  } else if (id < 13.5){ alb = vec3(0.0); emi = vec3(0.4, 1.0, 0.95)*0.9;
  } else if (id < 14.5){ alb = vec3(0.0); emi = vec3(0.3, 0.9, 1.0)*1.5;
  } else if (id < 15.5){
    // the city at night: a dusky sky, towers and a scatter of lit windows
    vec2 q = p.xy;
    vec3 sky = mix(vec3(0.3, 0.18, 0.3), vec3(0.03, 0.05, 0.12), smoothstep(-0.2, 1.2, q.y));
    float bx = floor(q.x*6.0);
    float hgt = -0.2 + 0.8*hash12(vec2(bx, 4.0));
    float tower = step(q.y, hgt);
    vec2 w = fract(q*vec2(48.0, 40.0));
    float lit = step(0.72, hash12(floor(q*vec2(48.0, 40.0))))*step(0.3, w.x)*step(0.3, w.y);
    vec3 col = mix(sky, vec3(0.03, 0.04, 0.06) + lit*vec3(1.0, 0.8, 0.5)*0.8, tower);
    alb = vec3(0.0); emi = col;
  } else if (id < 16.5){ alb = vec3(0.0); emi = vec3(0.7, 1.0, 0.8)*0.35; rough = 0.05;
  } else if (id < 17.5){ alb = mix(vec3(0.15, 0.45, 0.15), vec3(0.3, 0.6, 0.2), vnoise(p*40.0)); emi = vec3(0.1, 0.2, 0.08); rough = 0.6;
  } else if (id < 18.5){ alb = vec3(0.65, 0.45, 0.35)*(0.92 + 0.08*vnoise(p*200.0)); rough = 0.9;
  } else { alb = vec3(0.0); emi = vec3(1.0, 0.4, 0.8)*1.2;
  }
}
`
};
