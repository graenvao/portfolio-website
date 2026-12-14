import ContactForm from "@/components/ContactForm";
import ScrollExperience from "@/components/ScrollExperience";
import ThemeToggle from "@/components/ThemeToggle";
import { fetchLiveRepos } from "@/lib/github";
import { bioprepImage, bioprepValidatorImage } from "@/lib/bioprep-image";
import { primerlabImage } from "@/lib/primerlab-image";
import { celltrackImage } from "@/lib/celltrack-image";
import {
  awards,
  education,
  experience,
  languages,
  profile,
  projects,
} from "@/lib/profile";

const PLANTDOC =
  "https://raw.githubusercontent.com/graenvao/plantdoc-ai/main/data/samples";
const BRAIN =
  "https://raw.githubusercontent.com/graenvao/3d-brain-tumor-segmentation/main/output/3d_tumor_overlay.png";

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

/** Abstract plate for the cell counter: segmented nuclei field, monochrome. */
function NucleiPlate() {
  const nuclei = [
    [70, 60, 26], [150, 110, 18], [235, 55, 30], [330, 120, 20], [420, 70, 24],
    [110, 210, 22], [205, 180, 34], [300, 235, 17], [395, 200, 28], [480, 150, 19],
    [60, 330, 20], [165, 310, 27], [260, 350, 21], [355, 315, 31], [455, 340, 23],
    [520, 260, 26], [130, 430, 24], [240, 455, 18], [345, 430, 26], [470, 450, 20],
  ] as const;
  return (
    <svg viewBox="0 0 560 520" role="img" aria-label="Stylised fluorescence microscopy field with segmented cell nuclei">
      <rect width="560" height="520" fill="#141414" />
      {nuclei.map(([cx, cy, r], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r={r + 9} fill="none" stroke="#f2f1ec" strokeOpacity="0.35" strokeDasharray="3 5" />
          <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.78} fill="#f2f1ec" fillOpacity={0.16 + (i % 4) * 0.1} transform={`rotate(${(i * 37) % 70 - 35} ${cx} ${cy})`} />
          <circle cx={cx - r * 0.25} cy={cy - r * 0.2} r={r * 0.32} fill={i % 5 === 0 ? "#ff6b35" : "#f2f1ec"} fillOpacity="0.85" />
        </g>
      ))}
      <text x="24" y="496" fill="#a3a099" fontFamily="monospace" fontSize="15">BBBC039 · nuclei segmented, then counted</text>
    </svg>
  );
}

/** Abstract plate for retinal vessels: branching tree, monochrome. */
function VesselPlate() {
  return (
    <svg viewBox="0 0 560 520" role="img" aria-label="Stylised retinal vessel tree segmented by a U-Net">
      <rect width="560" height="520" fill="#141414" />
      <g fill="none" stroke="#f2f1ec" strokeLinecap="round" strokeOpacity="0.85">
        <path d="M280 520 C 275 420, 285 360, 278 280" strokeWidth="13" />
        <path d="M278 280 C 230 230, 170 210, 95 225" strokeWidth="9" />
        <path d="M278 280 C 330 225, 400 205, 480 215" strokeWidth="9" />
        <path d="M95 225 C 70 185, 55 150, 60 105" strokeWidth="6" />
        <path d="M150 218 C 140 170, 150 130, 180 95" strokeWidth="6" />
        <path d="M480 215 C 505 175, 515 140, 505 95" strokeWidth="6" />
        <path d="M420 208 C 425 160, 415 125, 390 90" strokeWidth="6" />
        <path d="M278 280 C 270 215, 280 160, 300 105" strokeWidth="7" />
        <path d="M60 105 C 45 80, 40 60, 45 35" strokeWidth="4" />
        <path d="M180 95 C 175 65, 185 45, 205 25" strokeWidth="4" />
        <path d="M505 95 C 520 70, 525 50, 518 25" strokeWidth="4" />
        <path d="M390 90 C 395 60, 390 40, 375 20" strokeWidth="4" />
        <path d="M300 105 C 315 75, 335 55, 360 42" strokeWidth="4" />
        <path d="M205 222 C 190 255, 165 280, 130 295" strokeWidth="5" strokeOpacity="0.6" />
        <path d="M360 212 C 380 245, 410 268, 448 282" strokeWidth="5" strokeOpacity="0.6" />
      </g>
      <circle cx="278" cy="280" r="17" fill="#ff6b35" />
      <text x="24" y="496" fill="#a3a099" fontFamily="monospace" fontSize="15">DRIVE dataset · vessel mask</text>
    </svg>
  );
}

