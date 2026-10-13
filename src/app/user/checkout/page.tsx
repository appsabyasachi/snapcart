"use client"

import dynamic from "next/dynamic"
import { RootState } from "@/redux/store"
import {
  ArrowLeft,
  Building,
  Home,
  MapPin,
  Navigation,
  Phone,
  PinIcon,
  ShieldCheck,
  User,
  Loader2,
} from "lucide-react"
import { motion } from "motion/react"
import { useRouter } from "next/navigation"
import { useEffect, useState, ChangeEvent, useCallback, useRef } from "react"
import { useSelector } from "react-redux"
import axios from "axios"

const MapView = dynamic(() => import("@/components/MapView"), {
  ssr: false,
  loading: () => (
    <div className="flex h-96 w-full items-center justify-center rounded-2xl bg-neutral-100 text-sm font-medium text-neutral-400 animate-pulse">
      Loading interactive map...
    </div>
  ),
})

interface AddressState {
  fullName: string
  mobile: string
  city: string
  state: string
  pincode: string
  fullAddress: string
}

export default function CheckOut() {
  const router = useRouter()
  const { userData } = useSelector((state: RootState) => state.user)

  const [address, setAddress] = useState<AddressState>({
    fullName: "",
    mobile: "",
    city: "",
    state: "",
    pincode: "",
    fullAddress: "",
  })

  const [position, setPosition] = useState<[number, number] | null>(null)
  const [isResolvingAddress, setIsResolvingAddress] = useState(false)
  const abortControllerRef = useRef<AbortController | null>(null)

  // 1. Initial user geolocation detection
  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setPosition([pos.coords.latitude, pos.coords.longitude])
        },
        (error) => {
          console.warn("Geolocation denied or unavailable:", error.message)
          // Safe default fallback (e.g., Delhi, or company headquarters)
          setPosition([28.6139, 77.209])
        },
        { enableHighAccuracy: true, timeout: 10000 }
      )
    } else {
      setPosition([28.6139, 77.209])
    }
  }, [])

  // 2. Hydrate user contact information
  useEffect(() => {
    if (userData) {
      setAddress((prev) => ({
        ...prev,
        fullName: String(userData.name ?? ""),
        mobile: String(userData.mobile ?? ""),
      }))
    }
  }, [userData])

  // 3. Reverse geocode position into individual form fields
  const parseCoordinatesToAddress = useCallback(async (lat: number, lon: number) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    abortControllerRef.current = new AbortController()

    setIsResolvingAddress(true)
    try {
      const response = await axios.get(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&addressdetails=1`,
        {
          signal: abortControllerRef.current.signal,
          headers: { "Accept-Language": "en" },
        }
      )

      const addr = response.data.address || {}

      // Robust fallback resolution across different geographic naming conventions
      const resolvedCity =
        addr.city ||
        addr.town ||
        addr.village ||
        addr.suburb ||
        addr.county ||
        addr.state_district ||
        ""

      const resolvedState = addr.state || addr.region || ""
      const resolvedPincode = addr.postcode || ""
      const resolvedFullAddress = response.data.display_name || ""

      setAddress((prev) => ({
        ...prev,
        city: resolvedCity,
        state: resolvedState,
        pincode: resolvedPincode,
        fullAddress: resolvedFullAddress,
      }))
    } catch (err: unknown) {
      if (!axios.isCancel(err)) {
        console.error("Reverse geocoding error:", err)
      }
    } finally {
      setIsResolvingAddress(false)
    }
  }, [])

  // Reverse geocode whenever position is adjusted via map drag or map search
  useEffect(() => {
    if (!position) return
    parseCoordinatesToAddress(position[0], position[1])
  }, [position, parseCoordinatesToAddress])

  const handleInputChange =
    (field: keyof AddressState) => (e: ChangeEvent<HTMLInputElement>) => {
      setAddress((prev) => ({ ...prev, [field]: e.target.value }))
    }

  return (
    <div className="min-h-screen bg-neutral-50/60 pb-20 pt-8 text-neutral-900 antialiased">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Navigation & Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <motion.button
            whileHover={{ x: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => router.push("/user/cart")}
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-700 shadow-sm transition hover:bg-neutral-50 hover:text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-950/10"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Cart
          </motion.button>
          <div className="flex items-center gap-2 text-xs font-medium text-neutral-500">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>Secure 256-bit Encrypted Checkout</span>
          </div>
        </div>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 text-3xl font-bold tracking-tight text-neutral-900"
        >
          Checkout
        </motion.h1>

        {/* Layout Grid */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Main Delivery Section */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-6 lg:col-span-8"
          >
            <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-6 flex items-center justify-between border-b border-neutral-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-100 text-neutral-900">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-neutral-900">
                      Delivery Address
                    </h2>
                    <p className="text-xs text-neutral-500">
                      Pin your exact address or modify the details below.
                    </p>
                  </div>
                </div>

                {isResolvingAddress && (
                  <div className="flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-600">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Resolving location...</span>
                  </div>
                )}
              </div>

              {/* Address Form Inputs */}
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-neutral-700">
                      Full Name
                    </label>
                    <div className="relative flex items-center">
                      <User className="absolute left-3.5 h-4 w-4 text-neutral-400" />
                      <input
                        type="text"
                        value={address.fullName}
                        onChange={handleInputChange("fullName")}
                        placeholder="John Doe"
                        className="w-full rounded-xl border border-neutral-200 bg-neutral-50/30 py-2.5 pl-10 pr-4 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-900 focus:bg-white focus:ring-1 focus:ring-neutral-900"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-neutral-700">
                      Phone Number
                    </label>
                    <div className="relative flex items-center">
                      <Phone className="absolute left-3.5 h-4 w-4 text-neutral-400" />
                      <input
                        type="tel"
                        value={address.mobile}
                        onChange={handleInputChange("mobile")}
                        placeholder="+1 (555) 000-0000"
                        className="w-full rounded-xl border border-neutral-200 bg-neutral-50/30 py-2.5 pl-10 pr-4 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-900 focus:bg-white focus:ring-1 focus:ring-neutral-900"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-neutral-700">
                    Street / Flat / House No.
                  </label>
                  <div className="relative flex items-center">
                    <Home className="absolute left-3.5 h-4 w-4 text-neutral-400" />
                    <input
                      type="text"
                      value={address.fullAddress}
                      onChange={handleInputChange("fullAddress")}
                      placeholder="Apartment 4B, 123 Elm Grove St"
                      className="w-full rounded-xl border border-neutral-200 bg-neutral-50/30 py-2.5 pl-10 pr-4 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-900 focus:bg-white focus:ring-1 focus:ring-neutral-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-neutral-700">City</label>
                    <div className="relative flex items-center">
                      <Building className="absolute left-3.5 h-4 w-4 text-neutral-400" />
                      <input
                        type="text"
                        value={address.city}
                        onChange={handleInputChange("city")}
                        placeholder="City"
                        className="w-full rounded-xl border border-neutral-200 bg-neutral-50/30 py-2.5 pl-10 pr-4 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-900 focus:bg-white focus:ring-1 focus:ring-neutral-900"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-neutral-700">
                      State / Region
                    </label>
                    <div className="relative flex items-center">
                      <Navigation className="absolute left-3.5 h-4 w-4 text-neutral-400" />
                      <input
                        type="text"
                        value={address.state}
                        onChange={handleInputChange("state")}
                        placeholder="State"
                        className="w-full rounded-xl border border-neutral-200 bg-neutral-50/30 py-2.5 pl-10 pr-4 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-900 focus:bg-white focus:ring-1 focus:ring-neutral-900"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-neutral-700">
                      Postal / ZIP Code
                    </label>
                    <div className="relative flex items-center">
                      <PinIcon className="absolute left-3.5 h-4 w-4 text-neutral-400" />
                      <input
                        type="text"
                        value={address.pincode}
                        onChange={handleInputChange("pincode")}
                        placeholder="10001"
                        className="w-full rounded-xl border border-neutral-200 bg-neutral-50/30 py-2.5 pl-10 pr-4 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-900 focus:bg-white focus:ring-1 focus:ring-neutral-900"
                      />
                    </div>
                  </div>
                </div>

                {/* Integrated Interactive Map Picker */}
                <div className="pt-4">
                  <div className="mb-2.5 flex items-center justify-between">
                    <label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                      Pin Exact Location on Map
                    </label>
                    <span className="text-[11px] text-neutral-400">
                      Drag pin or search to auto-populate address
                    </span>
                  </div>

                  <div className="overflow-hidden rounded-2xl border border-neutral-200 shadow-sm">
                    <MapView
                      position={position}
                      onPositionChange={setPosition}
                    />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Order Summary */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="space-y-6 lg:col-span-4"
          >
            <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-sm">
              <h3 className="text-base font-semibold text-neutral-900">
                Order Summary
              </h3>

              <div className="mt-4 space-y-3 border-b border-neutral-100 pb-4 text-sm">
                <div className="flex justify-between text-neutral-600">
                  <span>Subtotal</span>
                  <span className="font-medium text-neutral-900">$0.00</span>
                </div>
                <div className="flex justify-between text-neutral-600">
                  <span>Shipping & Delivery</span>
                  <span className="font-medium text-emerald-600">Free</span>
                </div>
                <div className="flex justify-between text-neutral-600">
                  <span>Estimated Tax</span>
                  <span className="font-medium text-neutral-900">$0.00</span>
                </div>
              </div>

              <div className="my-4 flex items-center justify-between text-base font-semibold text-neutral-950">
                <span>Total Due</span>
                <span>$0.00</span>
              </div>

              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className="w-full rounded-xl bg-neutral-900 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-950 focus:ring-offset-2"
              >
                Proceed to Payment
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}