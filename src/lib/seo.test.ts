import assert from "node:assert/strict";
import test from "node:test";

import { portfolioData } from "../data/portfolioData";
import {
  buildMetaDescription,
  buildPageTitle,
  buildPersonSchema,
  buildVideoObjectSchema,
  formatIsoDuration,
  toAbsoluteUrl,
} from "./seo";

void test("toAbsoluteUrl resolves relative paths and preserves absolute URLs", () => {
  assert.equal(
    toAbsoluteUrl("/assets/photo.jpg", "https://example.com/"),
    "https://example.com/assets/photo.jpg"
  );
  assert.equal(
    toAbsoluteUrl("assets/photo.jpg", "https://example.com"),
    "https://example.com/assets/photo.jpg"
  );
  assert.equal(
    toAbsoluteUrl("https://cdn.example.com/p.png", "https://example.com"),
    "https://cdn.example.com/p.png"
  );
  assert.equal(toAbsoluteUrl("  ", "https://example.com"), "");
});

void test("formatIsoDuration converts seconds to valid ISO 8601 duration strings", () => {
  assert.equal(formatIsoDuration(45), "PT45S");
  assert.equal(formatIsoDuration(90), "PT1M30S");
  assert.equal(formatIsoDuration(3600), "PT1H");
  assert.equal(formatIsoDuration(3665), "PT1H1M5S");
  assert.equal(formatIsoDuration(0), "");
  assert.equal(formatIsoDuration(-10), "");
  assert.equal(formatIsoDuration(undefined), "");
});

void test("buildMetaDescription trims neatly at word boundary under maxLength", () => {
  const short = buildMetaDescription("Short summary.", 158);
  assert.equal(short, "Short summary.");

  const long = buildMetaDescription(portfolioData.profile.bio, 158);
  assert.ok(long.length <= 158, `Expected <= 158 chars, got ${long.length}`);
  assert.ok(long.endsWith("…"));
});

void test("buildPersonSchema includes full structured profile, skills, education, and experience", () => {
  const schema = buildPersonSchema(
    {
      ...portfolioData,
      profile: {
        ...portfolioData.profile,
        githubUsername: "souruchougule",
      },
    },
    "https://example.com",
    "https://example.com/"
  );

  assert.equal(schema["@context"], "https://schema.org");
  assert.equal(schema["@type"], "Person");
  assert.equal(schema.name, portfolioData.profile.fullName);
  assert.equal(schema.jobTitle, portfolioData.profile.role);
  assert.equal(schema.email, `mailto:${portfolioData.profile.email}`);
  assert.ok(Array.isArray(schema.knowsAbout) && schema.knowsAbout.length > 5);
  assert.ok(Array.isArray(schema.alumniOf) && schema.alumniOf.length === 2);
  assert.ok(Array.isArray(schema.worksFor) && schema.worksFor.length === 3);
  assert.ok(
    Array.isArray(schema.sameAs) &&
      schema.sameAs.some((u) => String(u).includes("github.com/souruchougule"))
  );
  assert.ok(buildPageTitle(portfolioData).includes("Sourabh Chougule"));
});

void test("buildVideoObjectSchema only emits when enabled and videoUrl is populated", () => {
  assert.equal(
    buildVideoObjectSchema(portfolioData, "https://example.com", "https://example.com/"),
    null
  );

  const disabled = buildVideoObjectSchema(
    {
      ...portfolioData,
      introVideo: {
        ...portfolioData.introVideo,
        enabled: false,
        videoUrl: "/videos/intro.mp4",
      },
    },
    "https://example.com",
    "https://example.com/"
  );
  assert.equal(disabled, null);

  const active = buildVideoObjectSchema(
    {
      ...portfolioData,
      introVideo: {
        ...portfolioData.introVideo,
        enabled: true,
        videoUrl: "/videos/intro.mp4",
        durationSeconds: 125,
      },
    },
    "https://example.com",
    "https://example.com/"
  );
  assert.ok(active !== null);
  assert.equal(active["@type"], "VideoObject");
  assert.equal(active.contentUrl, "https://example.com/videos/intro.mp4");
  assert.equal(active.duration, "PT2M5S");
});
