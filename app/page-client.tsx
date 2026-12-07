'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import {
  Activity, ArrowRight, ArrowUpRight, Award, Boxes, Briefcase, CheckCircle, Cloud, Database,
  Download, Globe, GraduationCap, Mail, MapPin, Menu, ShieldCheck, Workflow, X,
} from 'lucide-react';
import {
  availability, education, GITHUB_URL, languages,
  type Experience, type PageData, type Project,
} from './_lib/default-content';

/* ---------- Icônes de marque (absentes de lucide) ---------- */
function GithubIcon({ size = 16, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}
function LinkedinIcon({ size = 16, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

/* ---------- Petits composants ---------- */
const fadeUp = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
};

function Tag({ label, tone = 'light' }: { label: string; tone?: 'light' | 'dark' }) {
  return (
    <span className={tone === 'dark'
      ? 'inline-flex items-center rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-300'
      : 'inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600'}>
      {label}
    </span>
  );
}

function SectionTitle({ kicker, title, intro }: { kicker: string; title: string; intro?: string }) {
  return (
    <div className="mb-12 max-w-2xl">
      <div className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">{kicker}</div>
      <h2 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">{title}</h2>
      {intro && <p className="mt-4 text-base leading-7 text-slate-500">{intro}</p>}
    </div>
  );
}

function isRealDemoUrl(url?: string | null) {
  return !!url && !url.includes('github.com');
}

function shortUrl(url: string) {
  return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
}

/* ---------- Données fixes ---------- */
const expertise = [
  { icon: Cloud, title: 'Cloud & virtualisation', desc: 'Architectures AWS haute disponibilité (EC2, RDS, S3, IAM, VPC) et clusters Proxmox VE de production.', techs: ['AWS', 'Proxmox', 'Azure'] },
  { icon: Workflow, title: 'CI/CD & Infrastructure as Code', desc: 'Pipelines GitLab CI/CD multi-étapes, quality gates SonarQube, déploiements Terraform, Ansible, Puppet.', techs: ['GitLab CI/CD', 'Terraform', 'Ansible'] },
  { icon: Activity, title: 'Observabilité & SRE', desc: 'Prometheus, Grafana, Loki, Alertmanager, SLI/SLO, gestion d\'incidents et couche AIOps pour réduire le MTTR.', techs: ['Prometheus', 'Grafana', 'Loki'] },
  { icon: Boxes, title: 'Conteneurs', desc: 'Docker et Kubernetes : images légères non root, Compose, orchestration et déploiements progressifs.', techs: ['Docker', 'Kubernetes'] },
  { icon: ShieldCheck, title: 'DevSecOps', desc: 'Hardening Linux, IAM moindre privilège, audit CVE, fail2ban, accès SSH nominatifs, investigation forensique.', techs: ['Linux', 'SonarQube', 'Nginx / TLS'] },
  { icon: Database, title: 'Données & ERP', desc: 'Tuning PostgreSQL, montées de version OpenPROD et migration Odoo v8 → v15.', techs: ['PostgreSQL', 'OpenPROD', 'Odoo'] },
];

const stats = [
  { value: '2+ ans', label: 'DevOps & Cloud en production' },
  { value: '16+', label: 'entreprises clientes accompagnées' },
  { value: '+30 %', label: 'de productivité CI/CD' },
  { value: 'AWS SA', label: 'Solutions Architect – Associate' },
];

const nav = [
  ['#projets', 'Projets'],
  ['#experience', 'Expérience'],
  ['#expertise', 'Expertise'],
  ['#formation', 'Formation'],
  ['#contact', 'Contact'],
];

/* ---------- Header ---------- */
function Header({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-slate-950/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
        <a href="#top" className="flex items-center gap-3">
          <span className="relative h-9 w-9 overflow-hidden rounded-full ring-2 ring-white/20">
            <Image unoptimized src="/photo.jpg" alt={name} fill className="object-cover object-top" />
          </span>
          <span className="text-sm font-semibold text-white">{name}</span>
        </a>
        <nav className="hidden items-center gap-8 text-sm text-slate-300 md:flex">
          {nav.map(([h, l]) => <a key={h} href={h} className="transition hover:text-white">{l}</a>)}
        </nav>
        <div className="flex items-center gap-2">
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" aria-label="GitHub"
            className="hidden rounded-lg p-2 text-slate-300 transition hover:bg-white/10 hover:text-white sm:inline-flex">
            <GithubIcon size={18} />
          </a>
          <a href="/Anas_Oufkir_CV.pdf" download
            className="inline-flex items-center gap-2 rounded-lg bg-white px-3.5 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-200">
            <Download size={14} /> CV
          </a>
          <button onClick={() => setOpen(o => !o)} aria-label="Menu"
            className="rounded-lg p-2 text-slate-300 hover:bg-white/10 md:hidden">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-white/10 px-6 py-3 md:hidden">
          {nav.map(([h, l]) => (
            <a key={h} href={h} onClick={() => setOpen(false)} className="block py-2 text-sm text-slate-300 hover:text-white">{l}</a>
          ))}
        </nav>
      )}
    </header>
  );
}

