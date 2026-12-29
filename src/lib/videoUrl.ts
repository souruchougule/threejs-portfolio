export type ResolvedVideoSource =
  | { kind: "empty"; src: "" }
  | { kind: "youtube"; src: string; youtubeId: string }
  | { kind: "video"; src: string };

const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{6,20}$/;

/**
 * Extracts a YouTube video ID from standard watch, youtu.be, embed, shorts,
 * or youtube-nocookie URLs. Returns null for non-YouTube or invalid URLs.
 */
export function extractYouTubeVideoId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
  let candidate: string | null = null;

  if (host === "youtu.be") {
    candidate = parsed.pathname.split("/").find(Boolean) ?? null;
  } else if (
    host === "youtube.com" ||
    host === "m.youtube.com" ||
    host === "youtube-nocookie.com"
  ) {
    const pathParts = parsed.pathname.split("/").filter(Boolean);
    if (pathParts[0] === "watch") {
      candidate = parsed.searchParams.get("v");
    } else if (
      pathParts[0] === "embed" ||
      pathParts[0] === "shorts" ||
      pathParts[0] === "live"
    ) {
      candidate = pathParts[1] ?? null;
    }
  }

  if (!candidate || !YOUTUBE_ID_PATTERN.test(candidate)) {
    return null;
  }
  return candidate;
}

/**
 * Builds a privacy-enhanced YouTube embed URL for an extracted video ID.
 */
export function buildYouTubeEmbedUrl(videoId: string): string {
  return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`;
}

/**
 * Classifies an intro video URL as empty, YouTube embed, or direct HTML5 video.
 */
export function resolveIntroVideoSource(rawUrl: string): ResolvedVideoSource {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { kind: "empty", src: "" };
  }

  const youtubeId = extractYouTubeVideoId(trimmed);
  if (youtubeId) {
    return {
      kind: "youtube",
      src: buildYouTubeEmbedUrl(youtubeId),
      youtubeId,
    };
  }

  return { kind: "video", src: trimmed };
}
