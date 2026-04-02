'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { supabase } from '@/lib/supabaseClient'

import { Star, MessageSquare } from 'lucide-react'
import { toast } from 'sonner'

export default function ProductPage({ params }: { params: { id: string } }) {
  const { addToCart } = useCart()
  const [qty, setQty] = useState(1)
  const [product, setProduct] = useState<any>(null)
  const [relatedProducts, setRelatedProducts] = useState<any[]>([])
  const [reviews, setReviews] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  // Review Formulation State
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [submittingReview, setSubmittingReview] = useState(false)

  useEffect(() => {
    const fetchProductInfo = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setCurrentUser(user)

      const { data } = await supabase.from('products').select('*, categories(name)').eq('id', params.id).single()
      if (data) {
         setProduct(data)
         const { data: related } = await supabase.from('products').select('*').eq('category_id', data.category_id).neq('id', data.id).limit(4)
         if (related) setRelatedProducts(related)
         
         const { data: revs } = await supabase.from('reviews').select('*, users(name)').eq('product_id', data.id).order('created_at', { ascending: false })
         if (revs) setReviews(revs)
      }
      setLoading(false)
    }
    fetchProductInfo()
  }, [params.id])

  const submitReview = async (e: React.FormEvent) => {
     e.preventDefault()
     if (!currentUser) return toast.error('Please login to leave a review')
     setSubmittingReview(true)
     try {
       const { error } = await supabase.from('reviews').insert({
         user_id: currentUser.id,
         product_id: product.id,
         rating,
         comment
       })
       if (error) throw error
       toast.success('Review posted successfully!')
       setComment('')
       // optimistic update or refetch
       setReviews([{ rating, comment, users: { name: 'You' }, created_at: new Date().toISOString() }, ...reviews])
     } catch (err: any) {
       toast.error(err.message || 'Failed to post review')
     } finally {
       setSubmittingReview(false)
     }
  }

  if (loading) {
     return <div className="min-h-screen flex items-center justify-center bg-white"><span className="text-gray-400 font-light tracking-widest uppercase">Loading Item...</span></div>
  }

  if (!product) {
     return <div className="min-h-screen flex flex-col items-center justify-center bg-white"><div className="text-xl text-primary font-serif mb-4">Item not found</div><Link href="/menu" className="tracking-widest uppercase text-xs hover:underline">Back to Menu</Link></div>
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="grid grid-cols-1 md:grid-cols-2 min-h-[90vh]">
        <div className="relative w-full h-[50vh] md:h-full bg-cream">
          <Link href="/menu" className="absolute top-8 left-8 z-20 flex items-center gap-2 text-primary hover:text-primary-light uppercase tracking-widest text-xs font-semibold bg-white/80 px-4 py-2 hover:bg-white transition-colors">
            <ArrowLeft size={16} /> Back
          </Link>
          <Image src={product.image || '/images/food_risotto.png'} alt={product.name} fill className="object-cover" priority />
        </div>

        <div className="flex flex-col justify-center px-8 py-16 md:p-16 lg:p-24">
          <div className="max-w-md mx-auto w-full">
             <div className="text-gray-400 uppercase tracking-widest text-xs mb-4">{product.categories?.name || 'Exclusive Selection'}</div>
             <h1 className="font-serif text-4xl md:text-5xl text-primary mb-6 leading-tight">{product.name}</h1>
             <div className="text-2xl font-sans font-medium text-gray-900 mb-8">Rs. {product.price}</div>
             <div className="w-full h-[1px] bg-gray-200 mb-8"></div>
             
             <p className="text-gray-600 font-light leading-relaxed mb-10">
               {product.description || "An exclusive luxury offering, prepared precisely to meet our highest culinary standards."}
             </p>

             {product.quantity > 0 ? (
               <div className="space-y-6">
                  <div className="flex items-center justify-between border border-gray-200 p-2">
                    <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-4 py-2 text-xl font-light text-gray-500 hover:text-primary transition-colors">-</button>
                    <span className="font-medium text-lg">{qty}</span>
                    <button onClick={() => setQty(Math.min(product.quantity, qty + 1))} className="px-4 py-2 text-xl font-light text-gray-500 hover:text-primary transition-colors">+</button>
                  </div>
                  
                  <button onClick={() => addToCart(product, qty)} className="w-full bg-primary hover:bg-primary-dark text-white py-4 uppercase tracking-widest font-medium text-sm transition-colors duration-300 shadow-xl shadow-primary/20">
                    Add to Cart
                  </button>
                  <p className="text-xs text-center text-gray-400">Only {product.quantity} left in stock.</p>
               </div>
             ) : (
               <div className="bg-red-50 text-red-500 text-center py-4 uppercase tracking-widest font-medium text-sm">
                 Currently Out of Stock
               </div>
             )}
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="max-w-7xl mx-auto px-8 py-16">
         <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            <div>
               <h2 className="text-2xl font-serif text-primary mb-8 border-b pb-4 border-gray-100">Customer Feedbacks</h2>
               {reviews.length > 0 ? (
                 <div className="space-y-6">
                   {reviews.map((rev, i) => (
                     <div key={i} className="bg-gray-50/50 p-6 shadow-sm border border-gray-100">
                        <div className="flex gap-1 mb-2">
                          {[...Array(5)].map((_, idx) => (
                             <Star key={idx} size={14} fill={idx < rev.rating ? "#F59E0B" : "none"} stroke={idx < rev.rating ? "#F59E0B" : "#D1D5DB"} />
                          ))}
                        </div>
                        <p className="text-gray-600 font-light text-sm italic">"{rev.comment}"</p>
                        <div className="text-xs text-gray-400 font-medium tracking-wide mt-4 uppercase">— {rev.users?.name || 'Customer'}</div>
                     </div>
                   ))}
                 </div>
               ) : (
                 <div className="flex flex-col items-center justify-center p-12 bg-gray-50/50 border border-gray-100 text-gray-400">
                   <MessageSquare size={32} className="mb-4 opacity-30" />
                   <p className="font-light text-sm">No reviews yet. Be the first!</p>
                 </div>
               )}
            </div>
            
            {/* Post Review Form */}
            <div>
               <h2 className="text-2xl font-serif text-primary mb-8 border-b pb-4 border-gray-100">Write a Review</h2>
               {currentUser ? (
                 <form onSubmit={submitReview} className="space-y-6 bg-white p-8 border border-gray-100 shadow-xl shadow-primary/5">
                   <div>
                      <label className="block text-xs font-semibold uppercase tracking-widest text-gray-500 mb-4">Your Rating</label>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                           <button type="button" key={star} onClick={() => setRating(star)} className="focus:outline-none transition-transform hover:scale-110">
                              <Star size={24} fill={star <= rating ? "#F59E0B" : "none"} stroke={star <= rating ? "#F59E0B" : "#D1D5DB"} />
                           </button>
                        ))}
                      </div>
                   </div>
                   <div>
                      <label className="block text-xs font-semibold uppercase tracking-widest text-gray-500 mb-2">Your Experience</label>
                      <textarea required value={comment} onChange={e => setComment(e.target.value)} rows={4} className="w-full bg-cream focus:bg-white outline-none border border-gray-200 focus:border-primary px-4 py-3 font-light text-sm resize-none transition-colors" placeholder="Share your thoughts about this dish..."></textarea>
                   </div>
                   <button type="submit" disabled={submittingReview} className="bg-primary text-white font-medium text-xs tracking-widest uppercase px-8 py-4 w-full md:w-auto hover:bg-primary-dark transition-colors shadow-lg shadow-primary/20 disabled:opacity-70">
                     {submittingReview ? 'Submitting...' : 'Post Review'}
                   </button>
                 </form>
               ) : (
                 <div className="bg-cream p-8 text-center text-sm font-light text-gray-500 border border-gray-200">
                    <p className="mb-4">You must be signed in to leave a review.</p>
                    <Link href="/auth" className="text-primary font-medium border-b border-primary pb-0.5">Login securely</Link>
                 </div>
               )}
            </div>
         </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
         <div className="bg-cream px-8 py-16">
            <div className="max-w-7xl mx-auto">
               <h2 className="text-2xl font-serif text-primary mb-10 text-center relative after:content-[''] after:absolute after:bottom-[-10px] after:left-1/2 after:-translate-x-1/2 after:w-16 after:h-0.5 after:bg-primary/30">You Might Also Enjoy</h2>
               <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
                 {relatedProducts.map(rel => (
                    <Link href={`/product/${rel.id}`} key={rel.id} className="group flex flex-col bg-white border border-gray-100 hover:shadow-xl transition-shadow duration-300">
                       <div className="relative w-full aspect-square bg-gray-50 overflow-hidden">
                          <Image src={rel.image || '/images/food_risotto.png'} alt={rel.name} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                       </div>
                       <div className="p-4 text-center">
                          <h3 className="font-serif text-lg text-gray-900 line-clamp-1">{rel.name}</h3>
                          <p className="text-primary font-medium text-sm mt-1">Rs. {rel.price}</p>
                       </div>
                    </Link>
                 ))}
               </div>
            </div>
         </div>
      )}

    </div>
  )
}
