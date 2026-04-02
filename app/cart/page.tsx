'use client'

import { useState } from 'react'

import Link from 'next/link'
import { ArrowLeft, Trash2 } from 'lucide-react'
import Image from 'next/image'
import { useCart } from '@/context/CartContext'

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, totalPrice, finalPrice, discountPercent, applyCoupon } = useCart()
  const [couponCode, setCouponCode] = useState('')
  const [loadingCode, setLoadingCode] = useState(false)

  const handleApplyCoupon = async () => {
    if (!couponCode) return
    setLoadingCode(true)
    await applyCoupon(couponCode)
    setLoadingCode(false)
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/menu" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ArrowLeft size={24} />
        </Link>
        <h1 className="font-serif text-4xl text-primary">Your Cart</h1>
      </div>

      {cart.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="md:col-span-2 space-y-8">
            {cart.map((item) => (
              <div key={item.id} className="flex gap-6 border-b border-gray-100 pb-8 last:border-0">
                <div className="relative w-32 h-32 flex-shrink-0 bg-cream">
                  <Image src={item.image} alt={item.name} fill className="object-cover" />
                </div>
                <div className="flex-grow flex flex-col justify-between py-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-serif text-xl tracking-wide text-gray-900">{item.name}</h3>
                      <p className="text-gray-500 font-light text-sm mt-1">Rs. {item.price}</p>
                    </div>
                    <button onClick={() => removeFromCart(item.id)} className="text-gray-400 hover:text-red-500 transition-colors p-1">
                      <Trash2 size={20} strokeWidth={1.5} />
                    </button>
                  </div>
                  
                  <div className="flex items-center gap-6 mt-auto">
                    <div className="flex items-center gap-4 border border-gray-200 px-3 py-1.5">
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="text-gray-500 hover:text-primary transition-colors text-lg font-light">-</button>
                      <span className="w-4 text-center font-medium text-sm">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="text-gray-500 hover:text-primary transition-colors text-lg font-light">+</button>
                    </div>
                    <span className="font-medium text-primary ml-auto">Rs. {item.price * item.quantity}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

            <div className="bg-cream p-8 h-fit">
              <h3 className="font-serif text-2xl mb-8">Summary</h3>
              
              <div className="flex gap-2 mb-8">
                <input 
                   type="text" 
                   value={couponCode} 
                   onChange={(e) => setCouponCode(e.target.value)} 
                   placeholder="Promo Code" 
                   className="w-full border border-gray-200 px-4 py-2 font-light text-sm outline-none focus:border-primary uppercase"
                />
                <button 
                   onClick={handleApplyCoupon}
                   disabled={loadingCode || !couponCode}
                   className="bg-gray-900 text-white px-4 py-2 text-sm font-medium hover:bg-gray-800 disabled:opacity-50"
                >
                  Apply
                </button>
              </div>

              <div className="space-y-4 mb-8 text-sm font-light">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>Rs. {totalPrice.toFixed(2)}</span>
                </div>
                
                {discountPercent > 0 && (
                  <div className="flex justify-between text-primary font-medium">
                    <span>Discount ({discountPercent}%)</span>
                    <span>-Rs. {(totalPrice * (discountPercent/100)).toFixed(2)}</span>
                  </div>
                )}
                
                <div className="flex justify-between text-gray-600">
                  <span>Delivery Premium</span>
                  <span>Rs. 150.00</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Taxes (5%)</span>
                  <span>Rs. {( (totalPrice - (totalPrice * (discountPercent/100))) * 0.05 ).toFixed(2)}</span>
                </div>
                <div className="w-full h-[1px] bg-gray-200 my-6"></div>
                <div className="flex justify-between text-lg font-medium">
                  <span>Total</span>
                  <span className="text-primary">Rs. {finalPrice.toFixed(2)}</span>
                </div>
              </div>
              
              <Link href="/checkout" className="w-full inline-block text-center bg-primary hover:bg-primary-dark text-white py-4 uppercase tracking-widest text-sm font-medium transition-all shadow-xl shadow-primary/20">
                Proceed to Checkout
              </Link>
            </div>
        </div>
      ) : (
        <div className="text-center py-32 bg-cream">
          <p className="font-serif text-2xl text-gray-500 mb-6 tracking-wide">Your cart is elegantly empty.</p>
          <Link href="/menu" className="text-primary tracking-widest uppercase font-medium text-sm hover:text-primary-dark border-b border-primary pb-1">
            Browse the Menu
          </Link>
        </div>
      )}
    </div>
  )
}
