import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import type { Session } from 'next-auth'
import { auth } from './auth'

const privateRoutes = ['/dashboard', '/profile', '/settings']
const authRoutes = ['/login', '/register', '/forgot-password', '/reset-password']

export default auth((request: NextRequest & { auth: Session | null }) => {
  const { pathname, search } = request.nextUrl
  const isAuthenticated = Boolean(request.auth)

  // ১. ডিরেক্ট রিডাইরেক্ট: /about থেকে /home এ পাঠানো
  if (pathname.startsWith('/about')) {
    return NextResponse.redirect(new URL('/home', request.url))
  }

  // ২. Unauthenticated ইউজার প্রটেক্টেড রুটে ঢুকলে callbackUrl সহ /login-এ পাঠানো
  const isPrivateRoute = privateRoutes.some((route) => pathname.startsWith(route))
  if (isPrivateRoute && !isAuthenticated) {
    // বর্তমান সম্পূর্ণ পাথ এবং কোয়েরি প্যারামিটার সংগ্রহ
    const callbackUrl = `${pathname}${search}`
    
    // /login URL তৈরি করে তাতে callbackUrl প্যারামিটার যুক্ত করা
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('callbackUrl', callbackUrl)

    return NextResponse.redirect(loginUrl)
  }

  // ৩. Authenticated ইউজার auth পেজে (যেমন: /login) আসলে তাকে ড্যাশবোর্ডে পাঠানো
  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route))
  if (isAuthRoute && isAuthenticated) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // ৪. অন্যান্য সব রিকোয়েস্ট স্বাভাবিকভাবে চলতে দেওয়া
  return NextResponse.next()
})

export const config = {
  matcher: [
    /*
     * Match all routes except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (metadata file)
     * - public asset extensions (.svg, .png, .jpg, .jpeg, .gif, .webp)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}