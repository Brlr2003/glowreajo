"use client"

import { motion } from "framer-motion"
import { Star, Quote } from "lucide-react"
import { useTranslations } from "next-intl"
import { AnimatedSection } from "@/components/ui/AnimatedSection"
import { SectionTitle } from "@/components/shared/SectionTitle"
import { stagger, fadeInUp } from "@/lib/animations"
import type { Testimonial } from "@/lib/testimonials"

interface TestimonialsProps {
  reviews?: Testimonial[]
}

export function Testimonials({ reviews = [] }: TestimonialsProps) {
  const t = useTranslations("home")

  if (reviews.length === 0) return null

  return (
    <section className="py-20 bg-gradient-to-b from-background to-warm-accent/60">
      <div className="container-app">
        <AnimatedSection>
          <SectionTitle
            title={t("testimonials")}
            icon={Star}
          />
        </AnimatedSection>

        <motion.div
          variants={stagger(0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {reviews.map((review: Testimonial) => (
            <motion.div
              key={review.id}
              variants={fadeInUp}
              className="relative rounded-2xl bg-surface p-6 shadow-soft border border-border/50"
            >
              <Quote className="absolute top-4 right-4 h-8 w-8 text-primary/10" />
              <div className="flex gap-0.5 mb-4">
                {Array.from({ length: review.rating }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-primary text-primary" />
                ))}
              </div>
              <p className="text-text-primary leading-relaxed mb-4">
                &ldquo;{review.text}&rdquo;
              </p>
              <div className="flex items-center justify-between border-t border-border/50 pt-4">
                <div>
                  <p className="font-semibold text-sm text-text-primary">{review.name}</p>
                  {review.location && (
                    <p className="text-xs text-text-muted">{review.location}</p>
                  )}
                </div>
                {review.product && (
                  <span className="text-xs font-medium text-primary bg-primary/10 rounded-full px-3 py-1">
                    {review.product}
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
