'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'

export default function AdminDashboard() {
  const [orders, setOrders] = useState<any[]>([])
  const [productsCount, setProductsCount] = useState(0)
  const [usersCount, setUsersCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
       const [ordersRes, productsRes, usersRes] = await Promise.all([
          supabase.from('orders').select('id, user_id, status, total, created_at, users(name)').order('created_at', { ascending: false }),
          supabase.from('products').select('*', { count: 'exact', head: true }),
          supabase.from('users').select('*', { count: 'exact', head: true })
       ])
       
       if (ordersRes.data) setOrders(ordersRes.data)
       if (productsRes.count) setProductsCount(productsRes.count)
       if (usersRes.count) setUsersCount(usersRes.count)
       
       setLoading(false)
    }
    fetchStats()
  }, [])

  const totalRevenue = orders.reduce((acc, order) => acc + Number(order.total), 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const ordersToday = orders.filter(order => new Date(order.created_at) >= today).length;

  const recentOrders = orders.slice(0, 5)

  if (loading) return <div className="p-10 text-gray-500">Loading metrics...</div>

  return (
      <div className="p-6 md:p-10 w-full overflow-hidden">
        <h1 className="text-3xl font-bold mb-8">Dashboard Overview</h1>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <div className="text-gray-500 text-sm font-medium mb-1">Total Revenue</div>
            <div className="text-3xl font-bold text-gray-900">₹{totalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <div className="text-gray-500 text-sm font-medium mb-1">Orders Today</div>
            <div className="text-3xl font-bold text-gray-900">{ordersToday}</div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <div className="text-gray-500 text-sm font-medium mb-1">Active Products</div>
            <div className="text-3xl font-bold text-gray-900">{productsCount || 0}</div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <div className="text-gray-500 text-sm font-medium mb-1">Total Users</div>
            <div className="text-3xl font-bold text-gray-900">{usersCount || 0}</div>
          </div>
        </div>

        {/* Recent Orders Table */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex justify-between items-center">
            <h2 className="font-bold text-xl">Recent Orders</h2>
            <Link href="/admin/orders" className="text-primary hover:underline text-sm font-semibold">View All</Link>
          </div>
          <div className="overflow-x-auto">
            {recentOrders && recentOrders.length > 0 ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 text-sm uppercase tracking-wider">
                    <th className="p-4 font-semibold">Order ID</th>
                    <th className="p-4 font-semibold">Customer</th>
                    <th className="p-4 font-semibold">Status</th>
                    <th className="p-4 font-semibold">Amount</th>
                    <th className="p-4 font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentOrders.map((order: any) => (
                    <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                      <td className="p-4 font-medium text-gray-900">#{order.id.slice(0,8)}</td>
                      <td className="p-4 text-gray-600">{order.users?.name || 'Guest User'}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                           order.status === 'Preparing' ? 'bg-orange-100 text-orange-700' :
                           order.status === 'Out for Delivery' ? 'bg-blue-100 text-blue-700' :
                           'bg-green-100 text-green-700'
                        }`}>
                          {order.status || 'Pending'}
                        </span>
                      </td>
                      <td className="p-4 font-medium">₹{Number(order.total).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                      <td className="p-4 text-sm text-gray-500">{new Date(order.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
               <div className="p-8 text-center text-gray-500">
                 No orders found in the database yet.
               </div>
            )}
          </div>
        </div>
      </div>
  )
}
