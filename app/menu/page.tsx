import Image from 'next/image'
import CategoryCard from '@/components/CategoryCard'
import FoodCard from '@/components/FoodCard'
import { supabase } from '@/lib/supabaseClient'

export const revalidate = 0;

export default async function MenuPage() {
  // Fetch from live database
  const { data: categories } = await supabase.from('categories').select('*')
  const { data: products } = await supabase.from('products').select('*')

  return (
    <div className="min-h-screen bg-cream pb-24">
      <div className="relative w-full h-[50vh] min-h-[350px] flex items-center justify-center bg-primary overflow-hidden">
        <div className="absolute inset-0 opacity-30 mix-blend-multiply bg-black"></div>
        <Image 
          src="/images/hero_premium_combo.png"
          alt="Our Menu"
          fill
          className="object-cover opacity-50 mix-blend-overlay"
        />
        <div className="relative z-10 text-center px-4">
          <span className="text-white/80 tracking-[0.2em] text-sm uppercase mb-6 font-medium block">
            Culinary Excellence
          </span>
          <h1 className="font-serif text-5xl md:text-7xl text-white">Full Menu</h1>
          <div className="w-16 h-[1px] bg-white mx-auto mt-8"></div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        
        {/* Categories Section */}
        <div className="mb-20">
          <div className="flex flex-col items-center mb-12 text-center">
            <h2 className="font-serif text-3xl md:text-4xl text-primary mb-4">Browse by Category</h2>
            <div className="w-12 h-[1px] bg-primary/30"></div>
          </div>
          
          <div className="flex flex-wrap justify-center gap-8 md:gap-12 w-full">
             {categories && categories.length > 0 ? categories.map((cat) => (
                <CategoryCard key={cat.id} id={cat.id} name={cat.name} image={cat.image} />
             )) : (
                <div className="col-span-full text-center text-gray-500 font-light tracking-widest uppercase">
                  Categories coming soon.
                </div>
             )}
          </div>
        </div>

        {/* Master List */}
        <div>
          <div className="flex flex-col items-center mb-12 text-center">
            <h2 className="font-serif text-3xl md:text-4xl text-primary mb-4">All Selections</h2>
            <div className="w-12 h-[1px] bg-primary/30"></div>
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
                quantity={product.quantity}
                image={product.image} 
                description={product.description || "Experience the delicate balance of authentic flavors, premium ingredients, and exquisite plating."}
              />
            )) : (
               <div className="col-span-full text-center py-10 text-gray-500 font-light tracking-widest uppercase">
                 No items available on the menu yet. Add products from the admin panel!
               </div>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}
