precision highp float;

varying vec2 vUv;
uniform sampler2D abstract;
uniform float uProgress;
uniform float strength;

// --------------------
// 2D Perlin Noise
// --------------------
vec2 fade(vec2 t) {
    return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

float grad(vec2 p, vec2 ip) {
    // pseudo-random gradient direction
    vec2 r = fract(sin(vec2(
        dot(ip, vec2(127.1, 311.7)),
        dot(ip, vec2(269.5, 183.3))
    )) * 43758.5453);

    vec2 g = normalize(r * 2.0 - 1.0);
    vec2 d = p - ip;
    return dot(g, d);
}

float perlin(vec2 p) {
    vec2 ip = floor(p);
    vec2 fp = fract(p);

    vec2 u = fade(fp);

    float a = grad(p, ip);
    float b = grad(p, ip + vec2(1.0, 0.0));
    float c = grad(p, ip + vec2(0.0, 1.0));
    float d = grad(p, ip + vec2(1.0, 1.0));

    return mix(
        mix(a, b, u.x),
        mix(c, d, u.x),
        u.y
    ) * 0.5 + 0.5; // normalize to 0–1
}

// --------------------
// Main
// --------------------
void main() {
    vec4 tex = texture2D(abstract, vUv);

    // Perlin noise field
    float n = perlin(vUv * strength) * .5;

    // Bottom → top bias
    float dissolve = n + vUv.y;

    // Sharp threshold
    float mask = step(uProgress, dissolve);

    gl_FragColor = vec4(tex.rgb * mask, tex.a * mask);
}
    