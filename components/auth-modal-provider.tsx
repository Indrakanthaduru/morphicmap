'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

import { createClient } from '@/lib/supabase/client'
import { AuthModal } from './auth-modal'

export function AuthModalProvider() {
  const [showModal, setShowModal] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        // Check if Supabase is configured
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
        const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

        if (!supabaseUrl || !supabaseAnonKey) {
          // Supabase not configured, don't show modal
          setIsLoading(false)
          return
        }

        const supabase = createClient()

        // Check if user is already authenticated
        const {
          data: { user }
        } = await supabase.auth.getUser()

        if (user) {
          // User is logged in, don't show modal
          setIsLoading(false)
          return
        }

        // Check if modal was dismissed in this session
        const dismissed = sessionStorage.getItem('auth-modal-dismissed')

        if (dismissed === 'true') {
          // Modal was dismissed, don't show it
          setIsLoading(false)
          return
        }

        // Show the modal
        setShowModal(true)
      } catch (error) {
        // If there's an error (e.g., Supabase not configured), don't show modal
        console.error('Auth check error:', error)
      } finally {
        setIsLoading(false)
      }
    }

    checkAuthStatus()
  }, [])

  const handleModalClose = (open: boolean) => {
    if (!open) {
      // When modal is closed (either by X button or Continue as Guest)
      sessionStorage.setItem('auth-modal-dismissed', 'true')
      setShowModal(false)
    }
  }

  // Don't render anything while checking auth status
  if (isLoading) {
    return null
  }

  return <AuthModal open={showModal} onOpenChange={handleModalClose} />
}
