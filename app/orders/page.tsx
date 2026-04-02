'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { CheckCircle2, Clock, Truck, Package } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchOrders = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data } = await supabase
          .from('orders')
          .select('*, order_items(*, products(name))')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
        if (data) setOrders(data)
      }
      setLoading(false)
    }
    fetchOrders()
  }, [])

  const StatusIcon = ({ status }: { status: string }) => {
    switch (status) {
      case 'Delivered': return <CheckCircle2 className="text-green-500" size={20} />
      case 'Preparing': return <Clock className="text-orange-500" size={20} />
      case 'Out for Delivery': return <Truck className="text-blue-500" size={20} />
      default: return <Package className="text-gray-500" size={20} />
    }
  }

  if (loading) return <div className="p-20 text-center text-gray-500">Loading orders...</div>

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">My Orders</h1>

      {orders.length > 0 ? (
        <div className="space-y-6">
          {orders.map(order => {
             const itemsSummary = order.order_items?.map((i: any) => `${i.products?.name} x${i.quantity}`).join(', ') || 'Various items'
             
             return (
              <div key={order.id} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col sm:flex-row gap-6 justify-between items-start sm:items-center hover:shadow-md transition-shadow">
                <div className="space-y-2">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-mono font-bold text-lg text-gray-800">#{order.id.slice(0, 8).toUpperCase()}</span>
                    <span className="text-sm bg-gray-100 text-gray-600 px-3 py-1 rounded-full">{new Date(order.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="text-gray-500 text-sm max-w-lg leading-relaxed">{itemsSummary}</p>
                  <div className="font-bold text-gray-900 mt-2 text-lg">Total: ₹{Number(order.total).toFixed(2)}</div>
                </div>
                
                <div className="flex flex-col sm:items-end gap-3 w-full sm:w-auto mt-4 sm:mt-0 pt-4 sm:pt-0 border-t border-gray-100 sm:border-0">
                  <div className="flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-xl">
                    <StatusIcon status={order.status} />
                    <span className="font-semibold text-gray-800">{order.status}</span>
                  </div>
                  <button className="text-primary hover:text-primary-dark font-semibold text-sm transition-colors px-2">
                    View Receipt
                  </button>
                </div>
              </div>
             )
          })}
        </div>
      ) : (
        <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
          <p className="text-gray-500 mb-6 text-lg">You haven't placed any orders yet.</p>
          <Link href="/menu" className="bg-primary hover:bg-primary-dark text-white px-8 py-3.5 rounded-xl font-bold transition-all shadow-sm inline-block">Start Ordering</Link>
        </div>
      )}
    </div>
  )
}
