'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchUsers = async () => {
      const { data } = await supabase.from('users').select('*').order('created_at', { ascending: false })
      if (data) setUsers(data)
      setLoading(false)
    }
    fetchUsers()
  }, [])

  if (loading) return <div className="p-10 text-gray-500">Loading live users...</div>

  return (
      <div className="p-6 md:p-10 w-full overflow-hidden">
        <h1 className="text-3xl font-bold mb-8">Registered Users</h1>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            {users && users.length > 0 ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 text-sm uppercase tracking-wider">
                    <th className="p-4 font-semibold">User ID</th>
                    <th className="p-4 font-semibold">Name</th>
                    <th className="p-4 font-semibold">Email</th>
                    <th className="p-4 font-semibold">Phone</th>
                    <th className="p-4 font-semibold">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {users.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                        <td className="p-4 font-mono text-sm text-gray-400">{user.id.slice(0, 8)}...</td>
                        <td className="p-4 font-medium text-gray-900">{user.name || 'N/A'}</td>
                        <td className="p-4 text-gray-600">{user.email}</td>
                        <td className="p-4 text-gray-600">{user.phone || 'N/A'}</td>
                        <td className="p-4 text-sm text-gray-500">{new Date(user.created_at).toLocaleDateString()}</td>
                      </tr>
                  ))}
                </tbody>
              </table>
            ) : (
               <div className="p-10 text-center text-gray-500">
                 No users found. Please execute the updated Supabase Server RLS policy.
               </div>
            )}
          </div>
        </div>
      </div>
  )
}
