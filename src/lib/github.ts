export interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  fork: boolean;
  updated_at: string;
}

/**
 * Fetches public repositories for a GitHub username using GitHub's free,
 * unauthenticated REST API. Returns an empty array if no username is provided.
 */
export async function fetchGitHubRepos(
  username: string,
  limit = 6
): Promise<GitHubRepo[]> {
  const trimmed = username.trim();
  if (!trimmed) return [];

  const response = await fetch(
    `https://api.github.com/users/${encodeURIComponent(trimmed)}/repos?sort=updated&per_page=${Math.max(1, Math.min(limit * 2, 30))}`,
    {
      headers: {
        Accept: "application/vnd.github+json",
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Unable to load GitHub repositories (${response.status}).`);
  }

  const data = (await response.json()) as GitHubRepo[];
  return data.filter((repo) => !repo.fork).slice(0, limit);
}
