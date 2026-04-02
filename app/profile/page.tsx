'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { toast } from 'sonner'
import { User, Phone, MapPin, Save } from 'lucide-react'

export default function ProfilePage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [userId, setUserId] = useState<string | null>(null)
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: ''
  })

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setUserId(user.id)
        const { data, error } = await supabase.from('users').select('*').eq('id', user.id).single()
        if (data) {
           let loadedAddress = ''
           try { 
              const parsed = JSON.parse(data.saved_addresses)
              if (parsed.default) loadedAddress = parsed.default
           } catch(e) {}

           setFormData({
             name: data.name || '',
             phone: data.phone || '',
             address: loadedAddress || ''
           })
        }
      }
      setLoading(false)
    }
    fetchProfile()
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userId) return

    setSaving(true)
    try {
       const addressJSON = JSON.stringify({ default: formData.address })
       const { error } = await supabase.from('users').update({
         name: formData.name,
         phone: formData.phone,
         saved_addresses: addressJSON
       }).eq('id', userId)

       if (error) throw error
       toast.success('Profile preferences successfully saved!')
    } catch(err: any) {
       toast.error(err.message || 'Saving failed')
    } finally {
       setSaving(false)
    }
  }

  if (loading) return <div className="p-20 text-center text-gray-500">Loading Profile...</div>
  if (!userId) return <div className="p-20 text-center text-gray-500">Please Login to view profile</div>

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">My Preferences</h1>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
        <form onSubmit={handleSave} className="space-y-6">
          
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-1.5 flex items-center gap-2">
               <User size={16} className="text-primary"/> Full Name
            </label>
            <input 
              type="text" 
              value={formData.name} 
              onChange={e => setFormData({...formData, name: e.target.value})} 
              className="w-full bg-gray-50/50 border border-gray-200 rounded-lg py-2.5 px-4 focus:ring-2 focus:ring-primary/50 focus:border-primary/50 outline-none" 
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-1.5 flex items-center gap-2">
               <Phone size={16} className="text-primary"/> Default Phone
            </label>
            <input 
              type="tel" 
              value={formData.phone} 
              onChange={e => setFormData({...formData, phone: e.target.value})} 
              className="w-full bg-gray-50/50 border border-gray-200 rounded-lg py-2.5 px-4 focus:ring-2 focus:ring-primary/50 focus:border-primary/50 outline-none" 
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-1.5 flex items-center gap-2">
               <MapPin size={16} className="text-primary"/> Default Delivery Address
            </label>
            <textarea 
              value={formData.address} 
              onChange={e => setFormData({...formData, address: e.target.value})} 
              className="w-full bg-gray-50/50 border border-gray-200 rounded-lg py-2.5 px-4 focus:ring-2 focus:ring-primary/50 focus:border-primary/50 outline-none resize-none" 
              rows={4} 
            />
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end">
            <button type="submit" disabled={saving} className="bg-primary hover:bg-primary-dark disabled:opacity-70 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-md w-full sm:w-auto flex items-center justify-center gap-2">
              <Save size={18} /> {saving ? 'Saving...' : 'Save Defaults'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
