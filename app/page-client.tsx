'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import {
  Activity, Cloud, Database, Server, ArrowRight, ArrowUpRight, Award, BadgeCheck, Briefcase, CalendarCheck, CheckCircle, Download,
  Gauge, Globe, GraduationCap, Mail, MapPin, Menu, MessageSquare, ShieldCheck, TrendingUp,
  Users, X, Zap,
} from 'lucide-react';
import {
  availability, cvExperiences, cvExtraProjects, cvProfile, education, GITHUB_URL, interests, languages, projectPitch,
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
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
};

function Chip({ label, tone = 'slate' }: { label: string; tone?: 'slate' | 'blue' }) {
  return (
    <span className={tone === 'blue'
      ? 'inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700'
      : 'inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600'}>
      {label}
    </span>
  );
}

function SectionTitle({ kicker, title, intro }: { kicker: string; title: string; intro?: string }) {
  return (
    <div className="mb-12 max-w-2xl">
      <div className="mb-3 text-sm font-semibold text-blue-700">{kicker}</div>
      <h2 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">{title}</h2>
      {intro && <p className="mt-4 text-lg leading-8 text-slate-600">{intro}</p>}
    </div>
  );
}

function isRealDemoUrl(url?: string | null) {
  return !!url && !url.includes('github.com');
}

function shortUrl(url: string) {
  return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
}

/* ---------- Données fixes (langage clair, orienté impact) ---------- */
const heroKeywords = ['AWS', 'Terraform', 'Ansible', 'Docker', 'Kubernetes', 'GitLab CI/CD', 'Prometheus', 'Grafana', 'Linux Ubuntu / Debian', 'PostgreSQL', 'Proxmox'];

const keyFigures = [
  { value: '2 ans', label: "d'expérience en entreprise comme ingénieur DevOps & Cloud" },
  { value: '16+', label: 'clients français et internationaux accompagnés' },
  { value: '+30 %', label: 'de productivité pour les équipes de développement' },
  { value: 'AWS', label: 'certifié Solutions Architect, référence du cloud' },
];

const values = [
  { icon: Gauge, title: 'Des services toujours disponibles', text: "Je conçois des infrastructures qui restent en ligne même en cas de panne d'un serveur, pour que clients et équipes ne soient pas bloqués.", keywords: ['AWS (EC2, RDS, VPC)', 'Haute disponibilité', 'Proxmox VE', 'Kubernetes'] },
  { icon: Zap, title: 'Des mises en production plus rapides', text: "J'automatise les étapes répétitives entre le code et la mise en ligne : moins d'erreurs humaines et des livraisons plus fréquentes (+30 % de productivité chez Kazacube).", keywords: ['GitLab CI/CD', 'Terraform', 'Ansible', 'Docker', 'SonarQube'] },
  { icon: TrendingUp, title: 'Des incidents détectés plus tôt', text: "Je mets en place des tableaux de bord et des alertes qui signalent un problème avant que les utilisateurs ne le remarquent, et j'utilise l'IA pour en trouver la cause plus vite.", keywords: ['Prometheus', 'Grafana', 'Loki', 'Alertmanager', 'AIOps'] },
  { icon: ShieldCheck, title: 'Des systèmes mieux protégés', text: "Je sécurise les serveurs et les accès, et j'ai développé un outil d'audit qui repère les failles connues et indique quoi corriger en priorité.", keywords: ['Hardening Linux', 'IAM', 'fail2ban', 'Nginx / TLS', 'Audit CVE'] },
];

const softSkills = [
  { icon: Users, title: 'Relation client', text: "16 clients français et internationaux accompagnés en prestation : comprendre le besoin, expliquer les choix, rendre compte." },
  { icon: MessageSquare, title: 'Pédagogie', text: 'Capable de vulgariser un sujet technique pour une direction, un utilisateur ou une équipe métier.' },
  { icon: BadgeCheck, title: 'Autonomie et fiabilité', text: 'Habitué à gérer seul des environnements de production et des incidents en conditions réelles.' },
];

