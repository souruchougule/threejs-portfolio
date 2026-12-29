import assert from "node:assert/strict";
import test from "node:test";

import { portfolioData } from "../data/portfolioData";
import {
  buildActiveChapterPresets,
  buildSyncedNavLinks,
  formatChapterKicker,
  formatDisplayDomain,
  getChapterDisplayNumber,
  getCompanyInitials,
  mergePortfolioData,
  moveChapter,
  sanitizeUrl,
  serializePortfolioDataToTs,
} from "./portfolioEditor";

void test("default chapters map cleanly to Chapters 2-7 in requested order", () => {
  const presets = buildActiveChapterPresets(portfolioData);
  assert.equal(presets.length, 9);
  assert.deepEqual(
    presets.map((p) => p.id),
    [
      "home",
      "intro-video",
      "about",
      "skills",
      "work",
      "projects",
      "education",
      "certifications",
      "contact",
    ]
  );
  assert.equal(presets[2]?.episodeLabel, "Chapter 02");
  assert.equal(presets[3]?.episodeLabel, "Chapter 03");
  assert.equal(presets[4]?.episodeLabel, "Chapter 04");
  assert.equal(presets[5]?.episodeLabel, "Chapter 05");
  assert.equal(presets[6]?.episodeLabel, "Chapter 06");
  assert.equal(presets[7]?.episodeLabel, "Chapter 07");
});

void test("hiding a chapter updates nav links and renumbers subsequent chapters", () => {
  const updatedChapters = portfolioData.chapters.map((chapter) =>
    chapter.key === "skills" ? { ...chapter, visible: false } : chapter
  );

  const navLinks = buildSyncedNavLinks(updatedChapters);
  assert.equal(
    navLinks.some((link) => link.href === "#skills"),
    false
  );
  assert.equal(getChapterDisplayNumber(updatedChapters, "experience"), 3);
  assert.equal(getChapterDisplayNumber(updatedChapters, "skills"), null);
});

void test("moveChapter reorders chapters sequentially and syncs nav", () => {
  const moved = moveChapter(portfolioData.chapters, "projects", "up");
  assert.deepEqual(
    moved.map((c) => c.key),
    ["about", "skills", "projects", "experience", "education", "certifications"]
  );
  assert.equal(formatChapterKicker(4, "Selected Work"), "Chapter 04 · Selected Work");
});

void test("getCompanyInitials extracts clean fallback letters", () => {
  assert.equal(getCompanyInitials("Shadowfax Technologies Pvt. Ltd."), "ST");
  assert.equal(getCompanyInitials("Target in India Cooperation"), "TI");
  assert.equal(getCompanyInitials("NextWealth Entrepreneurs Pvt. Ltd."), "NE");
  assert.equal(getCompanyInitials("Google"), "GO");
  assert.equal(getCompanyInitials("   "), "?");
});

void test("sanitizeUrl rejects unsafe schemes and normalizes valid domains", () => {
  assert.equal(sanitizeUrl("javascript:alert(1)"), "");
  assert.equal(sanitizeUrl("https://www.shadowfax.in"), "https://www.shadowfax.in/");
  assert.equal(sanitizeUrl("india.target.com"), "https://india.target.com");
  assert.equal(sanitizeUrl("/assets/logo.png"), "/assets/logo.png");
  assert.equal(formatDisplayDomain("https://www.shadowfax.in"), "shadowfax.in");
});

void test("mergePortfolioData preserves defaults when localStorage data is partial", () => {
  const merged = mergePortfolioData(portfolioData, {
    profile: { location: "Mumbai, India" },
  });
  assert.equal(merged.profile.location, "Mumbai, India");
  assert.equal(merged.profile.fullName, portfolioData.profile.fullName);
  assert.equal(merged.chapters.length, 6);
});

void test("serializePortfolioDataToTs outputs valid TS module containing updates", () => {
  const edited = {
    ...portfolioData,
    achievements: [
      { id: "award-1", title: "Top Analyst Award", year: "2026" },
    ],
  };
  const output = serializePortfolioDataToTs(edited);
  assert.match(output, /export const portfolioData: PortfolioData = \{/);
  assert.match(output, /"Top Analyst Award"/);
  assert.match(output, /"https:\/\/www\.shadowfax\.in"/);
});
