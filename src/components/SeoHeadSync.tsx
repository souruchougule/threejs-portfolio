import { useEffect } from "react";

import { usePortfolio } from "../context/PortfolioContext";
import { syncDocumentHead } from "../lib/seo";

/**
 * Dynamically synchronizes <title>, meta description, canonical URL,
 * Open Graph, Twitter Cards, and Person JSON-LD from portfolioData.
 */
export const SeoHeadSync = () => {
  const { data } = usePortfolio();

  useEffect(() => {
    syncDocumentHead(data);
  }, [data]);

  return null;
};