// Compétences techniques du CV, reprises intégralement, avec pour chaque bloc
// une phrase simple qui explique à quoi elles servent.
const skillGroups = [
  {
    icon: Server,
    title: 'Systèmes Linux multi-versions',
    plain: "J'administre des serveurs sous plusieurs versions d'Ubuntu et de Debian, et je gère leurs montées de version (système, base de données, ERP) en limitant l'impact sur les services.",
    rows: [
      { label: 'Distributions', items: ['Ubuntu Server LTS 22.04', 'Ubuntu Server LTS 24.04', 'Debian 12'] },
      { label: 'Administration', items: ["Montées de version d'OS", 'Hardening Linux', 'SSH par clé', 'fail2ban', 'systemd', 'Bash'] },
      { label: 'Services', items: ['Nginx', 'PostgreSQL 14+', 'Docker Compose'] },
    ],
  },
  {
    icon: Cloud,
    title: 'Cloud, conteneurs et infrastructure as code',
    plain: "Héberger les applications de l'entreprise de façon fiable, sur le cloud ou sur ses propres serveurs, et automatiser leur mise en place.",
    rows: [
      { label: 'Cloud', items: ['AWS : EC2, VPC, IAM, RDS, S3', 'Microsoft Azure'] },
      { label: 'Virtualisation', items: ['Proxmox VE', 'Proxmox Backup Server'] },
      { label: 'Conteneurs', items: ['Docker', 'Kubernetes'] },
      { label: 'Infrastructure as code', items: ['Terraform', 'Ansible', 'Puppet'] },
    ],
  },
  {
    icon: ShieldCheck,
    title: 'CI/CD et DevSecOps',
    plain: 'Livrer les nouvelles versions plus vite et sans erreur, en contrôlant la qualité et la sécurité à chaque étape.',
    rows: [
      { label: 'Intégration et déploiement continus', items: ['GitLab CI/CD (pipelines multi-étapes, runners)', 'Jenkins'] },
      { label: 'Qualité du code', items: ['SonarQube (SAST, quality gates)'] },
      { label: 'Sécurité', items: ['IAM et moindre privilège', 'Hardening Linux (Ubuntu, Debian)', 'Nginx (reverse proxy, TLS)'] },
    ],
  },
  {
    icon: Activity,
    title: 'Observabilité, SRE et IA',
    plain: "Surveiller les services en continu, détecter les incidents avant les utilisateurs et les résoudre plus vite, avec l'aide de l'IA.",
    rows: [
      { label: 'Supervision', items: ['Prometheus', 'Grafana', 'Loki', 'Alertmanager'] },
      { label: 'Fiabilité (SRE)', items: ['SLI / SLO / SLA', "Gestion d'incidents", 'Réduction du MTTR'] },
      { label: 'Intelligence artificielle', items: ['AIOps', 'LLM', 'Claude Code'] },
    ],
  },
  {
    icon: Database,
    title: 'Données, ERP et développement',
    plain: "Optimiser les bases de données, faire évoluer les logiciels de gestion de l'entreprise et développer des outils sur mesure.",
    rows: [
      { label: 'Bases de données', items: ['PostgreSQL (tuning, indexation)', 'MySQL', 'MongoDB'] },
      { label: 'ERP', items: ['OpenPROD', 'Odoo', 'JasperReports', 'API REST'] },
      { label: 'Langages', items: ['Python', 'Bash', 'Node.js', 'React', 'Java', 'C#'] },
    ],
  },
];

const nav = [
  ['#profil', 'Profil'],
  ['#experience', 'Expérience'],
  ['#projets', 'Projets'],
  ['#competences', 'Compétences'],
  ['#formation', 'Formation'],
];

/* ---------- Header ---------- */
function Header({ name, title }: { name: string; title: string }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <a href="#top" className="flex items-center gap-3">
          <span className="relative h-9 w-9 overflow-hidden rounded-full border border-slate-200">
            <Image unoptimized src="/photo.jpg" alt={name} fill className="object-cover object-top" />
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-bold text-slate-900">{name}</span>
            <span className="hidden text-xs text-slate-500 sm:block">{title}</span>
          </span>
        </a>
        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 lg:flex">
          {nav.map(([h, l]) => <a key={h} href={h} className="transition hover:text-blue-700">{l}</a>)}
        </nav>
        <div className="flex items-center gap-2">
          <a href="#contact" className="hidden rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 sm:inline-flex">Contact</a>
          <a href="/Anas_Oufkir_CV.pdf" download
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800">
            <Download size={15} /> Mon CV
          </a>
          <button onClick={() => setOpen(o => !o)} aria-label="Menu" className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-slate-200 px-6 py-3 lg:hidden">
          {[...nav, ['#contact', 'Contact']].map(([h, l]) => (
            <a key={h} href={h} onClick={() => setOpen(false)} className="block py-2 text-sm font-medium text-slate-700">{l}</a>
          ))}
        </nav>
      )}
    </header>
  );
}

