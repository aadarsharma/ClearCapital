// The tracker holds personal finances, so it is switched off on the public
// deployment. Vercel sets VERCEL on its builds and servers.
export const TRACKER_ENABLED = !process.env.VERCEL
