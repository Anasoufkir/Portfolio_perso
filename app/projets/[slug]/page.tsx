import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { ArrowLeft, ExternalLink, GitBranch } from 'lucide-react';
import { projectOps } from '../../_lib/default-content';
import { getProjectBySlug } from '../../_lib/content';

interface ProjectDetail {
  id: number;
  title: string;
  category: string;
  description: string;
  long_description: string | null;
  stack: string[];
  slug: string;
  repo_url: string | null;
  demo_url: string | null;
  images: string[];
}

async function getProject(slug: string): Promise<ProjectDetail | null> {
  return (await getProjectBySlug(slug)) as ProjectDetail | null;
}

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return {};
  return {
    title: `${project.title} — Anas Oufkir`,
    description: project.description,
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();
  const ops = projectOps[project.slug];

  return (
    <main className="min-h-screen bg-[#070b12] text-slate-200">
      <div className="mx-auto max-w-4xl px-6 py-16 md:py-20">
        <Link href="/#projets" className="inline-flex items-center gap-1.5 font-mono text-sm text-slate-500 transition hover:text-emerald-400">
          <ArrowLeft size={14} /> cd ../projets
        </Link>

        <div className="mt-8">
          <span className="font-mono text-sm text-emerald-400">{ops?.domain || project.category}</span>
          <h1 className="mt-2 text-3xl font-bold leading-tight text-white md:text-4xl">{project.title}</h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-slate-400">{project.description}</p>

          <div className="mt-7 flex flex-wrap gap-3">
            {project.repo_url && (
              <a href={project.repo_url} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400">
                <GitBranch size={15} /> Code source sur GitHub
              </a>
            )}
            {project.demo_url && !project.demo_url.includes('github.com') && (
              <a href={project.demo_url} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-slate-500">
                <ExternalLink size={15} /> En ligne
              </a>
            )}
          </div>

          {ops && ops.ops.length > 0 && (
            <ul className="mt-10 grid gap-2 rounded-xl border border-slate-800 bg-slate-900/60 p-5 font-mono text-sm text-slate-300 sm:grid-cols-2">
              {ops.ops.map(o => <li key={o} className="flex gap-2"><span className="text-emerald-400">✓</span>{o}</li>)}
            </ul>
          )}

          {project.images?.length > 0 && (
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {project.images.map((src, i) => (
                <div key={src + i} className="relative aspect-video overflow-hidden rounded-xl border border-slate-800">
                  <Image src={src} alt={`${project.title} — capture ${i + 1}`} fill className="object-cover" />
                </div>
              ))}
            </div>
          )}

          {project.long_description && (
            <div className="mt-10 whitespace-pre-line text-sm leading-7 text-slate-300">{project.long_description}</div>
          )}

          {project.stack?.length > 0 && (
            <div className="mt-10 flex flex-wrap gap-2 border-t border-slate-800 pt-7">
              {project.stack.map((s) => (
                <span key={s} className="inline-flex items-center rounded border border-slate-700 bg-slate-800/60 px-2.5 py-1 font-mono text-xs text-slate-300">{s}</span>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
