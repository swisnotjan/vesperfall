precision highp float;
uniform sampler2D uMainSampler;
uniform vec2 uResolution;
varying vec2 outTexCoord;

// Snap all light, weather and effects to the same virtual pixel. Avoid
// interpolating adjacent texels when the browser scales to a non-integer DPR.
vec3 scene(vec2 cell) {
    return texture2D(uMainSampler, (cell + .5) / uResolution).rgb;
}
float bayer(vec2 cell) {
    vec2 p = mod(cell, 2.);
    return (p.y < 1. ? (p.x < 1. ? 0. : 2.) : (p.x < 1. ? 3. : 1.));
}
void main() {
    vec2 cell = floor(outTexCoord * uResolution);
    vec3 rgb = scene(cell);
    vec2 uv = (cell+.5) / uResolution;
    vec2 st = uv - .5;

    // Low diffusion, restricted to brilliant pixels. Keep silhouettes sharp.
    vec3 spill = max(vec3(.0),scene(cell+vec2(-2,0))-.72)
               + max(vec3(.0),scene(cell+vec2(2,0))-.72)
               + max(vec3(.0),scene(cell+vec2(0,-2))-.72)
               + max(vec3(.0),scene(cell+vec2(0,2))-.72);
    rgb += .062 * spill;
    float vignette = smoothstep(.05,.49, dot(st,st));
    rgb *= 1. - .43 * vignette;
    float luma = dot(rgb, vec3(.24,.65,.11));
    rgb = mix(vec3(luma),rgb,1.075);
    rgb = (rgb - .16)*1.045 + vec3(.16,.16,.17);
    rgb += vec3(.007,.005,.015)*(1.-luma);

    // Ordered 4x4 dither avoids bands in dark light pools.
    float noise = (bayer(cell)*4. + bayer(floor(cell*.5)) - 7.5) / 16.;
    vec3 steps = vec3(46.,50.,48.);
    rgb = floor(clamp(rgb,0.,1.)*steps + .5 + noise*.62)/steps;
    gl_FragColor = vec4(rgb,1.);
}
