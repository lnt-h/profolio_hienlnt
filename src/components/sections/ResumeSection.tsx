import Image from "next/image";
import { Reveal } from "@/components/motion/Reveal";
import { resume } from "@/content/site";

export function ResumeSection() {
  return (
    <section id="cv" className="resume section-light" data-theme="light">
      <div className="site-shell">
        <Reveal>
          <div className="projects-header resume-header">
            <div>
              <p className="section-eyebrow">03 / Résumé</p>
              <h2>One page,<br />nothing invented.</h2>
            </div>
            <p>My current CV for a software engineer internship: education, projects, certifications, and only the tools I can actually demonstrate.</p>
          </div>
        </Reveal>
        <div className="resume-grid">
          <Reveal delay={0.1}>
            <a className="resume-frame" href={resume.href} target="_blank" rel="noreferrer noopener" aria-label="Open the CV PDF in a new tab">
              <Image
                className="resume-page"
                src={resume.preview.src}
                alt={resume.preview.alt}
                width={resume.preview.width}
                height={resume.preview.height}
                sizes="(max-width: 900px) calc(100vw - 36px), 42vw"
              />
              <span className="resume-frame-label" aria-hidden="true">A4 · 1 / 1</span>
            </a>
          </Reveal>
          <Reveal delay={0.2} className="resume-copy">
            <dl className="resume-facts">
              <div><dt>Target role</dt><dd>Software Engineer Intern</dd></div>
              <div><dt>Format</dt><dd>PDF · A4 · one page</dd></div>
              <div><dt>Updated</dt><dd>{resume.updated}</dd></div>
              <div>
                <dt>Source</dt>
                <dd>
                  LaTeX, versioned in this repo ·{" "}
                  <a href={resume.sourceHref} target="_blank" rel="noreferrer noopener">view .tex ↗</a>
                </dd>
              </div>
            </dl>
            <div className="resume-actions">
              <a className="resume-download" href={resume.href} download={resume.fileName}>
                Download CV (PDF) <span aria-hidden="true">↓</span>
              </a>
              <a className="resume-open" href={resume.href} target="_blank" rel="noreferrer noopener">
                Open in new tab <span aria-hidden="true">↗</span>
              </a>
            </div>
            <p className="resume-note">Phone and LinkedIn are left off on purpose. Email is the fastest way to reach me.</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
