'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Save, UploadCloud } from 'lucide-react'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabaseClient'

export default function NewCategoryPage({ searchParams }: { searchParams?: { edit?: string } }) {
  const router = useRouter()
  const editId = searchParams?.edit
  const [loading, setLoading] = useState(false)
  const [name, setName] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setImageFile(e.target.files[0])
    }
  }

  useEffect(() => {
    if (editId) {
      const fetchCategory = async () => {
         const { data } = await supabase.from('categories').select('*').eq('id', editId).single()
         if (data) setName(data.name || '')
      }
      fetchCategory()
    }
  }, [editId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      let imageUrl = ''

      // 1. Upload to Supabase Storage if file is present
      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop()
        const fileName = `${Math.random()}.${fileExt}`
        const filePath = `categories/${fileName}`

        const { error: uploadError, data } = await supabase.storage
          .from('images')
          .upload(filePath, imageFile)

        if (uploadError) throw uploadError

        // Get public URL
        const { data: { publicUrl } } = supabase.storage.from('images').getPublicUrl(filePath)
        imageUrl = publicUrl
      }

      // 2. Save into database
      const payload = {
        name,
        ...(imageUrl ? { image: imageUrl } : {})
      }

      let error;
      if (editId) {
         const { error: updateError } = await supabase.from('categories').update(payload).eq('id', editId)
         error = updateError
      } else {
         const { error: insertError } = await supabase.from('categories').insert(payload)
         error = insertError
      }

      if (error) throw error

      toast.success(editId ? 'Category updated successfully!' : 'Category created successfully!')
      router.push('/admin/categories')
      router.refresh()
    } catch (error: any) {
      toast.error(error.message || 'Failed to create category')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-10">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/admin/categories" className="p-2 hover:bg-gray-200 rounded-full transition-colors bg-white shadow-sm">
            <ArrowLeft size={24} />
          </Link>
          <h1 className="text-3xl font-bold">{editId ? 'Edit Category' : 'Add New Category'}</h1>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Category Name *</label>
              <input 
                required
                type="text" 
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-primary/50 outline-none"
                placeholder="E.g. Milkshake or Masalas"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Category Image {editId && "(Leave blank to keep current)"}</label>
              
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

            <div className="flex justify-end pt-6 border-t border-gray-100">
              <button 
                type="submit" 
                disabled={loading}
                className="bg-primary hover:bg-primary-dark disabled:opacity-70 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-md"
              >
                {loading ? 'Saving...' : <><Save size={20} /> Save Category</>}
              </button>
            </div>
            
          </form>
        </div>
      </div>
    </div>
  )
}
