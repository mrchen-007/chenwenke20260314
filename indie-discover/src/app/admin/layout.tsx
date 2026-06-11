import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { Button } from "@/components/ui/button"

const ADMIN_NAV = [
  { href: "/admin", label: "概览" },
  { href: "/admin/posts", label: "产品管理" },
  { href: "/admin/comments", label: "评论管理" },
  { href: "/admin/users", label: "用户管理" },
]

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()
  if (!session?.user?.id) redirect("/login")

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  })

  if (user?.role !== "ADMIN") redirect("/")

  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-6">管理后台</h1>
      <nav className="flex gap-2 mb-8 border-b pb-4">
        {ADMIN_NAV.map((item) => (
          <Button key={item.href} variant="ghost" size="sm" render={<Link href={item.href} />}>
            {item.label}
          </Button>
        ))}
      </nav>
      {children}
    </div>
  )
}
