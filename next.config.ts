import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sortie "standalone" uniquement pour l'image Docker (BUILD_STANDALONE=1 dans le Dockerfile).
  // Le déploiement systemd existant (`next start`) reste inchangé.
  output: process.env.BUILD_STANDALONE === "1" ? "standalone" : undefined,
};

export default nextConfig;
