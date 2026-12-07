// Contenu par défaut du portfolio (source : CV et dépôts publics GitHub).
// Il est inséré automatiquement dans une base neuve (voir content.ts), puis
// reste modifiable depuis le panel admin. Il sert aussi de secours si la base
// est injoignable, pour que le site ne s'affiche jamais vide.

export interface Profile {
  name?: string; title?: string; description?: string; email?: string;
  linkedin?: string; github?: string; website?: string; location?: string; available?: boolean;
}
export interface Experience {
  id: number; period: string; type: string; title: string; company: string;
  location: string; badge: string; points: string[]; techs: string[];
}
export interface Project {
  id: number; title: string; category: string; description: string; stack: string[];
  slug?: string; long_description?: string; repo_url?: string; demo_url?: string; images?: string[];
}
export interface Skill { id: number; category: string; items: string[] }
export interface Certification { id: number; name: string; issuer: string }
export interface PageData {
  profile: Profile; experiences: Experience[]; projects: Project[];
  skills: Skill[]; certifications: Certification[];
}

export const GITHUB_URL = 'https://github.com/Anasoufkir';

export const defaultProfile: Profile = {
  name: 'Anas Oufkir',
  title: 'Ingénieur DevOps & Cloud AWS',
  description:
    "Ingénieur d'État en Informatique et Réseaux, certifié AWS Solutions Architect – Associate. " +
    "2+ ans de prestation pour plus de 16 clients français et internationaux : AWS haute disponibilité, " +
    'Infrastructure as Code, CI/CD GitLab, Kubernetes et observabilité. Concepteur d\'une couche AIOps (LLM + observabilité) pour réduire le MTTR.',
  email: 'anasoufkir94@gmail.com',
  linkedin: 'https://www.linkedin.com/in/anas-oufkir',
  github: GITHUB_URL,
  website: 'https://anasoufkir.com',
  location: 'Paris, Île-de-France',
  available: true,
};

const exp = (e: Omit<Experience, 'id'>, id: number): Experience => ({ id, ...e });

export const defaultExperiences: Experience[] = [
  exp({
    period: 'Sept. 2024 — Oct. 2026', type: 'CDI', title: 'Ingénieur DevOps & Cloud AWS', company: 'Kazacube',
    location: 'Paris', badge: '16+ clients',
    points: [
      'Conception et sécurisation d\'architectures AWS haute disponibilité (EC2, RDS, S3, IAM, VPC) et administration d\'une infrastructure Proxmox VE (48 cœurs, 128 Go).',
      'Pilotage des montées de version ERP OpenPROD (PostgreSQL 14, Ubuntu 22.04) : provisioning, capacity planning, bascule progressive et plan de retour arrière.',
      'Déploiement de Prometheus, Grafana, Loki et Alertmanager sur 5 serveurs de production clients : dashboards as code, exporters Python, alerting.',
      'Conception d\'une couche AIOps reliant des LLM aux métriques et logs pour accélérer le diagnostic d\'incidents et réduire le MTTR.',
      'Industrialisation des déploiements (Terraform, Ansible, Puppet) et optimisation des pipelines GitLab CI/CD avec SonarQube : +30 % de productivité.',
      'Sécurisation de GitLab self-managed et des serveurs : fail2ban, accès SSH nominatifs par clé, inventaire de surface d\'exposition, investigation forensique.',
      'Run et gestion d\'incidents de production, optimisation PostgreSQL et études de migration (Mattermost sur AWS EC2).',
    ],
    techs: ['AWS', 'Proxmox', 'Terraform', 'Ansible', 'GitLab CI/CD', 'Prometheus', 'Grafana', 'Loki', 'PostgreSQL', 'OpenPROD'],
  }, 1),
  exp({
    period: 'Mars 2024 — Août 2024', type: 'Stage', title: 'Stagiaire DevOps & ERP', company: 'Kazacube',
    location: 'Paris', badge: '',
    points: [
      'Migration de l\'ERP Odoo v8 vers v15 (module finance).',
      'Automatisation des sauvegardes en Bash et Python, mise en place du monitoring.',
    ],
    techs: ['Odoo', 'Python', 'Bash', 'PostgreSQL'],
  }, 2),
  exp({
    period: '2023 · 3 mois', type: 'Stage', title: 'Développeur Full Stack .NET', company: 'DXC Technology',
    location: 'Rabat', badge: '',
    points: [
      'Application C# / .NET MVC et API Java / Spring Boot.',
      'Conception UML et maquettes.',
    ],
    techs: ['C#', '.NET MVC', 'Java', 'Spring Boot'],
  }, 3),
  exp({
    period: '2022 · 3 mois', type: 'Stage', title: 'Support applicatif & Infrastructure SI', company: 'Elephant Vert',
    location: 'Meknès', badge: '',
    points: [
      'Administration Linux, déploiement Nginx, supervision réseau.',
      'Support ERP auprès des utilisateurs.',
    ],
    techs: ['Linux', 'Nginx', 'Réseau'],
  }, 4),
];

