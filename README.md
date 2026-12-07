# Portfolio — Anas Oufkir

Ingénieur DevOps & Cloud AWS | Consultant ERP | Architecte infrastructure

Site personnel développé from scratch avec Next.js, TypeScript et PostgreSQL. Toutes les données sont dynamiques et modifiables via un panel d'administration que j'ai conçu et développé moi-même.

---

## Ce que j'ai construit

Un portfolio full-stack avec deux parties distinctes :

**Le site public** — une interface moderne qui présente mon parcours, mes compétences et mes projets. Les données sont lues depuis PostgreSQL à chaque visite, ce qui permet une mise à jour instantanée sans redéploiement.

**Le panel d'administration** — une interface sécurisée accessible uniquement avec mes credentials, qui me permet de modifier toutes les informations affichées sur le site en temps réel : profil, expériences, projets, compétences, certifications. Chaque sauvegarde utilise des transactions PostgreSQL pour garantir l'intégrité des données.

---

## Stack technique

**Frontend**
- Next.js 16 avec App Router et TypeScript
- Tailwind CSS v4 pour le styling
- Framer Motion pour les animations
- Architecture Server Components + Client Components

**Backend & Base de données**
- API Routes Next.js pour les endpoints admin
- PostgreSQL 16 comme base de données principale
- Authentification par cookie httpOnly sécurisé
- Transactions SQL pour éviter tout état incohérent

**Infrastructure**
- Ubuntu 24.04 LTS sur VPS
- Nginx comme reverse proxy avec SSL/TLS
- Let's Encrypt pour les certificats SSL
- Systemd pour la gestion du service Node.js
- Fail2ban pour la protection contre les attaques
- UFW comme firewall

---

## Architecture

```
Internet (HTTPS)
      |
   Nginx
   - Reverse proxy
   - SSL termination
   - Rate limiting
   - Security headers (HSTS, CSP, X-Frame-Options...)
      |
   Next.js (port interne)
   - /              → Portfolio public (Server Component)
   - /admin         → Login admin
   - /admin/dashboard → Panel d'administration
   - /api/admin/*   → API sécurisée
      |
   PostgreSQL
   - portfolio_profile
   - experiences
   - projects
   - skills
   - certifications
   - admin_users
```

---

## Base de données

Six tables conçues pour couvrir l'ensemble du contenu du portfolio :

```sql
portfolio_profile  -- Profil principal (nom, titre, bio, contact, disponibilité)
experiences        -- Expériences professionnelles avec points clés et technologies
projects           -- Projets : carte (titre, catégorie, description, stack) + démo
                    --   (slug, description longue, repo_url, demo_url, images[])
skills             -- Compétences regroupées par catégorie
certifications     -- Certifications professionnelles
admin_users        -- Utilisateurs admin avec mot de passe hashé (bcrypt)
```

Les colonnes de démo (`slug`, `long_description`, `repo_url`, `demo_url`, `images`) sont ajoutées via `migrations/002_add_project_demo_fields.sql` — voir [Installation locale](#installation-locale).

### Contenu par défaut sur une base neuve

Au premier affichage, l'application crée les tables manquantes et remplit les sections vides avec le contenu de `app/_lib/default-content.ts` (profil, expériences, projets GitHub, compétences, certifications). Ce remplissage n'a lieu qu'une fois (marqueur `default_content_seeded` dans la table `portfolio_meta`) : tout ce qui est modifié ou supprimé ensuite depuis l'admin est conservé. Si la base est injoignable, le site affiche ce même contenu par défaut au lieu d'une page vide.

---

## Démos de projets

Chaque projet affiché sur `/` peut avoir une fiche de démo :

- **Carte projet** — description, stack, bouton « Code source » vers le dépôt GitHub, lien démo live si disponible et lien « Détails ».
- **Page dédiée** — `/projets/[slug]` présente le projet en détail : description longue, captures d'écran, stack complète, liens repo/démo. Le `slug` est généré automatiquement depuis le titre (éditable dans l'admin).
- **Captures d'écran** — uploadées depuis le panel admin, stockées sur le VPS dans `public/uploads/projects/` (non versionné) et servies statiquement par Next.js.

---

## Photo de profil et CV

