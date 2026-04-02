'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Plus, Search, Edit, Trash2 } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

export default function AdminProductsPage() {
  const router = useRouter()
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetchProducts = async () => {
    const { data, error } = await supabase.from('products').select('*, categories(name)').order('created_at', { ascending: false })
    if (data) setProducts(data)
    setLoading(false)
  }

  useEffect(() => {
    fetchProducts()
  }, [])

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    
    try {
      const { error } = await supabase.from('products').delete().eq('id', id)
      if (error) throw error
      toast.success('Product deleted successfully')
      fetchProducts()
    } catch (e: any) {
      toast.error('Failed to delete product')
    }
  }

  if (loading) return <div className="p-10 text-gray-500">Loading products...</div>

  return (
      <div className="p-6 md:p-10 w-full overflow-hidden">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Manage Products</h1>
          <Link href="/admin/products/new" className="bg-primary hover:bg-primary-dark text-white px-4 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all shadow-sm">
            <Plus size={20} /> Add Product
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <div className="relative max-w-sm">
              <input type="text" placeholder="Search products..." className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 pl-10 pr-4 focus:ring-2 focus:ring-primary/50 outline-none" />
              <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
            </div>
          </div>
          
          <div className="overflow-x-auto">
            {products && products.length > 0 ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 text-sm uppercase tracking-wider">
                    <th className="p-4 font-semibold">Image</th>
                    <th className="p-4 font-semibold">Product Name</th>
                    <th className="p-4 font-semibold">Category</th>
                    <th className="p-4 font-semibold">Price</th>
                    <th className="p-4 font-semibold">Stock</th>
                    <th className="p-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                      <td className="p-4">
                        {product.image ? (
                          <div className="w-12 h-12 bg-gray-100 rounded-md overflow-hidden relative">
                            <img src={product.image} alt={product.name} className="object-cover w-full h-full" />
                          </div>
                        ) : (
                          <div className="w-12 h-12 bg-gray-200 rounded-md"></div>
                        )}
                      </td>
                      <td className="p-4 font-medium text-gray-900">{product.name}</td>
                      <td className="p-4 text-gray-500">{product.categories?.name || 'Uncategorized'}</td>
                      <td className="p-4">₹{product.price}</td>
                      <td className="p-4">
                        {product.quantity > 0 ? (
                          <span className="text-green-600 font-medium bg-green-50 px-2 py-1 rounded">In Stock</span>
                        ) : (
                          <span className="text-red-500 font-medium bg-red-50 px-2 py-1 rounded">Out of Stock</span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <Link href={`/admin/products/new?edit=${product.id}`} className="inline-block text-gray-400 hover:text-primary p-2 transition-colors"><Edit size={18} /></Link>
                        <button onClick={() => handleDelete(product.id)} className="text-gray-400 hover:text-red-500 p-2 transition-colors"><Trash2 size={18} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
               <div className="p-8 text-center text-gray-500">
                 No products discovered. Click 'Add Product' to get started!
               </div>
            )}
          </div>
        </div>
      </div>
  )
}
