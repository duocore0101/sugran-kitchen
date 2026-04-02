import Link from 'next/link'
import { Facebook, Twitter, Instagram } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-primary text-white pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-8 mb-16">
          
          <div className="md:col-span-4 space-y-6">
            <Link href="/" className="inline-block">
              <span className="font-serif font-bold text-3xl tracking-tight text-white">
                Sugran Kitchen
              </span>
            </Link>
            <p className="text-white/70 leading-relaxed font-light pr-4">
              Curating exquisite culinary experiences. We bring the finest ingredients and gourmet recipes directly to your table, redefining everyday dining.
            </p>
          </div>

          <div className="md:col-span-2 md:col-start-6">
            <h3 className="font-serif text-lg mb-6">Shop</h3>
            <ul className="space-y-4 text-white/70 font-light text-sm">
              <li><Link href="/" className="hover:text-white transition-colors">All Categories</Link></li>
              <li><Link href="/" className="hover:text-white transition-colors">Signature Dishes</Link></li>
              <li><Link href="/" className="hover:text-white transition-colors">Vegan Offerings</Link></li>
              <li><Link href="/" className="hover:text-white transition-colors">Desserts</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="font-serif text-lg mb-6">Information</h3>
            <ul className="space-y-4 text-white/70 font-light text-sm">
              <li><Link href="/" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/" className="hover:text-white transition-colors">Contact</Link></li>
              <li><Link href="/" className="hover:text-white transition-colors">Shipping Policy</Link></li>
              <li><Link href="/" className="hover:text-white transition-colors">FAQ</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-serif text-lg mb-6">Newsletter</h3>
            <p className="text-white/70 font-light text-sm mb-4">
              Subscribe to receive updates, access to exclusive deals, and more.
            </p>
            <div className="flex border-b border-white/30 pb-2">
              <input 
                type="email" 
                placeholder="Enter your email" 
                className="bg-transparent border-none outline-none text-white placeholder-white/50 w-full text-sm font-light"
              />
              <button className="text-sm font-medium uppercase tracking-wider hover:text-white/70 transition-colors">Subscribe</button>
            </div>
            
            <div className="flex gap-4 mt-8">
              <a href="#" className="hover:text-white/70 transition-colors"><Facebook size={20} strokeWidth={1.5} /></a>
              <a href="#" className="hover:text-white/70 transition-colors"><Twitter size={20} strokeWidth={1.5} /></a>
              <a href="#" className="hover:text-white/70 transition-colors"><Instagram size={20} strokeWidth={1.5} /></a>
            </div>
          </div>

        </div>
        
        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-light tracking-wide text-white/50">
          <div className="flex gap-6">
            <Link href="/" className="hover:text-white">Privacy Policy</Link>
            <Link href="/" className="hover:text-white">Terms of Service</Link>
          </div>
          <p>© {new Date().getFullYear()} SUGRAN KITCHEN. ALL RIGHTS RESERVED.</p>
        </div>
      </div>
    </footer>
  )
}
