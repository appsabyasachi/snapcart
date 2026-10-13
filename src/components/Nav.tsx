'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import {
    ShoppingCart,
    Search,
    User,
    Package,
    LogOut,
    ChevronDown,
    Menu,
    X,
    PlusCircle,
    ListOrdered,
    Layers,
} from 'lucide-react'
import { motion, AnimatePresence } from 'motion/react'
import { signOut } from 'next-auth/react'
import { useSelector } from 'react-redux'
import type { RootState } from '@/redux/store'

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
    const [isSidebarOpen, setIsSidebarOpen] = useState(false)
    const dropdownRef = useRef<HTMLDivElement>(null)
    const cartData = useSelector((state: RootState) => state.card.cardData)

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

    // Lock background scroll when mobile sidebar is open
    useEffect(() => {
        if (isSidebarOpen) {
            document.body.style.overflow = 'hidden'
        } else {
            document.body.style.overflow = 'unset'
        }
        return () => {
            document.body.style.overflow = 'unset'
        }
    }, [isSidebarOpen])

    return (
        <>
            <header className="sticky top-0 z-40 bg-gradient-to-r from-emerald-600 via-green-700 to-emerald-900 border-b border-green-800 shadow-md">
                <div className="container mx-auto px-4">
                    <div className="flex items-center justify-between h-16 gap-4">
                        {/* Left: Mobile Menu Toggle & Brand Logo */}
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                aria-label="Toggle menu"
                                onClick={() => setIsSidebarOpen((prev) => !prev)}
                                className="md:hidden p-2 rounded-lg text-emerald-100 hover:text-white hover:bg-emerald-800/60 focus:outline-none"
                            >
                                <Menu className="w-6 h-6" />
                            </button>

                            <Link href="/" className="text-xl font-bold text-white tracking-wide flex items-center gap-1">
                                Snap<span className="text-emerald-300 font-extrabold">Cart</span>
                            </Link>
                        </div>

                        {/* Middle: Search Bar (USER role only) */}
                        {user?.role === 'USER' && (
                            <div className="flex-1 max-w-sm hidden sm:block">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                    <input
                                        type="text"
                                        placeholder="Search groceries..."
                                        className="w-full pl-9 pr-3 py-1.5 bg-white text-gray-900 placeholder-gray-400 rounded-lg text-sm border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
                                    />
                                </div>
                            </div>
                        )}

                        {/* Right: Actions & Role Links */}
                        <div className="flex items-center space-x-2 sm:space-x-4">
                            {/* Admin Navigation items (Desktop) */}
                            {user?.role?.toUpperCase() === 'ADMIN' && (
                                <nav className="hidden md:flex items-center space-x-1 lg:space-x-2 text-sm font-medium">
                                    <Link
                                        href="/admin/add-grocery"
                                        className="text-emerald-100 hover:text-white hover:bg-white/10 px-3 py-1.5 rounded-lg transition-colors duration-150"
                                    >
                                        Add Grocery
                                    </Link>
                                    <Link
                                        href="/admin/view-grocery"
                                        className="text-emerald-100 hover:text-white hover:bg-white/10 px-3 py-1.5 rounded-lg transition-colors duration-150"
                                    >
                                        View Grocery
                                    </Link>
                                    <Link
                                        href="/admin/manage-orders"
                                        className="text-emerald-100 hover:text-white hover:bg-white/10 px-3 py-1.5 rounded-lg transition-colors duration-150"
                                    >
                                        Manage Orders
                                    </Link>
                                </nav>
                            )}

                            {/* Cart Icon */}
                            <Link
                                href="/user/cart"
                                aria-label="Shopping Cart"
                                className="relative text-emerald-100 hover:text-white p-2 rounded-lg hover:bg-emerald-800/40 transition-colors"
                            >
                                <ShoppingCart className="w-5 h-5 sm:w-6 sm:h-6" />
                                <span className="absolute top-1 right-1 bg-amber-500 text-gray-950 text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold shadow-sm">
                                    { cartData.length}
                                </span>
                            </Link>

                            {/* User Dropdown / Sign-in */}
                            {user ? (
                                <div className="relative" ref={dropdownRef}>
                                    <button
                                        type="button"
                                        onClick={() => setOpenItem((prev) => !prev)}
                                        className="flex items-center gap-1.5 p-1 rounded-full hover:ring-2 hover:ring-emerald-300 transition-all focus:outline-none"
                                        aria-expanded={openItem}
                                    >
                                        {user.image && !imgError ? (
                                            <Image
                                                src={user.image}
                                                alt={user.name || 'User profile'}
                                                width={34}
                                                height={34}
                                                className="rounded-full object-cover border border-white/30"
                                                onError={() => setImgError(true)}
                                            />
                                        ) : (
                                            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-emerald-950 text-emerald-200 font-semibold flex items-center justify-center text-sm shadow">
                                                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                                            </div>
                                        )}
                                        <ChevronDown
                                            className={`w-4 h-4 text-emerald-200 transition-transform duration-200 ${openItem ? 'rotate-180' : ''
                                                }`}
                                        />
                                    </button>

                                    <AnimatePresence>
                                        {openItem && (
                                            <motion.div
                                                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                                                transition={{ duration: 0.18 }}
                                                className="absolute right-0 mt-2 w-56 bg-gray-900 border border-gray-800 rounded-xl shadow-2xl py-2 z-50 divide-y divide-gray-800"
                                            >
                                                <div className="px-4 py-2">
                                                    <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                                                    <p className="text-xs text-gray-400 truncate">{user.email}</p>
                                                    <span className="inline-block mt-1 text-[10px] font-medium tracking-wide uppercase px-2 py-0.5 rounded bg-emerald-900/60 text-emerald-300 border border-emerald-700/50">
                                                        {user.role}
                                                    </span>
                                                </div>

                                                <div className="py-1">
                                                    <Link
                                                        href="/profile"
                                                        onClick={() => setOpenItem(false)}
                                                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
                                                    >
                                                        <User className="w-4 h-4 text-emerald-400" />
                                                        My Profile
                                                    </Link>

                                                    {user.role === 'USER' && (
                                                        <Link
                                                            href="/orders"
                                                            onClick={() => setOpenItem(false)}
                                                            className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
                                                        >
                                                            <Package className="w-4 h-4 text-emerald-400" />
                                                            My Orders
                                                        </Link>
                                                    )}
                                                </div>

                                                <div className="pt-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setOpenItem(false)
                                                            void signOut({ redirectTo: '/' })
                                                        }}
                                                        className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-400 hover:bg-red-950/30 hover:text-red-300 text-left transition-colors"
                                                    >
                                                        <LogOut className="w-4 h-4" />
                                                        Logout
                                                    </button>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            ) : (
                                <Link
                                    href="/login"
                                    className="text-sm font-medium text-emerald-950 bg-emerald-200 hover:bg-white px-3.5 py-1.5 rounded-lg transition-colors shadow-sm"
                                >
                                    Sign In
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* Mobile Slide-Out Navigation Drawer */}
            <AnimatePresence>
                {isSidebarOpen && (
                    <div className="fixed inset-0 z-50 md:hidden">
                        {/* Darkened Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            onClick={() => setIsSidebarOpen(false)}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        />

                        {/* Sidebar Container */}
                        <motion.aside
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
                            className="relative w-72 max-w-[85vw] bg-gray-900 h-full p-5 flex flex-col justify-between shadow-2xl border-r border-gray-800 z-10"
                        >
                            <div>
                                <div className="flex items-center justify-between pb-4 border-b border-gray-800 mb-4">
                                    <span className="text-lg font-bold text-white tracking-wide">
                                        Snap<span className="text-emerald-400">Cart</span>
                                    </span>
                                    <button
                                        type="button"
                                        aria-label="Close menu"
                                        onClick={() => setIsSidebarOpen(false)}
                                        className="p-1 rounded-md text-gray-400 hover:text-white hover:bg-gray-800"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>

                                {/* Mobile Search */}
                                {user?.role === 'USER' && (
                                    <div className="relative mb-5">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        <input
                                            type="text"
                                            placeholder="Search..."
                                            className="w-full pl-9 pr-3 py-2 bg-gray-800 text-white rounded-lg text-sm border border-gray-700 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                                        />
                                    </div>
                                )}

                                {/* Mobile Navigation Links */}
                                <nav className="space-y-1">
                                    <Link
                                        href="/"
                                        onClick={() => setIsSidebarOpen(false)}
                                        className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-200 hover:bg-gray-800 hover:text-emerald-400 transition"
                                    >
                                        Home
                                    </Link>

                                    {user?.role === 'ADMIN' && (
                                        <div className="pt-2 border-t border-gray-800 mt-2 space-y-1">
                                            <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                                                Management
                                            </p>
                                            <Link
                                                href="/add-grocery"
                                                onClick={() => setIsSidebarOpen(false)}
                                                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-200 hover:bg-gray-800 hover:text-emerald-400 transition"
                                            >
                                                <PlusCircle className="w-4 h-4" /> Add Grocery
                                            </Link>
                                            <Link
                                                href="/view-grocery"
                                                onClick={() => setIsSidebarOpen(false)}
                                                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-200 hover:bg-gray-800 hover:text-emerald-400 transition"
                                            >
                                                <Layers className="w-4 h-4" /> View Grocery
                                            </Link>
                                            <Link
                                                href="/manage-orders"
                                                onClick={() => setIsSidebarOpen(false)}
                                                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-200 hover:bg-gray-800 hover:text-emerald-400 transition"
                                            >
                                                <ListOrdered className="w-4 h-4" /> Manage Orders
                                            </Link>
                                        </div>
                                    )}

                                    {user?.role === 'USER' && (
                                        <Link
                                            href="/orders"
                                            onClick={() => setIsSidebarOpen(false)}
                                            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-200 hover:bg-gray-800 hover:text-emerald-400 transition"
                                        >
                                            <Package className="w-4 h-4" /> My Orders
                                        </Link>
                                    )}
                                </nav>
                            </div>

                            {/* Bottom Area: User Info & Sign-out / Sign-in */}
                            <div className="pt-4 border-t border-gray-800">
                                {user ? (
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2 truncate">
                                            <div className="w-8 h-8 rounded-full bg-emerald-900 text-emerald-200 font-semibold flex items-center justify-center text-xs">
                                                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                                            </div>
                                            <span className="text-sm font-medium text-gray-200 truncate">{user.name}</span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setIsSidebarOpen(false)
                                                void signOut({ redirectTo: '/' })
                                            }}
                                            className="text-red-400 hover:text-red-300 p-1.5 rounded-lg hover:bg-gray-800"
                                            aria-label="Logout"
                                        >
                                            <LogOut className="w-4 h-4" />
                                        </button>
                                    </div>
                                ) : (
                                    <Link
                                        href="/login"
                                        onClick={() => setIsSidebarOpen(false)}
                                        className="block w-full text-center py-2 px-4 rounded-lg bg-emerald-600 text-white font-medium text-sm hover:bg-emerald-500 transition"
                                    >
                                        Sign In
                                    </Link>
                                )}
                            </div>
                        </motion.aside>
                    </div>
                )}
            </AnimatePresence>
        </>
    )
}