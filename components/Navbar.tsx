'use client'

import Link from 'next/link'
import { ShoppingBag, User, Search, Menu, X, Loader2, Shield } from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { useCart } from '@/context/CartContext'
import Image from 'next/image'
import { supabase } from '@/lib/supabaseClient'

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()
  const { totalItems } = useCart()
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
     const checkAdmin = async () => {
         const { data: { user } } = await supabase.auth.getUser()
         if (user?.email === 'admin@kitchensugran.com') {
             setIsAdmin(true)
         }
     }
     checkAdmin()
     
     const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
         if (session?.user?.email === 'admin@kitchensugran.com') {
             setIsAdmin(true)
         } else {
             setIsAdmin(false)
         }
     })
     return () => subscription.unsubscribe()
  }, [])

  // Search States
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)

  // Live Search Logic
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.trim().length > 1) {
        setIsSearching(true)
        const { data } = await supabase
          .from('products')
          .select('id, name, image, price')
          .ilike('name', `%${searchQuery}%`)
          .limit(5)
        setSearchResults(data || [])
        setIsSearching(false)
      } else {
        setSearchResults([])
      }
    }, 300)

    return () => clearTimeout(delayDebounceFn)
  }, [searchQuery])

  // Click outside to close search
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <nav className={`fixed w-full z-50 transition-all duration-500 ${scrolled ? 'glass-premium py-4' : 'bg-transparent py-6'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2">
              <span className="font-serif font-bold text-3xl tracking-tight text-primary">
                Sugran Kitchen
              </span>
            </Link>

            <div className="hidden lg:flex items-center gap-8 ml-8">
              <Link href="/" className={`text-sm tracking-wide hover:text-primary transition-colors ${pathname === '/' ? 'text-primary font-medium' : 'text-gray-600'}`}>HOME</Link>
              <Link href="/menu" className={`text-sm tracking-wide hover:text-primary transition-colors ${pathname === '/menu' ? 'text-primary font-medium' : 'text-gray-600'}`}>MENU</Link>
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-6">
            
            {/* Premium Search Component */}
            <div className="relative flex items-center" ref={searchRef}>
              <div className={`overflow-hidden transition-all duration-300 flex items-center ${isSearchOpen ? 'w-64 opacity-100 mr-2' : 'w-0 opacity-0'}`}>
                <div className="relative w-full">
                  <input 
                    type="text" 
                    placeholder="Search dishes, masalas..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-full py-2 pl-4 pr-8 text-sm outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all"
                  />
                  <button onClick={() => { setIsSearchOpen(false); setSearchQuery('') }} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-800">
                    <X size={14} />
                  </button>
                </div>
              </div>
              
              {!isSearchOpen && (
                <button onClick={() => setIsSearchOpen(true)} className="text-gray-600 hover:text-primary transition-colors focus:outline-none">
                  <Search strokeWidth={1.5} size={22} />
                </button>
              )}

              {/* Search Dropdown Modal */}
              {isSearchOpen && searchQuery.trim().length > 1 && (
                <div className="absolute top-12 right-0 w-80 bg-white rounded-2xl shadow-xl shadow-black/5 border border-gray-100 overflow-hidden z-50 animate-fade-in">
                  {isSearching ? (
                    <div className="p-6 flex flex-col items-center justify-center gap-2 text-gray-400">
                      <Loader2 className="animate-spin" size={20} />
                      <span className="text-xs tracking-widest uppercase font-medium">Searching...</span>
                    </div>
                  ) : searchResults.length > 0 ? (
                    <div className="flex flex-col max-h-96 overflow-y-auto">
                      {searchResults.map((product) => (
                        <Link 
                          key={product.id} 
                          href={`/product/${product.id}`} 
                          onClick={() => { setIsSearchOpen(false); setSearchQuery('') }} 
                          className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-none group"
                        >
                          <div className="w-12 h-12 bg-cream rounded-lg overflow-hidden relative flex-shrink-0 border border-gray-100">
                            <Image src={product.image || '/images/food_scallops.png'} alt={product.name} fill className="object-cover group-hover:scale-105 transition-transform" />
                          </div>
                          <div className="flex flex-col flex-grow overflow-hidden">
                            <span className="font-medium text-gray-900 text-sm truncate">{product.name}</span>
                            <span className="text-primary font-sans text-xs font-semibold">₹{product.price}</span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <div className="p-6 text-center text-xs tracking-widest uppercase text-gray-400 font-medium">
                      No results found
                    </div>
                  )}
                </div>
              )}
            </div>

            {isAdmin && (
              <Link href="/admin" title="Admin Dashboard" className="text-primary hover:text-primary-dark transition-colors bg-green-50 p-1.5 rounded-md border border-green-100 flex items-center gap-1.5">
                <Shield strokeWidth={1.5} size={18} />
                <span className="text-[10px] font-bold tracking-widest uppercase">Admin</span>
              </Link>
            )}

            <Link href="/auth" className="text-gray-600 hover:text-primary transition-colors">
              <User strokeWidth={1.5} size={24} />
            </Link>
            <Link href="/cart" className="relative group">
              <div className="text-gray-600 group-hover:text-primary transition-colors">
                <ShoppingBag strokeWidth={1.5} size={24} />
              </div>
              {totalItems > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-primary text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>
          </div>

          <div className="md:hidden flex items-center gap-4">
             <Link href="/cart" className="relative text-gray-800">
                <ShoppingBag strokeWidth={1.5} size={22} />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary text-white text-[10px] font-bold rounded-full w-3.5 h-3.5 flex items-center justify-center">{totalItems}</span>
                )}
             </Link>
            <button onClick={() => setIsOpen(!isOpen)} className="text-gray-800 focus:outline-none">
              {isOpen ? <X strokeWidth={1.5} size={28} /> : <Menu strokeWidth={1.5} size={28} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div className={`md:hidden absolute top-full left-0 w-full bg-white shadow-xl transition-all duration-300 overflow-hidden ${isOpen ? 'max-h-96 border-t border-gray-100' : 'max-h-0'}`}>
        <div className="px-6 py-8 flex flex-col gap-6">
          <Link href="/" className="text-lg font-medium text-gray-800">Home</Link>
          <Link href="/menu" className="text-lg font-medium text-gray-800">Menu</Link>
          <Link href="/auth" className="text-lg font-medium text-primary">Login / Register</Link>
        </div>
      </div>
    </nav>
  )
}
