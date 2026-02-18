"use client"

import type React from "react"

import { useState } from "react"
import { X, Mail, CheckCircle2, TrendingUp, Shield, Package, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Image from "next/image"
import { toast } from "sonner"

interface PromoDrawerProps {
  isOpen: boolean
  onClose: () => void
}

export function PromoDrawer({ isOpen, onClose }: PromoDrawerProps) {
  const [email, setEmail] = useState("")
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!email.trim()) {
      toast.error("Please enter your email address")
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address")
      return
    }

    setIsSubmitting(true)

    try {
      const emailDomain = email.split('@')[1] || ''
      const companyName = emailDomain.split('.')[0] || 'Not provided'

      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: "Newsletter Signup",
          email: email,
          phone: "Not provided",
          company: companyName,
          message: `Newsletter signup from homepage popup - Promo code request`,
          source: "Homepage Popup - Promo Code Request",
        }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.error || result.details || "Failed to submit email")
      }

      setIsSubmitted(true)
      toast.success("Check your email for your promo code!")
    } catch (error: any) {
      console.error("Error submitting email:", error)
      toast.error(error.message || "Failed to submit email. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 md:p-4 overflow-x-hidden">
      <div className="relative w-full max-w-[480px] sm:max-w-xl md:max-w-5xl max-h-[92vh] overflow-hidden rounded-xl bg-white shadow-2xl flex flex-col my-auto">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-3 top-3 md:right-4 md:top-4 z-30 rounded-full bg-white/95 p-1.5 md:p-2 text-gray-600 transition-colors hover:bg-white hover:text-gray-900 shadow-lg border border-gray-200"
          aria-label="Close"
        >
          <X className="h-4 w-4 md:h-5 md:w-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 overflow-y-auto flex-1 min-h-0">
          {/* Left side - Image section */}
          <div className="relative hidden bg-[#0052CC] md:block">
            <div className="absolute inset-0 bg-gradient-to-br from-[#0052CC] to-[#003D99]" />
            <div className="relative flex h-full items-center justify-center">
              <img
                src="/popup-bg.jpg"
                alt="Professional with promotional products"
                className="h-full w-full object-cover"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>

          {/* Right side - Form section */}
          <div className="flex flex-col bg-white p-4 md:p-6 overflow-y-auto">
            <div className="mb-4 md:mb-5">
              <div className="mb-3 flex items-center gap-2">
                <div>
                  <Image
                    src="/xpromo.png"
                    alt="XPromo Logo"
                    width={500}
                    height={500}
                    className="object-contain h-10 md:h-14 w-auto"
                  />
                </div>
              </div>

              <h1 className="mb-1.5 text-balance text-xl md:text-2xl font-bold leading-tight text-gray-900">
                Your One-Stop Shop
              </h1>
              <p className="mb-3 text-pretty text-sm md:text-base text-gray-700">for Premium Promotional Items & Gifts</p>

              <div className="mb-3 rounded-lg border-2 border-[#0052CC] bg-blue-50 p-2.5 md:p-3 text-center">
                <p className="text-balance text-sm md:text-base font-semibold text-[#0052CC]">GET $75 OFF YOUR FIRST ORDER!</p>
              </div>

              <p className="mb-3 text-center text-xs md:text-sm text-gray-600">
                Sign up today and <span className="font-semibold text-gray-900">unlock $75 off</span> your first order
                of <span className="font-semibold text-gray-900">$500 or more</span>
              </p>
            </div>

            {!isSubmitted ? (
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 md:h-5 md:w-5 -translate-y-1/2 text-gray-400" />
                  <Input
                    type="email"
                    placeholder="Enter Your Company Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="h-11 md:h-12 pl-9 md:pl-10 text-sm md:text-base"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-11 md:h-12 w-full bg-[#0052CC] text-sm md:text-base font-semibold text-white hover:bg-[#003D99] disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 md:h-5 md:w-5 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    "UNLOCK THE PROMOTION"
                  )}
                </Button>
              </form>
            ) : (
              <div className="rounded-lg bg-green-50 p-4 md:p-5 text-center">
                <CheckCircle2 className="mx-auto mb-2 h-10 w-10 md:h-12 md:w-12 text-green-600" />
                <h3 className="mb-1.5 text-base md:text-lg font-semibold text-green-900">Success! Check your email</h3>
                <p className="text-xs md:text-sm text-green-700">We've sent your promo code to {email}</p>
              </div>
            )}
          </div>
        </div>

        {/* Bottom trust indicators */}
        <div className="grid grid-cols-2 gap-2 md:gap-3 bg-[#001F3F] px-3 py-3 md:px-5 md:py-4 text-white md:grid-cols-4 flex-shrink-0">
          <div className="flex items-center gap-2 md:gap-2.5">
            <TrendingUp className="h-6 w-6 md:h-7 md:w-7 flex-shrink-0" />
            <div>
              <p className="text-xs md:text-sm font-semibold leading-tight">Over 50,000</p>
              <p className="text-[10px] md:text-xs text-gray-300">Promo Items</p>
            </div>
          </div>
          <div className="flex items-center gap-2 md:gap-2.5">
            <Shield className="h-6 w-6 md:h-7 md:w-7 flex-shrink-0" />
            <div>
              <p className="text-xs md:text-sm font-semibold leading-tight">Guaranteed</p>
              <p className="text-[10px] md:text-xs text-gray-300">Satisfaction</p>
            </div>
          </div>
          <div className="flex items-center gap-2 md:gap-2.5">
            <Package className="h-6 w-6 md:h-7 md:w-7 flex-shrink-0" />
            <div>
              <p className="text-xs md:text-sm font-semibold leading-tight">100% orders</p>
              <p className="text-[10px] md:text-xs text-gray-300">Delivered on time</p>
            </div>
          </div>
          <div className="flex items-center gap-2 md:gap-2.5">
            <TrendingUp className="h-6 w-6 md:h-7 md:w-7 flex-shrink-0" />
            <div>
              <p className="text-xs md:text-sm font-semibold leading-tight">Fastest Turnaround</p>
              <p className="text-[10px] md:text-xs text-gray-300">Fastest Growing</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}