const projectNotes: Record<
  string,
  { field: string; metric: string; metricLabel: string }
> = {
  "CellTrack AI": {
    field: "Bioimaging",
    metric: "0.905",
    metricLabel: "link F1 on held-out CTC HeLa sequence 02",
  },
  PrimerLab: {
    field: "Bioinformatics",
    metric: "73",
    metricLabel: "guides found on the 720 bp synthetic demo",
  },
  "PlantDoc AI": {
    field: "Applied AI",
    metric: "92.14%",
    metricLabel: "accuracy on all 10,948 test images",
  },
  "BioPrep Validator": {
    field: "Research software",
    metric: "35 / 30",
    metricLabel: "reagents checked against safety rules",
  },
  "3D Brain Tumor Segmentation": {
    field: "Medical imaging",
    metric: "0.87",
    metricLabel: "whole-tumor Dice, held-out case 369",
  },
  "Automated Cell Counter": {
    field: "Bioimaging",
    metric: "91",
    metricLabel: "nuclei retained in the example field",
  },
  "Retina Vessel Segmentation": {
    field: "Medical imaging",
    metric: "0.65",
    metricLabel: "best validation loss, DRIVE dataset",
  },
};

function ProjectVisual({ name }: { name: string }) {
  if (name === "CellTrack AI") {
    return (
      <div className="frame frame-shot">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={celltrackImage} alt="CellTrack AI synthetic demo overlay with tracked nuclei, track IDs, and motion trails" loading="lazy" />
        <span className="frame-tag">Synthetic demo, tracked nuclei</span>
      </div>
    );
  }
  if (name === "PrimerLab") {
    return (
      <div className="frame frame-shot">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={primerlabImage} alt="PrimerLab guide map showing top CRISPR guide candidates on both strands of the demo sequence" loading="lazy" />
        <span className="frame-tag">Guide map, both strands</span>
      </div>
    );
  }
  if (name === "PlantDoc AI") {
    return (
      <div className="frame">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img data-parallax src={`${PLANTDOC}/Tomato___Early_blight_overlay.jpg`} alt="Tomato leaf with early blight, lesion overlay from PlantDoc AI" loading="lazy" />
        <span className="frame-tag">Lesion overlay</span>
      </div>
    );
  }
  if (name === "BioPrep Validator") {
    return (
      <div className="frame frame-shot">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={bioprepImage} alt="BioPrep Validator molarity and dilution calculator tab" loading="lazy" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="frame-inset" src={bioprepValidatorImage} alt="BioPrep Validator protocol safety tab showing a red alert" loading="lazy" />
        <span className="frame-tag">Calculator and safety check</span>
      </div>
    );
  }
  if (name === "3D Brain Tumor Segmentation") {
    return (
      <div className="frame">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img data-parallax src={BRAIN} alt="3D brain tumor segmentation overlay on an MRI slice" loading="lazy" />
        <span className="frame-tag">BraTS 2020 overlay</span>
      </div>
    );
  }
  if (name === "Automated Cell Counter") {
    return (
      <div className="frame frame-plate">
        <NucleiPlate />
      </div>
    );
  }
  return (
    <div className="frame frame-plate">
      <VesselPlate />
    </div>
  );
}

function SectionHead({
  index,
  label,
  title,
}: {
  index: string;
  label: string;
  title: string;
}) {
  return (
    <div className="section-head" data-fade>
      <p className="section-label">
        <span>{index}</span> {label}
      </p>
      <h2>{title}</h2>
    </div>
  );
}

const capabilities: { title: string; items: string[] }[] = [
  {
    title: "AI and imaging",
    items: [
      "PyTorch",
      "Computer Vision",
      "Deep Learning",
      "Image Segmentation",
      "Cell Tracking",
      "Image Classification",
      "Transfer Learning",
      "Medical Imaging",
      "Bioinformatics",
      "OpenCV",
    ],
  },
  {
    title: "Software",
    items: ["Python", "Streamlit", "Plotly", "pytest", "Git", "GitHub", "Laravel", "C++", "WordPress"],
  },
  {
    title: "Design and communication",
    items: [
      "Figma",
      "Science Communication",
      "Content Creation",
      "Video Production",
      "Public Speaking",
    ],
  },
  {
    title: "Leadership",
    items: ["Project Management", "Leadership", "Teamwork"],
  },
];

