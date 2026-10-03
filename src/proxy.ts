import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import type { Session } from 'next-auth'
import { auth } from './auth'

const privateRoutes = ['/dashboard', '/profile', '/settings']
const authRoutes = ['/login', '/register', '/forgot-password', '/reset-password']

export const proxy = auth((request: NextRequest & { auth: Session | null }) => {
  const { pathname } = request.nextUrl
  const isAuthenticated = Boolean(request.auth)

  // 1. Direct redirect: send /about requests to /home
  if (pathname.startsWith('/about')) {
    return NextResponse.redirect(new URL('/home', request.url))
  }

  // 2. Unauthenticated user hitting protected routes -> direct to /login
  const isPrivateRoute = privateRoutes.some((route) => pathname.startsWith(route))
  if (isPrivateRoute && !isAuthenticated) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // 3. Authenticated user hitting auth pages -> direct to /dashboard
  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route))
  if (isAuthRoute && isAuthenticated) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // 4. Allow all other requests to continue normally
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