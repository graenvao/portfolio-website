import { cookies } from "next/headers";
import AdminLogin from "@/components/AdminLogin";
import AdminLogout from "@/components/AdminLogout";
import { ADMIN_COOKIE, isAdminConfigured, isAuthenticated } from "@/lib/auth";
import { fetchLiveRepos } from "@/lib/github";
import {
  awards,
  education,
  experience,
  profile,
  projects,
  skills,
} from "@/lib/profile";

export const dynamic = "force-dynamic";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default async function DashboardPage() {
  if (!isAdminConfigured()) {
    return (
      <main className="dashboard">
        <p className="eyebrow">Admin</p>
        <h1>Dashboard locked</h1>
        <p className="lead">
          No <code>ADMIN_PASSWORD</code> is set on the server, so the dashboard
          stays locked and no admin content is exposed.
        </p>
        <div className="card">
          <h2>How to unlock</h2>
          <ol className="notes">
            <li>
              Locally: create <code>.env.local</code> with{" "}
              <code>ADMIN_PASSWORD=your-strong-password</code>, then restart{" "}
              <code>npm run dev</code>.
            </li>
            <li>
              On Vercel: Project Settings → Environment Variables → add{" "}
              <code>ADMIN_PASSWORD</code>, then redeploy.
            </li>
            <li>Reload this page and sign in with that password.</li>
          </ol>
        </div>
        <p>
          <a href="/">← Back to portfolio</a>
        </p>
      </main>
    );
  }

  const cookieStore = await cookies();
  const authed = isAuthenticated(cookieStore.get(ADMIN_COOKIE)?.value);

  if (!authed) {
    return (
      <main className="dashboard narrow">
        <p className="eyebrow">Admin</p>
        <h1>Dashboard login</h1>
        <p className="lead">Enter the admin password to view the overview.</p>
        <AdminLogin />
        <p>
          <a href="/">← Back to portfolio</a>
        </p>
      </main>
    );
  }

  const liveRepos = await fetchLiveRepos();
  const contactConfigured = Boolean(process.env.FORMSPREE_ENDPOINT?.trim());
  const totalStars = (liveRepos ?? []).reduce((sum, r) => sum + r.stars, 0);

  return (
    <main className="dashboard">
      <div className="dashboard-head">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Dashboard</h1>
        </div>
        <div className="hero-links">
          <a className="button" href="/">
            View site
          </a>
          <AdminLogout />
        </div>
      </div>

      <section className="section">
        <h2>Profile content</h2>
        <div className="card">
          <p>
            <strong>{profile.name}</strong> · {profile.location}
          </p>
          <p className="muted">{profile.headline}</p>
          <p>{profile.summary}</p>
          <ul className="chips">
            <li>{projects.length} projects</li>
            <li>{experience.length} experience entries</li>
            <li>{education.length} education entries</li>
            <li>{skills.length} skills</li>
            <li>{awards.length} awards</li>
          </ul>
          <div className="card-links">
            <a href={profile.github} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </div>
        </div>
      </section>

      <section className="section">
        <h2>Projects</h2>
        <div className="project-grid">
          {projects.map((project) => (
            <article className="card" key={project.name}>
              <h3>{project.name}</h3>
              <p>{project.description}</p>
              <div className="card-links">
                <a href={project.repo} target="_blank" rel="noreferrer">
                  Repo
                </a>
                {project.demo && (
                  <a href={project.demo} target="_blank" rel="noreferrer">
                    Demo
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>GitHub</h2>
        {liveRepos ? (
          <>
            <p className="section-note">
              {liveRepos.length} public repos · ★ {totalStars} total stars
              (live from GitHub API, cached 1 hour).
            </p>
            <ul className="timeline">
              {liveRepos.map((repo) => (
                <li key={repo.name}>
                  <span>
                    <a href={repo.htmlUrl} target="_blank" rel="noreferrer">
                      {repo.name}
                    </a>
                    {repo.language ? (
                      <span className="muted"> · {repo.language}</span>
                    ) : null}
                  </span>
                  <span className="period">
                    ★ {repo.stars} · forks {repo.forks} · updated{" "}
                    {formatDate(repo.updatedAt)}
                  </span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="section-note">
            Live GitHub data is unavailable right now (network error or rate
            limit). The public site falls back to curated project data.
          </p>
        )}
      </section>

      <section className="section">
        <h2>Contact form</h2>
        <div className="card">
          {contactConfigured ? (
            <p>
              Status: <strong>connected</strong>. Submissions are forwarded to
              the configured Formspree endpoint.
            </p>
          ) : (
            <p>
              Status: <strong>not connected</strong>.{" "}
              <code>FORMSPREE_ENDPOINT</code> is not set, so the form honestly
              tells visitors to email {profile.email} directly instead of
              pretending to send.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
