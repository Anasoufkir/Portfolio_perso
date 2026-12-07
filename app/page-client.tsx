'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import {
  Activity, ArrowRight, ArrowUpRight, Award, Boxes, CheckCircle, Cloud, Code2, Database, Download,
  GitCommitHorizontal, Globe, GraduationCap, HardDrive, Lock, Mail, MapPin, Menu, Rocket, Server,
  ShieldCheck, Terminal, TestTube2, Workflow, X,
} from 'lucide-react';
import {
  availability, education, GITHUB_URL, languages, projectOps,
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

function Tag({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded border border-slate-700/80 bg-slate-800/60 px-2 py-0.5 font-mono text-[11px] text-slate-300">
      {label}
    </span>
  );
}

function SectionTitle({ cmd, title, intro }: { cmd: string; title: string; intro?: string }) {
  return (
    <div className="mb-12 max-w-3xl">
      <div className="mb-3 font-mono text-sm text-emerald-400"><span className="text-slate-500">$</span> {cmd}</div>
      <h2 className="text-3xl font-bold tracking-tight text-white md:text-4xl">{title}</h2>
      {intro && <p className="mt-4 text-base leading-7 text-slate-400">{intro}</p>}
    </div>
  );
}

function WindowBar({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-2 border-b border-slate-800 bg-slate-900/80 px-4 py-2.5">
      <span className="h-3 w-3 rounded-full bg-red-500/80" />
      <span className="h-3 w-3 rounded-full bg-amber-400/80" />
      <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
      <span className="ml-3 font-mono text-xs text-slate-500">{title}</span>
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
const pipeline = [
  { icon: Code2, stage: 'code', tools: ['Git', 'GitLab', 'Python', 'Bash'] },
  { icon: Boxes, stage: 'build', tools: ['Docker', 'GitLab CI', 'Jenkins'] },
  { icon: TestTube2, stage: 'test', tools: ['SonarQube', 'Quality gates', 'SAST'] },
  { icon: Workflow, stage: 'provision', tools: ['Terraform', 'Ansible', 'Puppet'] },
  { icon: Rocket, stage: 'deploy', tools: ['Kubernetes', 'Compose', 'Rolling / canary'] },
  { icon: Cloud, stage: 'run', tools: ['AWS', 'Proxmox VE', 'Nginx', 'PostgreSQL'] },
  { icon: Activity, stage: 'observe', tools: ['Prometheus', 'Grafana', 'Loki', 'Alertmanager'] },
  { icon: ShieldCheck, stage: 'secure', tools: ['IAM', 'Hardening', 'fail2ban', 'CVE audit'] },
];

const metrics = [
  { value: '16+', label: 'clients en production', sub: 'Groupe ADF, SFEI, 1Life' },
  { value: '+30 %', label: 'productivité CI/CD', sub: 'GitLab CI + SonarQube' },
  { value: '5', label: 'serveurs prod monitorés', sub: 'Prometheus · Grafana · Loki' },
  { value: '48c / 128 Go', label: 'cluster Proxmox VE', sub: 'VMs de production' },
];

const nav = [
  ['#pipeline', 'Pipeline'],
  ['#projets', 'Projets'],
  ['#architecture', 'Architecture'],
  ['#experience', 'Expérience'],
  ['#formation', 'Certifications'],
  ['#contact', 'Contact'],
];

/* ---------- Header ---------- */
function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-slate-800 bg-slate-950/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <a href="#top" className="flex items-center gap-2 font-mono text-sm text-slate-200">
          <Terminal size={16} className="text-emerald-400" />
          <span>anas<span className="text-slate-500">@</span>oufkir<span className="text-slate-500">:~$</span></span>
          <span className="inline-block h-4 w-2 animate-pulse bg-emerald-400" />
        </a>
        <nav className="hidden items-center gap-6 font-mono text-[13px] text-slate-400 lg:flex">
          {nav.map(([h, l]) => <a key={h} href={h} className="transition hover:text-emerald-400">{l}</a>)}
        </nav>
        <div className="flex items-center gap-2">
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" aria-label="GitHub"
            className="hidden rounded-md p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white sm:inline-flex">
            <GithubIcon size={18} />
          </a>
          <a href="/Anas_Oufkir_CV.pdf" download
            className="inline-flex items-center gap-2 rounded-md bg-emerald-500 px-3.5 py-2 font-mono text-xs font-semibold text-slate-950 transition hover:bg-emerald-400">
            <Download size={14} /> cv.pdf
          </a>
          <button onClick={() => setOpen(o => !o)} aria-label="Menu" className="rounded-md p-2 text-slate-300 hover:bg-slate-800 lg:hidden">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-slate-800 px-6 py-3 font-mono lg:hidden">
          {nav.map(([h, l]) => (
            <a key={h} href={h} onClick={() => setOpen(false)} className="block py-2 text-sm text-slate-300 hover:text-emerald-400">{l}</a>
          ))}
        </nav>
      )}
    </header>
  );
}

