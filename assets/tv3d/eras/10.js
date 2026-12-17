// 2010s: a thin LCD mounted on a white wall above a timber sideboard with a
// soundbar and a smart speaker. A fiddle leaf fig, a black pendant, and the
// spirit level and pencil crosses left over from mounting it.
import { D } from '../common.js';

export default {
  W: 1.0, cab: { l: 0.016, r: 0.016, t: 0.016, b: 0.032 }, stand: 0.78, depth: 0.12, aspect: 0.56,
  radii: () => [0.002, 0.002, 0.002, 0.002],
  knob: null,
  glow: [0.75, 0.82, 1.0],
  glsl: `
#define KEY_DIR vec3(0.55, 0.75, 0.6)
#define KEY_COL vec3(1.0, 0.97, 0.92)*1.2
#define AMB_TOP vec3(0.34, 0.34, 0.35)
#define AMB_BOT vec3(0.2, 0.17, 0.14)
#define LAMP_POS vec3(-S.x - 0.42, S.y + 0.05, 0.35)
#define LAMP_COL vec3(1.0, 0.85, 0.6)*0.7
#define BACKDROP vec3(0.1)
#define GRADE(c) (c*vec3(0.99, 1.0, 1.02))
` + D + `
vec2 mapTV(vec3 p){
  float T = S.y + 0.016, B = -S.y - 0.032;
  float bound = sdBox(p - vec3(0.0, -0.008, -0.03), vec3(S.x + 0.02, S.y + 0.03, 0.032));
  if (bound > 0.03) return vec2(bound, 0.0);
  float body = sdRBox(p - vec3(0.0, (T + B)*0.5, -0.03), vec3(S.x + 0.016, (T - B)*0.5, 0.025), 0.004);
  body = max(body, -extrude(p.z - 0.0, sdRRect(p.xy, S, uSR), 0.003));
  vec2 res = vec2(body, 1.0);
  res = U(res, vec2(extrude(p.z + 0.003, screenD(p), 0.001), 3.0));
  // small logo-free power light, bottom right
  res = U(res, vec2(sdSph(p - vec3(S.x - 0.05, B + 0.016, -0.004), 0.0025), 11.0));
  return res;
}

vec2 mapRoom(vec3 p){
  vec2 res = vec2(p.y - uFloor, 8.0);
  res = U(res, vec2(p.z - uWall, 12.0));
  res = U(res, vec2(sdBox(p - vec3(0.0, uFloor + 0.04, uWall + 0.008), vec3(20.0, 0.04, 0.008)), 17.0));
  // timber sideboard on hairpin-ish legs
  float sbh = 0.32, sbw = S.x + 0.1;
  vec3 sb = p - vec3(0.0, uFloor + 0.12 + sbh*0.5, uWall + 0.22);
  float box = sdRBox(sb, vec3(sbw, sbh*0.5, 0.2), 0.008);
  vec3 dr = sb; dr.x = abs(dr.x);
  float doors = abs(sdBox2(vec2(mod(dr.x, sbw*0.5) - sbw*0.25, dr.y), vec2(sbw*0.25 - 0.004, sbh*0.5 - 0.02))) - 0.0015;
  box = max(box, -max(doors, abs(sb.z - 0.2) - 0.004));
  vec2 res2 = vec2(box, 7.0);
  vec3 lg = sb - vec3(0.0, -sbh*0.5, 0.0); lg.x = abs(lg.x) - sbw + 0.06; lg.z = abs(lg.z) - 0.15;
  res2 = U(res2, vec2(sdCap(lg, vec3(0.0), vec3(0.01, -0.12, 0.01), 0.006), 5.0));
  res = U(res, res2);
  float top = uFloor + 0.12 + sbh;
  // soundbar, smart speaker, spirit level
  res = U(res, vec2(sdRBox(p - vec3(0.0, top + 0.03, uWall + 0.26), vec3(0.42, 0.03, 0.045), 0.02), 6.0));
  res = U(res, vec2(sdCyl(p - vec3(sbw - 0.14, top + 0.085, uWall + 0.2), 0.05, 0.085, 0.02), 13.0));
  res = U(res, vec2(sdSph(p - vec3(sbw - 0.14, top + 0.17, uWall + 0.2), 0.012), 11.0));
  vec3 lv = p - vec3(-sbw + 0.24, top + 0.018, uWall + 0.3); lv.xz *= rot(0.12);
  res = U(res, vec2(sdRBox(lv, vec3(0.2, 0.018, 0.012), 0.003), 14.0));
  res = U(res, vec2(sdCylZ(lv - vec3(0.0, 0.0, 0.012), 0.008, 0.002, 0.001), 15.0));
  // fiddle leaf fig in a woven basket
  vec3 fp = p - vec3(S.x + 0.5, uFloor, 0.0);
  res = U(res, vec2(sdCone(fp - vec3(0.0, 0.16, 0.0), 0.16, 0.13, 0.16) - 0.004, 16.0));
  res = U(res, vec2(sdCap(fp, vec3(0.0, 0.2, 0.0), vec3(0.03, 1.3, 0.0), 0.012), 10.0));
  float leaves = 1e5;
  for (int i = 0; i < 12; i++){
    float fi = float(i);
    vec3 q = fp - vec3(0.03*fi/12.0, 0.55 + fi*0.065, 0.0);
    q.xz *= rot(fi*2.3); q.xy *= rot(-0.7 - 0.2*sin(fi));
    leaves = min(leaves, sdEll(q - vec3(0.0, 0.12, 0.0), vec3(0.085, 0.13, 0.008)));
  }
  res = U(res, vec2(leaves, 18.0));
  // black dome pendant on a long cord
  vec3 pl = p - LAMP_POS;
  float dome = max(sdSph(pl - vec3(0.0, -0.02, 0.0), 0.16), -sdSph(pl - vec3(0.0, -0.035, 0.0), 0.155));
  dome = max(dome, -pl.y - 0.02);
  res = U(res, vec2(dome, 2.0));
  res = U(res, vec2(sdSph(pl - vec3(0.0, 0.02, 0.0), 0.05), 19.0));
  res = U(res, vec2(sdCap(pl, vec3(0.0, 0.14, 0.0), vec3(0.0, 2.0, 0.0), 0.004), 2.0));
  return res;
}

void material(float id, vec3 p, vec3 n, inout vec3 alb, inout float rough, inout float spec, inout vec3 emi){
  if (id < 1.5){ alb = vec3(0.025); rough = 0.25; spec = 0.08;
  } else if (id < 2.5){ alb = vec3(0.03); rough = 0.35; spec = 0.1;
  } else if (id < 3.5){ alb = vec3(0.015); rough = 0.6; spec = 0.03;
  } else if (id < 5.5){ alb = vec3(0.04); rough = 0.3; spec = 0.3;
  } else if (id < 6.5){ alb = vec3(0.04)*(0.8 + 0.2*step(0.5, fract(p.x*400.0))); rough = 0.6;
  } else if (id < 7.5){
    float g = woodGrain(vec3(p.y, p.z*0.3, p.x*0.3), 0.6);
    alb = mix(vec3(0.42, 0.26, 0.13), vec3(0.6, 0.4, 0.22), g); rough = 0.4; spec = 0.05;
  } else if (id < 8.5){
    float pl = planks(vec2(p.x, p.z), 0.18, 1.6);
    alb = vec3(0.55, 0.5, 0.45)*(0.9 + 0.12*vnoise(p*30.0))*(0.75 + 0.25*pl); rough = 0.45; spec = 0.05;
  } else if (id < 9.5){ alb = vec3(0.9);
  } else if (id < 10.5){ alb = vec3(0.35, 0.25, 0.15); rough = 0.8;
  } else if (id < 11.5){ alb = vec3(0.0); emi = vec3(0.4, 0.7, 1.0)*2.0;
  } else if (id < 12.5){
    alb = vec3(0.9, 0.89, 0.86); rough = 0.9;
    // pencil crosses where the bracket went
    vec2 q = p.xy - vec2(-S.x - 0.09, S.y - 0.02);
    vec2 r = q*rot(0.785);
    float x = min(sdBox2(r, vec2(0.014, 0.0012)), sdBox2(r, vec2(0.0012, 0.014)));
    q.x = q.x - 0.02; q.y += 0.07; r = q*rot(0.7);
    x = min(x, min(sdBox2(r, vec2(0.012, 0.001)), sdBox2(r, vec2(0.001, 0.012))));
    alb = mix(vec3(0.35), alb, smoothstep(0.0, 0.0012, x));
  } else if (id < 13.5){ alb = vec3(0.25, 0.27, 0.3)*(0.85 + 0.15*vnoise(p*600.0)); rough = 0.9;
  } else if (id < 14.5){ alb = vec3(0.95, 0.72, 0.08); rough = 0.35; spec = 0.08;
  } else if (id < 15.5){ alb = vec3(0.5, 0.9, 0.3); rough = 0.05; spec = 0.3;
  } else if (id < 16.5){ alb = vec3(0.75, 0.62, 0.42)*weave(p, 260.0); rough = 0.9;
  } else if (id < 17.5){ alb = vec3(0.92); rough = 0.4;
  } else if (id < 18.5){ alb = mix(vec3(0.12, 0.3, 0.08), vec3(0.2, 0.42, 0.12), vnoise(p*25.0)); rough = 0.35; spec = 0.08;
  } else { alb = vec3(1.0, 0.85, 0.6); emi = vec3(1.0, 0.85, 0.55)*2.5;
  }
}
`
};
