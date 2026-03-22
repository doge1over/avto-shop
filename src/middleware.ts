import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { getToken } from "next-auth/jwt"

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET })
  const isLoggedIn = !!token
  const isAdmin = token?.role === "ADMIN"

  // Защита /account/*
  if (pathname.startsWith("/account") || pathname.startsWith("/profile") || pathname.startsWith("/orders") || pathname.startsWith("/garage")) {
    if (!isLoggedIn) {
      const loginUrl = new URL("/login", req.nextUrl.origin)
      loginUrl.searchParams.set("callbackUrl", pathname)
      return NextResponse.redirect(loginUrl)
    }
  }

  // Защита /admin/*
  if (pathname.startsWith("/admin")) {
    if (!isLoggedIn) {
      const loginUrl = new URL("/login", req.nextUrl.origin)
      loginUrl.searchParams.set("callbackUrl", pathname)
      return NextResponse.redirect(loginUrl)
    }
    if (!isAdmin) {
      return NextResponse.redirect(new URL("/", req.nextUrl.origin))
    }
  }

  // Если залогинен — не показывать страницы входа/регистрации
  if (isLoggedIn && (pathname === "/login" || pathname === "/register")) {
    return NextResponse.redirect(new URL("/", req.nextUrl.origin))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/account/:path*",
    "/profile/:path*",
    "/orders/:path*",
    "/garage/:path*",
    "/admin/:path*",
    "/login",
    "/register",
  ],
}
