import type { NewsPostWithBody } from '@/lib/content'

/** Same rule as getActiveAdvisory: `expires` (YYYY-MM-DD) is today or later. */
export const isActiveAdvisory = (
  n: NewsPostWithBody,
  today = new Date().toISOString().slice(0, 10),
) => n.category === 'advisory' && !!n.expires && n.expires >= today
