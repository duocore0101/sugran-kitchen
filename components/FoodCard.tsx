'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCart } from '@/context/CartContext'

interface FoodCardProps {
  id: string
  name: string
  price: number
  mrp?: number
  discount_percent?: number
  image: string
  description: string
  quantity: number
}

export default function FoodCard({ id, name, price, mrp, discount_percent, image, description, quantity }: FoodCardProps) {
  const { addToCart } = useCart()
  
  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault()
    addToCart({ id, name, price, image })
  }

  return (
    <div className="w-[calc(50%-0.5rem)] md:w-[calc(33.33%-1rem)] lg:w-[calc(20%-1.2rem)] max-w-[280px] group flex flex-col h-full bg-white shadow-sm hover:shadow-md transition-shadow border border-gray-50 rounded-2xl p-2 md:p-3 relative">
      {/* Stock Badge */}
      <div className="absolute top-4 right-4 z-10">
        {quantity <= 0 ? (
          <span className="bg-red-100 text-red-600 text-[10px] font-bold px-2 py-1 rounded-full shadow-sm border border-red-200">
            Out of Stock
          </span>
        ) : quantity <= 5 ? (
          <span className="bg-yellow-100 text-yellow-800 text-[10px] font-bold px-2 py-1 rounded-full shadow-sm border border-yellow-200">
            {quantity} left
          </span>
        ) : null}
      </div>

      <Link href={`/product/${id}`} className="relative aspect-square md:aspect-[4/5] w-full overflow-hidden block bg-cream mb-3 md:mb-5 rounded-xl md:rounded-2xl">
        <Image 
          src={image || '/images/food_scallops.png'} 
          alt={name} 
          fill 
          className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
        />
        {discount_percent && discount_percent > 0 && (
          <div className="absolute top-4 left-4 bg-primary text-white text-xs font-semibold tracking-wider px-3 py-1.5 uppercase">
            {discount_percent}% OFF
          </div>
        )}
      </Link>
      
      <div className="flex flex-col flex-grow text-center px-2 md:px-5 pb-3 md:pb-5">
        <Link href={`/product/${id}`}>
          <h3 className="font-serif text-lg md:text-xl text-primary mb-1 md:mb-2 hover:text-primary-light transition-colors line-clamp-2 md:line-clamp-none">{name}</h3>
        </Link>
        <p className="text-[10px] md:text-xs text-gray-500 font-light mb-3 md:mb-4 px-1 md:px-2 line-clamp-2 hidden sm:block">{description}</p>
        
        <div className="flex flex-col items-center justify-center gap-1 mb-4 md:mb-5">
          <div className="flex items-center gap-2">
            <span className="font-sans font-medium text-gray-900 text-lg md:text-xl">₹{price}</span>
            {mrp && mrp > price && (
              <span className="text-gray-400 line-through text-xs md:text-sm font-light">₹{mrp}</span>
            )}
          </div>
          {discount_percent ? (
            <span className="text-pink-600 font-bold text-[10px] md:text-xs tracking-wide">
              {discount_percent}% OFF
            </span>
          ) : null}
        </div>
        
        <button 
          onClick={handleAdd} 
          disabled={quantity <= 0}
          className="w-full border border-primary text-primary hover:bg-primary hover:text-white disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-primary transition-all duration-300 py-2 md:py-3 text-[10px] md:text-sm font-medium tracking-widest uppercase mt-auto rounded-xl"
        >
          {quantity > 0 ? 'Add to Cart' : 'Sold Out'}
        </button>
      </div>
    </div>
  )
}
