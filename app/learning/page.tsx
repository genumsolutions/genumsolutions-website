import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import ArticleCard from "../../components/ArticleCard";
import PageIntro from "../../components/PageIntro";
import PageShell from "../../components/PageShell";
import {
  getCurriculumHighlights,
  getCurriculumProjects,
  getTrainingPrograms,
} from "../../lib/programs-store";

export const metadata: Metadata = {
  title: "Learning",
  description:
    "Robotics and STEM learning programs, age-banded curriculum highlights, and the GENUM yearly project catalog (26 hands-on projects).",
};

export default async function LearningPage() {
  const [trainingPrograms, highlights, projects] = await Promise.all([
    getTrainingPrograms(),
    getCurriculumHighlights(),
    getCurriculumProjects(),
  ]);

  return (
    <PageShell>
      <PageIntro
        eyebrow="Learning · Robotics Academy"
        title="Learn robotics by building real things."
        body="GENUM combines hands-on project catalogs, age-banded STEM curriculum, teacher enablement, and training programs for schools, clubs, and makerspaces."
      />

      {/* Training programs */}
      <section id="programs" className="mx-auto max-w-7xl px-5 py-10 sm:py-14 lg:px-8">
        <p className="text-xs font-black uppercase tracking-[.24em] text-navy">Training programs</p>
        <h2 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Programs that build skills.
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
          GENUM&apos;s source curriculum combines 100+ age-banded STEM projects with modular
          robotics, teacher enablement, and measurable pilot support.
        </p>
        {trainingPrograms.length === 0 && (
          <p className="mt-8 rounded-2xl border border-line bg-white p-5 text-sm leading-6 text-slate-600">
            The current program schedule is being refreshed.{" "}
            <Link
              href="/contact"
              className="font-bold text-navy underline decoration-gold decoration-2 underline-offset-4"
            >
              Ask for dates and the outline
            </Link>{" "}
            and we will send what is running next.
          </p>
        )}
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {trainingPrograms.map((program) => (
            <ArticleCard
              key={program.title}
              variant="rounded"
              title={program.title}
              description={program.description}
            >
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wide text-gold">
                  {program.audience}
                </p>
                <span className="rounded-full bg-sky px-3 py-1 text-xs font-bold text-navy">
                  {program.duration}
                </span>
              </div>
              <p className="mt-3 text-xs leading-5 text-slate-500">
                <strong className="text-ink">Outcome:</strong> {program.outcome}
              </p>
            </ArticleCard>
          ))}
        </div>
      </section>

      {/* Curriculum highlights */}
      <section id="curriculum" className="border-t border-line bg-mist">
        <div className="mx-auto max-w-7xl px-5 py-10 sm:py-14 lg:px-8">
          <p className="text-xs font-black uppercase tracking-[.24em] text-navy">
            Curriculum highlights
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Age-banded project examples.
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
            Age-banded project examples from our 100+ project curriculum catalog.
          </p>
          {highlights.length === 0 && (
            <p className="mt-6 rounded-2xl border border-line bg-white p-5 text-sm leading-6 text-slate-600">
              Age-band examples are being updated. Ask for the curriculum outline and we will send
              the current project list.
            </p>
          )}
          {highlights.length > 0 && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {highlights.map(({ ageBand, items }) => (
                <div key={ageBand} className="rounded-2xl border border-line bg-white p-5">
                  <p className="text-xs font-black uppercase tracking-widest text-gold">
                    {ageBand}
                  </p>
                  <ul className="mt-3 space-y-1.5 text-sm leading-6 text-slate-600">
                    {items.map((project) => (
                      <li key={project}>{project}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Yearly project catalog */}
      <section id="projects" className="mx-auto max-w-7xl px-5 py-10 sm:py-14 lg:px-8">
        <p className="text-xs font-black uppercase tracking-[.24em] text-navy">
          Yearly package · project catalog
        </p>
        <h2 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
          {projects.length} hands-on projects.
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
          The yearly curriculum moves from simple sensors to advanced robotics, drones, and a
          CanSat. Each project lists the components students need.
        </p>
        {projects.length === 0 && (
          <p className="mt-8 rounded-2xl border border-line bg-white p-5 text-sm leading-6 text-slate-600">
            The project catalog is being updated.{" "}
            <Link
              href="/contact"
              className="font-bold text-navy underline decoration-gold decoration-2 underline-offset-4"
            >
              Ask for the current list
            </Link>
            .
          </p>
        )}
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {projects.map((project) => (
            <ArticleCard
              key={project.id}
              variant="rounded"
              title={project.title}
              description={project.description}
            >
              {project.materials && (
                <p className="mt-3 text-xs leading-5 text-slate-500">
                  <strong className="text-ink">Materials:</strong> {project.materials}
                </p>
              )}
            </ArticleCard>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/contact"
            className="inline-flex h-12 items-center rounded-full bg-navy px-6 text-sm font-black text-white transition hover:bg-navy-dark"
          >
            Request a school proposal
          </Link>
          <Link
            href="/products"
            className="inline-flex h-12 items-center rounded-full border border-line bg-white px-6 text-sm font-black text-ink transition hover:border-navy hover:text-navy"
          >
            Browse products
          </Link>
          <Link
            href="/services"
            className="inline-flex h-12 items-center gap-1.5 rounded-full border border-line bg-white px-6 text-sm font-black text-ink transition hover:border-navy hover:text-navy"
          >
            Services &amp; training <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </PageShell>
  );
}
