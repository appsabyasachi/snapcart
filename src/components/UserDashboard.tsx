import React from 'react'
import connectionDB from '@/lib/db'
import Grocery from '@/models/grosary.model'
import GrosaryItemCard, { type IGrocery } from './GrosaryItemCard'
import CategoryBoxSlider from './CategolrySlider'

async function UserDashboard({ userId }: { userId: string }) {
  await connectionDB()

  const groceries = await Grocery.find({})
  const palinGroceries = JSON.parse(JSON.stringify(groceries))
  const dashboardTitle = userId ? 'Fresh picks for you' : 'Fresh picks'

  return (
    <>
      <h2 className="sr-only">{dashboardTitle}</h2>
      <CategoryBoxSlider />

      <h1>Popular Grocery Items</h1>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {palinGroceries.map((item: any) => (
          <GrosaryItemCard key={String(item._id ?? item.name)} item={item} />
        ))}
      </div>
    </>
  )
}

export default UserDashboard
