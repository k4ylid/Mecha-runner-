// Stone wall top (cap) seen from above, in world space. `side` = -1 left wall, 1 right wall.
shader_type canvas_item;

varying vec2 wp;
varying vec2 lp;
uniform float side = -1.0;
uniform float width = 34.0;

void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; lp = VERTEX; }

float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	return mix(mix(h1(i), h1(i + vec2(1, 0)), u.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), u.x), u.y);
}

void fragment() {
	float bh = 30.0;
	float row = floor(wp.y / bh);
	float bw = 26.0 + 10.0 * h1(vec2(row, side));
	float x = wp.x + mod(row, 2.0) * bw * 0.5;
	float colid = floor(x / bw);
	float id = h1(vec2(colid, row));
	vec2 f = vec2(fract(x / bw), fract(wp.y / bh));
	float n = vnoise(wp * 0.25) * 0.5 + vnoise(wp * 0.07) * 0.5;
	vec3 c = mix(vec3(0.20, 0.19, 0.22), vec3(0.33, 0.31, 0.33), 0.35 + 0.4 * id) * (0.82 + 0.3 * n);
	float mortar = smoothstep(0.0, 0.07, f.x) * smoothstep(1.0, 0.93, f.x) * smoothstep(0.0, 0.07, f.y) * smoothstep(1.0, 0.93, f.y);
	c *= mix(0.35, 1.0, mortar);
	// inner edge (facing the room) gets a lip highlight, outer edge falls off into darkness
	float t = lp.x / width;          // 0..1 across the strip
	float inner = side < 0.0 ? t : 1.0 - t;
	c *= mix(0.45, 1.0, smoothstep(0.0, 0.6, inner));
	c += vec3(0.10, 0.09, 0.08) * smoothstep(0.86, 1.0, inner);
	c *= mix(1.0, 0.55, smoothstep(0.93, 1.0, inner));
	COLOR = vec4(c, 1.0);
}
