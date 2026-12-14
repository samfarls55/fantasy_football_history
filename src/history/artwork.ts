import { perArchive } from './per-archive.ts';

// Original retained pixels, traced to the source upload URL rather than a name/year.
// These are current owner/team images, never historical identity or NFL player portraits.
const originalArtwork: Record<string, string> = {
  'https://sleepercdn.com/uploads/3cb1a2249156178e5a7d372b7e34b83f.jpg': '/assets/plates/achievement-logo.png',
  'https://sleepercdn.com/uploads/50ad7a3e74ca1dd81d358601df4c9b9f.jpg': '/assets/plates/bench-portrait.png',
};

export function ownerArtwork(custom: unknown, account: string | null): string | null {
  if (typeof custom === 'string') {
    try {
      const url = new URL(custom);
      if (url.protocol === 'https:' || url.protocol === 'http:') return originalArtwork[url.href] ?? url.href;
    } catch { /* An unsupported optional custom image falls back to the account avatar. */ }
  }
  return account ? `https://sleepercdn.com/avatars/${encodeURIComponent(account)}` : null;
}

/**
 * Sleeper serves an 800px logo or a 600px headshot for a 28px circle. On Vercel each image goes through its optimizer instead,
 * at one of the widths astro.config.mjs allows, about twice the circle it fills: 96 up to a 48px circle, 128 for a record card's
 * 52px picture and the belt's faces, 192 for a manager page's own. The optimizer takes only this site's files and sleepercdn.com,
 * so a custom avatar hosted anywhere else keeps its own URL.
 */
export type ArtWidth = 96 | 128 | 192;
export function sized(url: string, width: ArtWidth): string {
  const optimizable = url.startsWith('/') || url.startsWith('https://sleepercdn.com/');
  return process.env.VERCEL && optimizable ? `/_vercel/image?${new URLSearchParams({ url, w: String(width), q: '75' })}` : url;
}

/** Each person's team logo by name, and each player's Sleeper headshot by name. A team defense has no headshot, so it gets its NFL logo. */
export const leagueArt = perArchive(archive => ({
  faces: new Map(archive.people.flatMap(person => person.avatar ? [[person.name.toLowerCase(), person.avatar] as const] : [])),
  heads: new Map(archive.players.map(player => [player.name, /^\d+$/.test(player.id)
    ? `https://sleepercdn.com/content/nfl/players/${player.id}.jpg`
    : `https://sleepercdn.com/images/team_logos/nfl/${player.id.toLowerCase()}.png`] as const)),
}));
export type LeagueArt = ReturnType<typeof leagueArt>;
