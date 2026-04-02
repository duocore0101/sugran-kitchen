'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Save, UploadCloud } from 'lucide-react'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabaseClient'

export default function NewProductPage({ searchParams }: { searchParams?: { edit?: string } }) {
  const router = useRouter()
  const editId = searchParams?.edit
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState<any[]>([])
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    mrp: '',
    discount_percent: '',
    category_id: '',
    description: '',
    quantity: '10'
  })
  const [imageFile, setImageFile] = useState<File | null>(null)

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setImageFile(e.target.files[0])
    }
  }

  // Load categories on mount
  useEffect(() => {
    const fetchCategories = async () => {
      const { data } = await supabase.from('categories').select('id, name')
      if (data) setCategories(data)

      if (editId) {
        const { data: product } = await supabase.from('products').select('*').eq('id', editId).single()
        if (product) {
           setFormData({
             name: product.name || '',
             price: product.price?.toString() || '',
             mrp: product.mrp?.toString() || '',
             discount_percent: product.discount_percent?.toString() || '',
             category_id: product.category_id || '',
             description: product.description || '',
             quantity: product.quantity?.toString() || '0'
           })
        }
      }
    }
    fetchCategories()
  }, [editId])

  // Auto-calculate discount
  useEffect(() => {
    const p = Number(formData.price)
    const m = Number(formData.mrp)
    
    if (m > 0 && p > 0 && m > p) {
      const discount = Math.round(((m - p) / m) * 100)
      if (formData.discount_percent !== discount.toString()) {
        setFormData(prev => ({ ...prev, discount_percent: discount.toString() }))
      }
    } else if (m <= p || !formData.mrp) {
      if (formData.discount_percent !== '') {
        setFormData(prev => ({ ...prev, discount_percent: '' }))
      }
    }
  }, [formData.price, formData.mrp])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      let imageUrl = ''

      // 1. Upload to Supabase Storage if file is present
      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop()
        const fileName = `${Math.random()}.${fileExt}`
        const filePath = `products/${fileName}`

        const { error: uploadError } = await supabase.storage
          .from('images')
          .upload(filePath, imageFile)

        if (uploadError) throw uploadError

        // Get public URL
        const { data: { publicUrl } } = supabase.storage.from('images').getPublicUrl(filePath)
        imageUrl = publicUrl
      }

      // 2. Insert or Update into database
      const payload = {
        name: formData.name,
        price: Number(formData.price),
        mrp: formData.mrp ? Number(formData.mrp) : null,
        discount_percent: formData.discount_percent ? Number(formData.discount_percent) : null,
        category_id: formData.category_id || null,
        description: formData.description,
        quantity: Number(formData.quantity),
        ...(imageUrl ? { image: imageUrl } : {}) // Only overwrite image if new one uploaded
      }

      let error;
      if (editId) {
        const { error: updateError } = await supabase.from('products').update(payload).eq('id', editId)
        error = updateError;
      } else {
        const { error: insertError } = await supabase.from('products').insert(payload)
        error = insertError;
      }

      if (error) throw error

      toast.success(editId ? 'Product updated successfully!' : 'Product created successfully!')
      router.push('/admin/products')
      router.refresh()
    } catch (error: any) {
      toast.error(error.message || 'Failed to create product')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-10">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/admin/products" className="p-2 hover:bg-gray-200 rounded-full transition-colors bg-white shadow-sm">
            <ArrowLeft size={24} />
          </Link>
          <h1 className="text-3xl font-bold">{editId ? 'Edit Product' : 'Add New Product'}</h1>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Product Name *</label>
                <input 
                  required
                  type="text" 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-primary/50 outline-none"
                  placeholder="E.g. Truffle Mushroom Risotto"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Category</label>
                <select 
                  value={formData.category_id}
                  onChange={e => setFormData({...formData, category_id: e.target.value})}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-primary/50 outline-none"
                >
                  <option value="">Select Category...</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Selling Price (₹) *</label>
                <input 
                  required
                  type="number" 
                  value={formData.price}
                  onChange={e => setFormData({...formData, price: e.target.value})}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-primary/50 outline-none"
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">MRP (₹)</label>
                <input 
                  type="number" 
                  value={formData.mrp}
                  onChange={e => setFormData({...formData, mrp: e.target.value})}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-primary/50 outline-none"
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-2 relative">
                <label className="text-sm font-medium text-gray-700">Discount (%)</label>
                <input 
                  type="number" 
                  readOnly
                  value={formData.discount_percent}
                  className="w-full bg-gray-100/70 border border-gray-200 text-gray-500 rounded-xl py-2.5 px-4 outline-none cursor-not-allowed"
                  placeholder="Auto calculated"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Stock Quantity</label>
                <input 
                  type="number" 
                  value={formData.quantity}
                  onChange={e => setFormData({...formData, quantity: e.target.value})}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-primary/50 outline-none"
                  placeholder="10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Product Image {editId && "(Leave blank to keep current)"}</label>
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <UploadCloud className="w-8 h-8 text-gray-400 mb-2" />
                  <p className="text-sm text-gray-500 font-medium">
                    {imageFile ? imageFile.name : "Click to upload an image"}
                  </p>
                </div>
                <input 
                  type="file" 
                  className="hidden" 
                  accept="image/*"
                  onChange={handleImageChange}
                />
              </label>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Description</label>
              <textarea 
                rows={4}
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-primary/50 outline-none resize-none"
                placeholder="Exquisite blend of ingredients..."
              />
            </div>

            <div className="flex justify-end pt-6 border-t border-gray-100">
              <button 
                type="submit" 
                disabled={loading}
                className="bg-primary hover:bg-primary-dark disabled:opacity-70 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-md"
              >
                {loading ? 'Saving...' : <><Save size={20} /> Save Product</>}
              </button>
            </div>
            
          </form>
        </div>
      </div>
    </div>
  )
}
