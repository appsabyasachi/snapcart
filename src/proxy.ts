import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import type { Session } from 'next-auth'
import { auth } from './auth'

const privateRoutes = ['/dashboard', '/profile', '/settings']
const authRoutes = ['/login', '/register', '/forgot-password', '/reset-password']

// রোল-ভিত্তিক রুটসমূহ
const roleRoutes = ['/admin', '/user', '/delivery-boy']

export default auth((request: NextRequest & { auth: Session | null }) => {
  const { pathname, search } = request.nextUrl
  const isAuthenticated = Boolean(request.auth)
  const role = (request.auth?.user as { role?: string } | undefined)?.role?.toUpperCase()

  console.log("Logged User:", request.auth)
  console.log("Detected Role:", role)

  // ১. ডিরেক্ট রিডাইরেক্ট: /about থেকে /home এ পাঠানো
  if (pathname.startsWith('/about')) {
    return NextResponse.redirect(new URL('/home', request.url))
  }

  // ২. /unauthorized পেজকে ফ্রি এক্সেস দেওয়া (লুপ আটকানোর জন্য)
  if (pathname.startsWith('/unauthorized')) {
    return NextResponse.next()
  }

  // ৩. Unauthenticated ইউজার প্রটেক্টেড অথবা রোল রুটে ঢুকলে /login এ পাঠানো (callbackUrl সহ)
  const isProtectedPath =
    privateRoutes.some((route) => pathname.startsWith(route)) ||
    roleRoutes.some((route) => pathname.startsWith(route))

  if (isProtectedPath && !isAuthenticated) {
    const callbackUrl = `${pathname}${search}`
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('callbackUrl', callbackUrl)
    return NextResponse.redirect(loginUrl)
  }

  // ৪. Authenticated ইউজার auth পেজে (/login, /register ইত্যাদি) ঢুকলে ড্যাশবোর্ডে পাঠানো
  const isAuthRoute = authRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  )
  if (isAuthRoute && isAuthenticated) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // ৫. রোল ভিত্তিক পারমিশন চেক (শুধুমাত্র লগইন থাকা ইউজারদের জন্য)
  if (pathname.startsWith('/admin') && role !== 'ADMIN') {
    return NextResponse.redirect(new URL('/unauthorized', request.url))
  }

  if (pathname.startsWith('/user') && role !== 'USER') {
    return NextResponse.redirect(new URL('/unauthorized', request.url))
  }

  // ফিক্স: 'DELIVARY_BOY' এর বানান ঠিক করে 'DELIVERY_BOY' করা হয়েছে
  if (pathname.startsWith('/delivery-boy') && role !== 'DELIVERY_BOY') {
    return NextResponse.redirect(new URL('/unauthorized', request.url))
  }

  // ৬. পাবলিক রুট স্বাভাবিকভাবে চলবে
  return NextResponse.next()
})

export const config = {
  matcher: [
    '/admin/:path*',
    '/user/:path*',
    '/delivery-boy/:path*',
    '/dashboard/:path*',
    '/profile/:path*',
    '/login',
    '/register',
  ],
}