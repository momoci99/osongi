const SIGN_BIT = 0x8000;
const EXPONENT_BITS = 0x1f;
const FRACTION_BITS = 0x3ff;
const FRACTION_SIZE = 1024;
const EXPONENT_BIAS = 15;

/** 용량을 절반으로 줄여 담은 16비트 실수를 푼다. Float16Array 가 없는 브라우저가 아직 많다 */
export const decodeFloat16 = (buffer: ArrayBuffer): Float32Array<ArrayBuffer> => {
  const view = new DataView(buffer);
  const values = new Float32Array(buffer.byteLength / Uint16Array.BYTES_PER_ELEMENT);
  for (let index = 0; index < values.length; index += 1) {
    const bits = view.getUint16(index * Uint16Array.BYTES_PER_ELEMENT, true);
    const exponent = (bits >> 10) & EXPONENT_BITS;
    const fraction = (bits & FRACTION_BITS) / FRACTION_SIZE;
    const magnitude = exponent === 0
      ? fraction * 2 ** (1 - EXPONENT_BIAS)
      : (1 + fraction) * 2 ** (exponent - EXPONENT_BIAS);
    values[index] = bits & SIGN_BIT ? -magnitude : magnitude;
  }
  return values;
};
