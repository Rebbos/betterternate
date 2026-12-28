/** Spread on an element that SectionLinks or an outside #anchor points to. */
export const sectionTarget = (id: string) => ({ id, tabIndex: -1 })

/** Keeps the target clear of the sticky header. */
export const TARGET_CLASS = 'scroll-mt-20 outline-none'
