import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import PageIntro from "../../../components/PageIntro";
import PageShell from "../../../components/PageShell";
import { getManagedProducts } from "../../../lib/content-store";
import { applyScope } from "../../../lib/catalog";
import type { Product } from "../../../lib/catalog";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let products: Product[] = [];
  try {
    products = await getManagedProducts();
  } catch {
    products = [];
  }
  const scoped = applyScope(products, "projects");
  const product = scoped.find((p) => p.id === id);
  if (!product) notFound();

  return (
    <PageShell>
      <PageIntro
        eyebrow="Project · package"
        title={product.name}
        body={product.description}
      />
      <div className="mx-auto max-w-7xl px-5 pb-16 pt-6 lg:px-8">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-sm font-bold text-navy hover:underline"
        >
          <ArrowLeft size={14} aria-hidden="true" /> Back to projects
        </Link>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            {product.projectOverview ? (
              <section>
                <h2 className="font-display text-xl font-bold">Overview</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {product.projectOverview}
                </p>
              </section>
            ) : null}

            {product.objectives && product.objectives.length > 0 ? (
              <section>
                <h2 className="font-display text-xl font-bold">Objectives</h2>
                <ul className="mt-2 list-disc pl-5 text-sm leading-6 text-slate-600">
                  {product.objectives.map((o) => (
                    <li key={o}>{o}</li>
                  ))}
                </ul>
              </section>
            ) : null}

            {product.materialsRequired && product.materialsRequired.length > 0 ? (
              <section>
                <h2 className="font-display text-xl font-bold">Materials</h2>
                <ul className="mt-2 list-disc pl-5 text-sm leading-6 text-slate-600">
                  {product.materialsRequired.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              </section>
            ) : null}

            {product.buildSteps && product.buildSteps.length > 0 ? (
              <section>
                <h2 className="font-display text-xl font-bold">Build steps</h2>
                <ol className="mt-2 list-decimal pl-5 text-sm leading-6 text-slate-600">
                  {product.buildSteps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
              </section>
            ) : null}

            {product.learningOutcomes && product.learningOutcomes.length > 0 ? (
              <section>
                <h2 className="font-display text-xl font-bold">Learning outcomes</h2>
                <ul className="mt-2 list-disc pl-5 text-sm leading-6 text-slate-600">
                  {product.learningOutcomes.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-line bg-white p-5">
              <p className="text-xs font-black uppercase tracking-wide text-navy">
                {product.priceLabel}
              </p>
              <p className="mt-2 text-sm text-slate-600">{product.note}</p>
              {product.estimatedDuration ? (
                <p className="mt-2 text-xs text-slate-500">
                  Estimated build: {product.estimatedDuration}
                </p>
              ) : null}
              {product.difficulty ? (
                <p className="mt-1 text-xs text-slate-500">
                  Difficulty: {product.difficulty}
                </p>
              ) : null}
              <Link
                href="/contact"
                className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-navy px-5 text-sm font-black text-white transition hover:bg-navy-dark"
              >
                Request a proposal <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </PageShell>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  let products: Product[] = [];
  try {
    products = await getManagedProducts();
  } catch {
    products = [];
  }
  const product = applyScope(products, "projects").find((p) => p.id === id);
  return {
    title: product ? product.name : "Project",
    description: product?.description ?? "Project package from GENUM Solutions.",
  };
}