/* ---------- Projet ---------- */
function ProjectCard({ project, index, featured }: { project: Project; index: number; featured: boolean }) {
  const pitch = project.slug ? projectPitch[project.slug] : undefined;
  return (
    <motion.article {...fadeUp} transition={{ delay: (index % 3) * 0.06, duration: 0.45 }}
      className={`flex flex-col rounded-2xl border bg-white p-6 shadow-sm transition hover:shadow-md ${featured ? 'border-blue-100' : 'border-slate-200'}`}>
      <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-blue-700">{pitch?.label || project.category}</div>
      <h3 className={`font-bold text-slate-900 ${featured ? 'text-xl' : 'text-lg'}`}>{project.title}</h3>
      <p className="mt-2 flex-1 text-[15px] leading-7 text-slate-600">{pitch?.pitch || project.description}</p>
      {pitch?.proves && pitch.proves.length > 0 && (
        <div className="mt-4">
          <div className="mb-2 text-xs font-semibold text-slate-500">Compétences démontrées</div>
          <div className="flex flex-wrap gap-1.5">{pitch.proves.map(p => <Chip key={p} label={p} tone="blue" />)}</div>
        </div>
      )}
      {project.stack?.length > 0 && (
        <div className="mt-3">
          <div className="mb-2 text-xs font-semibold text-slate-500">Technologies</div>
          <div className="flex flex-wrap gap-1.5">{project.stack.map(t => <Chip key={t} label={t} />)}</div>
        </div>
      )}
      {(project.repo_url || project.slug || isRealDemoUrl(project.demo_url)) && <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
        {project.repo_url && (
          <a href={project.repo_url} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-800 transition hover:border-slate-900">
            <GithubIcon size={15} /> Voir sur GitHub
          </a>
        )}
        {isRealDemoUrl(project.demo_url) && (
          <a href={project.demo_url!} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50">
            <Globe size={15} /> Voir en ligne
          </a>
        )}
        {project.slug && (
          <Link href={`/projets/${project.slug}`} className="ml-auto inline-flex items-center gap-1 text-sm font-medium text-slate-500 transition hover:text-blue-700">
            En savoir plus <ArrowRight size={14} />
          </Link>
        )}
      </div>}
    </motion.article>
  );
}