La photo et le CV par défaut sont versionnés dans `assets/`. Ils sont remplaçables depuis l'onglet **Photo & CV** du panel admin (photo JPEG 5 Mo max, CV PDF 10 Mo max) : le nouveau fichier est enregistré dans `data/media/` (volume `media` avec Docker) et servi immédiatement sur `/photo.jpg` et `/Anas_Oufkir_CV.pdf`, sans redémarrage. Il reste en place après un rebuild ou un `git pull`.

> Sans Docker, supprimer d'éventuels anciens `public/photo.jpg` et `public/Anas_Oufkir_CV.pdf` : un fichier dans `public/` est prioritaire et masquerait la version de l'admin.

---

## Sécurité

Plusieurs couches de sécurité ont été mises en place :

- **Authentification** — session signée HMAC-SHA256 (`SESSION_SECRET`) dans un cookie `httpOnly`, `secure`, `sameSite=lax`, expiration 7 jours ; un cookie forgé ou expiré est refusé. Sans `ADMIN_PASSWORD` configuré, la connexion est désactivée
- **Protection des routes** — `proxy.ts` sur `/admin/dashboard` et chaque route `/api/admin/*` vérifient la signature de la session
- **Mots de passe** — hashés avec bcryptjs, cost factor 12
- **Nginx** — headers de sécurité complets, rate limiting, server_tokens off
- **Fail2ban** — bannissement automatique après tentatives répétées
- **Firewall** — UFW avec uniquement les ports 22, 80, 443 ouverts
- **PostgreSQL** — utilisateur dédié avec permissions minimales

---

## Fonctionnement du panel admin

```
1. Connexion sur /admin avec credentials
2. Cookie de session créé (httpOnly, 7 jours)
3. Redirection vers /admin/dashboard
4. Chargement des données depuis PostgreSQL via GET /api/admin/data
5. Modification des informations dans l'interface
6. Clic "Sauvegarder" → POST /api/admin/data
7. Transaction PostgreSQL : UPDATE profil + DELETE/INSERT autres tables
8. Portfolio public mis à jour immédiatement au prochain chargement
```

---

## Installation locale

```bash
# Cloner le projet
git clone https://github.com/anasoufkir/portfolio.git
cd portfolio

# Installer les dépendances
npm install

# Configurer les variables d'environnement
cp .env.example .env.local
# Éditer .env.local avec vos valeurs

# Initialiser la base de données
psql -d votre_base -f reset-db.sql

# Ajouter les champs de démo aux projets (idempotent)
psql -d votre_base -f migrations/002_add_project_demo_fields.sql

# Lancer en développement
npm run dev
```

---

## Variables d'environnement

```env
# Admin
ADMIN_USERNAME=
ADMIN_PASSWORD=
SESSION_SECRET=   # openssl rand -hex 32

# Base de données
DATABASE_URL=postgresql://user:password@localhost:5432/database

# Node
NODE_ENV=production
PORT=3001
```

---

## Structure du projet

```
portfolio/
├── app/
│   ├── page.tsx                     # Server Component — lecture PostgreSQL
│   ├── page-client.tsx              # Client Component — UI portfolio
│   ├── layout.tsx                   # Layout + métadonnées SEO
│   ├── globals.css                  # Tailwind v4
│   ├── projets/
│   │   └── [slug]/
│   │       └── page.tsx             # Page démo dédiée par projet
│   ├── admin/
│   │   ├── page.tsx                 # Page login
│   │   └── dashboard/
│   │       └── page.tsx             # Panel d'administration
│   └── api/
│       └── admin/
│           ├── login/route.ts       # Authentification
│           ├── logout/route.ts      # Déconnexion
│           ├── data/route.ts        # CRUD données portfolio
│           └── upload/route.ts      # Upload des captures d'écran projet
├── public/
│   └── uploads/projects/            # Captures d'écran uploadées (non versionné)
├── assets/
│   ├── photo.jpg                    # Photo de profil par défaut
│   └── Anas_Oufkir_CV.pdf           # CV par défaut
├── migrations/
│   └── 002_add_project_demo_fields.sql  # Champs démo de la table projects
├── proxy.ts                         # Middleware protection routes admin
├── .env.example                     # Template variables d'environnement
├── .env.local                       # Variables locales (ignoré par git)
├── reset-db.sql                     # Script initialisation base de données
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## Déploiement avec Docker

Le projet peut tourner entièrement dans Docker : un conteneur pour Next.js (image multi-étapes, sortie `standalone`, utilisateur non root) et un conteneur PostgreSQL 16. Les deux redémarrent automatiquement (`restart: unless-stopped`), y compris après un reboot du serveur.

### Prérequis

- Docker Engine et le plugin Docker Compose sur le serveur (`docker compose version` doit répondre).

### Lancer le service

```bash
git clone https://github.com/Anasoufkir/Portfolio_perso.git portfolio
cd portfolio

