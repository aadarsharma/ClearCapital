export type Env = Record<string, string | undefined>

export const ONLINE_SETTINGS = [
  "TRACKER_KEY",
  "NEXTAUTH_URL",
  "NEXTAUTH_SECRET",
  "GITHUB_ID",
  "GITHUB_SECRET",
  "ALLOWED_GITHUB_ID",
]

// The Neon integration adds a prefix to its variables if one was chosen
export const databaseUrl = (env: Env = process.env) => env.DATABASE_URL || env.THINKCAPITAL_DATABASE_URL

// "local" uses a file on this computer. "online" needs a login and the database,
// and stays "off" until every setting is present. Preview deployments are always off.
export function trackerMode(env: Env = process.env): "local" | "online" | "off" {
  if (!env.VERCEL) return "local"
  return env.VERCEL_ENV === "production" && databaseUrl(env) && ONLINE_SETTINGS.every((name) => env[name]) ? "online" : "off"
}

export const isOwner = (githubId: string | undefined, env: Env = process.env) =>
  !!githubId && githubId === env.ALLOWED_GITHUB_ID
