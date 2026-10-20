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
  ShieldCheck,
  User,
  Loader2,
  CreditCard,
  CreditCardIcon,
  Truck,
} from "lucide-react"
import { motion } from "motion/react"
import { useRouter } from "next/navigation"
import { useEffect, useState, ChangeEvent, useCallback, FormEvent } from "react"
import { useSelector } from "react-redux"

const MapView = dynamic(() => import("@/components/MapView"), {
  ssr: false,
  loading: () => (
    <div className="flex h-96 w-full items-center justify-center rounded-2xl bg-neutral-100 text-sm font-medium text-neutral-400 animate-pulse dark:bg-neutral-900 dark:text-neutral-500">
      <div className="flex items-center gap-2">
        <Loader2 className="h-4 w-4 animate-spin text-neutral-500" />
        <span>Loading vector map...</span>
      </div>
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
  const { subTotal, deliveryFee, finalTotal, cardData } = useSelector(
    (state: RootState) => state.card
  )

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
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "online">("cod")

  // Geocoding function
  const resolveAddressFromCoords = useCallback(async (lat: number, lon: number) => {
    setIsResolvingAddress(true)
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&addressdetails=1`,
        { headers: { "Accept-Language": "en" } }
      )
      const data = await res.json()
      if (data?.address) {
        const addr = data.address
        const detectedCity =
          addr.city || addr.town || addr.village || addr.suburb || addr.state_district || ""
        const detectedState = addr.state || ""
        const detectedPincode = addr.postcode || ""

        setAddress((prev) => ({
          ...prev,
          city: detectedCity || prev.city,
          state: detectedState || prev.state,
          pincode: detectedPincode || prev.pincode,
          fullAddress: data.display_name || prev.fullAddress,
        }))
      }
    } catch (e) {
      console.error("Reverse geocode on init failed:", e)
    } finally {
      setIsResolvingAddress(false)
    }
  }, [])

  // 1. Initial Geolocation
  useEffect(() => {
    const defaultFallback: [number, number] = [22.8456, 89.5403] // Khulna, Bangladesh

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude]
          setPosition(coords)
          resolveAddressFromCoords(coords[0], coords[1])
        },
        (error) => {
          console.warn("Geolocation fallback applied:", error.message)
          setPosition(defaultFallback)
          resolveAddressFromCoords(defaultFallback[0], defaultFallback[1])
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      )
    } else {
      setPosition(defaultFallback)
      resolveAddressFromCoords(defaultFallback[0], defaultFallback[1])
    }
  }, [resolveAddressFromCoords])

  // 2. Load User Profile Data
  useEffect(() => {
    if (userData) {
      setAddress((prev) => ({
        ...prev,
        fullName: String(userData.name ?? ""),
        mobile: String(userData.mobile ?? ""),
      }))
    }
  }, [userData])

  const handleInputChange =
    (field: keyof AddressState) => (e: ChangeEvent<HTMLInputElement>) => {
      setAddress((prev) => ({ ...prev, [field]: e.target.value }))
    }

  const handlePositionChange = (newCoords: [number, number]) => {
    setPosition(newCoords)
    resolveAddressFromCoords(newCoords[0], newCoords[1])
  }

  // 3. Submit Order
  const handleSubmitOrder = async (e: FormEvent) => {
    e.preventDefault()

    if (!position) {
      alert("Please select or allow your delivery location on the map.")
      return
    }

    setIsSubmitting(true)

    const payload = {
      userId: userData?._id,
      items: cardData?.map((item: any) => ({
        grocery: item._id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      })),
      totalAmount: finalTotal,
      paymentMethod,
      address: {
        fullName: address.fullName,
        mobile: address.mobile,
        city: address.city,
        state: address.state,
        pincode: address.pincode,
        fullAddress: address.fullAddress,
        latitude: position[0],
        longitude: position[1],
      },
    }

    try {
      const res = await fetch("/api/user/order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data?.message || "Failed to process order.")
      }

      router.push("/user/order-success")
    } catch (err: any) {
      console.error("Order submission error:", err)
      alert(err.message || "Something went wrong while placing your order.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-neutral-50/60 pb-20 pt-8 text-neutral-900 antialiased dark:bg-neutral-950 dark:text-neutral-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Navigation & Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <motion.button
            type="button"
            whileHover={{ x: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => router.push("/user/cart")}
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-700 shadow-sm transition hover:bg-neutral-50 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Cart
          </motion.button>
          <div className="flex items-center gap-2 text-xs font-medium text-neutral-500 dark:text-neutral-400">
            <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-500" />
            <span>Secure 256-bit Encrypted Checkout</span>
          </div>
        </div>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50"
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
            <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 sm:p-8">
              <div className="mb-6 flex items-center justify-between border-b border-neutral-100 pb-4 dark:border-neutral-800">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                      Delivery Address
                    </h2>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      Pin your exact address or modify the details below.
                    </p>
                  </div>
                </div>

                {isResolvingAddress && (
                  <div className="flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Detecting address...</span>
                  </div>
                )}
              </div>

              {/* Address Form Inputs */}
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                      Full Name
                    </label>
                    <div className="relative flex items-center">
                      <User className="absolute left-3.5 h-4 w-4 text-neutral-400" />
                      <input
                        type="text"
                        value={address.fullName}
                        onChange={handleInputChange("fullName")}
                        placeholder="John Doe"
                        className="w-full rounded-xl border border-neutral-200 bg-neutral-50/30 py-2.5 pl-10 pr-4 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-900 focus:bg-white focus:ring-1 focus:ring-neutral-900 dark:border-neutral-700 dark:bg-neutral-800/40 dark:text-neutral-100 dark:focus:border-neutral-400 dark:focus:bg-neutral-800"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                      Phone Number
                    </label>
                    <div className="relative flex items-center">
                      <Phone className="absolute left-3.5 h-4 w-4 text-neutral-400" />
                      <input
                        type="tel"
                        value={address.mobile}
                        onChange={handleInputChange("mobile")}
                        placeholder="01700000000"
                        className="w-full rounded-xl border border-neutral-200 bg-neutral-50/30 py-2.5 pl-10 pr-4 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-900 focus:bg-white focus:ring-1 focus:ring-neutral-900 dark:border-neutral-700 dark:bg-neutral-800/40 dark:text-neutral-100 dark:focus:border-neutral-400 dark:focus:bg-neutral-800"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                    Street / Flat / House No.
                  </label>
                  <div className="relative flex items-center">
                    <Home className="absolute left-3.5 h-4 w-4 text-neutral-400" />
                    <input
                      type="text"
                      value={address.fullAddress}
                      onChange={handleInputChange("fullAddress")}
                      placeholder="Road 5, Block B, Khulna"
                      className="w-full rounded-xl border border-neutral-200 bg-neutral-50/30 py-2.5 pl-10 pr-4 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-900 focus:bg-white focus:ring-1 focus:ring-neutral-900 dark:border-neutral-700 dark:bg-neutral-800/40 dark:text-neutral-100 dark:focus:border-neutral-400 dark:focus:bg-neutral-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                      City
                    </label>
                    <div className="relative flex items-center">
                      <Building className="absolute left-3.5 h-4 w-4 text-neutral-400" />
                      <input
                        type="text"
                        value={address.city}
                        onChange={handleInputChange("city")}
                        placeholder="City"
                        className="w-full rounded-xl border border-neutral-200 bg-neutral-50/30 py-2.5 pl-10 pr-4 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-900 focus:bg-white focus:ring-1 focus:ring-neutral-900 dark:border-neutral-700 dark:bg-neutral-800/40 dark:text-neutral-100 dark:focus:border-neutral-400 dark:focus:bg-neutral-800"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                      State / Region
                    </label>
                    <div className="relative flex items-center">
                      <Navigation className="absolute left-3.5 h-4 w-4 text-neutral-400" />
                      <input
                        type="text"
                        value={address.state}
                        onChange={handleInputChange("state")}
                        placeholder="State"
                        className="w-full rounded-xl border border-neutral-200 bg-neutral-50/30 py-2.5 pl-10 pr-4 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-900 focus:bg-white focus:ring-1 focus:ring-neutral-900 dark:border-neutral-700 dark:bg-neutral-800/40 dark:text-neutral-100 dark:focus:border-neutral-400 dark:focus:bg-neutral-800"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                      Postal / ZIP Code
                    </label>
                    <div className="relative flex items-center">
                      <MapPin className="absolute left-3.5 h-4 w-4 text-neutral-400" />
                      <input
                        type="text"
                        value={address.pincode}
                        onChange={handleInputChange("pincode")}
                        placeholder="9100"
                        className="w-full rounded-xl border border-neutral-200 bg-neutral-50/30 py-2.5 pl-10 pr-4 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-900 focus:bg-white focus:ring-1 focus:ring-neutral-900 dark:border-neutral-700 dark:bg-neutral-800/40 dark:text-neutral-100 dark:focus:border-neutral-400 dark:focus:bg-neutral-800"
                      />
                    </div>
                  </div>
                </div>

                {/* Map Section */}
                <div className="pt-4">
                  <div className="mb-2.5 flex items-center justify-between">
                    <label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                      Pin Exact Location on Map
                    </label>
                    <span className="text-[11px] text-neutral-400">
                      Drag pin or search to auto-populate address
                    </span>
                  </div>

                  <div className="overflow-hidden rounded-2xl border border-neutral-200 shadow-sm dark:border-neutral-800">
                    <MapView
                      position={position}
                      onPositionChange={handlePositionChange}
                      onAddressSelect={(fullAddress: string) =>
                        setAddress((prev) => ({ ...prev, fullAddress }))
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Order Summary & Payment */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="space-y-6 lg:col-span-4"
          >
            <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
              <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
                Order Summary
              </h3>

              <div className="mt-4 space-y-3 border-b border-neutral-100 pb-4 text-sm dark:border-neutral-800">
                <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                  <span>Subtotal</span>
                  <span className="font-medium text-neutral-900 dark:text-neutral-100">
                    ৳{subTotal ?? 0}
                  </span>
                </div>
                <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                  <span>Shipping & Delivery</span>
                  <span className="font-medium text-emerald-600 dark:text-emerald-400">
                    ৳{deliveryFee ?? 0}
                  </span>
                </div>
              </div>

              <div className="my-4 flex items-center justify-between text-base font-semibold text-neutral-950 dark:text-neutral-50">
                <span>Total Due</span>
                <span>৳{finalTotal ?? 0}</span>
              </div>

              <form onSubmit={handleSubmitOrder} className="w-full space-y-4 pt-2">
                <h4 className="flex items-center gap-2 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                  <CreditCard className="h-4 w-4" /> Payment Method
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("online")}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium transition ${paymentMethod === "online"
                        ? "border-emerald-600 bg-emerald-50 text-emerald-700 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-400"
                        : "border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400"
                      }`}
                  >
                    <CreditCardIcon className="h-4 w-4" /> Pay Online
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cod")}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium transition ${paymentMethod === "cod"
                        ? "border-emerald-600 bg-emerald-50 text-emerald-700 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-400"
                        : "border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400"
                      }`}
                  >
                    <Truck className="h-4 w-4" /> Cash on Delivery
                  </button>
                </div>

                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={isSubmitting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
                >
                  {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {isSubmitting ? "Placing Order..." : "Place Order"}
                </motion.button>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}