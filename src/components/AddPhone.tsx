"use client"

import React, { useState, useEffect, ChangeEvent, FormEvent } from "react"
import { motion, AnimatePresence } from "motion/react"
import { Loader2, CheckCircle2, AlertCircle, ArrowLeft, Phone, User as UserIcon } from "lucide-react"
import { useSession } from "next-auth/react"

const BD_PHONE_REGEX = /^(?:\+8801|01)[3-9]\d{8}$/

export default function AddPhone() {
  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
  })
  const [isFetching, setIsFetching] = useState<boolean>(true)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [mobileError, setMobileError] = useState<string>("")
  const { update } = useSession() // Assuming you have a session hook to update the session after profile update
  const [status, setStatus] = useState<{
    type: "success" | "error" | null
    message: string
  }>({ type: null, message: "" })

  // Pre-fill profile details from auth user
  useEffect(() => {
    async function loadUserProfile() {
      try {
        const res = await fetch("/api/user/add-phone", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        })
        if (!res.ok) throw new Error("Failed to load user profile.")

        const data = await res.json()
        setFormData({
          name: data.name || "",
          mobile: data.mobile || "",
        })
      } catch (err: any) {
        setStatus({
          type: "error",
          message: err.message || "Could not retrieve your profile.",
        })
      } finally {
        setIsFetching(false)
      }
    }

    loadUserProfile()
  }, [])

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target

    if (name === "mobile") {
      if (value && !BD_PHONE_REGEX.test(value)) {
        setMobileError("Please enter a valid BD number (e.g. 01920769933)")
      } else {
        setMobileError("")
      }
    }

    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setStatus({ type: null, message: "" })

    if (!BD_PHONE_REGEX.test(formData.mobile)) {
      setMobileError("Must be an 11-digit BD number starting with 013-019.")
      return
    }

    setIsLoading(true)

    try {
      const res = await fetch("/api/user/add-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name.trim(),
          mobile: formData.mobile.trim(),
        }),
      })
      await update({ mobile: formData.mobile.trim() }) // Update session after profile change
      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.error || "Failed to update profile.")
      }

      setStatus({
        type: "success",
        message: "Profile updated successfully!",
      })
    } catch (err: any) {
      setStatus({
        type: "error",
        message: err.message || "An unexpected error occurred.",
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (isFetching) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-400 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
        <p className="text-sm font-medium">Fetching profile details...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full max-w-md bg-slate-900 border border-slate-800 shadow-2xl rounded-2xl p-6 sm:p-8"
      >
        {/* Navigation & Header */}
        <div className="mb-6">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 transition-colors mb-3"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <h1 className="text-2xl font-bold tracking-tight text-white">Add Phone Number</h1>
          <p className="text-sm text-slate-400 mt-1">
            Update your name and add contact number.
          </p>
        </div>

        {/* Global Feedback Alert */}
        <AnimatePresence mode="wait">
          {status.type && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className={`flex items-center gap-3 p-3.5 mb-6 rounded-lg text-sm border ${
                status.type === "success"
                  ? "bg-emerald-950/40 border-emerald-800 text-emerald-300"
                  : "bg-rose-950/40 border-rose-800 text-rose-300"
              }`}
            >
              {status.type === "success" ? (
                <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
              )}
              <span>{status.message}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Full Name */}
          <div className="space-y-2">
            <label
              htmlFor="name"
              className="block text-xs font-medium uppercase tracking-wider text-slate-300"
            >
              Full Name
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                <UserIcon className="w-4 h-4" />
              </span>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                placeholder="e.g. Tanvir Hasan"
                className="w-full pl-9 pr-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
            </div>
          </div>

          {/* Bangladeshi Mobile Number */}
          <div className="space-y-2">
            <label
              htmlFor="mobile"
              className="block text-xs font-medium uppercase tracking-wider text-slate-300"
            >
              Mobile Number
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                <Phone className="w-4 h-4" />
              </span>
              <input
                type="tel"
                id="mobile"
                name="mobile"
                value={formData.mobile}
                onChange={handleInputChange}
                required
                maxLength={14}
                placeholder="01920769933"
                className={`w-full pl-9 pr-3.5 py-2.5 bg-slate-950 border rounded-lg text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 transition-all ${
                  mobileError
                    ? "border-rose-700 focus:ring-rose-500"
                    : "border-slate-800 focus:ring-indigo-500 focus:border-transparent"
                }`}
              />
            </div>
            {mobileError && (
              <p className="text-xs text-rose-400 mt-1">{mobileError}</p>
            )}
            <p className="text-[11px] text-slate-500">
              Format: 11 digits starting with 013–019 (e.g., 01920769933).
            </p>
          </div>

          {/* Submit */}
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            type="submit"
            disabled={isLoading || Boolean(mobileError)}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg shadow-lg shadow-indigo-600/20 transition-all duration-200 mt-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Updating Profile...</span>
              </>
            ) : (
              "Save Changes"
            )}
          </motion.button>
        </form>
      </motion.div>
    </div>
  )
}