const GITHUB_USERNAME = "lnt-h";
const GITHUB_API_VERSION = "2026-03-10";
const GITHUB_PROFILE_URL = `https://github.com/${GITHUB_USERNAME}`;
const CONTRIBUTION_WEEKS = 16;

type GitHubProfileResponse = {
  login: string;
  avatar_url: string;
  html_url: string;
};

type GitHubEventResponse = {
  id: string;
  type: string;
  created_at: string;
  repo: { name: string };
  payload?: { ref?: string };
};

export type ContributionDay = {
  date: string;
  level: 0 | 1 | 2 | 3 | 4;
};

export type GitHubContributions = {
  total: number;
  weeks: ContributionDay[][];
};

export type GitHubActivity = {
  type: string;
  repository: string;
  branch?: string;
  occurredAt: string;
  repositoryUrl: string;
};

export type GitHubData = {
  username: string;
  avatarUrl: string;
  profileUrl: string;
  contributions: GitHubContributions | null;
  latestActivity: GitHubActivity | null;
};

export type GitHubActivityResult =
  | { status: "available"; data: GitHubData }
  | { status: "empty"; profileUrl: string }
  | { status: "error"; profileUrl: string };

const githubHeaders = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": GITHUB_API_VERSION,
  "User-Agent": "hienlnt-portfolio",
};

function parseContributions(html: string): GitHubContributions | null {
  const countMatch =
    html.match(/<h2[^>]*id="js-contribution-activity-description"[^>]*>\s*([\d,]+)\s+contribution/i) ||
    html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i);

  const days = [...html.matchAll(/data-date="(\d{4}-\d{2}-\d{2})"[^>]*data-level="([0-4])"/g)]
    .map((m) => ({
      date: m[1],
      level: Number(m[2]) as ContributionDay["level"],
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  if (days.length === 0) return null;

  const total = countMatch ? Number(countMatch[1].replace(/,/g, "")) : 0;
  const recentDays = days.slice(-(CONTRIBUTION_WEEKS * 7));
  const weeks: ContributionDay[][] = [];
  for (let i = 0; i < recentDays.length; i += 7) {
    weeks.push(recentDays.slice(i, i + 7));
  }

  return { total, weeks };
}

export async function getGitHubActivity(): Promise<GitHubActivityResult> {
  try {
    const [profileRes, eventsRes, contribRes] = await Promise.allSettled([
      fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, {
        headers: githubHeaders,
        next: { revalidate: 3600 },
      }),
      fetch(`https://api.github.com/users/${GITHUB_USERNAME}/events/public?per_page=10`, {
        headers: githubHeaders,
        next: { revalidate: 3600 },
      }),
      fetch(`https://github.com/users/${GITHUB_USERNAME}/contributions`, {
        headers: { "User-Agent": "hienlnt-portfolio" },
        next: { revalidate: 3600 },
      }),
    ]);

    const profile =
      profileRes.status === "fulfilled" && profileRes.value.ok
        ? ((await profileRes.value.json()) as GitHubProfileResponse)
        : null;

    const events =
      eventsRes.status === "fulfilled" && eventsRes.value.ok
        ? ((await eventsRes.value.json()) as GitHubEventResponse[])
        : [];

    const contribHtml =
      contribRes.status === "fulfilled" && contribRes.value.ok
        ? await contribRes.value.text()
        : null;

    const contributions = contribHtml ? parseContributions(contribHtml) : null;

    const latestEvent = Array.isArray(events)
      ? events
          .filter((event) => event.created_at && event.repo?.name)
          .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))[0]
      : undefined;

    const latestActivity: GitHubActivity | null = latestEvent
      ? {
          type: latestEvent.type,
          repository: latestEvent.repo.name,
          branch: latestEvent.payload?.ref?.replace("refs/heads/", ""),
          occurredAt: latestEvent.created_at,
          repositoryUrl: `https://github.com/${latestEvent.repo.name}`,
        }
      : null;

    if (!contributions && !latestActivity) {
      return { status: profile ? "empty" : "error", profileUrl: profile?.html_url || GITHUB_PROFILE_URL };
    }

    return {
      status: "available",
      data: {
        username: profile?.login || GITHUB_USERNAME,
        avatarUrl: profile?.avatar_url || `https://github.com/${GITHUB_USERNAME}.png?size=88`,
        profileUrl: profile?.html_url || GITHUB_PROFILE_URL,
        contributions,
        latestActivity,
      },
    };
  } catch {
    return { status: "error", profileUrl: GITHUB_PROFILE_URL };
  }
}
