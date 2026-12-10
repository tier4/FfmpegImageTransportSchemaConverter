import { CompressedVideoFormat } from "./types";

/**
 * ffmpeg codec (`AVCodecDescriptor`) names.
 *
 * `ffmpeg_image_transport` >= 2.0 delegates encoding to `ffmpeg_encoder_decoder`, which
 * resolves the configured encoder to its codec via `utils::find_codec()` and stores that
 * as the first `;`-separated token of `FFMPEGPacket.encoding`.
 */
const CODEC_NAME_TO_FORMAT: Record<string, CompressedVideoFormat> = {
  h264: "h264",
  avc: "h264",
  hevc: "h265",
  h265: "h265",
  vp9: "vp9",
  av1: "av1",
};

/**
 * ffmpeg encoder names.
 *
 * `ffmpeg_image_transport` < 2.0 stores the configured encoder name verbatim in
 * `FFMPEGPacket.encoding` (`packet->encoding = codecName_`).
 */
const ENCODER_NAME_TO_FORMAT: Record<string, CompressedVideoFormat> = {
  // H.264
  libx264: "h264",
  libx264rgb: "h264",
  libopenh264: "h264",
  nvenc: "h264",
  nvenc_h264: "h264",
  h264_nvenc: "h264",
  h264_vaapi: "h264",
  h264_qsv: "h264",
  h264_amf: "h264",
  h264_v4l2m2m: "h264",
  h264_omx: "h264",
  h264_videotoolbox: "h264",
  h264_mf: "h264",
  h264_nvmpi: "h264",
  h264_rkmpp: "h264",
  // H.265 / HEVC
  libx265: "h265",
  libkvazaar: "h265",
  nvenc_hevc: "h265",
  hevc_nvenc: "h265",
  hevc_vaapi: "h265",
  hevc_qsv: "h265",
  hevc_amf: "h265",
  hevc_v4l2m2m: "h265",
  hevc_videotoolbox: "h265",
  hevc_mf: "h265",
  hevc_nvmpi: "h265",
  hevc_rkmpp: "h265",
  // VP9
  "libvpx-vp9": "vp9",
  vp9_vaapi: "vp9",
  vp9_qsv: "vp9",
  // AV1
  "libaom-av1": "av1",
  libsvtav1: "av1",
  librav1e: "av1",
  av1_nvenc: "av1",
  av1_vaapi: "av1",
  av1_qsv: "av1",
  av1_amf: "av1",
};

/**
 * Last-resort patterns so encoders missing from the tables above (new hardware backends,
 * vendor forks) still resolve. H.265 is tested first because "hevc" and "265" never appear
 * in an H.264 encoder name, but not vice versa for some vendor spellings.
 */
const FALLBACK_PATTERNS: [RegExp, CompressedVideoFormat][] = [
  [/(^|[^0-9])(hevc|h\.?265|x265)/, "h265"],
  [/(^|[^0-9])(avc|h\.?264|x264|openh264)/, "h264"],
  [/(^|[^0-9])av1/, "av1"],
  [/(^|[^0-9])vp0?9/, "vp9"],
];

/**
 * Resolves `FFMPEGPacket.encoding` to a `foxglove.CompressedVideo` `format` value.
 *
 * Both publisher conventions are accepted:
 * - `"h264;yuv420p;bgr8;rgb8"` (>= 2.0) — codec name plus pixel format metadata
 * - `"libx264"` (< 2.0) — bare encoder name
 *
 * Returns `undefined` for codecs `CompressedVideo` cannot carry (mjpeg, vp8, ...).
 */
export function toCompressedVideoFormat(encoding: string): CompressedVideoFormat | undefined {
  const codec = encoding.split(";")[0]?.trim().toLowerCase();
  if (codec == undefined || codec.length === 0) {
    return undefined;
  }
  return (
    CODEC_NAME_TO_FORMAT[codec] ??
    ENCODER_NAME_TO_FORMAT[codec] ??
    FALLBACK_PATTERNS.find(([pattern]) => pattern.test(codec))?.[1]
  );
}
