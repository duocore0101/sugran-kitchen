import Image from 'next/image'
import Link from 'next/link'
import CategoryCard from '@/components/CategoryCard'
import FoodCard from '@/components/FoodCard'
import { ArrowRight } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'

export const revalidate = 0;

export default async function Home() {
  // Fetch real data from Supabase
  const { data: categories } = await supabase.from('categories').select('*').limit(2)
  const { data: products } = await supabase.from('products').select('*').limit(4)
  
  return (
    <div className="flex flex-col min-h-screen bg-white">
      
      {/* Premium Hero Section */}
      <section className="relative w-full h-[85vh] min-h-[600px] flex items-center justify-center">
        <div className="absolute inset-0 w-full h-full">
          <Image 
            src="/images/hero_premium_combo.png" 
            alt="Fine Dining Experience" 
            fill 
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-primary/40 mix-blend-multiply"></div>
          <div className="absolute inset-0 bg-black/20"></div>
        </div>

        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto flex flex-col items-center">
          <span className="text-white/90 tracking-[0.2em] text-sm uppercase mb-6 font-medium animate-fade-in" style={{ animationDelay: '0.1s' }}>
            Elevate Your Taste
          </span>
          <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl text-white mb-8 leading-tight animate-fade-in" style={{ animationDelay: '0.3s' }}>
            A Symphony of <br className="hidden md:block" />
            <span className="italic font-light">flavors</span>
          </h1>
          <p className="text-white/80 font-light text-lg mb-12 max-w-xl mx-auto animate-fade-in" style={{ animationDelay: '0.5s' }}>
            Experience culinary artistry delivered directly to your home. Curated ingredients, masterfully crafted.
          </p>
          <Link href="/menu" className="bg-white text-primary hover:bg-transparent hover:text-white border border-white px-10 py-4 text-sm tracking-widest uppercase transition-all duration-300 animate-fade-in" style={{ animationDelay: '0.7s' }}>
            Explore Menu
          </Link>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="py-24 bg-white" id="collection">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center mb-16">
            <h2 className="font-serif text-3xl md:text-4xl text-primary mb-4">Curated Selections</h2>
            <Link href="/menu" className="group flex items-center gap-2 text-sm uppercase tracking-widest text-primary hover:text-primary-light transition-colors">
              View All <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          
          <div className="flex flex-wrap justify-center gap-8 md:gap-12 w-full">
            {categories && categories.length > 0 ? categories.map((cat) => (
              <CategoryCard key={cat.id} id={cat.id} name={cat.name} image={cat.image} />
            )) : (
               <div className="col-span-full text-center py-10 text-gray-500 font-light tracking-widest uppercase">
                 Categories coming soon.
               </div>
            )}
          </div>
        </div>
      </section>

      {/* Signature Dishes List */}
      <section className="py-24 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center mb-16">
            <h2 className="font-serif text-3xl md:text-4xl text-primary mb-4">Chef's Signatures</h2>
            <div className="w-12 h-[1px] bg-primary mb-6"></div>
          </div>
          
          <div className="flex flex-wrap justify-center gap-4 md:gap-6 w-full">
            {products && products.length > 0 ? products.map((product) => (
              <FoodCard 
                key={product.id} 
                id={product.id} 
                name={product.name} 
                price={product.price}
                mrp={product.mrp}
                discount_percent={product.discount_percent}
                image={product.image}
                quantity={product.quantity}
                description={product.description || "A beautiful harmony of fresh ingredients."}
              />
            )) : (
              <div className="col-span-full text-center py-10 text-gray-500 font-light tracking-widest uppercase">
                 Products coming soon.
              </div>
            )}
          </div>
        </div>
      </section>

    </div>
  )
}
