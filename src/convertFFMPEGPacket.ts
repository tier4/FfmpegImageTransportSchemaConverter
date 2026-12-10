import { CompressedVideo, FFMPEGPacket, RosTime } from "./types";
import { toCompressedVideoFormat } from "./videoFormat";

function toFoxgloveTime(stamp: RosTime): { sec: number; nsec: number } {
  return { sec: stamp.sec, nsec: stamp.nanosec ?? stamp.nsec ?? 0 };
}

/**
 * Converts an `ffmpeg_image_transport_msgs/msg/FFMPEGPacket` to a `foxglove.CompressedVideo`.
 *
 * `data` is passed through untouched: `ffmpeg_image_transport` does not set
 * `AV_CODEC_FLAG_GLOBAL_HEADER` on the encoder, so H.264/H.265 payloads are already Annex B
 * with in-band SPS/PPS on every keyframe, and each ROS message carries exactly one packet —
 * which is what `CompressedVideo` requires. Keyframe detection and GOP backfill are done by
 * the viewer from the bitstream itself, so `FFMPEGPacket.flags` is not needed here.
 *
 * Returns `undefined` — which tells Foxglove to drop the message — when the codec is not one
 * `CompressedVideo` supports.
 */
export function convertFFMPEGPacketToCompressedVideo(
  packet: FFMPEGPacket,
): CompressedVideo | undefined {
  const format = toCompressedVideoFormat(packet.encoding);
  if (format == undefined) {
    return undefined;
  }
  return {
    timestamp: toFoxgloveTime(packet.header.stamp),
    frame_id: packet.header.frame_id,
    data: packet.data,
    format,
  };
}
