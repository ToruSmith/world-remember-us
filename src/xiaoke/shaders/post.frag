#version 300 es
// 小克 WebGL2 後製：錯版、色差、紙紋、掃描線、暗角。
// uChaos 由時間軸驅動：越接近重置越失控，她說「不要」之後反而穩定。
precision highp float;

uniform sampler2D uTex;
uniform vec2 uRes;
uniform float uTime;
uniform float uChaos;   // 0..1
uniform float uMerge;   // 0..1 救贖段落合流

in vec2 vUv;
out vec4 fragColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec2 uv = vUv;
  float shift = (0.0015 + 0.006 * uChaos) * (1.0 - uMerge);

  // 掃描線撕裂：只在混亂時出現
  float tear = step(0.997, hash(vec2(floor(uv.y * 240.0), floor(uTime * 12.0))));
  uv.x += tear * 0.03 * uChaos;

  vec3 col;
  col.r = texture(uTex, uv + vec2(shift, 0.0)).r;
  col.g = texture(uTex, uv).g;
  col.b = texture(uTex, uv - vec2(shift, 0.0)).b;

  // 紙紋
  col += (hash(uv * uRes) - 0.5) * 0.045;

  // 掃描線
  col *= 1.0 - 0.06 * (0.5 + 0.5 * sin(uv.y * uRes.y * 3.14159));

  // 暗角
  float d = distance(uv, vec2(0.5));
  col *= smoothstep(0.95, 0.45, d);

  fragColor = vec4(col, 1.0);
}