/* ---------- Terminal du hero ---------- */
function HeroTerminal({ name, title, location, certs }: { name: string; title: string; location?: string; certs: string[] }) {
  const lines: { cmd: string; out: React.ReactNode }[] = [
    { cmd: 'whoami', out: <span className="text-white">{name} <span className="text-slate-500">—</span> <span className="text-cyan-300">{title}</span></span> },
    { cmd: 'cat stack.yaml', out: (
      <div className="text-slate-300">
        <div><span className="text-violet-300">cloud</span>: [AWS, Proxmox VE, Azure]</div>
        <div><span className="text-violet-300">iac</span>: [Terraform, Ansible, Puppet]</div>
        <div><span className="text-violet-300">ci_cd</span>: [GitLab CI, Jenkins, SonarQube]</div>
        <div><span className="text-violet-300">containers</span>: [Docker, Kubernetes]</div>
        <div><span className="text-violet-300">observability</span>: [Prometheus, Grafana, Loki]</div>
      </div>
    ) },
    { cmd: 'kubectl get certifications', out: (
      <div className="text-slate-300">
        <div className="flex justify-between gap-4 text-slate-500"><span>NAME</span><span>STATUS</span></div>
        {certs.slice(0, 2).map(c => (
          <div key={c} className="flex justify-between gap-4"><span className="truncate">{c}</span><span className="shrink-0 text-emerald-400">Valid</span></div>
        ))}
      </div>
    ) },
    { cmd: 'uptime', out: <span className="text-slate-300">2+ ans en production · {location || 'Paris'} · <span className="text-emerald-400">ouvert aux opportunités</span></span> },
  ];
  const [shown, setShown] = useState(1);
  useEffect(() => {
    if (shown >= lines.length) return;
    const t = setTimeout(() => setShown(s => s + 1), 650);
    return () => clearTimeout(t);
  }, [shown, lines.length]);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/90 shadow-2xl shadow-emerald-950/30">
      <WindowBar title="anas@oufkir: ~" />
      <div className="space-y-3 break-words p-4 font-mono text-[12px] leading-6 sm:p-5 sm:text-[13px]">
        {lines.slice(0, shown).map(l => (
          <motion.div key={l.cmd} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
            <div><span className="text-emerald-400">➜</span> <span className="text-cyan-400">~</span> <span className="text-slate-100">{l.cmd}</span></div>
            <div className="pl-4">{l.out}</div>
          </motion.div>
        ))}
        <div><span className="text-emerald-400">➜</span> <span className="text-cyan-400">~</span> <span className="inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-slate-300" /></div>
      </div>
    </div>
  );
}

