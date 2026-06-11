import Link from "next/link"
import { auth } from "@/lib/auth"
import { UserMenu } from "@/components/layout/user-menu"
import { MobileNav } from "@/components/layout/mobile-nav"
import { Button } from "@/components/ui/button"
import { Sparkles } from "lucide-react"

const NAV_ITEMS = [
  { label: "今日产品", href: "/" },
  { label: "最新", href: "/products" },
  { label: "搜索", href: "/search" },
]

export async function Navbar() {
  const session = await auth()

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg tracking-tight">
            <div className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Sparkles className="size-4" />
            </div>
            <span>IndieDiscover</span>
          </Link>
          <nav className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {session?.user ? (
            <>
              <Button size="sm" className="hidden sm:inline-flex" render={<Link href="/submit" />}>
                提交产品
              </Button>
              <UserMenu user={session.user} />
            </>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Button variant="ghost" size="sm" render={<Link href="/login" />}>
                登录
              </Button>
              <Button size="sm" render={<Link href="/signup" />}>
                注册
              </Button>
            </div>
          )}
          <MobileNav isLoggedIn={!!session?.user} />
        </div>
      </div>
    </header>
  )
}
