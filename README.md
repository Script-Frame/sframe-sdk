# SFrame SDK

Development release for SFrame Clip API 1. This repository distributes the browser SDK, schema, type declarations and a three-file example. It does not contain the Desktop editor.

## Run the example

Serve this directory over HTTP and open [examples/intro](examples/intro/index.html) on that server. The page loads the pinned browser bundle from jsDelivr. To test offline, serve the bundle on the same server and use its local URL with the same integrity value in a separate web test copy.

## Author a clip

Start from the [HTML](examples/intro/index.html), [CSS](examples/intro/style.css) and [JavaScript](examples/intro/animation.js) example. Include [the pinned SDK script](dist/sdk-script.html) before the module. Keep a single main element with data-clip-api="1" and a matching data-clip-kind. Each module exports a default SFrame.defineClip definition.

- Create isolated state in mount(root, context). Read context.ticksPerSecond for the timebase.
- Render from state, timeTicks and params. Seeking in either direction must produce the same frame at the same tick.
- Release owned resources in dispose({ state }). The host owns the playback clock.

Use the [document schema](dist/clip-document.schema.json), [parameter table](dist/frame-params.json), [TypeScript contract](dist/sframe-sdk.d.ts) and [integrity manifest](dist/manifest.json). In SFrame, run `sframe fingerprint <directory>` after changes and `sframe validate-clip <directory> --json` to check the package structure. Check actual rendering separately.
