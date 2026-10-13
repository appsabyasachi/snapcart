"use client"

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useDispatch, useSelector } from 'react-redux'
import { motion, AnimatePresence } from 'motion/react'
import { ArrowLeft, Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react'

// Redux actions & types
import { removeFromCart, setCartQuantity } from '@/redux/cardSlice'
import type { AppDispatch, RootState } from '@/redux/store'

export default function Cart() {
  const dispatch = useDispatch<AppDispatch>()

  const { cardData: cartData, subTotal, deliveryFee, finalTotal } = useSelector(
    (state: RootState) => state.card
  )

  const handleUpdateQuantity = (id: string | undefined, currentQty: number, change: number) => {
    const nextQty = currentQty + change
    if (!id) return
    if (nextQty <= 0) {
      dispatch(removeFromCart(id))
    } else {
      dispatch(setCartQuantity({ _id: id, cartQuantity: nextQty }))
    }
  }

  return (
    <div className="min-h-screen bg-neutral-50/60 px-4 py-8 text-neutral-900 antialiased sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Navigation Header */}
        <div className="mb-8 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-950"
          >
            <ArrowLeft className="h-4 w-4" />
            Continue shopping
          </Link>
          <span className="text-xs uppercase tracking-widest text-neutral-400">
            {cartData.length} {cartData.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        <motion.h1
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-semibold tracking-tight text-neutral-950 sm:text-4xl"
        >
          Your Shopping Cart
        </motion.h1>

        {cartData.length === 0 ? (
          /* Empty State */
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25 }}
            className="mt-16 flex flex-col items-center justify-center rounded-3xl border border-dashed border-neutral-200 bg-white p-12 text-center shadow-xs"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-400">
              <ShoppingBag className="h-8 w-8 stroke-[1.5]" />
            </div>
            <h3 className="mt-4 text-lg font-medium text-neutral-900">Your cart is empty</h3>
            <p className="mt-1 max-w-sm text-sm text-neutral-500">
              Looks like you haven&apos;t added anything yet. Explore our latest collection to find something you like.
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex items-center justify-center rounded-xl bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-all hover:bg-neutral-800 active:scale-[0.98]"
            >
              Start shopping
            </Link>
          </motion.div>
        ) : (
          /* Active Cart Grid */
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            {/* Items List */}
            <div className="space-y-4 lg:col-span-8">
              <AnimatePresence mode="popLayout">
                {cartData.map((item) => {
                  const qty = item.cartQuantity
                  return (
                    <motion.div
                      key={item._id ?? item.name}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}
                      className="group flex flex-col gap-4 rounded-2xl border border-neutral-200/80 bg-white p-4 shadow-2xs transition-shadow sm:flex-row sm:items-center sm:gap-6 sm:p-5"
                    >
                      {/* Product Thumbnail */}
                      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-neutral-100 sm:h-28 sm:w-28">
                        <Image
                          src={item.image || '/file.svg'}
                          alt={item.name}
                          fill
                          sizes="(max-width: 640px) 96px, 112px"
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>

                      {/* Product Details */}
                      <div className="flex flex-1 flex-col justify-between self-stretch">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h2 className="font-medium text-neutral-900 sm:text-base">
                              {item.name}
                            </h2>
                            <p className="mt-1 text-sm text-neutral-500">
                              ${item.price.toFixed(2)} each
                            </p>
                          </div>
                          <span className="text-base font-semibold text-neutral-950 sm:text-lg">
                            ${(item.price * qty).toFixed(2)}
                          </span>
                        </div>

                        {/* Controls Bar */}
                        <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-3 sm:mt-0 sm:border-0 sm:pt-0">
                          {/* Quantity Selector */}
                          <div className="inline-flex items-center rounded-lg border border-neutral-200 bg-neutral-50/50 p-1">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() => handleUpdateQuantity(item._id, qty, -1)}
                              className="flex h-7 w-7 items-center justify-center rounded-md text-neutral-600 transition-colors hover:bg-white hover:text-neutral-950 hover:shadow-2xs"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-8 text-center text-xs font-semibold text-neutral-900">
                              {qty}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() => handleUpdateQuantity(item._id, qty, 1)}
                              className="flex h-7 w-7 items-center justify-center rounded-md text-neutral-600 transition-colors hover:bg-white hover:text-neutral-950 hover:shadow-2xs"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          {/* Delete Item */}
                          <button
                            type="button"
                            aria-label={`Remove ${item.name} from cart`}
                            onClick={() => item._id && dispatch(removeFromCart(item._id))}
                            className="inline-flex items-center gap-1.5 rounded-lg p-2 text-xs font-medium text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="hidden sm:inline">Remove</span>
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>

            {/* Order Summary Sidebar */}
            <aside className="sticky top-6 rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-2xs lg:col-span-4">
              <h2 className="text-lg font-semibold text-neutral-900">Order Summary</h2>

              <dl className="mt-5 space-y-3 text-sm text-neutral-600">
                <div className="flex justify-between">
                  <dt>subTotal</dt>
                  <dd className="font-medium text-neutral-900">${subTotal.toFixed(2)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Estimated deliveryFee</dt>
                  <dd className="font-medium text-neutral-900">
                    {deliveryFee === 0 ? (
                      <span className="font-semibold text-emerald-600">Free</span>
                    ) : (
                      `$${deliveryFee.toFixed(2)}`
                    )}
                  </dd>
                </div>
                <div className="border-t border-neutral-100 pt-3">
                  <div className="flex justify-between text-base font-semibold text-neutral-950">
                    <dt>Total</dt>
                    <dd>${finalTotal.toFixed(2)}</dd>
                  </div>
                </div>
              </dl>

              <Link
                href="/user/checkout"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-950 py-3 text-sm font-medium text-white shadow-xs transition-transform duration-150 hover:bg-neutral-800 active:scale-[0.99]"
              >
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </Link>
            </aside>
          </div>
        )}
      </div>
    </div>
  )
}