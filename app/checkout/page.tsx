'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, CreditCard, Wallet, Truck } from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { useCart } from '@/context/CartContext'
import { supabase } from '@/lib/supabaseClient'

export default function CheckoutPage() {
  const router = useRouter()
  const { cart, finalPrice, clearCart } = useCart()
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', address: '' })
  const [paymentMethod, setPaymentMethod] = useState('UPI')
  const [loading, setLoading] = useState(false)

  // PRE-FILL defaults
  useEffect(() => {
    const loadDefaults = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setFormData(prev => ({ ...prev, email: user.email || '' }))
        const { data } = await supabase.from('users').select('*').eq('id', user.id).single()
        if (data) {
           let loadedAddress = ''
           try { 
              const parsed = JSON.parse(data.saved_addresses)
              if (parsed.default) loadedAddress = parsed.default
           } catch(e) {}
           setFormData({
             name: data.name || '',
             email: user.email || '',
             phone: data.phone || '',
             address: loadedAddress || ''
           })
        }
      }
    }
    loadDefaults()
  }, [])

  const finalizeOrder = async (finalPaymentId: string | null, method: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Must be logged in")

      const deliveryDetails = JSON.stringify({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address
      })

      const { data: order, error: orderError } = await supabase.from('orders').insert({
        user_id: user.id,
        address: deliveryDetails,
        payment_method: method,
        payment_id: finalPaymentId,
        total: finalPrice,
        status: 'Preparing'
      }).select().single()

      if (orderError) throw orderError

      const orderItemsToInsert = cart.map((item: any) => ({
        order_id: order.id,
        product_id: item.id,
        quantity: item.quantity,
        price: item.price
      }))

      const { error: itemsError } = await supabase.from('order_items').insert(orderItemsToInsert)
      if (itemsError) throw itemsError

      clearCart()
      toast.success('Order placed successfully!')
      router.push('/orders')
    } catch (e: any) {
      toast.error(e.message || "Something went wrong finalizing your order.")
    }
  }

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.onload = () => resolve(true)
      script.onerror = () => resolve(false)
      document.body.appendChild(script)
    })
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.email || !formData.phone || !formData.address) {
      toast.error('Please fill all delivery details')
      return
    }

    if (cart.length === 0) {
      toast.error('Your cart is empty.')
      return
    }

    setLoading(true)
    try {
      if (paymentMethod === 'Cash on Delivery') {
         await finalizeOrder(null, 'Cash on Delivery')
      } else {
         // Initiate Razorpay Online Payment Flow
         const isLoaded = await loadRazorpay()
         if (!isLoaded) {
            toast.error('Razorpay SDK failed to load. Are you online?')
            setLoading(false)
            return
         }

         const orderResponse = await fetch('/api/razorpay/create-order', {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify({ amount: finalPrice })
         })
         
         const orderData = await orderResponse.json()
         if (!orderResponse.ok) throw new Error(orderData.error || 'Payment gateway error')

         const options = {
            key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID, 
            amount: orderData.amount,
            currency: orderData.currency,
            name: "Sugran Kitchen",
            description: "Premium Culinary Delivery",
            order_id: orderData.id,
            handler: async function (response: any) {
               toast.info('Verifying transaction...')
               // Verify Signature
               const verifyRes = await fetch('/api/razorpay/verify', {
                 method: 'POST',
                 headers: { 'Content-Type': 'application/json' },
                 body: JSON.stringify({
                   razorpay_order_id: response.razorpay_order_id,
                   razorpay_payment_id: response.razorpay_payment_id,
                   razorpay_signature: response.razorpay_signature
                 })
               })
               
               const verifyData = await verifyRes.json()
               if (verifyData.success) {
                  await finalizeOrder(response.razorpay_payment_id, paymentMethod)
               } else {
                  toast.error('Payment verification failed!')
               }
            },
            prefill: {
               name: formData.name,
               email: formData.email,
               contact: formData.phone
            },
            theme: { color: "#0A2F1D" } // Our premium green
         }
         
         const rzp = new (window as any).Razorpay(options);
         rzp.on('payment.failed', function (response: any) {
             toast.error(response.error.description)
         });
         rzp.open();
      }
    } catch (error: any) {
      console.error(error)
      toast.error('Failed to initiate order: ' + error.message)
    } finally {
      if(paymentMethod === 'Cash on Delivery') {
        setLoading(false)
      } else {
        // If it's Razorpay, the modal handles the timeout, so let the user navigate
        setLoading(false) 
      }
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/cart" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ArrowLeft size={24} />
        </Link>
        <h1 className="text-3xl font-bold">Checkout</h1>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
        <form onSubmit={handlePlaceOrder} className="space-y-8">
          
          <section>
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><Truck size={20} className="text-primary"/> Delivery Details</h2>
            <div className="space-y-5">
              
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-1.5">Full Name</label>
                <input 
                  type="text" 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})} 
                  className="w-full bg-gray-50/50 border border-gray-200 rounded-lg py-2.5 px-4 focus:ring-2 focus:ring-primary/50 focus:border-primary/50 outline-none" 
                  required 
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-1.5">Email</label>
                <input 
                  type="email" 
                  value={formData.email} 
                  onChange={e => setFormData({...formData, email: e.target.value})} 
                  className="w-full bg-gray-50/50 border border-gray-200 rounded-lg py-2.5 px-4 focus:ring-2 focus:ring-primary/50 focus:border-primary/50 outline-none" 
                  required 
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-1.5">Phone</label>
                <input 
                  type="tel" 
                  value={formData.phone} 
                  onChange={e => setFormData({...formData, phone: e.target.value})} 
                  className="w-full bg-gray-50/50 border border-gray-200 rounded-lg py-2.5 px-4 focus:ring-2 focus:ring-primary/50 focus:border-primary/50 outline-none" 
                  required 
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-1.5">Address</label>
                <textarea 
                  value={formData.address} 
                  onChange={e => setFormData({...formData, address: e.target.value})} 
                  className="w-full bg-gray-50/50 border border-gray-200 rounded-lg py-2.5 px-4 focus:ring-2 focus:ring-primary/50 focus:border-primary/50 outline-none resize-none" 
                  rows={4} 
                  required 
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-1.5">Payment Method</label>
                <select 
                  value={paymentMethod}
                  onChange={e => setPaymentMethod(e.target.value)}
                  className="w-full bg-gray-50/50 border border-gray-200 rounded-lg py-2.5 px-4 focus:ring-2 focus:ring-primary/50 focus:border-primary/50 cursor-pointer outline-none appearance-none"
                >
                  <option value="UPI">UPI</option>
                  <option value="Credit / Debit Card">Credit / Debit Card</option>
                  <option value="Net Banking">Net Banking</option>
                  <option value="Cash on Delivery">Cash on Delivery</option>
                </select>
              </div>

            </div>
          </section>

          <div className="pt-4 border-t border-gray-100 flex justify-end">
            <button type="submit" disabled={loading || cart.length === 0} className="bg-primary hover:bg-primary-dark disabled:opacity-70 text-white px-8 py-3.5 rounded-xl font-bold transition-all shadow-md w-full sm:w-auto min-w-[200px]">
              {loading ? 'Processing...' : `Place Order (₹${finalPrice.toFixed(2)})`}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
