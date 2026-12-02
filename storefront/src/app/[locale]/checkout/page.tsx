import { CheckoutView } from "@/components/f/checkout/CheckoutView"

// The checkout is all in the browser (the bag lives in localStorage); its title and noindex are set in layout.tsx.
export default function CheckoutPage() {
  return <CheckoutView />
}
