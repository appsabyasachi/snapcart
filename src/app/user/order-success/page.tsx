"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { motion } from "motion/react"
import {
    CheckCircle2,
    Package,
    ArrowRight,
    ShoppingBag,
    MapPin,
    Clock,
    PhoneCall,
} from "lucide-react"

export default function OrderSuccess() {
    const [orderId, setOrderId] = useState("")

    useEffect(() => {
        // Generate a clean mock order reference or pull from searchParams
        setOrderId(`ORD-${Math.floor(100000 + Math.random() * 900000)}`)
    }, [])

    return (
        <div className="min-h-screen bg-neutral-50/70 px-4 py-12 text-neutral-900 antialiased dark:bg-neutral-950 dark:text-neutral-100 sm:py-20 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl">
                {/* Main Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="overflow-hidden rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 sm:p-10"
                >
                    {/* Animated Success Badge */}
                    <div className="flex flex-col items-center text-center">
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", damping: 14, stiffness: 180, delay: 0.1 }}
                            className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400"
                        >
                            <CheckCircle2 className="h-10 w-10 stroke-[2.2]" />
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="mt-6 space-y-2"
                        >
                            <span className="inline-flex items-center rounded-full bg-emerald-100/70 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                                Payment & Order Confirmed
                            </span>
                            <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50 sm:text-3xl">
                                Thank you for your order!
                            </h1>
                            <p className="text-sm text-neutral-500 dark:text-neutral-400 max-w-md mx-auto">
                                We have received your grocery request. Our delivery team is preparing your basket for immediate dispatch.
                            </p>
                        </motion.div>
                    </div>

                    {/* Quick Details Box */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="mt-8 rounded-2xl border border-neutral-100 bg-neutral-50/60 p-4 dark:border-neutral-800 dark:bg-neutral-800/40 sm:p-6"
                    >
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="space-y-1">
                                <span className="text-xs font-medium text-neutral-400 dark:text-neutral-500">
                                    Order Reference
                                </span>
                                <p className="font-mono text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                                    {orderId || "ORD-548921"}
                                </p>
                            </div>

                            <div className="space-y-1">
                                <span className="text-xs font-medium text-neutral-400 dark:text-neutral-500">
                                    Estimated Delivery
                                </span>
                                <div className="flex items-center gap-1.5 text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                                    <Clock className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                    <span>35 – 45 Minutes</span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-4 border-t border-neutral-200/60 pt-4 dark:border-neutral-700/60">
                            <div className="flex items-start gap-2.5 text-xs text-neutral-600 dark:text-neutral-400">
                                <MapPin className="h-4 w-4 shrink-0 text-neutral-400 mt-0.5" />
                                <span>
                                    Delivering to the pin selected on your checkout map. You will receive an SMS confirmation with rider details shortly.
                                </span>
                            </div>
                        </div>
                    </motion.div>

                    {/* Steps Progress */}
                    <div className="mt-8 grid grid-cols-3 gap-2 border-y border-neutral-100 py-6 text-center dark:border-neutral-800">
                        <div className="space-y-1">
                            <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-white text-xs font-bold">
                                1
                            </div>
                            <span className="block text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                                Placed
                            </span>
                        </div>

                        <div className="space-y-1">
                            <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-neutral-200 text-neutral-700 text-xs font-bold dark:bg-neutral-800 dark:text-neutral-300">
                                2
                            </div>
                            <span className="block text-xs font-medium text-neutral-500 dark:text-neutral-400">
                                Packing
                            </span>
                        </div>

                        <div className="space-y-1">
                            <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-neutral-200 text-neutral-700 text-xs font-bold dark:bg-neutral-800 dark:text-neutral-300">
                                3
                            </div>
                            <span className="block text-xs font-medium text-neutral-500 dark:text-neutral-400">
                                On the Way
                            </span>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                        <Link
                            href="/user/orders"
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
                        >
                            <Package className="h-4 w-4" />
                            Track Order
                            <ArrowRight className="h-4 w-4" />
                        </Link>

                        <Link
                            href="/"
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-5 py-3 text-sm font-semibold text-neutral-700 shadow-sm transition hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
                        >
                            <ShoppingBag className="h-4 w-4" />
                            Continue Shopping
                        </Link>
                    </div>
                </motion.div>

                {/* Support Note */}
                <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-xs text-neutral-400 dark:text-neutral-500">
                    <PhoneCall className="h-3.5 w-3.5" /> Need immediate adjustments? Contact support via 24/7 hotline.
                </p>
            </div>
        </div>
    )
}