const repo = (name: string) => `${GITHUB_URL}/${name}`;

export const defaultProjects: Project[] = [
  {
    id: 1, slug: 'check-sec', title: 'check_sec', category: 'DevSecOps',
    description: "Audit de sécurité sans agent pour serveurs Linux de production : SSH en lecture seule, CVE priorisées par le risque réel (CISA KEV, EPSS, exposition), détection de compromission et cartographie du périmètre.",
    long_description:
      "check_sec répond, pour chaque serveur et avec des preuves datées, à trois questions : le serveur est-il exposé à une faille connue, les correctifs installés sont-ils réellement actifs, et a-t-il été modifié ou compromis ?\n\n" +
      "• Inventaire des paquets corrélé aux avis de la distribution (pas de faux positifs dus aux backports), priorisation KEV / EPSS / CVSS.\n" +
      "• Noyau en cours comparé aux noyaux installés, services utilisant encore une ancienne bibliothèque.\n" +
      "• Intégrité comparée aux empreintes de l'éditeur, écarts vs une référence validée, indicateurs rattachés à MITRE ATT&CK.\n" +
      "• Rapports HTML / JSON / SBOM, veille quotidienne des failles et laboratoire Docker de démonstration.",
    stack: ['Python', 'SSH', 'OSV', 'CISA KEV', 'EPSS', 'MITRE ATT&CK', 'Docker'],
    repo_url: repo('check_sec'), demo_url: '', images: [],
  },
  {
    id: 2, slug: 'logscope', title: 'LogScope', category: 'Observabilité · IA',
    description: "Analyseur de logs multi-formats avec interface web : filtres combinables, comparaison de deux fichiers, timeline, détection d'anomalies, live tail SSH et rapport généré par IA.",
    long_description:
      "Sur une infra Odoo/PostgreSQL, diagnostiquer un incident veut souvent dire se connecter en SSH sur plusieurs serveurs et corréler des timestamps à la main. LogScope regroupe ça dans une seule interface.\n\n" +
      "• Détection automatique du format, filtres par date, niveau, PID, base, regex.\n" +
      "• Vue comparative entre deux fichiers, timeline histogramme, détection de pics d'erreurs.\n" +
      "• Live tail local ou distant (SSH) via Server-Sent Events, règles d'alerte.\n" +
      "• Synthèse statistique ou par LLM, annotations persistantes, déploiement Docker.",
    stack: ['Node.js', 'Express', 'JavaScript', 'SSE', 'LLM', 'Docker'],
    repo_url: repo('smartlog'), demo_url: '', images: [],
  },
  {
    id: 3, slug: 'smarthire', title: 'SmartHire', category: 'IA · Recrutement',
    description: "Plateforme de recrutement intelligente : parsing de CV (PDF/DOCX), matching candidat/poste, workflow de statuts et tableau de bord RH.",
    long_description:
      "SmartHire aide les équipes RH à structurer leurs offres, importer et analyser des CV, comparer objectivement les profils et décider plus vite.\n\n" +
      "• Extraction structurée des CV : identité, expériences, compétences, certifications, formation.\n" +
      "• Score de matching (compétences, expérience, formation, certifications).\n" +
      "• Workflow pending / shortlisted / hired / rejected, analytics et gestion d'équipe.",
    stack: ['FastAPI', 'Next.js', 'TypeScript', 'PostgreSQL', 'Redis', 'Celery', 'JWT'],
    repo_url: repo('smarthire-platform'), demo_url: '', images: [],
  },
  {
    id: 4, slug: 'smartrh', title: 'SmartRH', category: 'Full Stack',
    description: "Gestion du recrutement : offres d'emploi, candidatures et authentification JWT stateless, toute la stack démarrée en une commande Docker Compose.",
    long_description:
      "• API REST Spring Boot 3.2 (Java 17) sécurisée par JWT.\n" +
      "• Front React 18, persistance MongoDB 7.\n" +
      "• CI GitHub Actions et Docker Compose pour un démarrage en une commande.",
    stack: ['Java 17', 'Spring Boot', 'React', 'MongoDB', 'JWT', 'Docker Compose'],
    repo_url: repo('smartrh'), demo_url: '', images: [],
  },
  {
    id: 5, slug: 'smartfit', title: 'SmartFit', category: 'Web & Mobile',
    description: "Plateforme fitness personnalisée avec authentification, suivi hebdomadaire, vidéos d'exercices et coach IA, packagée en application mobile iOS/Android.",
    long_description:
      "• Back-end Node.js / Express, base SQLite, authentification JWT.\n" +
      "• Recommandations générées par LLM.\n" +
      "• Application mobile iOS et Android via Capacitor, déploiement VPS derrière Nginx avec PM2.",
    stack: ['Node.js', 'Express', 'SQLite', 'JWT', 'Capacitor', 'LLM'],
    repo_url: repo('smartfit'), demo_url: '', images: [],
  },
  {
    id: 6, slug: 'portfolio', title: 'Ce portfolio', category: 'DevOps',
    description: "Site personnel avec panel d'administration : contenu en base PostgreSQL, sessions signées, déploiement Docker Compose derrière Nginx.",
    long_description:
      "• Next.js (App Router) et Tailwind CSS, contenu stocké dans PostgreSQL et éditable depuis l'admin.\n" +
      "• Session admin signée HMAC, photo et CV remplaçables sans redéploiement.\n" +
      "• Image Docker multi-étapes non root, Docker Compose avec healthchecks, reverse proxy Nginx.",
    stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Docker', 'Nginx'],
    repo_url: repo('Portfolio_perso'), demo_url: 'https://anasoufkir.com', images: [],
  },
  {
    id: 7, slug: 'linkedin-scraping', title: 'LinkedIn Scraping', category: 'Data',
    description: "Collecte et structuration de données publiques LinkedIn pour l'analyse.",
    long_description: '',
    stack: ['Python', 'Scraping'],
    repo_url: repo('LinkedIn_Scraping_Project'), demo_url: '', images: [],
  },
];

