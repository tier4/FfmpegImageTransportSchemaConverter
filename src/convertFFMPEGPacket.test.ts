import { convertFFMPEGPacketToCompressedVideo } from "./convertFFMPEGPacket";
import { FFMPEGPacket } from "./types";

function makePacket(overrides: Partial<FFMPEGPacket> = {}): FFMPEGPacket {
  return {
    header: { stamp: { sec: 1700000000, nanosec: 123456789 }, frame_id: "camera_optical_link" },
    width: 1920,
    height: 1080,
    encoding: "h264;yuv420p;bgr8;rgb8",
    pts: 42n,
    flags: 1,
    is_bigendian: false,
    data: new Uint8Array([0, 0, 0, 1, 0x67, 0x42]),
    ...overrides,
  };
}

describe("convertFFMPEGPacketToCompressedVideo", () => {
  it("converts a packet to CompressedVideo", () => {
    expect(convertFFMPEGPacketToCompressedVideo(makePacket())).toEqual({
      timestamp: { sec: 1700000000, nsec: 123456789 },
      frame_id: "camera_optical_link",
      data: new Uint8Array([0, 0, 0, 1, 0x67, 0x42]),
      format: "h264",
    });
  });

  it("passes the payload through without copying it", () => {
    const packet = makePacket();
    expect(convertFFMPEGPacketToCompressedVideo(packet)?.data).toBe(packet.data);
  });

  it("renames the ROS 2 nanosec field to nsec", () => {
    const result = convertFFMPEGPacketToCompressedVideo(
      makePacket({ header: { stamp: { sec: 5, nanosec: 999 }, frame_id: "f" } }),
    );
    expect(result?.timestamp).toEqual({ sec: 5, nsec: 999 });
  });

  it("accepts the ROS 1 nsec field", () => {
    const result = convertFFMPEGPacketToCompressedVideo(
      makePacket({ header: { stamp: { sec: 5, nsec: 999 }, frame_id: "f" } }),
    );
    expect(result?.timestamp).toEqual({ sec: 5, nsec: 999 });
  });

  it("defaults the sub-second part to 0 when neither field is present", () => {
    const result = convertFFMPEGPacketToCompressedVideo(
      makePacket({ header: { stamp: { sec: 5 }, frame_id: "f" } }),
    );
    expect(result?.timestamp).toEqual({ sec: 5, nsec: 0 });
  });

  it("keeps an empty frame_id as an empty string", () => {
    const result = convertFFMPEGPacketToCompressedVideo(
      makePacket({ header: { stamp: { sec: 0, nanosec: 0 }, frame_id: "" } }),
    );
    expect(result?.frame_id).toBe("");
  });

  it("converts delta frames the same way as keyframes", () => {
    // The viewer detects keyframes from the bitstream, so flags must not gate the output.
    const result = convertFFMPEGPacketToCompressedVideo(makePacket({ flags: 0 }));
    expect(result?.format).toBe("h264");
  });

  it("converts packets from a pre-2.0 publisher", () => {
    const result = convertFFMPEGPacketToCompressedVideo(makePacket({ encoding: "hevc_nvenc" }));
    expect(result?.format).toBe("h265");
  });

  it("returns undefined for a codec CompressedVideo cannot carry", () => {
    expect(convertFFMPEGPacketToCompressedVideo(makePacket({ encoding: "mjpeg" }))).toBeUndefined();
  });

  it("returns undefined for an empty encoding", () => {
    expect(convertFFMPEGPacketToCompressedVideo(makePacket({ encoding: "" }))).toBeUndefined();
  });
});
