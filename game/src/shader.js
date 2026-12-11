// WebGL lighting shader: the 2D scene is uploaded as a texture and relit
// per-pixel. Luminance gradients become a normal map, so every model,
// card and petal gains real diffuse + specular volume — the 3D look is
// computed by the GPU, not faked with flat fills. Falls back to plain
// 2D blitting when WebGL is unavailable.

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform float uTime;

float lum(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

vec3 sampleAt(vec2 uv) {
  return texture2D(uTex, vec2(uv.x, 1.0 - uv.y)).rgb;
}

void main() {
  vec2 px = 1.0 / uRes;
  vec3 base = sampleAt(vUv);

  // Normal from luminance gradient (Sobel), strength tuned for models.
  float tl = lum(sampleAt(vUv + px * vec2(-2.0, -2.0)));
  float tc = lum(sampleAt(vUv + px * vec2( 0.0, -2.0)));
  float tr = lum(sampleAt(vUv + px * vec2( 2.0, -2.0)));
  float ml = lum(sampleAt(vUv + px * vec2(-2.0,  0.0)));
  float mr = lum(sampleAt(vUv + px * vec2( 2.0,  0.0)));
  float bl = lum(sampleAt(vUv + px * vec2(-2.0,  2.0)));
  float bc = lum(sampleAt(vUv + px * vec2( 0.0,  2.0)));
  float br = lum(sampleAt(vUv + px * vec2( 2.0,  2.0)));
  float gx = (tr + 2.0 * mr + br) - (tl + 2.0 * ml + bl);
  float gy = (bl + 2.0 * bc + br) - (tl + 2.0 * tc + tr);
  vec3 normal = normalize(vec3(-gx * 3.4, gy * 3.4, 1.0));

  // Moonlight from the top-right, warm bounce from below.
  vec3 lightDir = normalize(vec3(0.55, 0.75, 0.65));
  float diffuse = clamp(dot(normal, lightDir), 0.0, 1.0);
  vec3 halfVec = normalize(lightDir + vec3(0.0, 0.0, 1.0));
  float specular = pow(clamp(dot(normal, halfVec), 0.0, 1.0), 42.0);
  float rim = pow(1.0 - clamp(normal.z, 0.0, 1.0), 2.0);

  vec3 lit = base * (0.80 + 0.34 * diffuse);
  lit += specular * vec3(1.0, 0.93, 0.78) * 0.20;
  lit += rim * vec3(0.45, 0.75, 0.85) * 0.10;
  lit += base * vec3(0.10, 0.05, 0.0) * (1.0 - vUv.y);

  // Soft bloom on the brightest petals, orbs and lanterns.
  vec3 bloom = vec3(0.0);
  for (int i = -2; i <= 2; i++) {
    for (int j = -2; j <= 2; j++) {
      vec3 s = sampleAt(vUv + px * vec2(float(i), float(j)) * 3.0);
      bloom += max(s - 0.62, 0.0);
    }
  }
  lit += (bloom / 25.0) * 0.28;

  // Saturation and gentle filmic curve for the eye-catching finish.
  float l = lum(lit);
  lit = mix(vec3(l), lit, 1.16);
  lit = pow(clamp(lit, 0.0, 1.4), vec3(1.04)) * 0.98;

  float vig = smoothstep(1.25, 0.45, length(vUv - vec2(0.5, 0.46)) * 1.6);
  lit *= mix(0.82, 1.0, vig);

  gl_FragColor = vec4(lit, 1.0);
}`;

export function initShader(view, W, H) {
  const gl = view.getContext("webgl", { antialias: true, preserveDrawingBuffer: true })
    || view.getContext("experimental-webgl");
  if (!gl) return null;

  function compile(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn("shader compile failed", gl.getShaderInfoLog(sh));
      return null;
    }
    return sh;
  }

  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const uRes = gl.getUniformLocation(prog, "uRes");
  const uTime = gl.getUniformLocation(prog, "uTime");
  gl.uniform2f(uRes, W, H);
  gl.viewport(0, 0, W, H);

  return {
    draw(sourceCanvas, time) {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sourceCanvas);
      gl.uniform1f(uTime, time);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}
