import { useEffect } from "react";

import { usePortfolio } from "../context/PortfolioContext";
import { buildVideoObjectSchema, upsertJsonLdScript } from "../lib/seo";

const SCHEMA_ELEMENT_ID = "intro-video-jsonld";

/**
 * Injects Schema.org VideoObject structured data into <head> automatically
 * whenever introVideo.enabled and introVideo.videoUrl are populated.
 */
export const VideoSeoSchema = () => {
  const { data } = usePortfolio();

  useEffect(() => {
    const origin = window.location.origin;
    const pageUrl = `${origin}${window.location.pathname}`;
    const schema = buildVideoObjectSchema(data, origin, pageUrl);
    upsertJsonLdScript(SCHEMA_ELEMENT_ID, schema);

    return () => {
      document.getElementById(SCHEMA_ELEMENT_ID)?.remove();
    };
  }, [data]);

  return null;
};
