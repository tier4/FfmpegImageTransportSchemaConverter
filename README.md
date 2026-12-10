# FFmpeg Image Transport Schema Converter

A [Foxglove](https://foxglove.dev) / [Lichtblick](https://github.com/lichtblick-suite/lichtblick)
extension that converts
[`ffmpeg_image_transport_msgs/msg/FFMPEGPacket`](https://github.com/ros-misc-utilities/ffmpeg_image_transport_msgs)
to [`foxglove.CompressedVideo`](https://docs.foxglove.dev/docs/sdk/schemas/compressed-video),
so that video published by
[`ffmpeg_image_transport`](https://github.com/ros-misc-utilities/ffmpeg_image_transport)
can be displayed in the Image panel without decoding it in a ROS node first.

The extension registers a message converter only; it contributes no panels.

Currently supported message types:

- [`ffmpeg_image_transport_msgs/msg/FFMPEGPacket`](https://github.com/ros-misc-utilities/ffmpeg_image_transport_msgs/blob/master/msg/FFMPEGPacket.msg) (ROS 2)
- [`ffmpeg_image_transport_msgs/FFMPEGPacket`](https://github.com/ros-misc-utilities/ffmpeg_image_transport_msgs/blob/master/msg/FFMPEGPacket.msg) (ROS 1)

Supported codecs: H.264, H.265 (HEVC), VP9 and AV1.

## Install

In the Foxglove or Lichtblick desktop app, open _Settings → Extensions_ and install
**FFmpeg Image Transport Schema Converter**.

Alternatively, download the `.foxe` file from the
[Releases](https://github.com/tier4/FfmpegImageTransportSchemaConverter/releases) page and drag
and drop it onto the app window.

## What it does

| `FFMPEGPacket`     | `foxglove.CompressedVideo`   |
| ------------------ | ---------------------------- |
| `header.stamp`     | `timestamp`                  |
| `header.frame_id`  | `frame_id`                   |
| `data`             | `data` (passed through)      |
| `encoding`         | `format`                     |
| `width` / `height` | — (carried in the bitstream) |
| `pts` / `flags`    | — (see below)                |

### `encoding` → `format`

`FFMPEGPacket.encoding` has two different meanings depending on the publisher version, and both
are accepted:

- `ffmpeg_image_transport` >= 2.0 delegates to `ffmpeg_encoder_decoder`, which writes
  `"<codec>;<av_source_pixel_format>;<cv_bridge_format>;<original_encoding>"`, e.g.
  `"h264;yuv420p;bgr8;rgb8"`. The leading token is an ffmpeg codec name.
- `ffmpeg_image_transport` < 2.0 writes the configured encoder name verbatim, e.g. `"libx264"`
  or `"hevc_nvenc"`.

The leading token is resolved to one of `h264`, `h265`, `vp9`, `av1` via lookup tables of ffmpeg
codec and encoder names, with regex fallbacks for encoders that are not in the tables (new
hardware backends). Note that ffmpeg's `hevc` is mapped to `h265`, which is the spelling
`CompressedVideo` documents.

If the codec cannot be carried by `CompressedVideo` (`mjpeg`, `vp8`, ...), the converter returns
`undefined` and the message is dropped rather than handed to the panel as an unplayable frame.

### Why `pts` and `flags` are not used

`CompressedVideo` has no field for either. Keyframe detection is done by the viewer, which parses
the NAL units itself and backfills the GOP after a seek, so the `AV_PKT_FLAG_KEY` bit in `flags`
is not needed here.

### Bitstream compatibility

`data` is passed through untouched. `ffmpeg_image_transport` does not set
`AV_CODEC_FLAG_GLOBAL_HEADER` on the encoder, so H.264/H.265 payloads are already in Annex B
format with in-band SPS/PPS on every keyframe, and each ROS message carries exactly one packet.
That is what `CompressedVideo` requires.

One publisher-side setting does matter: `CompressedVideo` does not support B-frames. The
`max_b_frames` parameter of `ffmpeg_image_transport` defaults to `0`, so the default
configuration is fine — but if you have raised it, video will not play. The `gop_size` parameter
(default `10`) controls how long a seek takes to produce a picture.

## Develop

```sh
npm install
npm test        # unit tests for the conversion logic
npm run lint
npm run typecheck
```

To build and install the extension into your local Foxglove desktop app, run:

```sh
npm run local-install
```

Open the Foxglove desktop app (or press `ctrl-R` to refresh if it is already open). The extension
is installed and available within the app.

For Lichtblick, build a `.foxe` with `npm run package` and install it from
_Settings → Extensions_.

## Package

Extensions are packaged into `.foxe` files, which contain the metadata (package.json) and the
built extension code.

When ready to distribute the extension, run:

```sh
npm run package
```

This command will package the extension into a `.foxe` file in the local directory.

## Publish

You can publish the extension to the public registry or privately for your organization.

See documentation here: https://docs.foxglove.dev/docs/extensions/publish
