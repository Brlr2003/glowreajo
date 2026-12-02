"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { STEP_KEYS } from "./extras"
import { BUDGETS, CONCERNS, MAX_CHOICES, SKINS } from "./logic"

// The quiz's answers and her changes to the routine, kept per viewer in localStorage (the home section and the
// /routine page share them). The server renders the first question; saved answers load after mount.

const KEY = "glowrea-quiz"

export interface QuizState {
  step: number
  skin: string | null
  sensitive: boolean
  concern: string | null
  budget: string | null
  tab: "am" | "pm"
  /** Step key to the index of the chosen product among its choices. */
  swaps: Record<string, number>
  /** Step keys of the products she already has. */
  owned: Record<string, boolean>
}

export function freshQuiz(): QuizState {
  return { step: 0, skin: null, sensitive: false, concern: null, budget: null, tab: "am", swaps: {}, owned: {} }
}

function cleanMap<T>(o: unknown, ok: (v: unknown) => boolean): Record<string, T> {
  const out: Record<string, T> = {}
  if (!o || typeof o !== "object") return out
  STEP_KEYS.forEach((k: string) => {
    const v = (o as Record<string, unknown>)[k]
    if (ok(v)) out[k] = v as T
  })
  return out
}

function loadQuiz(): QuizState | null {
  let saved: any = null
  try {
    saved = JSON.parse(localStorage.getItem(KEY) || "null")
  } catch {
    return null
  }
  if (!saved || typeof saved !== "object") return null
  const out = freshQuiz()
  if (SKINS.includes(saved.skin)) out.skin = saved.skin
  if (CONCERNS.includes(saved.concern)) out.concern = saved.concern
  if (BUDGETS.includes(saved.budget)) out.budget = saved.budget
  out.sensitive = saved.sensitive === true
  out.tab = saved.tab === "pm" ? "pm" : "am"
  out.swaps = cleanMap<number>(saved.swaps, (v: unknown) => Number.isInteger(v) && (v as number) > 0 && (v as number) < MAX_CHOICES)
  out.owned = cleanMap<boolean>(saved.owned, (v: unknown) => v === true)
  let step = Number.isInteger(saved.step) ? Math.max(0, Math.min(3, saved.step)) : 0
  if (step >= 1 && !out.skin) step = 0
  else if (step >= 2 && !out.concern) step = 1
  else if (step >= 3 && !out.budget) step = 2
  out.step = step
  return out
}

type Patch = Partial<QuizState> | ((prev: QuizState) => Partial<QuizState>)

/** [state, merge a patch, replace the whole state]. */
export function useQuizState(): [QuizState, (patch: Patch) => void, (next: QuizState) => void] {
  const [s, setS] = useState<QuizState>(freshQuiz)
  const ready = useRef(false)
  useEffect(() => {
    const saved = loadQuiz()
    if (saved) setS(saved)
  }, [])
  useEffect(() => {
    // The first run is the server's fresh state: never write it over what she saved.
    if (!ready.current) {
      ready.current = true
      return
    }
    try {
      localStorage.setItem(KEY, JSON.stringify(s))
    } catch {
      // storage blocked: the quiz still works for this visit
    }
  }, [s])
  const set = useCallback((patch: Patch) => {
    setS((prev: QuizState) => ({ ...prev, ...(typeof patch === "function" ? patch(prev) : patch) }))
  }, [])
  return [s, set, setS]
}