export const defaultSkills: Skill[] = [
  { id: 1, category: 'Cloud & virtualisation', items: ['AWS (EC2, VPC, IAM, RDS, S3)', 'Proxmox VE', 'Proxmox Backup Server', 'Azure'] },
  { id: 2, category: 'Conteneurs & IaC', items: ['Docker', 'Kubernetes', 'Terraform', 'Ansible', 'Puppet'] },
  { id: 3, category: 'CI/CD & DevSecOps', items: ['GitLab CI/CD', 'Jenkins', 'SonarQube', 'IAM moindre privilège', 'Hardening Linux', 'Nginx / TLS'] },
  { id: 4, category: 'Observabilité & SRE', items: ['Prometheus', 'Grafana', 'Loki', 'Alertmanager', 'SLI / SLO / SLA', 'Gestion d\'incidents'] },
  { id: 5, category: 'Données & ERP', items: ['PostgreSQL', 'MySQL', 'MongoDB', 'OpenPROD', 'Odoo', 'JasperReports'] },
  { id: 6, category: 'Développement & IA', items: ['Python', 'Bash', 'Node.js', 'React', 'Java', 'C#', 'API REST', 'AIOps / LLM'] },
];

export const defaultCertifications: Certification[] = [
  { id: 1, name: 'AWS Certified Solutions Architect – Associate', issuer: 'Amazon Web Services' },
  { id: 2, name: 'Microsoft Certified Professional (C#, HTML5/JS/CSS3)', issuer: 'Microsoft' },
  { id: 3, name: 'DevOps & Cloud', issuer: 'Coursera' },
];

