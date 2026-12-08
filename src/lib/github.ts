export interface LiveRepo {
  name: string;
  htmlUrl: string;
  description: string | null;
  language: string | null;
  stars: number;
  forks: number;
  updatedAt: string;
}

interface GitHubApiRepo {
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  private: boolean;
  fork: boolean;
}

// Only public, non-fork repos are ever shown on the portfolio.

/**
 * Server-side fetch of graenvao's public GitHub repos.
 * Returns null on any failure (network error, rate limit, bad payload) so the
 * page can gracefully fall back to the curated static project data.
 * Cached for an hour via Next.js fetch revalidation.
 */
export async function fetchLiveRepos(): Promise<LiveRepo[] | null> {
  try {
    const res = await fetch(
      "https://api.github.com/users/graenvao/repos?per_page=100&sort=updated",
      {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "revo-portfolio",
        },
        next: { revalidate: 3600 },
      },
    );
    if (!res.ok) return null;
    const json: unknown = await res.json();
    if (!Array.isArray(json)) return null;
    return (json as GitHubApiRepo[])
      .filter((r) => !r.private && !r.fork)
      .map((r) => ({
        name: r.name,
        htmlUrl: r.html_url,
        description: r.description,
        language: r.language,
        stars: r.stargazers_count,
        forks: r.forks_count,
        updatedAt: r.updated_at,
      }));
  } catch {
    return null;
  }
}