/* ---------- Projet ---------- */
function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <motion.article {...fadeUp} transition={{ delay: (index % 3) * 0.06, duration: 0.45 }}
      className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg">
      <div className="mb-4 flex items-center justify-between">
        <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">{project.category}</span>
        {project.repo_url && (
          <a href={project.repo_url} target="_blank" rel="noopener noreferrer" aria-label={`${project.title} sur GitHub`}
            className="text-slate-400 transition hover:text-slate-900">
            <GithubIcon size={20} />
          </a>
        )}
      </div>
      <h3 className="text-lg font-bold text-slate-900">{project.title}</h3>
      <p className="mt-2 flex-1 text-sm leading-6 text-slate-500">{project.description}</p>
      {project.stack?.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-1.5">{project.stack.map(s => <Tag key={s} label={s} />)}</div>
      )}
      <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-5">
        {project.repo_url && (
          <a href={project.repo_url} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-700">
            <GithubIcon size={14} /> Code source
          </a>
        )}
        {isRealDemoUrl(project.demo_url) && (
          <a href={project.demo_url!} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50">
            <Globe size={13} /> Démo
          </a>
        )}
        {project.slug && (
          <Link href={`/projets/${project.slug}`}
            className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-slate-500 transition hover:text-indigo-600">
            Détails <ArrowRight size={13} />
          </Link>
        )}
      </div>
    </motion.article>
  );
}

/* ---------- Expérience ---------- */
function ExperienceItem({ exp, index }: { exp: Experience; index: number }) {
  return (
    <motion.div {...fadeUp} transition={{ delay: index * 0.05, duration: 0.45 }} className="relative pl-10">
      <span className="absolute left-0 top-1.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-indigo-500 bg-white">
        <span className="h-2 w-2 rounded-full bg-indigo-500" />
      </span>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">{exp.title}</h3>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-500">
              <span className="font-semibold text-slate-700">{exp.company}</span>
              {exp.location && <><span className="text-slate-300">·</span><span className="inline-flex items-center gap-1"><MapPin size={12} />{exp.location}</span></>}
              {exp.type && <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{exp.type}</span>}
              {exp.badge && <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">{exp.badge}</span>}
            </div>
          </div>
          <span className="shrink-0 text-xs font-semibold uppercase tracking-wider text-slate-400">{exp.period}</span>
        </div>
        {exp.points?.length > 0 && (
          <ul className="mt-4 space-y-2">
            {exp.points.map((p, i) => (
              <li key={i} className="flex gap-3 text-sm leading-6 text-slate-600">
                <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-slate-400" />{p}
              </li>
            ))}
          </ul>
        )}
        {exp.techs?.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-1.5">{exp.techs.map(t => <Tag key={t} label={t} />)}</div>
        )}
      </div>
    </motion.div>
  );
}

/* ---------- Formulaire de contact ---------- */
function ContactForm({ email }: { email: string }) {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const send = async () => {
    if (!form.name || !form.email || !form.message) return;
    setStatus('loading');
    try {
      const r = await fetch('https://formsubmit.co/ajax/' + email, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...form, _subject: `[Portfolio] ${form.subject || 'Message de ' + form.name}` }),
      });
      setStatus(r.ok ? 'success' : 'error');
      if (r.ok) setForm({ name: '', email: '', subject: '', message: '' });
    } catch { setStatus('error'); }
  };
  const cls = 'w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100';
  if (status === 'success') return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-emerald-100 bg-emerald-50 p-12 text-center">
      <CheckCircle size={40} className="mb-4 text-emerald-500" />
      <p className="text-lg font-semibold text-slate-800">Message envoyé, merci !</p>
      <button onClick={() => setStatus('idle')} className="mt-6 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm text-slate-600">Nouveau message</button>
    </div>
  );
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-600">Nom *</span><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={cls} placeholder="Votre nom" /></label>
        <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-600">Email *</span><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className={cls} placeholder="vous@entreprise.com" /></label>
      </div>
      <label className="mt-4 block"><span className="mb-1.5 block text-xs font-semibold text-slate-600">Sujet</span><input value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} className={cls} placeholder="Alternance, mission, échange technique…" /></label>
      <label className="mt-4 block"><span className="mb-1.5 block text-xs font-semibold text-slate-600">Message *</span><textarea rows={5} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} className={cls} placeholder="Décrivez votre besoin…" /></label>
      {status === 'error' && <p className="mt-3 text-sm text-red-500">L&apos;envoi a échoué. Écrivez-moi directement à {email}.</p>}
      <button onClick={send} disabled={status === 'loading'}
        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50">
        {status === 'loading' ? 'Envoi…' : <>Envoyer <ArrowRight size={15} /></>}
      </button>
    </div>
  );
}

