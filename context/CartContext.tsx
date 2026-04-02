'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabaseClient'

export interface CartItem {
  id: string
  name: string
  price: number
  image: string
  quantity: number
}

interface CartContextType {
  cart: CartItem[]
  addToCart: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void
  removeFromCart: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
  clearCart: () => void
  totalItems: number
  totalPrice: number
  finalPrice: number
  discountPercent: number
  applyCoupon: (code: string) => Promise<boolean>
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([])
  const [discountPercent, setDiscountPercent] = useState(0)

  // Load from local storage
  useEffect(() => {
    const savedCart = localStorage.getItem('kitchen_sugran_cart')
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart))
      } catch (e) {}
    }
  }, [])

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('kitchen_sugran_cart', JSON.stringify(cart))
  }, [cart])

  const addToCart = (product: Omit<CartItem, 'quantity'>, quantity = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id)
      if (existing) {
        toast.success(`Updated ${product.name} quantity in cart`)
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
        )
      }
      toast.success(`Added ${product.name} to cart`)
      return [...prev, { ...product, quantity }]
    })
  }

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id))
    toast.info('Item removed from cart')
  }

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id)
      return
    }
    setCart(prev => prev.map(item => item.id === id ? { ...item, quantity } : item))
  }

  const clearCart = () => {
    setCart([])
    setDiscountPercent(0)
  }

  const applyCoupon = async (code: string) => {
    try {
      const { data, error } = await supabase
        .from('coupons')
        .select('*')
        .eq('code', code.toUpperCase())
        .eq('is_active', true)
        .single()
        
      if (error || !data) {
        toast.error('Invalid or expired coupon code')
        return false
      }
      
      setDiscountPercent(data.discount_percent)
      toast.success(`Coupon Applied: ${data.discount_percent}% off your cart!`)
      return true
    } catch(e) {
       toast.error('Failed to verify coupon')
       return false
    }
  }

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  const discountedSubtotal = totalPrice - (totalPrice * (discountPercent / 100))
  const finalPrice = cart.length > 0 ? (discountedSubtotal * 1.05 + 150) : 0

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, totalItems, totalPrice, finalPrice, discountPercent, applyCoupon }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
