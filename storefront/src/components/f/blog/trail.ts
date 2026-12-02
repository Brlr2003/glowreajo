// The blog list comes back as she left it (topic, search, how many shown) when she returns from an article, by its
// breadcrumb, "back to the blog", the navbar or Back. Any other visit starts with every article. Kept in memory
// for the visit only (a module of the browser bundle), like the prototype's list memory.

export const PAGE = 12

export interface ListState {
  topic: string
  q: string
  shown: number
}

export const trail: ListState & { leftPostAt: number } = { topic: "", q: "", shown: PAGE, leftPostAt: 0 }

/** True right after an article page was left (the list mounts as the article unmounts). */
export function cameFromPost(): boolean {
  return Date.now() - trail.leftPostAt < 1500
}
