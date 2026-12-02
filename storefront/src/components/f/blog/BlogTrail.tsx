"use client"

import { useEffect } from "react"
import { trail } from "./trail"

/** Placed on an article page: notes when she leaves it, so the blog list can come back as she left it. */
export function BlogTrail() {
  useEffect(() => () => { trail.leftPostAt = Date.now() }, [])
  return null
}
