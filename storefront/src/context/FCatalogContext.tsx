"use client"

import { createContext, useContext, type ReactNode } from "react"
import type { FCategory } from "@/lib/f/types"
import type { FLite } from "@/lib/f/lite"

export type { FLite }

export interface FCatalogValue {
  products: FLite[]
  categories: FCategory[]
}

const Ctx = createContext<FCatalogValue>({ products: [], categories: [] })

/** Filled once in app/[locale]/layout.tsx from lib/f/data.ts (server), read anywhere with useFCatalog(). */
export function FCatalogProvider({ value, children }: { value: FCatalogValue; children: ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useFCatalog(): FCatalogValue {
  return useContext(Ctx)
}