# Variables d'environnement
cp .env.example .env
nano .env   # ADMIN_PASSWORD, POSTGRES_PASSWORD, APP_PORT...

# Construire et démarrer
docker compose up -d --build

# Vérifier
docker compose ps              # les deux services doivent être "healthy"
curl -I http://127.0.0.1:3001  # HTTP 200
```

Au premier démarrage, la base est créée automatiquement avec le schéma (`docker/db-init/001_schema.sql`) puis la migration `migrations/002_add_project_demo_fields.sql`. Il ne reste qu'à remplir le contenu depuis `/admin`.

### Variables Docker (`.env`)

| Variable | Défaut | Rôle |
|---|---|---|
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | — | Identifiants du panel admin (connexion désactivée sans mot de passe) |
| `SESSION_SECRET` | dérivé du mot de passe | Secret de signature des sessions admin, à générer avec `openssl rand -hex 32` |
| `POSTGRES_PASSWORD` | **obligatoire** | Mot de passe de la base |
| `POSTGRES_USER` / `POSTGRES_DB` | `portfolio` / `portfolio_db` | Utilisateur et nom de la base |
| `APP_PORT` | `3001` | Port publié sur le serveur |
| `APP_BIND` | `127.0.0.1` | Interface d'écoute. `127.0.0.1` = accessible seulement via Nginx ; `0.0.0.0` = exposé directement |

`DATABASE_URL` et `PORT` sont fixés par `docker-compose.yml` : inutile de les modifier pour Docker.

### Nginx

La config `nginx/anasoufkir.conf` fonctionne telle quelle : elle fait déjà `proxy_pass http://localhost:3001`. Le cookie admin étant `secure`, la connexion à `/admin` ne fonctionne qu'en HTTPS, donc via Nginx (pas sur `http://IP:3001`).

### Reprendre les données de l'ancienne installation

Si la base PostgreSQL existe déjà sur l'hôte, arrêter l'ancien service puis importer le contenu dans le conteneur :

```bash
sudo systemctl disable --now portfolio
pg_dump --data-only -d portfolio_db > dump.sql
docker compose exec -T db psql -U portfolio -d portfolio_db -c \
  "TRUNCATE portfolio_profile, experiences, projects, skills, certifications, admin_users"
docker compose exec -T db psql -U portfolio -d portfolio_db < dump.sql

# Captures d'écran déjà uploadées
docker compose cp /var/www/anasoufkir/portfolio/public/uploads/. app:/app/public/uploads/
docker compose restart app
```

### Commandes utiles

```bash
docker compose logs -f app                  # logs de l'application
git pull && docker compose up -d --build    # mise à jour du site
docker compose exec db pg_dump -U portfolio portfolio_db > backup.sql   # sauvegarde
docker compose down                         # arrêt (les données sont conservées)
```

Les données vivent dans trois volumes Docker : `pgdata` (base), `uploads` (captures d'écran) et `media` (photo et CV remplacés depuis l'admin). `docker compose down -v` les supprime définitivement.

> Une image uploadée depuis l'admin n'est servie qu'après `docker compose restart app` : Next.js ne relit le dossier `public/` qu'au démarrage.

---

## Déploiement (systemd, sans Docker)

Le site tourne sur un VPS Ubuntu 24.04 géré manuellement.

```bash
# Build et déploiement
npm run build
systemctl restart portfolio

# Logs
journalctl -u portfolio -f

# Statut
systemctl status portfolio
```

---

## Ce que ce projet démontre

Au-delà du portfolio lui-même, ce projet illustre ma capacité à :

- Concevoir et déployer une application full-stack de A à Z
- Gérer une infrastructure Linux en production (Nginx, systemd, PostgreSQL)
- Mettre en place des mécanismes de sécurité adaptés (SSL, headers, auth, firewall)
- Écrire du TypeScript propre avec Next.js App Router
- Administrer PostgreSQL et concevoir un schéma de données cohérent
- Automatiser et maintenir un service en production

---

Anas Oufkir — [anasoufkir.com](https://anasoufkir.com) — Anasoufkir94@gmail.com
