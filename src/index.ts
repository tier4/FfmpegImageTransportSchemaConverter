import { ExtensionContext } from "@foxglove/extension";

import { convertFFMPEGPacketToCompressedVideo } from "./convertFFMPEGPacket";
import { FFMPEGPacket } from "./types";

/**
 * ROS 2 data sources report schemas as `<pkg>/msg/<Msg>`, ROS 1 bags as `<pkg>/<Msg>`.
 */
const FFMPEG_PACKET_SCHEMA_NAMES = [
  "ffmpeg_image_transport_msgs/msg/FFMPEGPacket",
  "ffmpeg_image_transport_msgs/FFMPEGPacket",
];

export function activate(extensionContext: ExtensionContext): void {
  for (const fromSchemaName of FFMPEG_PACKET_SCHEMA_NAMES) {
    extensionContext.registerMessageConverter<FFMPEGPacket>({
      type: "schema",
      fromSchemaName,
      toSchemaName: "foxglove.CompressedVideo",
      converter: convertFFMPEGPacketToCompressedVideo,
    });
  }
}
