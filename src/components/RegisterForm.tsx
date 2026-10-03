import React, { useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { useRouter } from 'next/navigation' // Next.js App Router এর জন্য
import {
  ArrowLeft,
  Leaf,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
  AlertCircle,
} from 'lucide-react'
import { signIn } from 'next-auth/react'

interface RegisterFormProps {
  previousStep: (step: number) => void
  onSuccess?: () => void
}

interface ApiResponse {
  message?: string
  error?: string
}

export default function RegisterForm({ previousStep, onSuccess }: RegisterFormProps) {
  const router = useRouter()

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  })
  const [touched, setTouched] = useState({
    name: false,
    email: false,
    password: false,
  })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  // Validation Rules
  const isNameValid = formData.name.trim().length >= 3
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
  const isPasswordValid = formData.password.length >= 6

  const hasNameError = touched.name && !isNameValid
  const hasEmailError = touched.email && !isEmailValid
  const hasPasswordError = touched.password && !isPasswordValid

  const isFormValid = isNameValid && isEmailValid && isPasswordValid

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    if (errorMessage) setErrorMessage('')
    if (successMessage) setSuccessMessage('')

    setTouched((prev) => ({ ...prev, [name]: true }))
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    setTouched((prev) => ({ ...prev, [e.target.name]: true }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!isFormValid) return

    setIsLoading(true)
    setErrorMessage('')
    setSuccessMessage('')

    try {
      const result = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const responseBody = (await result.json().catch(() => null)) as ApiResponse | null

      if (result.ok) {
        setSuccessMessage(responseBody?.message || 'Account created successfully!')
        onSuccess?.()

        setTimeout(() => {
          router.push('/login?success=Account created successfully! Please log in.')
        }, 1200)
      } else {
        setErrorMessage(
          responseBody?.error ||
          responseBody?.message ||
          'Registration failed. Please try again.'
        )
      }
    } catch (err) {
      console.error('Registration fetch error:', err)
      setErrorMessage('Unable to reach the server. Please check your connection.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="w-full max-w-md bg-white border border-slate-100 shadow-xl shadow-slate-200/50 rounded-2xl p-6 sm:p-8"
      >
        {/* Navigation Header */}
        <div className="mb-6">
          <button
            type="button"
            onClick={() => previousStep(1)}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors duration-200 group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span>Back</span>
          </button>
        </div>

        {/* Branding & Heading */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 mb-3 shadow-inner">
            <Leaf className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Create an account
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Join <span className="font-semibold text-emerald-600">Snapcart</span> and start shopping fresh today
          </p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name */}
          <div>
            <label
              htmlFor="name"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
            >
              Full Name
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <User className="w-4 h-4" />
              </div>
              <input
                id="name"
                name="name"
                type="text"
                required
                autoComplete="name"
                value={formData.name}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Jane Doe"
                className={`w-full pl-10 pr-10 py-2.5 bg-slate-50 border rounded-lg text-sm text-slate-900 placeholder-slate-400 transition duration-150 focus:bg-white focus:outline-none ${hasNameError
                    ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
                    : 'border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
                  }`}
              />
              {hasNameError && (
                <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-red-500">
                  <AlertCircle className="w-4 h-4 fill-red-50" />
                </div>
              )}
            </div>
            {hasNameError && (
              <p className="mt-1 text-xs text-red-500">Name must be at least 3 characters</p>
            )}
          </div>

          {/* Email Address */}
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
            >
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4" />
              </div>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="name@example.com"
                className={`w-full pl-10 pr-10 py-2.5 bg-slate-50 border rounded-lg text-sm text-slate-900 placeholder-slate-400 transition duration-150 focus:bg-white focus:outline-none ${hasEmailError
                    ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
                    : 'border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
                  }`}
              />
              {hasEmailError && (
                <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-red-500">
                  <AlertCircle className="w-4 h-4 fill-red-50" />
                </div>
              )}
            </div>
            {hasEmailError && (
              <p className="mt-1 text-xs text-red-500">Please enter a valid email address</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={formData.password}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="••••••••"
                className={`w-full pl-10 ${hasPasswordError ? 'pr-16' : 'pr-10'
                  } py-2.5 bg-slate-50 border rounded-lg text-sm text-slate-900 placeholder-slate-400 transition duration-150 focus:bg-white focus:outline-none ${hasPasswordError
                    ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
                    : 'border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
                  }`}
              />
              <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center gap-1.5">
                {hasPasswordError && (
                  <AlertCircle className="w-4 h-4 text-red-500 fill-red-50" />
                )}
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="text-slate-400 hover:text-slate-600 focus:outline-none"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            {hasPasswordError ? (
              <p className="mt-1 text-xs text-red-500">Password must be at least 6 characters</p>
            ) : (
              <p className="mt-1 text-xs text-slate-400">Must be at least 6 characters</p>
            )}
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200">
              <p role="alert" className="text-sm font-medium text-red-600">
                {errorMessage}
              </p>
            </div>
          )}

          {/* Success Message */}
          {successMessage && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
              <p role="status" className="text-sm font-medium text-emerald-700 text-center">
                {successMessage}
              </p>
            </div>
          )}

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={!isFormValid || isLoading}
              className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-medium py-2.5 px-4 rounded-lg shadow-sm shadow-emerald-600/30 transition duration-150 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Divider */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-3 font-medium text-slate-400">OR</span>
          </div>
        </div>

        {/* Google Sign In Button */}
        <button
          onClick={() => signIn('google', { callbackUrl: '/' })}
          type="button"
          className="w-full inline-flex items-center justify-center gap-3 bg-white hover:bg-slate-50 active:scale-[0.99] text-slate-700 text-sm font-medium py-2.5 px-4 rounded-lg border border-slate-200 shadow-sm transition duration-150 focus:outline-none focus:ring-2 focus:ring-slate-400/20"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.65v3.03h3.88c2.27-2.09 3.66-5.17 3.66-9.12z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.03c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.27v3.13C3.26 21.36 7.34 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.29c-.25-.72-.38-1.49-.38-2.29s.13-1.57.38-2.29V6.58H1.27C.46 8.2 0 10.04 0 12s.46 3.8 1.27 5.42l4.01-3.13z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.27 6.58l4.01 3.13c.95-2.83 3.6-4.96 6.72-4.96z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-slate-500">
          Already have an account?
          <Link
            href="/login"
            className="text-emerald-600 font-medium hover:underline focus:outline-none ml-1"
          >
            Log in
          </Link>
        </p>
      </motion.div>
    </div>
  )
}