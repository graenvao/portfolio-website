import ContactForm from "@/components/ContactForm";
import { fetchLiveRepos } from "@/lib/github";
import {
  awards,
  education,
  experience,
  languages,
  profile,
  projects,
  skills,
} from "@/lib/profile";

function repoNameFromUrl(url: string): string {
  return url.replace(/\/$/, "").split("/").pop() ?? url;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default async function Home() {
  const liveRepos = await fetchLiveRepos();
  const liveByName = new Map((liveRepos ?? []).map((r) => [r.name, r]));

  return (
    <>
      <header className="site-header">
        <a className="brand" href="#top">
          {profile.shortName}
          <span className="brand-dot">.</span>
        </a>
        <nav>
          <a href="#about">About</a>
          <a href="#projects">Projects</a>
          <a href="#experience">Experience</a>
          <a href="#education">Education</a>
          <a href="#skills">Skills</a>
          <a href="#awards">Awards</a>
          <a href="#contact">Contact</a>
          <a href="/dashboard">Dashboard</a>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <p className="eyebrow">{profile.location}</p>
          <h1>{profile.name}</h1>
          <p className="headline">{profile.headline}</p>
          <div className="hero-links">
            <a className="button primary" href={profile.github} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a className="button" href={profile.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
            <a className="button" href={`mailto:${profile.email}`}>
              Email
            </a>
          </div>
          <ul className="hero-stats">
            <li>
              <strong>92.14%</strong>
              <span>PlantDoc AI full-test accuracy</span>
            </li>
            <li>
              <strong>{projects.length}</strong>
              <span>public projects</span>
            </li>
            <li>
              <strong>Top 8</strong>
              <span>Bioengineering major at DUT</span>
            </li>
          </ul>
        </section>

        <section id="about" className="section">
          <h2>About</h2>
          <p className="lead">{profile.summary}</p>
          <p>
            I am a second-year Bioengineering student at Dalian University of
            Technology and a DUT-BGI Scholarship recipient. My work sits where
            biology meets software: plant health, bioimaging, and practical
            wet-lab tools. I like building things that are public and
            verifiable, with honest metrics and live demos, and I am actively
            looking to start undergraduate research in plant science.
          </p>
        </section>

        <section id="projects" className="section">
          <h2>Projects</h2>
          <p className="section-note">
            {liveRepos
              ? "Project details below are enriched with live data from GitHub."
              : "Showing curated project data (live GitHub data is temporarily unavailable)."}
          </p>
          <div className="project-grid">
            {projects.map((project) => {
              const live = liveByName.get(repoNameFromUrl(project.repo));
              return (
                <article className="card" key={project.name}>
                  <h3>{project.name}</h3>
                  <p>{project.description}</p>
                  <ul className="chips">
                    {project.stack.map((tech) => (
                      <li key={tech}>{tech}</li>
                    ))}
                  </ul>
                  {live && (
                    <p className="live-meta">
                      {live.language ? `${live.language} · ` : ""}
                      ★ {live.stars} · Updated {formatDate(live.updatedAt)}
                    </p>
                  )}
                  <div className="card-links">
                    <a href={project.repo} target="_blank" rel="noreferrer">
                      GitHub repo
                    </a>
                    {project.demo && (
                      <a href={project.demo} target="_blank" rel="noreferrer">
                        Live demo
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section id="experience" className="section">
          <h2>Experience</h2>
          <ul className="timeline">
            {experience.map((item) => (
              <li key={`${item.org}-${item.role}`}>
                <div>
                  <strong>{item.role}</strong>
                  <span className="muted"> · {item.org}</span>
                </div>
                <span className="period">{item.period}</span>
              </li>
            ))}
          </ul>
        </section>

        <section id="education" className="section">
          <h2>Education</h2>
          <div className="two-col">
            {education.map((item) => (
              <article className="card" key={item.school}>
                <h3>{item.school}</h3>
                <p className="muted">
                  {item.degree} · {item.place}
                </p>
                <p className="period">{item.period}</p>
                <ul className="notes">
                  {item.notes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section id="skills" className="section">
          <h2>Skills</h2>
          <ul className="chips large">
            {skills.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
          <h3 className="subhead">Languages</h3>
          <ul className="timeline">
            {languages.map((lang) => (
              <li key={lang.name}>
                <strong>{lang.name}</strong>
                <span className="period">{lang.level}</span>
              </li>
            ))}
          </ul>
        </section>

        <section id="awards" className="section">
          <h2>Awards &amp; Scholarships</h2>
          <ul className="awards">
            {awards.map((award) => (
              <li key={award}>{award}</li>
            ))}
          </ul>
        </section>

        <section id="contact" className="section">
          <h2>Contact</h2>
          <p className="lead">
            Interested in plant science, bioimaging, or building tools for the
            lab? Reach me at{" "}
            <a href={`mailto:${profile.email}`}>{profile.email}</a>, or use the
            form below.
          </p>
          <ContactForm />
        </section>
      </main>

      <footer className="site-footer">
        <p>
          © {new Date().getFullYear()} {profile.name} ·{" "}
          <a href={profile.github} target="_blank" rel="noreferrer">
            GitHub
          </a>{" "}
          ·{" "}
          <a href={profile.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
        </p>
      </footer>
    </>
  );
}
