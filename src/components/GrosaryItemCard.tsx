// components/GroceryItemCard.tsx
"use client"

import { useState } from 'react';
import { motion } from 'motion/react';
import Image from 'next/image';
import { Plus, Minus, ImageOff, ShoppingBag } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { addToCart, setCartQuantity } from '@/redux/cardSlice';
import type { AppDispatch } from '@/redux/store';

export interface IGrocery {
  _id?: string;
  name: string;
  quantity: number;
  price: number;
  category: string;
  image?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface GroceryItemCardProps {
  item: IGrocery;
  onAddToCart?: (item: IGrocery, quantity: number) => void;
  onUpdateCartQuantity?: (item: IGrocery, quantity: number) => void;
}

export default function GroceryItemCard({
  item,
  onAddToCart,
  onUpdateCartQuantity,
}: GroceryItemCardProps) {
  const [selectedQty, setSelectedQty] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const dispatch = useDispatch<AppDispatch>();

  const imageSrc = item.image && item.image.trim() ? item.image : null;
  const isOutOfStock = item.quantity <= 0;
  const maxStock = Math.max(1, item.quantity);

  const updateQuantity = (quantity: number) => {
    setSelectedQty(quantity);
    if (isAdded) {
      if (onUpdateCartQuantity) {
        onUpdateCartQuantity(item, quantity);
      } else {
        dispatch(setCartQuantity({ _id: item._id, cartQuantity: quantity }));
      }
    }
  };

  const handleIncrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    updateQuantity(Math.min(selectedQty + 1, maxStock));
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    updateQuantity(Math.max(selectedQty - 1, 1));
  };

  const handleAddToCart = () => {
    if (isOutOfStock || isAdded) return;
    if (onAddToCart) {
      onAddToCart(item, selectedQty);
    } else {
      dispatch(addToCart({ ...item, cartQuantity: selectedQty }));
    }
    setIsAdded(true);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false }}
      transition={{ duration: 0.25 }}
      whileHover={{ y: -3 }}
      className="group flex h-full flex-col justify-between overflow-hidden rounded-xl border border-slate-200/90 bg-white p-2 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-2.5 dark:border-slate-800 dark:bg-slate-900"
    >
      {/* Product Image & Badges */}
      <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-slate-50 dark:bg-slate-800/40">
        <span className="absolute left-1.5 top-1.5 z-10 max-w-[70%] truncate rounded bg-white/90 px-1.5 py-0.5 text-[9px] font-medium tracking-tight text-slate-600 shadow-2xs backdrop-blur-xs dark:bg-slate-900/90 dark:text-slate-300">
          {item.category}
        </span>

        {isOutOfStock ? (
          <span className="absolute right-1.5 top-1.5 z-10 rounded bg-rose-500/95 px-1.5 py-0.5 text-[9px] font-semibold text-white">
            Sold out
          </span>
        ) : item.quantity <= 5 ? (
          <span className="absolute right-1.5 top-1.5 z-10 rounded bg-amber-500/90 px-1.5 py-0.5 text-[9px] font-semibold text-white">
            Low stock
          </span>
        ) : null}

        {imageSrc ? (
          <div className="relative h-full w-full">
            <Image
              src={imageSrc}
              alt={item.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 16vw"
              className="object-contain p-2 transition-transform duration-300 ease-out group-hover:scale-105"
              loading="lazy"
            />
          </div>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-slate-400">
            <ImageOff className="h-4 w-4 stroke-[1.5]" />
            <span className="text-[9px]">No photo</span>
          </div>
        )}
      </div>

      {/* Details */}
      <div className="mt-2 flex flex-1 flex-col justify-between">
        <div>
          <h3 
            title={item.name}
            className="line-clamp-1 text-xs font-semibold text-slate-900 transition-colors group-hover:text-emerald-600 dark:text-slate-100 dark:group-hover:text-emerald-400"
          >
            {item.name}
          </h3>

          <p className="mt-0.5 text-[10px] text-slate-400">
            {isOutOfStock ? "Unavailable" : `Stock: ${item.quantity}`}
          </p>
        </div>

        {/* Pricing & Actions */}
        <div className="mt-2 space-y-1.5 border-t border-slate-100 pt-1.5 dark:border-slate-800/80">
          <div className="flex items-center justify-between">
            <div className="flex items-baseline">
              <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">$</span>
              <span className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white">
                {item.price.toFixed(2)}
              </span>
            </div>

          </div>

          {isAdded ? (
            <div className="flex h-7 items-center justify-between rounded-md border border-emerald-200 bg-emerald-50 px-2 dark:border-emerald-800 dark:bg-emerald-950/40">
              <button
                type="button"
                onClick={handleDecrement}
                disabled={selectedQty <= 1}
                aria-label="Decrease quantity"
                className="flex h-6 w-6 items-center justify-center rounded text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-30 dark:text-emerald-300 dark:hover:bg-emerald-900"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                {selectedQty}
              </span>
              <button
                type="button"
                onClick={handleIncrement}
                disabled={selectedQty >= maxStock}
                aria-label="Increase quantity"
                className="flex h-6 w-6 items-center justify-center rounded text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-30 dark:text-emerald-300 dark:hover:bg-emerald-900"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          ) : (
            <motion.button
              whileTap={{ scale: isOutOfStock ? 1 : 0.95 }}
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className={`flex h-7 w-full items-center justify-center gap-1 rounded-md text-[11px] font-medium transition-colors ${
                isOutOfStock
                  ? "cursor-not-allowed bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500"
                  : "bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600"
              }`}
            >
              <ShoppingBag className="h-3 w-3" />
              <span>{isOutOfStock ? "Out of Stock" : "Add"}</span>
            </motion.button>
          )}
        </div>
      </div>
    </motion.article>
  );
}