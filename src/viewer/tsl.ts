/** TSL's node types fight composition, so shaders in this project use the untyped surface. */
import * as TSL from 'three/tsl';
const T = TSL as any;
export const {
  Fn, If, Loop, uniform, uniformArray, attribute, varying, vec2, vec3, vec4, float, int, bool, color, uv, texture, normalMap, mix, smoothstep, step, clamp, min, max, abs, floor, fract, mod, sin, cos, atan, asin, acos, exp, pow, sqrt, length, normalize, dot, cross, dFdx, dFdy, select, reflect,
  positionLocal, positionWorld, positionView, positionGeometry, normalLocal, normalView, normalWorld, cameraPosition, screenUV, screenCoordinate, screenSize, time, hash, mx_noise_float, mx_fractal_noise_float, mx_worley_noise_float,
  pass, mrt, output, renderOutput, builtinAOContext, saturation, luminance, fog, densityFogFactor, instanceIndex, instancedBufferAttribute, instancedDynamicBufferAttribute, vertexColor, Discard, materialReference, frontFacing, cameraViewMatrix,
} = T;
export default T;