/* ---------- Page ---------- */
export default function PageClient({ data }: { data: PageData }) {
  const { profile, experiences, projects, skills, certifications } = data;
  const name = profile.name || 'Anas Oufkir';
  const github = profile.github || GITHUB_URL;
  const email = profile.email || 'anasoufkir94@gmail.com';

  return (
    <main id="top" className="min-h-screen bg-slate-50 text-slate-900">
      <Header name={name} />

      {/* HERO */}
      <section className="relative overflow-hidden bg-slate-950 pt-28 text-white md:pt-32">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(99,102,241,0.35),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(34,211,238,0.18),transparent_50%)]" />
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:48px_48px]" />
        <div className="relative mx-auto grid max-w-6xl gap-12 px-6 pb-20 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            {profile.available && (
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3.5 py-1.5 text-xs font-medium text-emerald-300">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" /> {availability.short}
              </div>
            )}
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">{name}</h1>
            <p className="mt-3 bg-gradient-to-r from-indigo-300 to-cyan-300 bg-clip-text text-xl font-semibold text-transparent md:text-2xl">
              {profile.title}
            </p>
            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300">{profile.description}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#projets" className="inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400">
                Voir mes projets <ArrowRight size={16} />
              </a>
              <a href="/Anas_Oufkir_CV.pdf" download className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
                <Download size={16} /> Télécharger le CV
              </a>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-5 text-sm text-slate-400">
              <a href={github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 transition hover:text-white"><GithubIcon /> GitHub</a>
              {profile.linkedin && <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 transition hover:text-white"><LinkedinIcon /> LinkedIn</a>}
              <a href={`mailto:${email}`} className="inline-flex items-center gap-2 transition hover:text-white"><Mail size={16} /> Email</a>
              {profile.location && <span className="inline-flex items-center gap-2"><MapPin size={16} /> {profile.location}</span>}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15, duration: 0.6 }}
            className="mx-auto w-full max-w-sm">
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-white/10 shadow-2xl shadow-indigo-950/50">
              <Image unoptimized priority src="/photo.jpg" alt={name} fill className="object-cover object-top" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 to-transparent p-5">
                {certifications[0] && (
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">
                    <Award size={14} className="text-amber-300" /> {certifications[0].name}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        <div className="relative border-t border-white/10 bg-white/[0.02]">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-px px-6 md:grid-cols-4">
            {stats.map(s => (
              <div key={s.label} className="py-7 text-center">
                <div className="text-2xl font-bold text-white md:text-3xl">{s.value}</div>
                <div className="mt-1 text-xs text-slate-400">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROJETS */}
      <section id="projets" className="scroll-mt-20 mx-auto max-w-6xl px-6 py-24">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionTitle kicker="Projets" title="Ce que j'ai construit"
            intro="Outils DevSecOps, observabilité, plateformes web et IA. Chaque projet renvoie vers son code source sur GitHub." />
          <a href={github} target="_blank" rel="noopener noreferrer"
            className="mb-12 inline-flex shrink-0 items-center gap-2 self-start rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-900 hover:text-slate-900 md:self-auto">
            <GithubIcon /> Tous mes dépôts <ArrowUpRight size={15} />
          </a>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p, i) => <ProjectCard key={p.id ?? p.slug ?? i} project={p} index={i} />)}
        </div>
      </section>

      {/* EXPÉRIENCE */}
      <section id="experience" className="scroll-mt-20 border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <SectionTitle kicker="Expérience" title="Parcours professionnel" />
          <div className="relative space-y-6 before:absolute before:bottom-2 before:left-[11px] before:top-2 before:w-px before:bg-slate-200">
            {experiences.map((e, i) => <ExperienceItem key={e.id ?? i} exp={e} index={i} />)}
          </div>
        </div>
      </section>

      {/* EXPERTISE & COMPÉTENCES */}
      <section id="expertise" className="scroll-mt-20 mx-auto max-w-6xl px-6 py-24">
        <SectionTitle kicker="Expertise" title="Domaines de maîtrise" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {expertise.map((z, i) => (
            <motion.div key={z.title} {...fadeUp} transition={{ delay: (i % 3) * 0.06, duration: 0.45 }}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><z.icon size={22} /></div>
              <h3 className="text-base font-bold text-slate-900">{z.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">{z.desc}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">{z.techs.map(t => <Tag key={t} label={t} />)}</div>
            </motion.div>
          ))}
        </div>

        {skills.length > 0 && (
          <div className="mt-16 rounded-3xl bg-slate-950 p-8 md:p-10">
            <h3 className="mb-8 text-xl font-bold text-white">Stack technique</h3>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {skills.map((b, i) => (
                <div key={b.id ?? i}>
                  <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-indigo-300">{b.category}</div>
                  <div className="flex flex-wrap gap-1.5">{(b.items || []).map(s => <Tag key={s} label={s} tone="dark" />)}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* FORMATION */}
      <section id="formation" className="scroll-mt-20 border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <SectionTitle kicker="Formation" title="Diplômes & certifications" />
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <div className="mb-5 flex items-center gap-2 text-sm font-bold text-slate-700"><GraduationCap size={18} className="text-indigo-600" /> Diplômes</div>
              <div className="space-y-3">
                {education.map(e => (
                  <div key={e.degree} className="rounded-2xl border border-slate-200 p-5">
                    <div className="text-xs font-semibold text-slate-400">{e.period}</div>
                    <div className="mt-1 font-bold text-slate-900">{e.degree}</div>
                    <div className="text-sm text-slate-600">{e.school}</div>
                    <div className="mt-1 text-xs text-slate-500">{e.field}</div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="mb-5 flex items-center gap-2 text-sm font-bold text-slate-700"><Award size={18} className="text-amber-500" /> Certifications</div>
              <div className="space-y-3">
                {certifications.map((c, i) => (
                  <div key={c.id ?? i} className="flex items-center gap-4 rounded-2xl border border-amber-200 bg-amber-50/60 p-5">
                    <Award size={22} className="shrink-0 text-amber-500" />
                    <div>
                      <div className="font-semibold text-slate-900">{c.name}</div>
                      <div className="text-xs text-slate-500">{c.issuer}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-8 mb-4 flex items-center gap-2 text-sm font-bold text-slate-700"><Globe size={18} className="text-indigo-600" /> Langues</div>
              <div className="flex flex-wrap gap-3">
                {languages.map(l => (
                  <span key={l.name} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
                    <span className="font-semibold text-slate-800">{l.name}</span> <span className="text-slate-500">· {l.level}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="scroll-mt-20 mx-auto max-w-6xl px-6 py-24">
        <SectionTitle kicker="Contact" title="Travaillons ensemble" intro={availability.long} />
        <div className="grid gap-8 lg:grid-cols-[1fr_1.5fr]">
          <div className="space-y-3">
            {[
              { href: `mailto:${email}`, icon: <Mail size={18} />, label: email, ext: false },
              { href: github, icon: <GithubIcon size={18} />, label: shortUrl(github), ext: true },
              ...(profile.linkedin ? [{ href: profile.linkedin, icon: <LinkedinIcon size={18} />, label: shortUrl(profile.linkedin), ext: true }] : []),
              ...(profile.website ? [{ href: profile.website, icon: <Globe size={18} />, label: shortUrl(profile.website), ext: true }] : []),
            ].map(l => (
              <a key={l.href} href={l.href} {...(l.ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-700 transition hover:border-indigo-300 hover:text-indigo-700">
                <span className="text-slate-400">{l.icon}</span>{l.label}
              </a>
            ))}
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-700">
              <Briefcase size={18} className="text-slate-400" /> Autorisé à travailler en France · Permis B
            </div>
          </div>
          <ContactForm email={email} />
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white px-6 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-slate-500 sm:flex-row">
          <span>© {new Date().getFullYear()} {name} · {profile.title}</span>
          <div className="flex items-center gap-4">
            <a href={github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="hover:text-slate-900"><GithubIcon size={18} /></a>
            {profile.linkedin && <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="hover:text-slate-900"><LinkedinIcon size={18} /></a>}
            <a href={`mailto:${email}`} aria-label="Email" className="hover:text-slate-900"><Mail size={18} /></a>
          </div>
        </div>
      </footer>
    </main>
  );
}
