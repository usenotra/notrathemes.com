import { MAX_SHOT_BYTES, SHOT_HEIGHT, SHOT_WIDTH } from "../constants/theme";

/** Width and height from a JPEG's frame header, or undefined if it isn't one. */
export function jpegSize(
  bytes: Uint8Array
): { width: number; height: number } | undefined {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.length < 4 || view.getUint16(0) !== 0xff_d8) {
    return undefined;
  }
  let offset = 2;
  while (offset + 9 < bytes.length && bytes[offset] === 0xff) {
    const marker = bytes[offset + 1] ?? 0;
    const isFrame =
      marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
    if (isFrame) {
      return {
        height: view.getUint16(offset + 5),
        width: view.getUint16(offset + 7),
      };
    }
    offset += 2 + view.getUint16(offset + 2);
  }
  return undefined;
}

/** Why a screenshot can't be one `bun run shots` took. */
export function shotProblem(bytes: Uint8Array): string | undefined {
  const size = jpegSize(bytes);
  if (!size) {
    return "isn't a JPEG";
  }
  if (size.width !== SHOT_WIDTH || size.height !== SHOT_HEIGHT) {
    return `is ${size.width}×${size.height} instead of ${SHOT_WIDTH}×${SHOT_HEIGHT}`;
  }
  return bytes.length > MAX_SHOT_BYTES
    ? `is larger than ${MAX_SHOT_BYTES / 1024} KB`
    : undefined;
}
