// Shared by every era file.
// Each era file exports: its size and shape for the page layout, and the GLSL
// that draws its set and its room. Measurements are metres.
//   W      nominal screen width
//   cab    cabinet margins around the screen (left, right, top, bottom)
//   stand  height from cabinet bottom to floor
//   depth  how far the room's back wall sits behind the screen
//   aspect minimum screen height / width
//   radii  (sx, sy) => [topLeft, topRight, bottomRight, bottomLeft] screen corners
//   knob   (sx, sy) => [x, y, z] centre of the channel knob, or null
//   glow   colour of light the screen throws into the room

export const ERA_IDS = ['40', '50', '60', '70', '80', '90', '00', '10', 'now', '30', '2040', '2050'];

// defaults; an era may #define its own before these
export const D = `
#ifndef FRONT
#define FRONT 1.6
#endif
#ifndef SHADOW_K
#define SHADOW_K 12.0
#endif
#ifndef EXPOSURE
#define EXPOSURE 1.0
#endif
#ifndef VIGNETTE
#define VIGNETTE 0.55
#endif
#ifndef LAMP_FALL
#define LAMP_FALL 4.0
#endif
`;

