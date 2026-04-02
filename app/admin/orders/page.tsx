'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { toast } from 'sonner'

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetchOrders = async () => {
    // Note: This query requires an RLS policy that allows Admin to read all orders,
    // or RLS bypassed. Assuming policy allows for this admin view right now.
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*, products(name)), users(email, name)')
      .order('created_at', { ascending: false })
      
    if (data) setOrders(data)
    setLoading(false)
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  const updateStatus = async (orderId: string, newStatus: string) => {
    try {
      const { error } = await supabase.from('orders').update({ status: newStatus }).eq('id', orderId)
      if (error) throw error
      toast.success('Order status updated!')
      fetchOrders()
    } catch(e: any) {
      toast.error('Failed to update status')
    }
  }

  if (loading) return <div className="p-10 text-gray-500">Loading live orders...</div>

  return (
      <div className="p-6 md:p-10 w-full overflow-hidden">
        <h1 className="text-3xl font-bold mb-8">All Orders</h1>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            {orders && orders.length > 0 ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 text-sm uppercase tracking-wider">
                    <th className="p-4 font-semibold">Order ID</th>
                    <th className="p-4 font-semibold">Customer</th>
                    <th className="p-4 font-semibold">Details</th>
                    <th className="p-4 font-semibold">Total</th>
                    <th className="p-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orders.map((order) => {
                     // Try to parse the delivery details JSON string from the "address" column
                     let deliveryInfo = { name: 'Unknown', email: '', phone: '', address: order.address }
                     try {
                        const parsed = JSON.parse(order.address)
                        if(parsed.name) deliveryInfo = parsed
                     } catch(e) {}

                     const itemsSummary = order.order_items?.map((i: any) => `${i.products?.name} x${i.quantity}`).join(', ')

                     return (
                      <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                        <td className="p-4">
                           <div className="font-mono text-sm font-bold">#{order.id.slice(0, 8).toUpperCase()}</div>
                           <div className="text-xs text-gray-400 mt-1">{new Date(order.created_at).toLocaleDateString()}</div>
                        </td>
                        <td className="p-4">
                           <div className="font-medium text-gray-900">{deliveryInfo.name}</div>
                           <div className="text-sm text-gray-500">{deliveryInfo.email}</div>
                           <div className="text-sm text-gray-500">{deliveryInfo.phone}</div>
                        </td>
                        <td className="p-4 text-sm max-w-xs">
                           <div className="text-gray-900">{itemsSummary || 'Items missing'}</div>
                           <div className="text-gray-500 mt-1 text-xs truncate" title={deliveryInfo.address}>{deliveryInfo.address}</div>
                        </td>
                        <td className="p-4 font-bold">₹{Number(order.total).toFixed(2)}</td>
                        <td className="p-4">
                          <select 
                             value={order.status}
                             onChange={(e) => updateStatus(order.id, e.target.value)}
                             className={`text-sm rounded-lg px-3 py-1.5 font-semibold outline-none cursor-pointer border
                                ${order.status === 'Delivered' ? 'bg-green-50 text-green-700 border-green-200' : 
                                  order.status === 'Preparing' ? 'bg-orange-50 text-orange-700 border-orange-200' : 
                                  'bg-blue-50 text-blue-700 border-blue-200'}`}
                           >
                             <option value="Preparing">Preparing</option>
                             <option value="Out for Delivery">Out for Delivery</option>
                             <option value="Delivered">Delivered</option>
                             <option value="Cancelled">Cancelled</option>
                           </select>
                        </td>
                      </tr>
                     )
                  })}
                </tbody>
              </table>
            ) : (
               <div className="p-8 text-center text-gray-500">
                 No orders found in the system.
               </div>
            )}
          </div>
        </div>
      </div>
  )
}
