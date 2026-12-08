import ContactForm from "@/components/ContactForm";
import ScrollExperience from "@/components/ScrollExperience";
import { fetchLiveRepos } from "@/lib/github";
import { bioprepImage, bioprepValidatorImage } from "@/lib/bioprep-image";
import {
  awards,
  education,
  experience,
  languages,
  profile,
  projects,
  skills,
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

/** Generative lab-plate visual for the cell counter: fluorescence nuclei field. */
function NucleiPlate() {
  const nuclei = [
    [70, 60, 26], [150, 110, 18], [235, 55, 30], [330, 120, 20], [420, 70, 24],
    [110, 210, 22], [205, 180, 34], [300, 235, 17], [395, 200, 28], [480, 150, 19],
    [60, 330, 20], [165, 310, 27], [260, 350, 21], [355, 315, 31], [455, 340, 23],
    [520, 260, 26], [130, 430, 24], [240, 455, 18], [345, 430, 26], [470, 450, 20],
  ] as const;
  return (
    <svg viewBox="0 0 560 520" role="img" aria-label="Stylised fluorescence microscopy field with segmented cell nuclei">
      <rect width="560" height="520" fill="#101a14" />
      {nuclei.map(([cx, cy, r], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r={r + 9} fill="none" stroke="#7fb069" strokeOpacity="0.45" strokeDasharray="3 5" />
          <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.78} fill="#a7c957" fillOpacity={0.28 + (i % 4) * 0.13} transform={`rotate(${(i * 37) % 70 - 35} ${cx} ${cy})`} />
          <circle cx={cx - r * 0.25} cy={cy - r * 0.2} r={r * 0.32} fill="#e9f5db" fillOpacity="0.75" />
        </g>
      ))}
      <text x="24" y="496" fill="#a7c957" fontFamily="monospace" fontSize="15">BBBC039 · nuclei segmented, then counted</text>
    </svg>
  );
}

/** Generative lab-plate visual for retinal vessels: branching tree. */
function VesselPlate() {
  return (
    <svg viewBox="0 0 560 520" role="img" aria-label="Stylised retinal vessel tree segmented by a U-Net">
      <rect width="560" height="520" fill="#1a120e" />
      <g fill="none" stroke="#e07a5f" strokeLinecap="round">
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
        <path d="M205 222 C 190 255, 165 280, 130 295" strokeWidth="5" strokeOpacity="0.8" />
        <path d="M360 212 C 380 245, 410 268, 448 282" strokeWidth="5" strokeOpacity="0.8" />
      </g>
      <circle cx="278" cy="280" r="17" fill="#f2cc8f" />
      <text x="24" y="496" fill="#e07a5f" fontFamily="monospace" fontSize="15">DRIVE dataset · vessel mask, epoch 20 of 20</text>
    </svg>
  );
}

const projectNotes: Record<string, { kicker: string; metric: string; metricLabel: string }> = {
  "PlantDoc AI": { kicker: "Plant pathology, end to end", metric: "92.14%", metricLabel: "accuracy on all 10,948 test images" },
  "BioPrep Validator": { kicker: "Wet-lab safety, rule based", metric: "35 / 30", metricLabel: "reagents checked against safety rules" },
  "3D Brain Tumor Segmentation": { kicker: "Volumetric medical imaging", metric: "0.87", metricLabel: "whole-tumor Dice, held-out case 369" },
  "Automated Cell Counter": { kicker: "Fluorescence microscopy", metric: "91", metricLabel: "nuclei retained in the example field" },
  "Retina Vessel Segmentation": { kicker: "Fundus imaging", metric: "0.65", metricLabel: "best validation loss, DRIVE dataset" },
};