export const defaultData: PageData = {
  profile: defaultProfile,
  experiences: defaultExperiences,
  projects: defaultProjects,
  skills: defaultSkills,
  certifications: defaultCertifications,
};

// Éléments fixes (non gérés par l'admin)
export const education = [
  { period: '2027 — 2028', degree: 'Executive Mastère Spécialisé® Data & IA', field: 'MLOps, IA générative, cloud computing — RNCP 7 « Ingénieur en IA » (candidature en cours)', school: 'Télécom Paris' },
  { period: '2019 — 2023', degree: "Diplôme d'ingénieur d'État", field: 'Informatique et Réseaux', school: "EMSI — École Marocaine des Sciences de l'Ingénieur" },
  { period: '2016 — 2018', degree: 'DUT Génie Informatique', field: 'Génie Informatique', school: 'EST Meknès' },
];

export const languages = [
  { name: 'Français', level: 'Courant' },
  { name: 'Anglais', level: 'Professionnel' },
  { name: 'Arabe', level: 'Natif' },
];

export const availability = {
  short: 'Recherche une alternance dès septembre 2027',
  long: "Je recherche une alternance de 14 mois en DevOps, Cloud ou MLOps à partir de septembre 2027, en parallèle de l'Executive Mastère Data & IA de Télécom Paris. Je reste ouvert à un échange pour toute opportunité.",
  facts: [
    'Alternance de 14 mois dès septembre 2027',
    'Rythme : 13 semaines de cours sur l\'année, le reste en entreprise',
    'Basé à Paris, autorisé à travailler en France',
    'Permis B',
  ],
};

// Présentation des projets pour un lecteur non technique (clé = slug) :
// à quoi sert le projet, en une phrase simple, et les compétences qu'il démontre.
// Un projet ajouté depuis l'admin sans entrée ici affiche sa description habituelle.
export const projectPitch: Record<string, { label: string; pitch: string; proves: string[]; featured?: boolean }> = {
  'check-sec': {
    label: 'Cybersécurité',
    featured: true,
    pitch: "Un outil qui vérifie automatiquement si les serveurs d'une entreprise sont exposés à des failles de sécurité connues ou ont été piratés, et qui indique quoi corriger en priorité.",
    proves: ['Cybersécurité', 'Automatisation', 'Python'],
  },
  logscope: {
    label: 'Supervision & IA',
    featured: true,
    pitch: "Une application web qui aide à trouver rapidement la cause d'une panne en analysant les journaux des serveurs, avec un résumé généré par intelligence artificielle.",
    proves: ['Supervision', 'IA appliquée', 'Développement web'],
  },
  portfolio: {
    label: 'Site web',
    featured: true,
    pitch: "Ce site : conçu, sécurisé et mis en ligne de bout en bout sur mon propre serveur, avec un espace d'administration pour le tenir à jour.",
    proves: ['Mise en production', 'Docker', 'Sécurité web'],
  },
  smarthire: {
    label: 'Recrutement & IA',
    pitch: "Une plateforme de recrutement qui lit les CV automatiquement et classe les candidats selon leur adéquation avec le poste.",
    proves: ['IA appliquée', 'Développement full stack', 'Bases de données'],
  },
  smartrh: {
    label: 'Recrutement & IA',
    pitch: "Une plateforme de recrutement avec présélection des candidats par IA : publication des offres, suivi des candidatures et accès sécurisé.",
    proves: ['Java / Spring Boot', 'Python', 'IA appliquée', 'Docker'],
  },
  smartfit: {
    label: 'Application web & mobile',
    pitch: "Une application de coaching sportif personnalisé, disponible sur le web et sur mobile.",
    proves: ['Applications web et mobile', 'Mise en ligne'],
  },
  'linkedin-scraping': {
    label: 'Données',
    pitch: "Un projet de collecte et d'organisation de données publiques pour les analyser.",
    proves: ['Données', 'Python'],
  },
};

