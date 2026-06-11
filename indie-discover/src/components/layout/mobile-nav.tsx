"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Menu, X } from "lucide-react"

interface MobileNavProps {
  isLoggedIn: boolean
}

export function MobileNav({ isLoggedIn }: MobileNavProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="md:hidden">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle menu"
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {isOpen && (
        <div className="absolute top-14 left-0 right-0 z-50 border-b bg-background p-4 shadow-lg">
          <nav className="flex flex-col gap-3">
            <Link
              href="/"
              className="text-sm hover:text-foreground transition-colors"
              onClick={() => setIsOpen(false)}
            >
              今日产品
            </Link>
            <Link
              href="/products"
              className="text-sm hover:text-foreground transition-colors"
              onClick={() => setIsOpen(false)}
            >
              最新
            </Link>
            <Link
              href="/topics"
              className="text-sm hover:text-foreground transition-colors"
              onClick={() => setIsOpen(false)}
            >
              标签
            </Link>
            <Link
              href="/search"
              className="text-sm hover:text-foreground transition-colors"
              onClick={() => setIsOpen(false)}
            >
              搜索
            </Link>
            {isLoggedIn ? (
              <Link
                href="/submit"
                className="text-sm font-medium text-primary"
                onClick={() => setIsOpen(false)}
              >
                提交产品
              </Link>
            ) : (
              <div className="flex gap-2 pt-2">
                <Button variant="outline" size="sm" className="flex-1" render={<Link href="/login" onClick={() => setIsOpen(false)} />}>
                  登录
                </Button>
                <Button size="sm" className="flex-1" render={<Link href="/signup" onClick={() => setIsOpen(false)} />}>
                  注册
                </Button>
              </div>
            )}
          </nav>
        </div>
      )}
    </div>
  )
}
