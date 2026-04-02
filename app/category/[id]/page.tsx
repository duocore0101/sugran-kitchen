import Image from 'next/image'
import Link from 'next/link'
import FoodCard from '@/components/FoodCard'
import { supabase } from '@/lib/supabaseClient'
import { notFound } from 'next/navigation'

export const revalidate = 0;

export default async function CategoryPage({ params }: { params: { id: string } }) {
  // Fetch matching category
  const { data: category } = await supabase.from('categories').select('*').eq('id', params.id).single()
  
  if (!category) {
    notFound()
  }

  // Fetch all products inside this category
  const { data: products } = await supabase.from('products').select('*').eq('category_id', params.id)

  return (
    <div className="min-h-screen bg-cream pb-24">
      {/* Category Hero */}
      <div className="relative w-full h-[40vh] min-h-[300px] flex items-center justify-center bg-primary overflow-hidden">
        <div className="absolute inset-0 opacity-40 mix-blend-multiply bg-black"></div>
        <Image 
          src={category.image || '/images/cat_signature.png'}
          alt={category.name}
          fill
          className="object-cover opacity-60 mix-blend-overlay"
        />
        <div className="relative z-10 text-center px-4">
          <Link href="/menu" className="text-white/60 hover:text-white uppercase tracking-widest text-xs mb-4 inline-block transition-colors">
            ← Back to Menu
          </Link>
          <h1 className="font-serif text-5xl md:text-6xl text-white">{category.name}</h1>
          <div className="w-16 h-[1px] bg-white mx-auto mt-6"></div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="flex flex-wrap justify-center gap-4 md:gap-6 w-full">
          {products && products.length > 0 ? products.map((product) => (
            <FoodCard 
              key={product.id} 
              id={product.id} 
              name={product.name}
              price={product.price}
              mrp={product.mrp}
              discount_percent={product.discount_percent}
              quantity={product.quantity}
              image={product.image} 
              description={product.description || "A masterfully prepared dish exhibiting the finest seasonal ingredients."}
            />
          )) : (
             <div className="col-span-full py-20 text-center text-gray-500 font-light tracking-widest uppercase">
               No products in this category yet.
             </div>
          )}
        </div>
      </div>
    </div>
  )
}
