"use client"

import { ArrowRight, Bike, ShoppingBasket } from "lucide-react"
import { motion, type Variants } from "motion/react"

interface WelcomeProps {
  nextStep: (step: number) => void
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.1,
    },
  },
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.21, 0.47, 0.32, 0.98] },
  },
}

export default function Welcome({ nextStep }: WelcomeProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-emerald-50/50 via-white to-gray-50 px-4 py-12">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="mx-auto flex max-w-xl flex-col items-center text-center"
      >
        {/* Brand Header */}
        <motion.div
          variants={itemVariants}
          className="mb-4 flex items-center justify-center gap-3"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 shadow-sm md:h-14 md:w-14">
            <ShoppingBasket className="h-7 w-7 md:h-8 md:w-8" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-emerald-800 md:text-5xl">
            Snapcart
          </h1>
        </motion.div>

        {/* Description */}
        <motion.p
          variants={itemVariants}
          className="text-base leading-relaxed text-gray-600 md:text-lg"
        >
          Your one-stop destination for effortless everyday grocery delivery.
          Enjoy intuitive shopping, personalized picks, and instant checkout
          delivered right to your door.
        </motion.p>

        {/* Feature Icons / Badge */}
        <motion.div
          variants={itemVariants}
          className="my-8 flex items-center justify-center gap-4"
        >
          <div className="flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-800 shadow-sm">
            <ShoppingBasket className="h-5 w-5 text-emerald-600" />
            <span>Fresh Groceries</span>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-amber-100 bg-amber-50 px-4 py-2 text-sm font-medium text-amber-800 shadow-sm">
            <Bike className="h-5 w-5 text-amber-600" />
            <span>Fast Delivery</span>
          </div>
        </motion.div>

        {/* Action Button */}
        <motion.div variants={itemVariants} className="w-full sm:w-auto">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => nextStep(2)}
            className="group flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-emerald-600/25 transition-colors hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-500/20 sm:w-auto"
          >
            <span>Get Started</span>
            <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
          </motion.button>
        </motion.div>
      </motion.div>
    </main>
  )
}