export default async function Home() {
  const liveRepos = await fetchLiveRepos();
  const liveByName = new Map((liveRepos ?? []).map((r) => [r.name, r]));

  return (
    <>
      <ScrollExperience />
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Revo Alrasyid, back to top">
          RA<span className="brand-dot">.</span>
        </a>
        <nav aria-label="Primary">
          <a href="#work">Work</a>
          <a href="#about">About</a>
          <a href="#experience">Experience</a>
          <a href="#contact">Contact</a>
          <a href="/dashboard">Dashboard</a>
        </nav>
        <ThemeToggle />
      </header>

      <div className="shell" id="top">
        <aside className="identity">
          <div className="identity-inner">
            <p className="eyebrow hero-fade">
              <span className="status-dot" aria-hidden="true" />
              Open to research and collaboration
            </p>
            <h1 className="hero-title">
              <span className="line"><span className="line-inner">Revo</span></span>
              <span className="line"><span className="line-inner">Alrasyid</span></span>
            </h1>
            <p className="hero-role hero-fade">
              Bioengineering student and builder
            </p>
            <p className="hero-lede hero-fade">
              I work across AI, software, imaging, and research tools,
              turning coursework and curiosity into public products with
              live demos and numbers I can defend. Based in Dalian,
              originally from Malang.
            </p>

            <dl className="identity-meta hero-fade">
              <div>
                <dt>Location</dt>
                <dd>Dalian, China</dd>
              </div>
              <div>
                <dt>Studying</dt>
                <dd>Bioengineering, DUT, year two</dd>
              </div>
              <div>
                <dt>Focus</dt>
                <dd>AI, imaging, research software</dd>
              </div>
              <div>
                <dt>Recognition</dt>
                <dd>DUT-BGI Scholarship recipient</dd>
              </div>
              <div>
                <dt>Ambassador</dt>
                <dd>Blue Ocean Student Ambassador, CLI Campus Ambassador</dd>
              </div>
            </dl>

            <div className="hero-links hero-fade">
              <a href={profile.github} target="_blank" rel="noreferrer">
                GitHub <span aria-hidden="true">↗</span>
              </a>
              <a href={profile.linkedin} target="_blank" rel="noreferrer">
                LinkedIn <span aria-hidden="true">↗</span>
              </a>
              <a href={`mailto:${profile.email}`}>
                Email <span aria-hidden="true">↗</span>
              </a>
            </div>

            <ul className="hero-stats hero-fade">
              <li>
                <strong>
                  <span data-count="7">0</span>
                </strong>
                <span>public projects, six with live demos</span>
              </li>
              <li>
                <strong>
                  8<span className="stat-suffix">th</span>
                </strong>
                <span>ranked in my Bioengineering cohort</span>
              </li>
              <li>
                <strong>
                  <span data-count="4">0</span>
                </strong>
                <span>languages, Indonesian to Mandarin</span>
              </li>
            </ul>

            <nav className="identity-nav hero-fade" aria-label="On this page">
              <a href="#work"><span>01</span> Selected work</a>
              <a href="#about"><span>02</span> About and capabilities</a>
              <a href="#experience"><span>03</span> Experience and education</a>
              <a href="#awards"><span>04</span> Awards</a>
              <a href="#contact"><span>05</span> Contact</a>
            </nav>
          </div>
        </aside>

        <main className="content">
          <section id="work" className="section">
            <SectionHead index="01" label="Selected work" title="Work first." />
            <p className="section-note" data-fade>
              Seven public builds across applied AI, imaging, bioinformatics,
              and research software.{" "}
              {liveRepos
                ? "Repository details refresh from the GitHub API."
                : "Showing curated data while the GitHub API rests."}
            </p>
            <div className="project-index">
              {projects.map((project, i) => {
                const live = liveByName.get(repoNameFromUrl(project.repo));
                const note = projectNotes[project.name];
                return (
                  <article className="project" key={project.name} data-fade>
                    <div className="project-meta">
                      <span className="project-index-num">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span>{note?.field}</span>
                      {live && (
                        <span className="project-live">
                          Updated {formatDate(live.updatedAt)}
                        </span>
                      )}
                    </div>
                    <div className="project-grid">
                      <div className="project-copy">
                        <h3>{project.name}</h3>
                        <p>{project.description}</p>
                        {note && (
                          <p className="project-metric">
                            <strong>{note.metric}</strong>
                            <span>{note.metricLabel}</span>
                          </p>
                        )}
                        <p className="project-stack">
                          {project.stack.join("  ·  ")}
                        </p>
                        <div className="project-links">
                          <a href={project.repo} target="_blank" rel="noreferrer">
                            Repository <span aria-hidden="true">↗</span>
                          </a>
                          {project.demo && (
                            <a href={project.demo} target="_blank" rel="noreferrer">
                              Live demo <span aria-hidden="true">↗</span>
                            </a>
                          )}
                        </div>
                      </div>
                      <ProjectVisual name={project.name} />
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <section id="about" className="section">
            <SectionHead index="02" label="About" title="Generalist by training, builder by habit." />
            <div className="about-body" data-fade>
              <p>
                I am a second-year Bioengineering student at Dalian
                University of Technology on the DUT-BGI Scholarship. My
                degree sits between biology, engineering, and computing,
                and my projects follow the same pattern: medical and
                biological imaging, applied machine learning, tools for
                laboratory workflows, and the communication work that
                makes research usable by other people.
              </p>
              <p>
                Outside the classroom I am a Blue Ocean Student
                Ambassador promoting its student entrepreneur competition
                to Indonesian high school students and a CLI Campus
                Ambassador introducing students to studying Chinese and
                study abroad in China, I lead public image
                work for the Rotaract Club of Dalian, contribute to PPI
                Tiongkok Shenyang, and have run creative training, store
                operations, and project management. I care about honest
                measurement: when a validation number came from a capped
                subset, I reran it on the full test set and published
                that instead.
              </p>
            </div>
            <div className="capability-grid">
              {capabilities.map((group) => (
                <div className="capability" key={group.title} data-fade>
                  <h3>{group.title}</h3>
                  <ul>
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <ul className="lang-list">
              {languages.map((lang) => (
                <li key={lang.name} data-fade>
                  <strong>{lang.name}</strong>
                  <span>{lang.level}</span>
                </li>
              ))}
            </ul>
          </section>

          <section id="experience" className="section">
            <SectionHead index="03" label="Experience" title="Roles and education." />
            <ul className="role-list">
              {experience.map((item, i) => (
                <li key={`${item.org}-${item.role}`} data-fade>
                  <span className="role-index">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="role-main">
                    <strong>{item.role}</strong>
                    <span className="role-org">{item.org}</span>
                  </span>
                  <span className="role-period">{item.period}</span>
                </li>
              ))}
            </ul>
            <div className="edu-grid">
              {education.map((item) => (
                <article className="edu-card" key={item.school} data-fade>
                  <p className="edu-period">{item.period}</p>
                  <h3>{item.school}</h3>
                  <p className="edu-degree">
                    {item.degree} · {item.place}
                  </p>
                  <ul>
                    {item.notes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          <section id="awards" className="section">
            <SectionHead index="04" label="Awards" title="Scholarships and honours." />
            <ol className="award-list">
              {awards.map((award, i) => (
                <li key={award} data-fade>
                  <span className="award-index">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>{award}</span>
                </li>
              ))}
            </ol>
          </section>

          <section id="contact" className="section">
            <SectionHead index="05" label="Contact" title="Have a problem worth building for?" />
            <div data-fade>
              <p className="contact-statement">
                Research, internships, collaborations, or a dataset that
                needs a careful pair of hands. Write to me.
              </p>
              <a className="contact-email" href={`mailto:${profile.email}`}>
                {profile.email} <span aria-hidden="true">↗</span>
              </a>
              <div className="hero-links">
                <a href={profile.github} target="_blank" rel="noreferrer">
                  GitHub <span aria-hidden="true">↗</span>
                </a>
                <a href={profile.linkedin} target="_blank" rel="noreferrer">
                  LinkedIn <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
            <div data-fade>
              <ContactForm />
            </div>
          </section>
        </main>
      </div>

      <footer className="site-footer">
        <p className="footer-name" aria-hidden="true">Revo Alrasyid</p>
        <div className="footer-row">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <span>Dalian, China</span>
          <a href="#top">Back to top ↑</a>
        </div>
      </footer>
    </>
  );
}
