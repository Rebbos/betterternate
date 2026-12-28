import phrases from '../../content/data/chavacano.json'
import type { Phrase } from './schemas'

/** Kept out of content.ts, which every page loads; only /chavacano needs these. */
export const getChavacanoPhrases = () => phrases as Phrase[]
