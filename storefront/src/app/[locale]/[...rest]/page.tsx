import { notFound } from "next/navigation"

// Any address no other route matches lands here, so it gets the store's own 404 page (with the header, footer
// and links back) instead of Next's bare default. notFound() keeps the 404 status.
export default function CatchAll() {
  notFound()
}
