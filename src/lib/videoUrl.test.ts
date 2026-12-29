import assert from "node:assert/strict";
import test from "node:test";

import {
  buildYouTubeEmbedUrl,
  extractYouTubeVideoId,
  resolveIntroVideoSource,
} from "./videoUrl";

void test("extractYouTubeVideoId parses watch, short, embed, and shorts URLs", () => {
  assert.equal(
    extractYouTubeVideoId("https://www.youtube.com/watch?v=dQw4w9WgXcQ"),
    "dQw4w9WgXcQ"
  );
  assert.equal(
    extractYouTubeVideoId("https://youtu.be/dQw4w9WgXcQ?t=12"),
    "dQw4w9WgXcQ"
  );
  assert.equal(
    extractYouTubeVideoId("https://www.youtube.com/embed/dQw4w9WgXcQ"),
    "dQw4w9WgXcQ"
  );
  assert.equal(
    extractYouTubeVideoId("https://youtube.com/shorts/abc123XYZ_9"),
    "abc123XYZ_9"
  );
  assert.equal(
    extractYouTubeVideoId("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"),
    "dQw4w9WgXcQ"
  );
  assert.equal(extractYouTubeVideoId("/intro.mp4"), null);
  assert.equal(extractYouTubeVideoId("https://example.com/video.mp4"), null);
});

void test("resolveIntroVideoSource classifies empty, youtube, and direct/blob videos", () => {
  assert.deepEqual(resolveIntroVideoSource("   "), { kind: "empty", src: "" });

  assert.deepEqual(
    resolveIntroVideoSource("https://youtu.be/dQw4w9WgXcQ"),
    {
      kind: "youtube",
      src: buildYouTubeEmbedUrl("dQw4w9WgXcQ"),
      youtubeId: "dQw4w9WgXcQ",
    }
  );

  assert.deepEqual(resolveIntroVideoSource("/intro.mp4"), {
    kind: "video",
    src: "/intro.mp4",
  });

  assert.deepEqual(resolveIntroVideoSource("blob:http://localhost:3000/abc-123"), {
    kind: "video",
    src: "blob:http://localhost:3000/abc-123",
  });
});