/* ---------- Projet ---------- */
function ProjectCard({ project, index, featured }: { project: Project; index: number; featured: boolean }) {
  const ops = project.slug ? projectOps[project.slug] : undefined;
  return (
    <motion.article {...fadeUp} transition={{ delay: (index % 3) * 0.06, duration: 0.45 }}
      className="group flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60 transition hover:border-emerald-500/50 hover:bg-slate-900">
      <div className="flex items-center justify-between gap-3 border-b border-slate-800 px-5 py-3 font-mono text-xs">
        <span className="text-emerald-400">{ops?.domain || project.category}</span>
        {project.repo_url && (
          <a href={project.repo_url} target="_blank" rel="noopener noreferrer" className="inline-flex min-w-0 items-center gap-1.5 text-slate-500 transition hover:text-white">
            <GithubIcon size={14} className="shrink-0" /> <span className="truncate">{shortUrl(project.repo_url).replace('github.com/', '')}</span>
          </a>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className={`font-bold text-white ${featured ? 'text-xl' : 'text-lg'}`}>{project.title}</h3>
        <p className="mt-2 text-sm leading-6 text-slate-400">{project.description}</p>
        {featured && ops && ops.ops.length > 0 && (
          <ul className="mt-4 space-y-1.5 font-mono text-xs text-slate-300">
            {ops.ops.map(o => <li key={o} className="flex gap-2"><span className="text-emerald-400">✓</span>{o}</li>)}
          </ul>
        )}
        <div className="mt-5 flex flex-1 flex-wrap content-end gap-1.5">{(project.stack || []).map(s => <Tag key={s} label={s} />)}</div>
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-800 pt-4">
          {project.repo_url && (
            <a href={project.repo_url} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 transition hover:bg-emerald-300">
              <GithubIcon size={14} /> Code source
            </a>
          )}
          {isRealDemoUrl(project.demo_url) && (
            <a href={project.demo_url!} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-slate-500">
              <Globe size={13} /> En ligne
            </a>
          )}
          {project.slug && (
            <Link href={`/projets/${project.slug}`} className="ml-auto inline-flex items-center gap-1 font-mono text-xs text-slate-500 transition hover:text-emerald-400">
              détails <ArrowRight size={12} />
            </Link>
          )}
        </div>
      </div>
    </motion.article>
  );
}

/* ---------- Architecture du portfolio ---------- */
const accents = {
  emerald: ['text-emerald-400', 'border-emerald-500/40'],
  cyan: ['text-cyan-400', 'border-cyan-500/40'],
  violet: ['text-violet-400', 'border-violet-500/40'],
  amber: ['text-amber-400', 'border-amber-500/40'],
} as const;

function ArchNode({ icon: Icon, title, lines, accent = 'emerald' }: { icon: typeof Server; title: string; lines: string[]; accent?: keyof typeof accents }) {
  const [text, border] = accents[accent];
  return (
    <div className={`rounded-lg border bg-slate-950/80 p-4 ${border}`}>
      <div className={`mb-2 flex items-center gap-2 font-mono text-sm font-semibold ${text}`}><Icon size={16} />{title}</div>
      <ul className="space-y-0.5 font-mono text-[11px] leading-5 text-slate-400">{lines.map(l => <li key={l}>{l}</li>)}</ul>
    </div>
  );
}

function Arrow({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-1 font-mono text-[10px] text-slate-500">
      <span className="h-4 w-px bg-gradient-to-b from-slate-600 to-emerald-500" />
      <span className="my-1">{label}</span>
      <span className="text-emerald-500">▼</span>
    </div>
  );
}

function Architecture() {
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.15fr_1fr] [&>*]:min-w-0">
      <motion.div {...fadeUp} transition={{ duration: 0.5 }} className="rounded-xl border border-slate-800 bg-slate-900/40 p-6">
        <div className="mx-auto max-w-md">
          <ArchNode icon={Globe} title="Visiteur" lines={['https://anasoufkir.com']} accent="cyan" />
          <Arrow label="HTTPS :443" />
          <ArchNode icon={Lock} title="Nginx · reverse proxy" lines={['TLS Let\'s Encrypt, en-têtes de sécurité', 'proxy_pass → 127.0.0.1:3001']} accent="amber" />
          <Arrow label="HTTP :3001 (localhost)" />
          <div className="rounded-lg border border-dashed border-slate-700 p-3">
            <div className="mb-3 font-mono text-[11px] text-slate-500">docker compose · VPS Ubuntu 24.04</div>
            <div className="grid gap-3 sm:grid-cols-2">
              <ArchNode icon={Boxes} title="portfolio-app" lines={['Next.js standalone', 'user nextjs (non root)', 'healthcheck HTTP']} />
              <ArchNode icon={Database} title="portfolio-db" lines={['PostgreSQL 16 alpine', 'healthcheck pg_isready', 'schéma init auto']} accent="violet" />
            </div>
            <div className="mt-3 flex flex-wrap gap-2 font-mono text-[11px] text-slate-400">
              {['pgdata', 'uploads', 'media'].map(v => (
                <span key={v} className="inline-flex items-center gap-1.5 rounded border border-slate-700 px-2 py-1"><HardDrive size={11} /> volume:{v}</span>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div {...fadeUp} transition={{ delay: 0.1, duration: 0.5 }} className="flex flex-col gap-5">
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
          <WindowBar title="deploy.sh" />
          <pre className="overflow-x-auto p-5 font-mono text-[12px] leading-6 text-slate-300">
            <span className="text-slate-500"># mise à jour en production</span>{'\n'}
            <span className="text-emerald-400">$</span> git pull{'\n'}
            <span className="text-emerald-400">$</span> docker compose up -d --build{'\n'}
            <span className="text-slate-500"> ✔ portfolio-db   Healthy</span>{'\n'}
            <span className="text-slate-500"> ✔ portfolio-app  Started</span>{'\n'}
            <span className="text-emerald-400">$</span> docker compose ps{'\n'}
            <span className="text-slate-400">portfolio-app   Up (healthy)   127.0.0.1:3001-&gt;3000</span>{'\n'}
            <span className="text-slate-400">portfolio-db    Up (healthy)   5432/tcp</span>
          </pre>
        </div>
        <ul className="space-y-3 text-sm text-slate-400">
          {[
            ['Image multi-étapes', 'dépendances, build et runtime séparés : image finale légère, sans outils de build.'],
            ['Moindre privilège', 'conteneur non root, port publié uniquement en local derrière Nginx, session admin signée HMAC.'],
            ['Données persistantes', 'base, captures et CV dans des volumes : un rebuild ne perd rien.'],
            ['Zéro configuration manuelle', 'schéma et contenu initial créés au premier démarrage.'],
          ].map(([t, d]) => (
            <li key={t} className="flex gap-3"><CheckCircle size={16} className="mt-0.5 shrink-0 text-emerald-400" /><span><span className="font-semibold text-slate-200">{t}</span> : {d}</span></li>
          ))}
        </ul>
        <a href={`${GITHUB_URL}/Portfolio_perso`} target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-2 self-start rounded-md border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-emerald-500 hover:text-emerald-300">
          <GithubIcon /> Voir le Dockerfile et le compose <ArrowUpRight size={14} />
        </a>
      </motion.div>
    </div>
  );
}

/* ---------- Expérience (style git log) ---------- */
function ExperienceItem({ exp, index }: { exp: Experience; index: number }) {
  return (
    <motion.div {...fadeUp} transition={{ delay: index * 0.05, duration: 0.45 }} className="relative pl-9">
      <span className="absolute left-0 top-0.5 flex h-[22px] w-[22px] items-center justify-center rounded-full border border-emerald-500/60 bg-[#070b12] text-emerald-400">
        <GitCommitHorizontal size={14} />
      </span>
      <div className="font-mono text-xs text-amber-300/90">{exp.period}{exp.type ? <span className="text-slate-500"> · {exp.type}</span> : null}</div>
      <h3 className="mt-1 text-lg font-bold text-white">{exp.title} <span className="font-normal text-slate-400">@ {exp.company}</span></h3>
      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        {exp.location && <span className="inline-flex items-center gap-1"><MapPin size={11} />{exp.location}</span>}
        {exp.badge && <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[11px] text-emerald-300">{exp.badge}</span>}
      </div>
      {exp.points?.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {exp.points.map((p, i) => (
            <li key={i} className="flex gap-2.5 text-sm leading-6 text-slate-400"><span className="font-mono text-emerald-500">+</span>{p}</li>
          ))}
        </ul>
      )}
      {exp.techs?.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{exp.techs.map(t => <Tag key={t} label={t} />)}</div>}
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
  const cls = 'w-full rounded-md border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-sm text-slate-100 placeholder:text-slate-600 outline-none transition focus:border-emerald-500';
  if (status === 'success') return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-12 text-center">
      <CheckCircle size={40} className="mb-4 text-emerald-400" />
      <p className="font-mono text-emerald-300">200 OK · message envoyé</p>
      <button onClick={() => setStatus('idle')} className="mt-6 rounded-md border border-slate-700 px-4 py-2 text-sm text-slate-300">Nouveau message</button>
    </div>
  );
  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60">
      <WindowBar title="POST /contact" />
      <div className="p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block"><span className="mb-1.5 block font-mono text-xs text-slate-500">name *</span><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={cls} placeholder="Votre nom" /></label>
          <label className="block"><span className="mb-1.5 block font-mono text-xs text-slate-500">email *</span><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className={cls} placeholder="vous@entreprise.com" /></label>
        </div>
        <label className="mt-4 block"><span className="mb-1.5 block font-mono text-xs text-slate-500">subject</span><input value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} className={cls} placeholder="Alternance, mission, architecture…" /></label>
        <label className="mt-4 block"><span className="mb-1.5 block font-mono text-xs text-slate-500">message *</span><textarea rows={5} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} className={cls} placeholder="Décrivez votre besoin…" /></label>
        {status === 'error' && <p className="mt-3 font-mono text-sm text-red-400">Erreur d&apos;envoi. Écrivez à {email}.</p>}
        <button onClick={send} disabled={status === 'loading'}
          className="mt-5 inline-flex items-center gap-2 rounded-md bg-emerald-500 px-5 py-2.5 font-mono text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50">
          {status === 'loading' ? 'envoi…' : <>./send <ArrowRight size={15} /></>}
        </button>
      </div>
    </div>
  );
}

