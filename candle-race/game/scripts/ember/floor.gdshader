// Walnut plank floor in world space: infinite, no tiling seams, crisp at any density. Lit by 2D lights.
shader_type canvas_item;

varying vec2 wp;
uniform float plank_w = 46.0;

void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }

float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	return mix(mix(h1(i), h1(i + vec2(1, 0)), u.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p *= 2.03; a *= 0.5; } return s; }

void fragment() {
	float col = floor(wp.x / plank_w);
	float off = h1(vec2(col, 3.0)) * 600.0;
	float len = 240.0 + h1(vec2(col, 7.0)) * 220.0;
	float row = floor((wp.y + off) / len);
	float id = h1(vec2(col, row));
	vec2 lp = vec2(fract(wp.x / plank_w), fract((wp.y + off) / len));
	float g = fbm(vec2(wp.x * 0.11 + id * 37.0, wp.y * 0.010 + id * 5.0));
	float grain = sin(wp.x * 0.55 + g * 9.0 + id * 20.0) * 0.5 + 0.5;
	float fine = vnoise(vec2(wp.x * 0.9, wp.y * 0.05)) ;
	vec3 dark = vec3(0.17, 0.095, 0.05), light = vec3(0.43, 0.26, 0.14);
	vec3 c = mix(dark, light, 0.35 + 0.45 * id);
	c *= 0.78 + 0.32 * g + 0.10 * grain + 0.06 * fine;
	// knots
	vec2 kp = vec2(lp.x * plank_w, lp.y * len) - vec2(plank_w * (0.3 + 0.4 * h1(vec2(id, 2.0))), len * h1(vec2(id, 9.0)));
	float knot = smoothstep(7.0, 2.0, length(kp * vec2(1.0, 0.45)));
	c = mix(c, dark * 0.7, knot * step(0.6, h1(vec2(id, 4.0))) * 0.8);
	// seams + bevel
	float sx = smoothstep(0.0, 1.6 / plank_w, lp.x) * smoothstep(1.0, 1.0 - 1.6 / plank_w, lp.x);
	float sy = smoothstep(0.0, 1.5 / len, lp.y) * smoothstep(1.0, 1.0 - 1.5 / len, lp.y);
	c *= mix(0.25, 1.0, sx * sy);
	c *= 1.0 + 0.10 * smoothstep(3.0 / plank_w, 0.0, lp.x - 1.6 / plank_w) * sx;
	COLOR = vec4(c, 1.0);
}
