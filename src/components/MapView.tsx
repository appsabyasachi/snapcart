"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import L, { type LeafletEvent, type LatLngExpression, type Marker as LeafletMarker } from "leaflet"
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet"
import { motion, AnimatePresence } from "motion/react"
import { LocateFixed, Search, Loader2, MapPin, X } from "lucide-react"

import "leaflet/dist/leaflet.css"

export interface MapViewProps {
  position: [number, number] | null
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

const customMarkerIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/128/684/684908.png",
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -32],
})

// Handles camera shifts only on intentional recenters (not continuous marker drags)
function MapCameraController({
  target,
  zoomLevel = 16,
}: {
  target: [number, number] | null
  zoomLevel?: number
}) {
  const map = useMap()

  useEffect(() => {
    if (target) {
      map.flyTo(target as LatLngExpression, zoomLevel, {
        duration: 1.2,
        easeLinearity: 0.25,
      })
    }
  }, [map, target, zoomLevel])

  return null
}

function DraggableMarker({
  position,
  onPositionChange,
}: {
  position: [number, number]
  onPositionChange: (position: [number, number]) => void
}) {
  return (
    <Marker
      icon={customMarkerIcon}
      position={position}
      draggable
      eventHandlers={{
        dragend: (event: LeafletEvent) => {
          const marker = event.target as LeafletMarker
          const { lat, lng } = marker.getLatLng()
          onPositionChange([lat, lng])
        },
      }}
    >
      <Popup className="font-sans text-xs">Selected location</Popup>
    </Marker>
  )
}

export default function MapView({
  position,
  onPositionChange,
  onAddressSelect,
  defaultCenter = [51.505, -0.09], // London fallback
  zoom = 14,
}: MapViewProps) {
  const activePosition: [number, number] = position ?? defaultCenter

  const [searchQuery, setSearchQuery] = useState("")
  const [results, setResults] = useState<SearchResult[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isLocating, setIsLocating] = useState(false)
  const [showDropdown, setShowDropdown] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(-1)
  const [panTarget, setPanTarget] = useState<[number, number] | null>(null)

  const searchContainerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  // Reverse geocodes [lat, lon] to a human-readable address string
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

  // Close dropdown on outside click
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

  // Debounced address search with AbortController for race condition protection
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

  // Select location from suggestion list
  const handleSelectLocation = useCallback(
    (item: SearchResult) => {
      const lat = parseFloat(item.lat)
      const lon = parseFloat(item.lon)
      const coords: [number, number] = [lat, lon]

      onPositionChange(coords)
      setPanTarget(coords)
      setSearchQuery(item.display_name)
      onAddressSelect?.(item.display_name)
      setShowDropdown(false)
      setHighlightedIndex(-1)
    },
    [onPositionChange, onAddressSelect]
  )

  // Handle marker drag completion
  const handleMarkerDrag = (newCoords: [number, number]) => {
    onPositionChange(newCoords)
    reverseGeocode(newCoords[0], newCoords[1])
  }

  // Geolocation trigger
  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.")
      return
    }

    setIsLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: [number, number] = [
          pos.coords.latitude,
          pos.coords.longitude,
        ]
        onPositionChange(coords)
        setPanTarget(coords)
        reverseGeocode(coords[0], coords[1])
        setIsLocating(false)
      },
      (error) => {
        console.error("Location retrieval failed:", error.message)
        setIsLocating(false)
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  // Keyboard navigation for dropdown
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
    <div className="relative w-full h-96 rounded-2xl overflow-hidden border border-neutral-200 shadow-sm bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900">
      {/* Search Input Container */}
      <div
        ref={searchContainerRef}
        className="absolute top-3 left-3 right-16 z-[1000]"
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
            className="w-full h-11 pl-10 pr-10 text-sm bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md rounded-xl border border-neutral-200 dark:border-neutral-700 shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all text-neutral-800 dark:text-neutral-100 placeholder:text-neutral-400"
          />
          <Search className="absolute left-3 w-4 h-4 text-neutral-400 pointer-events-none" />

          {/* Loading or Clear Icon */}
          <div className="absolute right-3 flex items-center">
            {isLoading ? (
              <Loader2 className="w-4 h-4 text-neutral-400 animate-spin" />
            ) : searchQuery.length > 0 ? (
              <button
                type="button"
                onClick={handleClearInput}
                className="p-0.5 rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 transition-colors"
                aria-label="Clear input"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : null}
          </div>
        </div>

        {/* Suggestion Dropdown */}
        <AnimatePresence>
          {showDropdown && results.length > 0 && (
            <motion.ul
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              role="listbox"
              className="mt-1.5 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md rounded-xl border border-neutral-200 dark:border-neutral-700 shadow-2xl overflow-hidden max-h-56 overflow-y-auto divide-y divide-neutral-100 dark:divide-neutral-800"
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
                    className={`p-3 text-xs flex items-start gap-2.5 cursor-pointer transition-colors ${isSelected
                        ? "bg-blue-50 text-blue-900 dark:bg-blue-950/40 dark:text-blue-200"
                        : "text-neutral-700 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-800/60"
                      }`}
                  >
                    <MapPin className="w-4 h-4 shrink-0 text-blue-500 mt-0.5" />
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

      {/* Locate Me Action Button */}
      <motion.button
        type="button"
        whileTap={{ scale: 0.95 }}
        whileHover={{ scale: 1.05 }}
        onClick={handleLocateMe}
        disabled={isLocating}
        aria-label="Find my current location"
        className="absolute top-3 right-3 z-[1000] w-11 h-11 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md rounded-xl border border-neutral-200 dark:border-neutral-700 shadow-lg flex items-center justify-center text-neutral-700 dark:text-neutral-200 hover:text-blue-600 transition-colors"
      >
        <LocateFixed
          className={`w-5 h-5 ${isLocating ? "animate-spin text-blue-500" : ""}`}
        />
      </motion.button>

      {/* Map Surface */}
      <MapContainer
        center={activePosition}
        zoom={zoom}
        scrollWheelZoom
        zoomControl={false}
        className="h-full w-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapCameraController target={panTarget} zoomLevel={16} />
        <DraggableMarker
          position={activePosition}
          onPositionChange={handleMarkerDrag}
        />
      </MapContainer>
    </div>
  )
}