/* ---------- Expérience ---------- */
function ExperienceCard({ exp, index }: { exp: Experience; index: number }) {
  const main = index === 0;
  const cv = cvExperiences[exp.title];
  const tasks = cv?.tasks ?? exp.points ?? [];
  const techs = cv?.techs ?? exp.techs ?? [];
  return (
    <motion.div {...fadeUp} transition={{ delay: index * 0.05, duration: 0.45 }}
      className={`rounded-2xl border bg-white p-6 shadow-sm md:p-7 ${main ? 'border-blue-100' : 'border-slate-200'}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><Briefcase size={20} /></span>
          <div>
            <h3 className="text-lg font-bold text-slate-900">{exp.title}</h3>
            <div className="mt-0.5 text-[15px] text-slate-600">
              <span className="font-semibold text-slate-800">{exp.company}</span>
              {exp.location && <> · {exp.location}</>}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
          <span className="text-sm font-medium text-slate-500">{exp.period}</span>
          <span className="flex gap-1.5">
            {exp.type && <Chip label={exp.type} />}
            {exp.badge && <Chip label={exp.badge} tone="blue" />}
          </span>
        </div>
      </div>
      {cv?.context && <p className="mt-4 text-[15px] leading-7 text-slate-700">{cv.context}</p>}
      {cv?.results && cv.results.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {cv.results.map(r => (
            <span key={r} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-200">
              <TrendingUp size={14} /> {r}
            </span>
          ))}
        </div>
      )}
      {tasks.length > 0 && (
        <>
          <div className="mt-5 text-sm font-semibold text-slate-500">Réalisations</div>
          <ul className="mt-2 space-y-2.5">
            {tasks.map((p, i) => (
              <li key={i} className="flex gap-3 text-[15px] leading-7 text-slate-700">
                <CheckCircle size={17} className="mt-1 shrink-0 text-blue-600" />{p}
              </li>
            ))}
          </ul>
        </>
      )}
      {techs.length > 0 && (
        <div className="mt-5 border-t border-slate-100 pt-4">
          <div className="mb-2 text-sm font-semibold text-slate-500">Environnement technique</div>
          <div className="flex flex-wrap gap-1.5">{techs.map(t => <Chip key={t} label={t} />)}</div>
        </div>
      )}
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
  const cls = 'w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-[15px] text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100';
  if (status === 'success') return (
    <div className="flex flex-col items-center justify-center rounded-2xl bg-white p-12 text-center shadow-sm">
      <CheckCircle size={44} className="mb-4 text-emerald-500" />
      <p className="text-lg font-semibold text-slate-900">Merci, votre message est bien envoyé.</p>
      <p className="mt-1 text-slate-600">Je vous réponds rapidement.</p>
      <button onClick={() => setStatus('idle')} className="mt-6 rounded-lg border border-slate-300 px-5 py-2.5 text-sm text-slate-700">Nouveau message</button>
    </div>
  );
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm md:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className="mb-1.5 block text-sm font-medium text-slate-700">Nom *</span><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={cls} placeholder="Votre nom" /></label>
        <label className="block"><span className="mb-1.5 block text-sm font-medium text-slate-700">Email *</span><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className={cls} placeholder="vous@entreprise.com" /></label>
      </div>
      <label className="mt-4 block"><span className="mb-1.5 block text-sm font-medium text-slate-700">Objet</span><input value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} className={cls} placeholder="Offre d'alternance, entretien…" /></label>
      <label className="mt-4 block"><span className="mb-1.5 block text-sm font-medium text-slate-700">Message *</span><textarea rows={5} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} className={cls} placeholder="Votre message" /></label>
      {status === 'error' && <p className="mt-3 text-sm text-red-600">L&apos;envoi n&apos;a pas fonctionné. Vous pouvez m&apos;écrire directement à {email}.</p>}
      <button onClick={send} disabled={status === 'loading'}
        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:opacity-50">
        {status === 'loading' ? 'Envoi…' : <>Envoyer le message <ArrowRight size={16} /></>}
      </button>
    </div>
  );
}

/* ---------- Page ---------- */
export default function PageClient({ data }: { data: PageData }) {
  const { profile, experiences, projects, certifications } = data;
  const name = profile.name || 'Anas Oufkir';
  const title = profile.title || 'Ingénieur DevOps & Cloud AWS';
  const github = profile.github || GITHUB_URL;
  const email = profile.email || 'anasoufkir94@gmail.com';

  const isFeatured = (p: Project) => !!(p.slug && projectPitch[p.slug]?.featured);
  const featured = projects.filter(isFeatured);
  const known = new Set(projects.map(p => p.title?.toLowerCase()));
  const others = [...projects.filter(p => !isFeatured(p)), ...cvExtraProjects.filter(p => !known.has(p.title.toLowerCase()))];

  return (
    <main id="top" className="min-h-screen overflow-x-hidden bg-white text-slate-900">
      <Header name={name} title={title} />

      {/* HERO */}
      <section className="bg-gradient-to-b from-blue-50/70 to-white pt-24 md:pt-28">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 pb-16 pt-8 lg:grid-cols-[1.3fr_1fr] lg:items-center [&>*]:min-w-0">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3.5 py-1.5 text-sm font-medium text-emerald-700 ring-1 ring-emerald-200">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> {availability.short}
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-slate-900 md:text-5xl">{name}</h1>
            <p className="mt-3 text-xl font-semibold text-blue-700 md:text-2xl">{title}</p>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
              J&apos;aide les entreprises à garder leurs applications <strong className="font-semibold text-slate-800">disponibles, sécurisées et faciles à faire évoluer</strong>. Certifié AWS, 2 ans d&apos;expérience auprès de plus de 16 clients français et internationaux.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="/Anas_Oufkir_CV.pdf" download className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-6 py-3.5 text-[15px] font-semibold text-white shadow-sm transition hover:bg-blue-800">
                <Download size={18} /> Télécharger mon CV
              </a>
              <a href="#contact" className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3.5 text-[15px] font-semibold text-slate-800 transition hover:border-slate-400">
                <Mail size={18} /> Me contacter
              </a>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500">
              {profile.linkedin && <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 transition hover:text-blue-700"><LinkedinIcon /> LinkedIn</a>}
              <a href={github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 transition hover:text-slate-900"><GithubIcon /> GitHub</a>
              <span className="inline-flex items-center gap-1.5"><MapPin size={16} /> {profile.location || 'Paris'}</span>
            </div>
            <div className="mt-6 flex flex-wrap gap-1.5">
              {heroKeywords.map(k => <Chip key={k} label={k} />)}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.6 }}
            className="mx-auto w-full max-w-sm">
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-slate-100 shadow-xl ring-1 ring-slate-200">
              <Image unoptimized priority src="/photo.jpg" alt={`Photo de ${name}`} fill className="object-cover object-top" />
            </div>
            <div className="-mt-10 relative mx-4 rounded-2xl bg-white p-5 shadow-lg ring-1 ring-slate-200">
              <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900"><CalendarCheck size={17} className="text-emerald-600" /> Disponibilité</div>
              <ul className="space-y-1.5 text-sm text-slate-600">
                {availability.facts.map(f => <li key={f} className="flex gap-2"><CheckCircle size={15} className="mt-0.5 shrink-0 text-emerald-500" />{f}</li>)}
              </ul>
            </div>
          </motion.div>
        </div>

        <div className="mx-auto max-w-6xl px-6 pb-16">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {keyFigures.map(k => (
              <div key={k.value} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="text-3xl font-bold text-blue-700">{k.value}</div>
                <div className="mt-1.5 text-sm leading-6 text-slate-600">{k.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROFIL / VALEUR */}
      <section id="profil" className="scroll-mt-20 mx-auto max-w-6xl px-6 py-20">
        <div className="mb-20 rounded-2xl border-l-4 border-blue-700 bg-slate-50 p-6 md:p-8">
          <div className="mb-2 text-sm font-semibold text-blue-700">Mon profil</div>
          <p className="text-lg leading-8 text-slate-700">{cvProfile}</p>
        </div>
        <SectionTitle kicker="Mon métier en quelques mots" title="Ce que j'apporte à une entreprise"
          intro="L'ingénieur DevOps & Cloud fait le lien entre les développeurs et l'infrastructure : il s'assure que les applications sont livrées vite, fonctionnent sans interruption et restent sécurisées." />
        <div className="grid gap-5 md:grid-cols-2">
          {values.map((v, i) => (
            <motion.div key={v.title} {...fadeUp} transition={{ delay: (i % 2) * 0.06, duration: 0.45 }}
              className="flex gap-5 rounded-2xl border border-slate-200 p-6">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><v.icon size={24} /></span>
              <div>
                <h3 className="text-lg font-bold text-slate-900">{v.title}</h3>
                <p className="mt-1.5 text-[15px] leading-7 text-slate-600">{v.text}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">{v.keywords.map(k => <Chip key={k} label={k} />)}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* EXPÉRIENCE */}
      <section id="experience" className="scroll-mt-20 bg-slate-50">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <SectionTitle kicker="Parcours" title="Expérience professionnelle" />
          <div className="space-y-5">
            {experiences.map((e, i) => <ExperienceCard key={e.id ?? i} exp={e} index={i} />)}
          </div>
        </div>
      </section>

      {/* PROJETS */}
      <section id="projets" className="scroll-mt-20 mx-auto max-w-6xl px-6 py-20">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <SectionTitle kicker="Réalisations personnelles" title="Projets"
            intro="Des projets menés de A à Z en dehors du travail. Le code des projets publics est consultable sur GitHub." />
          <a href={github} target="_blank" rel="noopener noreferrer"
            className="mb-12 inline-flex shrink-0 items-center gap-2 self-start rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:border-slate-900 md:self-auto">
            <GithubIcon /> Tous mes projets sur GitHub <ArrowUpRight size={15} />
          </a>
        </div>
        {featured.length > 0 && (
          <div className="grid gap-5 lg:grid-cols-3">
            {featured.map((p, i) => <ProjectCard key={p.id ?? p.slug ?? i} project={p} index={i} featured />)}
          </div>
        )}
        {others.length > 0 && (
          <div className={`grid gap-5 sm:grid-cols-2 lg:grid-cols-4 ${featured.length ? 'mt-5' : ''}`}>
            {others.map((p, i) => <ProjectCard key={p.id ?? p.slug ?? i} project={p} index={i} featured={false} />)}
          </div>
        )}
      </section>

      {/* COMPÉTENCES */}
      <section id="competences" className="scroll-mt-20 bg-slate-50">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <SectionTitle kicker="Compétences" title="Savoir-faire et savoir-être" />
          <div className="grid gap-5 lg:grid-cols-2">
            {skillGroups.map((g, i) => (
              <motion.div key={g.title} {...fadeUp} transition={{ delay: (i % 2) * 0.06, duration: 0.45 }}
                className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 md:p-7">
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><g.icon size={22} /></span>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{g.title}</h3>
                    <p className="mt-1 text-[15px] leading-7 text-slate-600">{g.plain}</p>
                  </div>
                </div>
                <dl className="mt-5 space-y-3 border-t border-slate-100 pt-5">
                  {g.rows.map(r => (
                    <div key={r.label} className="grid gap-1.5 sm:grid-cols-[11rem_1fr] sm:gap-3">
                      <dt className="pt-1 text-sm font-semibold text-slate-700">{r.label}</dt>
                      <dd className="flex flex-wrap gap-1.5">{r.items.map(it => <Chip key={it} label={it} />)}</dd>
                    </div>
                  ))}
                </dl>
              </motion.div>
            ))}
          </div>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {softSkills.map(s => (
              <div key={s.title} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                <div className="mb-2 flex items-center gap-2 font-bold text-slate-900"><s.icon size={18} className="text-blue-700" />{s.title}</div>
                <p className="text-[15px] leading-7 text-slate-600">{s.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <span className="mr-2 flex items-center gap-2 font-bold text-slate-900"><Globe size={18} className="text-blue-700" /> Langues</span>
            {languages.map(l => <span key={l.name} className="text-[15px] text-slate-700"><strong className="font-semibold">{l.name}</strong> <span className="text-slate-500">({l.level.toLowerCase()})</span></span>)}
            <span className="mx-2 hidden h-5 w-px bg-slate-200 sm:block" />
            <span className="mr-2 font-bold text-slate-900">Centres d&apos;intérêt</span>
            <span className="text-[15px] text-slate-700">{interests.join(' · ')}</span>
          </div>
        </div>
      </section>

      {/* FORMATION */}
      <section id="formation" className="scroll-mt-20 mx-auto max-w-6xl px-6 py-20">
        <SectionTitle kicker="Formation" title="Diplômes et certifications" />
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="space-y-4">
            {education.map(e => (
              <div key={e.degree} className="flex gap-4 rounded-2xl border border-slate-200 p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><GraduationCap size={20} /></span>
                <div>
                  <div className="text-sm text-slate-500">{e.period}</div>
                  <div className="font-bold text-slate-900">{e.degree}</div>
                  <div className="text-[15px] text-slate-700">{e.school}</div>
                  <div className="mt-1 text-sm text-slate-500">{e.field}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="space-y-4">
            {certifications.map((c, i) => (
              <div key={c.id ?? i} className="flex gap-4 rounded-2xl border border-amber-200 bg-amber-50/50 p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700"><Award size={20} /></span>
                <div>
                  <div className="font-bold text-slate-900">{c.name}</div>
                  <div className="text-sm text-slate-600">{c.issuer}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="scroll-mt-20 bg-blue-700">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 py-20 lg:grid-cols-[1fr_1.3fr] [&>*]:min-w-0">
          <div className="text-white">
            <div className="mb-3 text-sm font-semibold text-blue-200">Contact</div>
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Échangeons sur votre besoin</h2>
            <p className="mt-4 text-lg leading-8 text-blue-100">{availability.long}</p>
            <div className="mt-8 space-y-3">
              <a href={`mailto:${email}`} className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3.5 text-[15px] font-medium transition hover:bg-white/20"><Mail size={18} /> {email}</a>
              {profile.linkedin && <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3.5 text-[15px] font-medium transition hover:bg-white/20"><LinkedinIcon size={18} /> {shortUrl(profile.linkedin)}</a>}
              <a href="/Anas_Oufkir_CV.pdf" download className="flex items-center gap-3 rounded-xl bg-white px-4 py-3.5 text-[15px] font-semibold text-blue-800 transition hover:bg-blue-50"><Download size={18} /> Télécharger mon CV (PDF)</a>
            </div>
          </div>
          <ContactForm email={email} />
        </div>
      </section>

      <footer className="border-t border-slate-200 px-6 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-slate-500 sm:flex-row">
          <span>© {new Date().getFullYear()} {name} · {title} · Paris</span>
          <div className="flex items-center gap-4">
            {profile.linkedin && <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="hover:text-blue-700"><LinkedinIcon size={18} /></a>}
            <a href={github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="hover:text-slate-900"><GithubIcon size={18} /></a>
            <a href={`mailto:${email}`} aria-label="Email" className="hover:text-slate-900"><Mail size={18} /></a>
          </div>
        </div>
      </footer>
    </main>
  );
}
