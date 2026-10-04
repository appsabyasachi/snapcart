'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ShoppingCart, Search, User, Package, LogOut, ChevronDown } from 'lucide-react'
import { motion } from 'motion/react'

export interface IUser {
    _id?: string
    name: string
    email: string
    mobile?: string
    image?: string
    role: 'USER' | 'DELIVERY_BOY' | 'ADMIN'
}

export default function Nav({ user }: { user?: IUser | null }) {
    const [openItem, setOpenItem] = useState(false)
    const [imgError, setImgError] = useState(false)
    const dropdownRef = useRef<HTMLDivElement>(null)

    // Close dropdown on outside click
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setOpenItem(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    return (
        <header className="sticky top-0 z-50 bg-gradient-to-r from-green-500 to-green-800 border-b border-green-800">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-between h-16 gap-4">

                    {/* Logo */}
                    <Link href="/" className="text-xl font-bold text-white tracking-wide">
                        Snap<span className="text-indigo-500">Cart</span>
                    </Link>

                    {/* Search Bar */}
                    <div className="flex-1 max-w-sm hidden sm:block">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <motion.input
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                exit={{ scale: 0 }}
                                transition={{ duration: 0.5 }}
                                type="text"
                                placeholder="Search..."
                                className="w-full pl-9 pr-3 py-1.5 bg-white border border-gray-700 rounded-lg text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>
                    </div>

                    {/* Right Actions */}
                    <div className="flex items-center space-x-4">
                        {/* Cart Icon */}
                        <Link href="/cart" className="relative text-gray-300 hover:text-white p-2">
                            <ShoppingCart className="w-6 h-6" />
                            <span className="absolute top-1 right-1 bg-indigo-600 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold">
                                0
                            </span>
                        </Link>

                        {/* User Dropdown */}
                        {user ? (
                            <div className="relative" ref={dropdownRef}>
                                <button
                                    type="button"
                                    onClick={() => setOpenItem((prev) => !prev)}
                                    className="flex items-center gap-1.5 focus:outline-none"
                                >
                                    {user.image && !imgError ? (
                                        <Image
                                            src={user.image}
                                            alt={user.name || 'User profile'}
                                            width={36}
                                            height={36}
                                            className="rounded-full object-cover border border-gray-700"
                                            onError={() => setImgError(true)}
                                        />
                                    ) : (
                                        <div className="w-9 h-9 rounded-full bg-indigo-600 text-white font-semibold flex items-center justify-center text-sm shadow">
                                            {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                                        </div>
                                    )}
                                    <ChevronDown className="w-4 h-4 text-gray-400" />
                                </button>

                                {openItem && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{ duration: 0.5 }}
                                        className="absolute right-0 mt-2 w-52 bg-gray-800 border border-gray-700 rounded-xl shadow-xl py-2 z-50">
                                        <div className="px-4 py-2 border-b border-gray-700/60 mb-1">
                                            <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                                            <p className="text-xs text-gray-400 truncate">{user.email}</p>
                                        </div>

                                        <Link
                                            href="/profile"
                                            onClick={() => setOpenItem(false)}
                                            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                                        >
                                            <User className="w-4 h-4" />
                                            My Profile
                                        </Link>

                                        <Link
                                            href="/orders"
                                            onClick={() => setOpenItem(false)}
                                            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                                        >
                                            <Package className="w-4 h-4" />
                                            My Orders
                                        </Link>

                                        <div className="border-t border-gray-700/60 mt-1 pt-1">
                                            <form action="/api/auth/logout" method="POST">
                                                <button
                                                    type="submit"
                                                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-400 hover:bg-gray-700/50 hover:text-red-300 text-left transition-colors"
                                                >
                                                    <LogOut className="w-4 h-4" />
                                                    Logout
                                                </button>
                                            </form>
                                        </div>
                                    </motion.div>
                                )}
                            </div>
                        ) : (
                            <Link
                                href="/login"
                                className="text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 rounded-lg transition-colors"
                            >
                                Sign In
                            </Link>
                        )}
                    </div>

                </div>
            </div>
        </header>
    )
}