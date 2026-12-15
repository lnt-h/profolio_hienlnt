import Image from "next/image";
import { getGitHubActivity, type GitHubActivity } from "@/lib/github";

function activityLabel(activity: GitHubActivity) {
  if (activity.type === "PushEvent") return "Pushed to";
  if (activity.type === "CreateEvent") return "Created";
  if (activity.type === "PullRequestEvent") return "Updated a pull request in";
  return "Contributed to";
}

function formatActivityDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recent activity";

  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(date);
}

export function GitHubActivityFallback() {
  return (
    <article className="personality-card github-card github-card-fallback" aria-busy="true">
      <span className="card-label">Recent public activity</span>
      <div className="github-skeleton" aria-hidden="true"><i /><i /><i /></div>
      <p>Loading public GitHub activity…</p>
    </article>
  );
}

export async function GitHubActivityCard() {
  const result = await getGitHubActivity();

  if (result.status !== "available") {
    return (
      <article className="personality-card github-card">
        <span className="card-label">Recent public activity</span>
        <div className="card-center-mark" aria-hidden="true">⌁</div>
        <h3>{result.status === "empty" ? "No recent public events." : "Activity is taking a break."}</h3>
        <p>GitHub data is unavailable right now, but the public profile is still accessible.</p>
        <a className="card-link" href={result.profileUrl} target="_blank" rel="noreferrer">View GitHub <span aria-hidden="true">↗</span></a>
      </article>
    );
  }

  const { data } = result;
  const { contributions, latestActivity } = data;

  return (
    <article className="personality-card github-card">
      <span className="card-label">GitHub contributions</span>
      <div className="github-profile-row">
        <Image src={data.avatarUrl} alt="" width={44} height={44} className="github-avatar" />
        <div>
          <strong>@{data.username}</strong>
          <span>
            {contributions
              ? `${contributions.total.toLocaleString("en")} contributions in the last year`
              : "Public GitHub profile"}
          </span>
        </div>
      </div>

      {contributions && (
        <div
          className="github-contrib-grid"
          role="img"
          aria-label={`${contributions.total} GitHub contributions in the last year for ${data.username}`}
        >
          {contributions.weeks.map((week, weekIdx) => (
            <div className="github-contrib-week" key={week[0]?.date ?? weekIdx}>
              {week.map((day) => (
                <span
                  key={day.date}
                  className={`github-contrib-day level-${day.level}`}
                  title={`${day.date}`}
                />
              ))}
            </div>
          ))}
        </div>
      )}

      {latestActivity && (
        <div className="github-activity-copy">
          <span className="github-activity-line" aria-hidden="true"><i /></span>
          <p>{activityLabel(latestActivity)}</p>
          <h3>{latestActivity.repository}</h3>
          <div className="github-event-meta">
            {latestActivity.branch && <span>{latestActivity.branch}</span>}
            <time dateTime={latestActivity.occurredAt}>{formatActivityDate(latestActivity.occurredAt)}</time>
          </div>
        </div>
      )}

      <a className="card-link" href={latestActivity?.repositoryUrl || data.profileUrl} target="_blank" rel="noreferrer">
        {latestActivity ? "View repository" : "View GitHub"} <span aria-hidden="true">↗</span>
      </a>
    </article>
  );
}
