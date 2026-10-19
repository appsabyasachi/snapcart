"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import Map, {
  Marker,
  NavigationControl,
  type MapRef,
  type MarkerDragEvent,
} from "react-map-gl/maplibre"
import { setWorkerUrl } from "maplibre-gl"
import "maplibre-gl/dist/maplibre-gl.css"
import { motion, AnimatePresence } from "motion/react"
import { LocateFixed, Search, Loader2, MapPin, X } from "lucide-react"

setWorkerUrl("/maplibre-gl-worker.mjs")

export interface MapViewProps {
  position: [number, number] | null // [lat, lng]
  onPositionChange: (position: [number, number]) => void
  onAddressSelect?: (address: string) => void
  defaultCenter?: [number, number]
  zoom?: number
}

interface SearchResult {
  place_id: number
  display_name: string
  lat: string
  lon: string
}

// ফ্রি ওপেন-সোর্স ভেক্টর স্টাইল
const MAP_STYLE_URL = "https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json"

export default function MapView({
  position,
  onPositionChange,
  onAddressSelect,
  defaultCenter = [22.8456, 89.5403], // খুলনা, বাংলাদেশ
  zoom = 14,
}: MapViewProps) {
  const activeLat = position ? position[0] : defaultCenter[0]
  const activeLng = position ? position[1] : defaultCenter[1]

  const mapRef = useRef<MapRef | null>(null)
  const searchContainerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  const [searchQuery, setSearchQuery] = useState("")
  const [results, setResults] = useState<SearchResult[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isLocating, setIsLocating] = useState(false)
  const [showDropdown, setShowDropdown] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(-1)

  // অবস্থান পরিবর্তন হলে ক্যামেরা স্মুথভাবে মুভ করা
  useEffect(() => {
    if (position && mapRef.current) {
      mapRef.current.flyTo({
        center: [position[1], position[0]], // [lon, lat]
        zoom: 15,
        duration: 1200,
        essential: true,
      })
    }
  }, [position])

  // রিভার্স জিওকোডিং
  const reverseGeocode = useCallback(
    async (lat: number, lon: number) => {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`,
          { headers: { "Accept-Language": "en" } }
        )
        if (!res.ok) return
        const data = await res.json()
        if (data.display_name) {
          setSearchQuery(data.display_name)
          onAddressSelect?.(data.display_name)
        }
      } catch (err) {
        console.error("Reverse geocoding error:", err)
      }
    },
    [onAddressSelect]
  )

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // অটো-কমপ্লিট ঠিকানা অনুসন্ধান
  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.length < 3) {
      setResults([])
      setShowDropdown(false)
      return
    }

    const timer = setTimeout(async () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
      abortControllerRef.current = new AbortController()

      setIsLoading(true)
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
            searchQuery
          )}&limit=5&addressdetails=1`,
          {
            signal: abortControllerRef.current.signal,
            headers: { "Accept-Language": "en" },
          }
        )
        const data: SearchResult[] = await res.json()
        setResults(data)
        setShowDropdown(data.length > 0)
        setHighlightedIndex(-1)
      } catch (err: unknown) {
        if ((err as Error).name !== "AbortError") {
          console.error("Geocoding failed:", err)
        }
      } finally {
        setIsLoading(false)
      }
    }, 400)

    return () => {
      clearTimeout(timer)
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [searchQuery])

  const handleSelectLocation = useCallback(
    (item: SearchResult) => {
      const lat = parseFloat(item.lat)
      const lon = parseFloat(item.lon)

      onPositionChange([lat, lon])
      setSearchQuery(item.display_name)
      onAddressSelect?.(item.display_name)
      setShowDropdown(false)
      setHighlightedIndex(-1)

      mapRef.current?.flyTo({
        center: [lon, lat],
        zoom: 16,
        duration: 1200,
        essential: true,
      })
    },
    [onPositionChange, onAddressSelect]
  )

  const handleMarkerDragEnd = useCallback(
    (e: MarkerDragEvent) => {
      const { lat, lng } = e.lngLat
      onPositionChange([lat, lng])
      reverseGeocode(lat, lng)
    },
    [onPositionChange, reverseGeocode]
  )

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.")
      return
    }

    setIsLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude
        const lon = pos.coords.longitude

        onPositionChange([lat, lon])
        reverseGeocode(lat, lon)

        mapRef.current?.flyTo({
          center: [lon, lat],
          zoom: 16,
          duration: 1200,
          essential: true,
        })
        setIsLocating(false)
      },
      (error) => {
        console.error("Location error:", error.message)
        setIsLocating(false)
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showDropdown || results.length === 0) return

    if (e.key === "ArrowDown") {
      e.preventDefault()
      setHighlightedIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1))
    } else if (e.key === "Enter" && highlightedIndex >= 0) {
      e.preventDefault()
      handleSelectLocation(results[highlightedIndex])
    } else if (e.key === "Escape") {
      setShowDropdown(false)
    }
  }

  const handleClearInput = () => {
    setSearchQuery("")
    setResults([])
    setShowDropdown(false)
    inputRef.current?.focus()
  }

  return (
    <div className="relative h-96 w-full overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      {/* Search Bar */}
      <div
        ref={searchContainerRef}
        className="absolute left-3 right-16 top-3 z-10"
      >
        <div className="relative flex items-center">
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => results.length > 0 && setShowDropdown(true)}
            placeholder="Search address, landmark, or street..."
            aria-autocomplete="list"
            className="h-11 w-full rounded-xl border border-neutral-200 bg-white/95 pl-10 pr-10 text-sm text-neutral-800 shadow-lg backdrop-blur-md transition-all placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 dark:border-neutral-700 dark:bg-neutral-900/95 dark:text-neutral-100"
          />
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-neutral-400" />

          <div className="absolute right-3 flex items-center">
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin text-neutral-400" />
            ) : searchQuery.length > 0 ? (
              <button
                type="button"
                onClick={handleClearInput}
                className="rounded-full p-0.5 text-neutral-400 transition-colors hover:bg-neutral-200 hover:text-neutral-600 dark:hover:bg-neutral-700 dark:hover:text-neutral-200"
                aria-label="Clear input"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
        </div>

        <AnimatePresence>
          {showDropdown && results.length > 0 && (
            <motion.ul
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              role="listbox"
              className="mt-1.5 max-h-56 divide-y divide-neutral-100 overflow-hidden overflow-y-auto rounded-xl border border-neutral-200 bg-white/95 shadow-2xl backdrop-blur-md dark:divide-neutral-800 dark:border-neutral-700 dark:bg-neutral-900/95"
            >
              {results.map((item, index) => {
                const isSelected = index === highlightedIndex
                return (
                  <li
                    key={item.place_id}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelectLocation(item)}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    className={`flex cursor-pointer items-start gap-2.5 p-3 text-xs transition-colors ${
                      isSelected
                        ? "bg-blue-50 text-blue-900 dark:bg-blue-950/40 dark:text-blue-200"
                        : "text-neutral-700 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-800/60"
                    }`}
                  >
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
                    <span className="line-clamp-2 leading-relaxed">
                      {item.display_name}
                    </span>
                  </li>
                )
              })}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>

      {/* Locate Me Button */}
      <motion.button
        type="button"
        whileTap={{ scale: 0.95 }}
        whileHover={{ scale: 1.05 }}
        onClick={handleLocateMe}
        disabled={isLocating}
        aria-label="Find my current location"
        className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-xl border border-neutral-200 bg-white/95 text-neutral-700 shadow-lg backdrop-blur-md transition-colors hover:text-blue-600 dark:border-neutral-700 dark:bg-neutral-900/95 dark:text-neutral-200"
      >
        <LocateFixed
          className={`h-5 w-5 ${isLocating ? "animate-spin text-blue-500" : ""}`}
        />
      </motion.button>

      {/* MapLibre Map Canvas */}
      <Map
        ref={mapRef}
        initialViewState={{
          latitude: activeLat,
          longitude: activeLng,
          zoom: zoom,
        }}
        mapStyle={MAP_STYLE_URL}
        style={{ width: "100%", height: "100%" }}
        attributionControl={false}
      >
        <NavigationControl position="bottom-right" showCompass={false} />

        <Marker
          latitude={activeLat}
          longitude={activeLng}
          draggable
          onDragEnd={handleMarkerDragEnd}
          anchor="bottom"
        >
          <div className="group relative flex cursor-grab flex-col items-center active:cursor-grabbing">
            <div className="rounded-md bg-neutral-900/80 px-2 py-0.5 text-[10px] font-medium text-white shadow-md backdrop-blur-sm">
              Your location
            </div>
            <div className="relative">
              <MapPin className="h-8 w-8 text-rose-600 drop-shadow-[0_4px_6px_rgba(225,29,72,0.4)] transition-transform duration-150 group-hover:scale-110" />
              <div className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-rose-600/30 blur-[2px]" />
            </div>
          </div>
        </Marker>
      </Map>
    </div>
  )
}