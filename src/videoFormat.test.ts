import { toCompressedVideoFormat } from "./videoFormat";

describe("toCompressedVideoFormat", () => {
  describe("ffmpeg_image_transport >= 2.0 (codec;pixfmt;cv_bridge_fmt;orig_encoding)", () => {
    it.each([
      ["h264;yuv420p;bgr8;rgb8", "h264"],
      ["hevc;yuv420p;bgr8;bgr8", "h265"],
      ["av1;yuv420p;bgr8;bgr8", "av1"],
      ["vp9;yuv420p;bgr8;bgr8", "vp9"],
    ])("maps %s to %s", (encoding, expected) => {
      expect(toCompressedVideoFormat(encoding)).toBe(expected);
    });

    it("maps hevc to h265 rather than passing it through", () => {
      // Foxglove only documents h264/h265/vp9/av1; Lichtblick also accepts "hevc".
      expect(toCompressedVideoFormat("hevc;nv12;bgr8;bgr8")).toBe("h265");
    });

    it("ignores the trailing pixel format tokens", () => {
      expect(toCompressedVideoFormat("h264;nv12;bgr8;mono8")).toBe("h264");
    });
  });

  describe("ffmpeg_image_transport < 2.0 (bare encoder name)", () => {
    it.each([
      ["libx264", "h264"],
      ["libx264rgb", "h264"],
      ["libopenh264", "h264"],
      ["h264_nvenc", "h264"],
      ["h264_vaapi", "h264"],
      ["h264_v4l2m2m", "h264"],
      ["h264_nvmpi", "h264"],
      ["h264_videotoolbox", "h264"],
      ["libx265", "h265"],
      ["hevc_nvenc", "h265"],
      ["hevc_vaapi", "h265"],
      ["hevc_rkmpp", "h265"],
      ["libvpx-vp9", "vp9"],
      ["libaom-av1", "av1"],
      ["libsvtav1", "av1"],
      ["librav1e", "av1"],
    ])("maps %s to %s", (encoding, expected) => {
      expect(toCompressedVideoFormat(encoding)).toBe(expected);
    });
  });

  describe("fallback patterns for encoders missing from the tables", () => {
    it.each([
      ["h264_someunknownvendor", "h264"],
      ["hevc_someunknownvendor", "h265"],
      ["av1_someunknownvendor", "av1"],
      ["vp9_someunknownvendor", "vp9"],
    ])("maps %s to %s", (encoding, expected) => {
      expect(toCompressedVideoFormat(encoding)).toBe(expected);
    });

    it("does not confuse an h264 encoder for h265", () => {
      expect(toCompressedVideoFormat("h264_brandnewhw")).toBe("h264");
    });
  });

  describe("unsupported and malformed input", () => {
    it.each(["mjpeg", "libvpx", "vp8_vaapi", "mpeg4", "libtheora", "rawvideo"])(
      "returns undefined for %s",
      (encoding) => {
        expect(toCompressedVideoFormat(encoding)).toBeUndefined();
      },
    );

    it.each(["", "   ", ";", ";yuv420p;bgr8;rgb8"])(
      "returns undefined for the malformed value %p",
      (encoding) => {
        expect(toCompressedVideoFormat(encoding)).toBeUndefined();
      },
    );
  });

  it("is case insensitive and tolerates surrounding whitespace", () => {
    expect(toCompressedVideoFormat(" LibX264 ")).toBe("h264");
    expect(toCompressedVideoFormat("HEVC;yuv420p;bgr8;bgr8")).toBe("h265");
  });
});