function ProjectVisual({ name }: { name: string }) {
  if (name === "PlantDoc AI") {
    return (
      <div className="frame frame-photo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img data-parallax src={`${PLANTDOC}/Tomato___Early_blight_overlay.jpg`} alt="Tomato leaf with early blight, lesion overlay from PlantDoc AI" loading="lazy" />
        <span className="frame-tag">lesion overlay · early blight</span>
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
        <span className="frame-tag">calculator, then the red alert</span>
      </div>
    );
  }
  if (name === "3D Brain Tumor Segmentation") {
    return (
      <div className="frame frame-photo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img data-parallax src={BRAIN} alt="3D brain tumor segmentation overlay on an MRI slice" loading="lazy" />
        <span className="frame-tag">BraTS 2020 · tumor overlay</span>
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

function SectionHead({ index, label, word }: { index: string; label: string; word: string }) {
  return (
    <div className="section-head">
      <p className="section-label" data-fade>
        <span>{index}</span> {label}
      </p>
      <h2 className="section-word" data-drift aria-hidden="true">{word}</h2>
    </div>
  );
}

export default async function Home() {
  const liveRepos = await fetchLiveRepos();
  const liveByName = new Map((liveRepos ?? []).map((r) => [r.name, r]));

  return (
    <>
      <ScrollExperience />
      <header className="site-header">
        <a className="brand" href="#top">
          graenvao<span className="brand-dot">.</span>
        </a>
        <nav>
          <a href="#about">About</a>
          <a href="#projects">Work</a>
          <a href="#experience">Experience</a>
          <a href="#awards">Awards</a>
          <a href="#contact">Contact</a>
          <a href="/dashboard" className="nav-dashboard">Dashboard</a>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-inner">
            <div className="hero-meta hero-fade">
              <span>Dalian, China</span>
              <span>Bioengineering, year two</span>
              <span>DUT-BGI Scholarship</span>
            </div>
            <h1 className="hero-title">
              <span className="line"><span className="line-inner">Muhammad</span></span>
              <span className="line"><span className="line-inner"><em>Revo</em> Akbar</span></span>
              <span className="line"><span className="line-inner">Alrasyid</span></span>
            </h1>
            <div className="hero-grid">
              <div className="hero-copy">
                <p className="hero-lede hero-fade">
                  I build tools where biology meets software: a plant doctor
                  that scores its own lesions, a safety checker that catches
                  wet-lab mistakes before the bench, segmentation models for
                  brains, cells, and retinas. Everything public, everything
                  with the numbers shown.
                </p>
                <div className="hero-links hero-fade">
                  <a href={profile.github} target="_blank" rel="noreferrer">GitHub <span aria-hidden="true">↗</span></a>
                  <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn <span aria-hidden="true">↗</span></a>
                  <a href={`mailto:${profile.email}`}>Email <span aria-hidden="true">↗</span></a>
                </div>
                <ul className="hero-stats hero-fade">
                  <li>
                    <strong><span data-count="92.14">0</span>%</strong>
                    <span>PlantDoc accuracy, full test set</span>
                  </li>
                  <li>
                    <strong><span data-count="5">0</span></strong>
                    <span>public projects, live demos</span>
                  </li>
                  <li>
                    <strong>8<span className="stat-suffix">th</span></strong>
                    <span>ranked in my Bioengineering cohort</span>
                  </li>
                </ul>
              </div>
              <figure className="hero-figure frame frame-photo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img data-parallax src={`${PLANTDOC}/Tomato___healthy.jpg`} alt="Healthy tomato leaf from the PlantVillage dataset" />
                <figcaption>
                  Specimen 001. Healthy tomato leaf, PlantVillage. The model
                  calls this one at 99.9% confidence.
                </figcaption>
              </figure>
            </div>
            <p className="scroll-cue hero-fade" aria-hidden="true">
              Scroll <span className="scroll-cue-line" />
            </p>
          </div>
        </section>

        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            {[0, 1].map((copy) => (
              <span key={copy}>
                Plant science · Bioimaging · Wet-lab tools · Segmentation ·
                Honest metrics · Dalian to Malang ·&nbsp;
              </span>
            ))}
          </div>
        </div>

        <section id="about" className="section about">
          <SectionHead index="01" label="About" word="About" />
          <div className="about-grid">
            <p className="about-statement" data-lines>
              <span className="line"><span className="line-inner">A student in Dalian,</span></span>
              <span className="line"><span className="line-inner">training models on</span></span>
              <span className="line"><span className="line-inner"><em>leaves, cells, retinas.</em></span></span>
            </p>
            <div className="about-body" data-fade>
              <p>
                Second-year Bioengineering student at Dalian University of
                Technology, here on the DUT-BGI Scholarship. My coursework
                points at the wet lab; my side projects point at the camera
                and the dataset. The overlap is the interesting part: plant
                health you can measure, protocols you can check before
                anyone picks up a pipette.
              </p>
              <p>
                I am looking to start undergraduate research in plant
                science, especially plant virus resistance and organic,
                low-input agriculture. Until a lab takes me in, I ship
                public tools with live demos and report the metric I
                actually measured, including the capped validation subset
                I later replaced with a full-test number.
              </p>
              <ul className="about-facts">
                <li><span>Based</span> Dalian, China. From Malang, Indonesia.</li>
                <li><span>Studying</span> Bioengineering at DUT, class of 2029.</li>
                <li><span>Working in</span> Python, PyTorch, Streamlit, OpenCV.</li>
                <li><span>Speaking</span> Indonesian, English (C1), Mandarin (HSK 2), basic Japanese.</li>
              </ul>
            </div>
          </div>
        </section>

        <section id="projects" className="section projects">
          <SectionHead index="02" label="Selected work" word="Work" />
          <p className="section-note" data-fade>
            Five public builds. {liveRepos
              ? "Repo details refresh from the GitHub API."
              : "Showing curated data while the GitHub API rests."}{" "}
            Keep scrolling; they stack.
          </p>
          <div className="project-stack">
            {projects.map((project, i) => {
              const live = liveByName.get(repoNameFromUrl(project.repo));
              const note = projectNotes[project.name];
              return (
                <article className={`project-panel panel-${i + 1}`} key={project.name}>
                  <div className="panel-top">
                    <span className="panel-index">{String(i + 1).padStart(2, "0")} / 05</span>
                    <span className="panel-kicker">{note?.kicker}</span>
                    {live && (
                      <span className="panel-live">
                        {live.language ?? "Python"} · updated {formatDate(live.updatedAt)}
                      </span>
                    )}
                  </div>
                  <div className="panel-grid">
                    <div className="panel-copy">
                      <h3>{project.name}</h3>
                      <p>{project.description}</p>
                      {note && (
                        <p className="panel-metric">
                          <strong>{note.metric}</strong>
                          <span>{note.metricLabel}</span>
                        </p>
                      )}
                      <ul className="stack-list">
                        {project.stack.map((tech) => (
                          <li key={tech}>{tech}</li>
                        ))}
                      </ul>
                      <div className="panel-links">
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

        <section id="experience" className="section">
          <SectionHead index="03" label="Experience" word="Roles" />
          <ul className="role-list">
            {experience.map((item, i) => (
              <li key={`${item.org}-${item.role}`} data-fade>
                <span className="role-index">{String(i + 1).padStart(2, "0")}</span>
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
                <p className="edu-degree">{item.degree} · {item.place}</p>
                <ul>
                  {item.notes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section id="skills" className="section skills">
          <SectionHead index="04" label="Toolkit" word="Skills" />
          <p className="skills-line" data-fade>
            {skills.map((skill, i) => (
              <span key={skill}>
                {skill}
                {i < skills.length - 1 && <span className="skills-sep" aria-hidden="true"> · </span>}
              </span>
            ))}
          </p>
          <ul className="lang-list">
            {languages.map((lang) => (
              <li key={lang.name} data-fade>
                <strong>{lang.name}</strong>
                <span>{lang.level}</span>
              </li>
            ))}
          </ul>
        </section>

        <section id="awards" className="section">
          <SectionHead index="05" label="Awards and scholarships" word="Honours" />
          <ol className="award-list">
            {awards.map((award, i) => (
              <li key={award} data-fade>
                <span className="award-index">{String(i + 1).padStart(2, "0")}</span>
                <span>{award}</span>
              </li>
            ))}
          </ol>
          <figure className="award-figure frame frame-photo" data-fade>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img data-parallax src={`${PLANTDOC}/Apple___Apple_scab_overlay.jpg`} alt="Apple leaf with scab lesions highlighted by PlantDoc AI" loading="lazy" />
            <figcaption>
              Specimen 002. Apple scab, lesion overlay. Severity scoring
              still under-detects; the ranking is right, the area is not.
              That is the next fix.
            </figcaption>
          </figure>
        </section>

        <section id="contact" className="section contact">
          <SectionHead index="06" label="Contact" word="Write" />
          <div className="contact-grid">
            <div data-fade>
              <p className="contact-statement">
                Research in plant science, a lab that needs better tools,
                or a dataset with your name on it. <em>Write to me.</em>
              </p>
              <a className="contact-email" href={`mailto:${profile.email}`}>
                {profile.email} <span aria-hidden="true">↗</span>
              </a>
              <div className="hero-links">
                <a href={profile.github} target="_blank" rel="noreferrer">GitHub <span aria-hidden="true">↗</span></a>
                <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn <span aria-hidden="true">↗</span></a>
              </div>
            </div>
            <div data-fade>
              <ContactForm />
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <p className="footer-name" data-drift aria-hidden="true">graenvao</p>
        <div className="footer-row">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <span>Dalian, China</span>
          <a href="#top">Back to top ↑</a>
        </div>
      </footer>
    </>
  );
}
