'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'
import { toast } from 'sonner'
import Link from 'next/link'

export default function AuthPage() {
  const router = useRouter()
  const [isLogin, setIsLogin] = useState(true)
  const [loading, setLoading] = useState(true) // Start loading to check session
  const [user, setUser] = useState<any>(null)
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  })

  // Check if user is already logged in
  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        setUser(session.user)
      }
      setLoading(false)
    }
    
    checkSession()

    // Listen for auth changes
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user || null)
    })

    return () => {
      authListener.subscription.unsubscribe()
    }
  }, [])

  // Basic Email/Password Auth
  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password,
        })
        if (error) throw error
        toast.success("Welcome back!")
        router.push('/')
      } else {
        const { error } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            data: {
              name: formData.name
            }
          }
        })
        if (error) throw error
        toast.success("Account created successfully!")
        
        // Auto sign in if email confirm is disabled
        const { data: { session } } = await supabase.auth.getSession()
        if(session) {
           router.push('/')
        } else {
           setIsLogin(true)
        }
      }
    } catch (error: any) {
      toast.error(error.message || "Authentication failed")
    } finally {
      setLoading(false)
    }
  }

  // Google Auth
  const handleGoogleAuth = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback` // Will automatically redirect
      }
    })
    if (error) {
      toast.error(error.message)
    }
  }

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) {
      toast.error(error.message)
    } else {
      toast.success("Logged out successfully")
      setUser(null)
    }
  }

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center py-20 bg-cream">
        <div className="text-gray-500 font-light tracking-widest uppercase text-sm">Loading...</div>
      </div>
    )
  }

  // If user is logged in, show their profile details
  if (user) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center py-20 px-4 sm:px-6 lg:px-8 bg-cream">
        <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 shadow-sm border border-gray-100 text-center">
          <h2 className="font-serif text-3xl text-primary mb-2">My Profile</h2>
          <div className="w-12 h-[1px] bg-primary mx-auto mb-8"></div>
          
          <div className="space-y-6 text-left">
            <div>
              <p className="text-xs uppercase tracking-widest text-gray-400 mb-1">Email</p>
              <p className="text-lg text-gray-900 font-medium">{user.email}</p>
            </div>
            {user.user_metadata?.name && (
              <div>
                <p className="text-xs uppercase tracking-widest text-gray-400 mb-1">Name</p>
                <p className="text-lg text-gray-900 font-medium">{user.user_metadata.name}</p>
              </div>
            )}
            <div>
              <p className="text-xs uppercase tracking-widest text-gray-400 mb-1">Joined</p>
              <p className="text-lg text-gray-900 font-medium">{new Date(user.created_at).toLocaleDateString()}</p>
            </div>
          </div>

          <div className="pt-8 mt-8 border-t border-gray-100 flex flex-col gap-4">
             <Link href="/orders" className="w-full inline-block bg-cream text-primary border border-gray-200 hover:border-primary transition-colors py-4 uppercase tracking-widest text-sm font-medium">
               View My Orders
             </Link>
             <button 
               onClick={handleSignOut}
               className="w-full py-4 px-4 border border-primary text-sm font-medium tracking-widest uppercase text-white bg-primary hover:bg-primary-dark transition-all"
             >
               Sign Out
             </button>
          </div>
        </div>
      </div>
    )
  }

  // If not logged in, show Auth form
  return (
    <div className="min-h-[80vh] flex items-center justify-center py-20 px-4 sm:px-6 lg:px-8 bg-cream">
      <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 shadow-sm border border-gray-100">
        <div className="text-center">
          <Link href="/" className="font-serif font-bold text-3xl tracking-tight text-primary mb-6 block">
            Kitchen Sugran
          </Link>
          <h2 className="text-2xl tracking-wide text-gray-900 font-medium">
            {isLogin ? 'Welcome back' : 'Create an account'}
          </h2>
          <p className="mt-3 text-sm text-gray-500 font-light">
            {isLogin ? "Log in to order your favorite foods." : "Join us to start enjoying delicious meals."}
          </p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleAuth}>
          <div className="space-y-4">
            {!isLogin && (
              <div>
                <input 
                  type="text" 
                  required 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="appearance-none block w-full px-4 py-3 border border-gray-200 text-gray-900 focus:outline-none focus:border-primary sm:text-sm font-light transition-colors" 
                  placeholder="Full Name" 
                />
              </div>
            )}
            <div>
              <input 
                type="email" 
                required 
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
                className="appearance-none block w-full px-4 py-3 border border-gray-200 text-gray-900 focus:outline-none focus:border-primary sm:text-sm font-light transition-colors" 
                placeholder="Email address" 
              />
            </div>
            <div>
              <input 
                type="password" 
                required 
                value={formData.password}
                onChange={e => setFormData({...formData, password: e.target.value})}
                className="appearance-none block w-full px-4 py-3 border border-gray-200 text-gray-900 focus:outline-none focus:border-primary sm:text-sm font-light transition-colors" 
                placeholder="Password" 
              />
            </div>
          </div>

          <div>
            <button 
              type="submit" 
              disabled={loading}
              className="w-full flex justify-center py-4 px-4 border border-primary text-sm font-medium tracking-widest uppercase text-white bg-primary hover:bg-primary-dark transition-all disabled:opacity-70"
            >
              {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Sign Up')}
            </button>
          </div>
          
          <div className="mt-4 text-center">
             <button type="button" onClick={() => setIsLogin(!isLogin)} className="text-sm font-medium text-gray-500 hover:text-primary transition-colors">
               {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
             </button>
          </div>
        </form>

        <div className="mt-8">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-100"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-400 font-light tracking-wide text-xs uppercase">Or continue with</span>
            </div>
          </div>

          <div className="mt-6">
            <button onClick={handleGoogleAuth} className="w-full flex items-center justify-center gap-3 py-3 px-4 border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Google
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