/* ---------- Page ---------- */
export default function PageClient({ data }: { data: PageData }) {
  const { profile, experiences, projects, skills, certifications } = data;
  const name = profile.name || 'Anas Oufkir';
  const title = profile.title || 'Ingénieur DevOps & Cloud AWS';
  const github = profile.github || GITHUB_URL;
  const email = profile.email || 'anasoufkir94@gmail.com';

  const isFeatured = (p: Project) => !!(p.slug && projectOps[p.slug]?.featured);
  const featured = projects.filter(isFeatured);
  const others = projects.filter(p => !isFeatured(p));

  return (
    <main id="top" className="min-h-screen overflow-x-hidden bg-[#070b12] text-slate-200 selection:bg-emerald-500/30">
      <Header />

      {/* HERO */}
      <section className="relative overflow-hidden pt-28 md:pt-32">
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:linear-gradient(#94a3b8_1px,transparent_1px),linear-gradient(90deg,#94a3b8_1px,transparent_1px)] [background-size:40px_40px]" />
        <div aria-hidden className="pointer-events-none absolute -top-40 right-0 h-[500px] w-[700px] rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 pb-16 lg:grid-cols-[1fr_1.05fr] lg:items-center [&>*]:min-w-0">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" /> status: {availability.short.toLowerCase()}
            </div>
            <div className="flex items-center gap-4">
              <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-700">
                <Image unoptimized priority src="/photo.jpg" alt={name} fill className="object-cover object-top" />
              </span>
              <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">{name}</h1>
            </div>
            <p className="mt-4 font-mono text-lg text-emerald-400 md:text-xl">{title}</p>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-400">
              J&apos;automatise, je sécurise et je supervise des infrastructures cloud de production : AWS haute disponibilité, Infrastructure as Code, pipelines GitLab CI/CD, Kubernetes et monitoring Prometheus / Grafana / Loki.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#projets" className="inline-flex items-center gap-2 rounded-md bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400">
                Voir les projets <ArrowRight size={16} />
              </a>
              <a href={github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-md border border-slate-700 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:border-slate-500">
                <GithubIcon /> GitHub
              </a>
              {profile.linkedin && (
                <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-md border border-slate-700 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:border-slate-500">
                  <LinkedinIcon /> LinkedIn
                </a>
              )}
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.6 }}>
            <HeroTerminal name={name} title={title} location={profile.location} certs={certifications.map(c => c.name)} />
          </motion.div>
        </div>

        <div className="relative mx-auto grid max-w-6xl grid-cols-2 gap-3 px-6 pb-20 md:grid-cols-4">
          {metrics.map(m => (
            <div key={m.label} className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
              <div className="font-mono text-2xl font-bold text-white">{m.value}</div>
              <div className="mt-1 text-sm text-slate-300">{m.label}</div>
              <div className="mt-0.5 font-mono text-[11px] text-slate-500">{m.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* PIPELINE */}
      <section id="pipeline" className="scroll-mt-20 border-y border-slate-800/80 bg-slate-950/60">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <SectionTitle cmd="gitlab-ci --show-pipeline" title="Mon pipeline DevOps"
            intro="De la ligne de code à l'alerte en production : les outils que j'utilise à chaque étape." />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {pipeline.map((s, i) => (
              <motion.div key={s.stage} {...fadeUp} transition={{ delay: (i % 4) * 0.06, duration: 0.4 }}
                className="relative rounded-xl border border-slate-800 bg-slate-900/60 p-5">
                <div className="mb-3 flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400"><s.icon size={18} /></span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-emerald-400"><CheckCircle size={12} /> passed</span>
                </div>
                <div className="font-mono text-sm font-semibold text-white"><span className="text-slate-500">{String(i + 1).padStart(2, '0')}</span> {s.stage}</div>
                <div className="mt-3 flex flex-wrap gap-1.5">{s.tools.map(t => <Tag key={t} label={t} />)}</div>
              </motion.div>
            ))}
          </div>
          {skills.length > 0 && (
            <div className="mt-10 overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
              <WindowBar title="skills.yaml" />
              <div className="grid gap-x-8 gap-y-4 p-6 font-mono text-[13px] md:grid-cols-2">
                {skills.map((b, i) => (
                  <div key={b.id ?? i}>
                    <span className="text-violet-300">{b.category.toLowerCase()}</span><span className="text-slate-500">:</span>
                    <div className="pl-4 text-slate-400">[{(b.items || []).join(', ')}]</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* PROJETS */}
      <section id="projets" className="scroll-mt-20 mx-auto max-w-6xl px-6 py-24">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionTitle cmd="ls ~/projets --sort=infra" title="Projets"
            intro="Sécurité des serveurs, observabilité, plateformes conteneurisées : chaque projet renvoie vers son code sur GitHub." />
          <a href={github} target="_blank" rel="noopener noreferrer"
            className="mb-12 inline-flex shrink-0 items-center gap-2 self-start rounded-md border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-emerald-500 hover:text-emerald-300 md:self-auto">
            <GithubIcon /> Tous mes dépôts <ArrowUpRight size={14} />
          </a>
        </div>
        {featured.length > 0 && (
          <div className="grid gap-5 lg:grid-cols-3">
            {featured.map((p, i) => <ProjectCard key={p.id ?? p.slug ?? i} project={p} index={i} featured />)}
          </div>
        )}
        {others.length > 0 && (
          <>
            {featured.length > 0 && <div className="mb-4 mt-12 font-mono text-sm text-slate-500"># autres projets</div>}
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {others.map((p, i) => <ProjectCard key={p.id ?? p.slug ?? i} project={p} index={i} featured={false} />)}
            </div>
          </>
        )}
      </section>

      {/* ARCHITECTURE */}
      <section id="architecture" className="scroll-mt-20 border-y border-slate-800/80 bg-slate-950/60">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <SectionTitle cmd="docker compose ps" title="Ce site, côté infra"
            intro="Ce portfolio est lui-même un projet DevOps : conteneurisé, derrière un reverse proxy, déployé en une commande sur mon VPS." />
          <Architecture />
        </div>
      </section>

      {/* EXPÉRIENCE */}
      <section id="experience" className="scroll-mt-20 mx-auto max-w-6xl px-6 py-24">
        <SectionTitle cmd="git log --career" title="Expérience" />
        <div className="relative space-y-10 before:absolute before:bottom-0 before:left-[10px] before:top-2 before:w-px before:bg-slate-800">
          {experiences.map((e, i) => <ExperienceItem key={e.id ?? i} exp={e} index={i} />)}
        </div>
      </section>

      {/* CERTIFICATIONS & FORMATION */}
      <section id="formation" className="scroll-mt-20 border-y border-slate-800/80 bg-slate-950/60">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <SectionTitle cmd="cat /etc/certifications" title="Certifications & formation" />
          <div className="grid gap-10 lg:grid-cols-2">
            <div className="space-y-3">
              <div className="mb-2 flex items-center gap-2 font-mono text-sm text-slate-400"><Award size={16} className="text-amber-400" /> certifications</div>
              {certifications.map((c, i) => (
                <div key={c.id ?? i} className="flex items-center gap-4 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
                  <Award size={22} className="shrink-0 text-amber-400" />
                  <div>
                    <div className="font-semibold text-white">{c.name}</div>
                    <div className="font-mono text-xs text-slate-500">{c.issuer}</div>
                  </div>
                </div>
              ))}
              <div className="!mt-8 mb-2 flex items-center gap-2 font-mono text-sm text-slate-400"><Globe size={16} className="text-cyan-400" /> langues</div>
              <div className="flex flex-wrap gap-2">
                {languages.map(l => (
                  <span key={l.name} className="rounded-md border border-slate-800 bg-slate-900/60 px-3 py-1.5 font-mono text-xs">
                    <span className="text-slate-200">{l.name}</span> <span className="text-slate-500">· {l.level}</span>
                  </span>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              <div className="mb-2 flex items-center gap-2 font-mono text-sm text-slate-400"><GraduationCap size={16} className="text-emerald-400" /> diplômes</div>
              {education.map(e => (
                <div key={e.degree} className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                  <div className="font-mono text-xs text-slate-500">{e.period}</div>
                  <div className="mt-1 font-semibold text-white">{e.degree}</div>
                  <div className="text-sm text-slate-400">{e.school}</div>
                  <div className="mt-1 text-xs text-slate-500">{e.field}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="scroll-mt-20 mx-auto max-w-6xl px-6 py-24">
        <SectionTitle cmd="ssh anas@oufkir" title="Travaillons ensemble" intro={availability.long} />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.5fr] [&>*]:min-w-0">
          <div className="space-y-3">
            {[
              { href: `mailto:${email}`, icon: <Mail size={16} />, label: email, ext: false },
              { href: github, icon: <GithubIcon />, label: shortUrl(github), ext: true },
              ...(profile.linkedin ? [{ href: profile.linkedin, icon: <LinkedinIcon />, label: shortUrl(profile.linkedin), ext: true }] : []),
              ...(profile.website ? [{ href: profile.website, icon: <Globe size={16} />, label: shortUrl(profile.website), ext: true }] : []),
            ].map(l => (
              <a key={l.href} href={l.href} {...(l.ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-900/60 px-4 py-3 font-mono text-sm text-slate-300 transition hover:border-emerald-500/60 hover:text-emerald-300">
                <span className="text-slate-500">{l.icon}</span>{l.label}
              </a>
            ))}
            <div className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-900/60 px-4 py-3 font-mono text-sm text-slate-400">
              <MapPin size={16} className="text-slate-500" /> {profile.location || 'Paris'} · autorisé à travailler en France
            </div>
          </div>
          <ContactForm email={email} />
        </div>
      </section>

      <footer className="border-t border-slate-800 px-6 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 font-mono text-xs text-slate-500 sm:flex-row">
          <span>© {new Date().getFullYear()} {name} · déployé avec Docker Compose derrière Nginx</span>
          <div className="flex items-center gap-4">
            <a href={github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="hover:text-white"><GithubIcon size={18} /></a>
            {profile.linkedin && <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="hover:text-white"><LinkedinIcon size={18} /></a>}
            <a href={`mailto:${email}`} aria-label="Email" className="hover:text-white"><Mail size={18} /></a>
          </div>
        </div>
      </footer>
    </main>
  );
}
