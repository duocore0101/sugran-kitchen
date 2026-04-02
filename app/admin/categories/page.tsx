'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Plus, Search, Edit, Trash2 } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

export default function AdminCategoriesPage() {
  const router = useRouter()
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetchCategories = async () => {
    const { data, error } = await supabase.from('categories').select('*').order('created_at', { ascending: false })
    if (data) setCategories(data)
    setLoading(false)
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this category? (Products inside might lose their category)')) return;
    
    try {
      const { error } = await supabase.from('categories').delete().eq('id', id)
      if (error) throw error
      toast.success('Category deleted successfully')
      fetchCategories()
    } catch (e: any) {
      toast.error('Failed to delete category')
    }
  }

  if (loading) return <div className="p-10 text-gray-500">Loading categories...</div>

  return (
      <div className="p-6 md:p-10 w-full overflow-hidden">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Manage Categories</h1>
          <Link href="/admin/categories/new" className="bg-primary hover:bg-primary-dark text-white px-4 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all shadow-sm">
            <Plus size={20} /> Add Category
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <div className="relative max-w-sm">
              <input type="text" placeholder="Search categories..." className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 pl-10 pr-4 focus:ring-2 focus:ring-primary/50 outline-none" />
              <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
            </div>
          </div>
          
          <div className="overflow-x-auto">
            {categories && categories.length > 0 ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 text-sm uppercase tracking-wider">
                    <th className="p-4 font-semibold">Image</th>
                    <th className="p-4 font-semibold">Category Name</th>
                    <th className="p-4 font-semibold">ID</th>
                    <th className="p-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {categories.map((cat) => (
                    <tr key={cat.id} className="hover:bg-gray-50 transition-colors">
                      <td className="p-4">
                        {cat.image ? (
                          <div className="w-16 h-16 bg-gray-100 rounded-md overflow-hidden relative">
                            <img src={cat.image} alt={cat.name} className="object-cover w-full h-full" />
                          </div>
                        ) : (
                          <div className="w-16 h-16 bg-gray-200 rounded-md"></div>
                        )}
                      </td>
                      <td className="p-4 font-medium text-gray-900">{cat.name}</td>
                      <td className="p-4 text-gray-400 font-mono text-sm">{cat.id}</td>
                      <td className="p-4 text-right">
                        <Link href={`/admin/categories/new?edit=${cat.id}`} className="inline-block text-gray-400 hover:text-primary p-2 transition-colors"><Edit size={18} /></Link>
                        <button onClick={() => handleDelete(cat.id)} className="text-gray-400 hover:text-red-500 p-2 transition-colors"><Trash2 size={18} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
               <div className="p-8 text-center text-gray-500">
                 No categories discovered. Click 'Add Category' to get started!
               </div>
            )}
          </div>
        </div>
      </div>
  )
}
