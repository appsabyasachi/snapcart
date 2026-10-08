"use client"

import { useRef, useState, useEffect, useCallback } from 'react'
import {
  Apple,
  Egg,
  Croissant,
  Fish,
  Coffee,
  Wheat,
  Sparkles,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  type LucideIcon,
} from 'lucide-react'
import { motion, useInView } from 'motion/react'

interface CategoryItem {
  id: string
  name: string
  icon: LucideIcon
  color: string
  text: string
  darkBg: string
}

const CATEGORIES: CategoryItem[] = [
  {
    id: 'fruits-veg',
    name: 'Fruits & Vegetables',
    icon: Apple,
    color: 'bg-emerald-100',
    text: 'text-emerald-600 dark:text-emerald-400',
    darkBg: 'dark:bg-emerald-950/40',
  },
  {
    id: 'dairy-eggs',
    name: 'Dairy & Eggs',
    icon: Egg,
    color: 'bg-amber-100',
    text: 'text-amber-600 dark:text-amber-400',
    darkBg: 'dark:bg-amber-950/40',
  },
  {
    id: 'bakery-snacks',
    name: 'Bakery & Snacks',
    icon: Croissant,
    color: 'bg-orange-100',
    text: 'text-orange-600 dark:text-orange-400',
    darkBg: 'dark:bg-orange-950/40',
  },
  {
    id: 'meat-seafood',
    name: 'Meat & Seafood',
    icon: Fish,
    color: 'bg-rose-100',
    text: 'text-rose-600 dark:text-rose-400',
    darkBg: 'dark:bg-rose-950/40',
  },
  {
    id: 'beverages',
    name: 'Beverages',
    icon: Coffee,
    color: 'bg-sky-100',
    text: 'text-sky-600 dark:text-sky-400',
    darkBg: 'dark:bg-sky-950/40',
  },
  {
    id: 'rice-dal-spices',
    name: 'Rice, Dal & Spices',
    icon: Wheat,
    color: 'bg-yellow-100',
    text: 'text-yellow-700 dark:text-yellow-400',
    darkBg: 'dark:bg-yellow-950/40',
  },
  {
    id: 'household-cleaning',
    name: 'Household & Cleaning',
    icon: Sparkles,
    color: 'bg-teal-100',
    text: 'text-teal-600 dark:text-teal-400',
    darkBg: 'dark:bg-teal-950/40',
  },
  {
    id: 'others',
    name: 'Others',
    icon: MoreHorizontal,
    color: 'bg-gray-100',
    text: 'text-gray-600 dark:text-gray-400',
    darkBg: 'dark:bg-gray-850/60',
  },
]

interface CategoryBoxSliderProps {
  onSelectCategory?: (category: CategoryItem) => void
  autoSlideInterval?: number // Interval in milliseconds (default: 3000ms)
}

export default function CategoryBoxSlider({
  onSelectCategory,
  autoSlideInterval = 3000,
}: CategoryBoxSliderProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  // Activates only when the component is scrolled into view
  const isInView = useInView(containerRef, {
    margin: '0px 0px -60px 0px',
  })

  const [isInteracting, setIsInteracting] = useState(false)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(true)

  // Check scroll boundary limits
  const updateScrollBounds = useCallback(() => {
    if (!trackRef.current) return
    const { scrollLeft, scrollWidth, clientWidth } = trackRef.current
    setCanScrollLeft(scrollLeft > 5)
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 5)
  }, [])

  // Manual scroll action
  const scroll = useCallback((direction: 'left' | 'right') => {
    if (!trackRef.current) return
    const cardWidth = 220
    const scrollAmount = direction === 'left' ? -cardWidth : cardWidth

    trackRef.current.scrollBy({
      left: scrollAmount,
      behavior: 'smooth',
    })
  }, [])

  // Auto-slide loop: runs only while in view and not being hovered/dragged
  useEffect(() => {
    if (!isInView || isInteracting) return

    const timer = setInterval(() => {
      if (!trackRef.current) return
      const { scrollLeft, scrollWidth, clientWidth } = trackRef.current

      // If reached the end, smoothly wrap back to the beginning
      if (scrollLeft >= scrollWidth - clientWidth - 10) {
        trackRef.current.scrollTo({ left: 0, behavior: 'smooth' })
      } else {
        trackRef.current.scrollBy({ left: 220, behavior: 'smooth' })
      }
    }, autoSlideInterval)

    return () => clearInterval(timer)
  }, [isInView, isInteracting, autoSlideInterval])

  return (
    <div
      ref={containerRef}
      className="w-full max-w-5xl mx-auto rounded-2xl border border-gray-200 dark:border-gray-800 bg-white/70 dark:bg-gray-900/60 shadow-sm backdrop-blur-md p-4 sm:p-5"
    >
      {/* Box Header with Navigation Controls */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-gray-100">
            Browse by Category
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Swipe or use controls to explore
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => scroll('left')}
            disabled={!canScrollLeft}
            aria-label="Previous categories"
            className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scroll('right')}
            disabled={!canScrollRight}
            aria-label="Next categories"
            className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Track / Box */}
      <div
        ref={trackRef}
        onScroll={updateScrollBounds}
        onMouseEnter={() => setIsInteracting(true)}
        onMouseLeave={() => setIsInteracting(false)}
        onTouchStart={() => setIsInteracting(true)}
        onTouchEnd={() => setIsInteracting(false)}
        className="flex gap-3 overflow-x-auto scrollbar-none scroll-smooth pb-1 -mx-1 px-1 snap-x snap-mandatory"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon
          return (
            <motion.button
              key={cat.id}
              type="button"
              whileHover={{ y: -3, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelectCategory?.(cat)}
              className={`flex items-center gap-3 w-52 sm:w-56 p-3 mt-1 rounded-xl border border-gray-150 dark:border-gray-800/80 bg-gray-50/80 dark:bg-gray-850/50 ${cat.darkBg} snap-start shrink-0 text-left transition-colors hover:border-emerald-500 dark:hover:border-emerald-400 cursor-pointer`}
            >
              <div
                className={`p-2.5 rounded-lg shrink-0 ${cat.color} ${cat.text} dark:bg-opacity-20`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <span className="block text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
                  {cat.name}
                </span>
                <span className="text-xs text-gray-400 dark:text-gray-500">
                  Explore items
                </span>
              </div>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}