// Parcours tel qu'il figure dans le CV (clé = intitulé du poste) : contexte,
// résultats clés et toutes les missions, formulées pour un lecteur non technique.
// Pour un poste absent d'ici, la page affiche les points saisis dans l'admin.
export const cvExperiences: Record<string, { context?: string; results?: string[]; tasks: string[]; techs?: string[] }> = {
  'Ingénieur DevOps & Cloud AWS': {
    context: "Intégrateur ERP et GitLab, partenaire d'Objectif PI (éditeur d'OpenPROD). Consultant en prestation pour plus de 16 clients français et internationaux.",
    techs: ['AWS (EC2, RDS, S3, IAM, VPC)', 'Proxmox VE', 'Ubuntu 22.04 LTS', 'Debian', 'PostgreSQL 14', 'OpenPROD', 'Terraform', 'Ansible', 'Puppet', 'GitLab CI/CD', 'SonarQube', 'Prometheus', 'Grafana', 'Loki', 'Alertmanager', 'Python', 'LLM / AIOps'],
    results: ['16+ clients français et internationaux', '+30 % de productivité CI/CD', '5 serveurs de production supervisés'],
    tasks: [
      "Concevoir et sécuriser des architectures AWS haute disponibilité (EC2, RDS, S3, IAM, VPC), pour des services qui restent en ligne même en cas de panne, et administrer une infrastructure Proxmox VE (48 cœurs, 128 Go) de machines virtuelles de production.",
      "Piloter les montées de version de l'ERP OpenPROD (PostgreSQL 14, Ubuntu 22.04) : préparation des serveurs, dimensionnement, bascule progressive et plan de retour arrière.",
      "Déployer la supervision (Prometheus, Grafana, Loki, Alertmanager) sur 5 serveurs de production clients : tableaux de bord, collecte de métriques en Python, alertes.",
      "Concevoir une couche AIOps qui relie l'IA (LLM) aux métriques et aux journaux pour diagnostiquer les incidents plus vite et réduire le temps de résolution (MTTR).",
      "Automatiser les déploiements (Terraform, Ansible, Puppet) et optimiser les pipelines GitLab CI/CD avec SonarQube : +30 % de productivité.",
      "Sécuriser GitLab et les serveurs : fail2ban, accès SSH nominatifs par clé, inventaire de la surface d'exposition, investigation forensique.",
      "Assurer l'exploitation et la gestion des incidents de production, optimiser PostgreSQL et mener des études de migration (Mattermost sur AWS EC2).",
    ],
  },
  'Stagiaire DevOps & ERP': {
    tasks: [
      "Migration de l'ERP Odoo de la version 8 à la version 15 (module finance).",
      'Automatisation des sauvegardes en Bash et Python.',
      'Mise en place de la supervision.',
    ],
    techs: ['Odoo v8 → v15', 'PostgreSQL', 'Linux', 'Bash', 'Python'],
  },
  'Développeur Full Stack .NET': {
    tasks: [
      "Développement d'une application C# / .NET MVC.",
      "Développement d'une API Java / Spring Boot.",
      'Modélisation UML et réalisation des maquettes.',
    ],
    techs: ['C#', '.NET MVC', 'Java', 'Spring Boot', 'UML'],
  },
  'Support applicatif & Infrastructure SI': {
    tasks: [
      'Administration de serveurs Linux.',
      'Déploiement du serveur web Nginx.',
      'Supervision du réseau.',
      "Support des utilisateurs de l'ERP.",
    ],
    techs: ['Linux', 'Nginx', 'Réseau', 'ERP'],
  },
};

// Projets cités dans le CV sans dépôt public : affichés s'ils ne sont pas déjà en base.
export const cvExtraProjects: Project[] = [
  {
    id: -1, title: 'Gestion des risques', category: 'Application web',
    description: "Application web de gestion des risques.",
    stack: ['React', 'Node.js'],
  },
];

export const cvProfile =
  "Ingénieur d'État en Informatique et Réseaux, certifié AWS Solutions Architect – Associate, candidat à l'Executive Mastère Spécialisé Data & IA de Télécom Paris, je recherche une alternance en MLOps, DevOps ou Cloud IA. " +
  "J'ai plus de 2 ans d'expérience en prestation pour plus de 16 clients français et internationaux, avec une expertise en AWS haute disponibilité, Infrastructure as Code, CI/CD GitLab, Kubernetes et observabilité. " +
  "Double compétence infrastructure et ERP (OpenPROD, Odoo), j'ai conçu une couche AIOps (LLM + observabilité) pour réduire le temps de résolution des incidents.";

export const interests = ['Football', "Tir à l'arc"];
