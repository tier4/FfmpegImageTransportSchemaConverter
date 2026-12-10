/**
 * ROS time as deserialized by Foxglove. ROS 2 (`builtin_interfaces/Time`) names the
 * sub-second field `nanosec`, ROS 1 (`std_msgs/Time`) names it `nsec`.
 */
export type RosTime = {
  sec: number;
  nanosec?: number;
  nsec?: number;
};

export type RosHeader = {
  stamp: RosTime;
  frame_id: string;
};

/**
 * `ffmpeg_image_transport_msgs/msg/FFMPEGPacket`
 *
 * @see https://github.com/ros-misc-utilities/ffmpeg_image_transport_msgs/tree/humble
 */
export type FFMPEGPacket = {
  header: RosHeader;
  /** original image width */
  width: number;
  /** original image height */
  height: number;
  /**
   * Encoding used. The exact meaning depends on the publisher version, see
   * {@link toCompressedVideoFormat}.
   */
  encoding: string;
  /** packet pts */
  pts: bigint | number;
  /** packet flags, bit 0 is ffmpeg's `AV_PKT_FLAG_KEY` */
  flags: number;
  /** true if machine stores in big endian format */
  is_bigendian: boolean;
  /** ffmpeg compressed payload */
  data: Uint8Array;
};

/**
 * `foxglove.CompressedVideo`
 *
 * Kept as a local type so the extension has no runtime dependencies. Mirrors the
 * `CompressedVideo` type of `@foxglove/schemas`.
 *
 * @see https://docs.foxglove.dev/docs/sdk/schemas/compressed-video
 */
export type CompressedVideo = {
  timestamp: { sec: number; nsec: number };
  frame_id: string;
  data: Uint8Array;
  format: CompressedVideoFormat;
};

/** Video formats accepted by `foxglove.CompressedVideo`. */
export type CompressedVideoFormat = "h264" | "h265" | "vp9" | "av1";
