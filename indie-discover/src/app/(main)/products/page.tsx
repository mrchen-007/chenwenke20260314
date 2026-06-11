import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { ProductCard } from "@/components/products/product-card"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export const metadata = {
  title: "产品列表 - IndieDiscover",
  description: "浏览独立开发者提交的优秀产品。",
}

const PAGE_SIZE = 20

interface ProductsPageProps {
  searchParams: Promise<{ page?: string }>
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams
  const page = Math.max(1, Number(params.page) || 1)
  const session = await auth()

  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ voteCount: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        author: { select: { id: true, name: true, username: true, image: true } },
        tags: { include: { tag: { select: { id: true, name: true, slug: true } } } },
      },
    }),
    prisma.post.count({ where: { status: "PUBLISHED" } }),
  ])

  const userVotes = session?.user?.id
    ? await prisma.vote.findMany({
        where: {
          userId: session.user.id,
          postId: { in: posts.map((p) => p.id) },
        },
        select: { postId: true },
      })
    : []
  const votedPostIds = new Set(userVotes.map((v) => v.postId))

  const totalPages = Math.ceil(total / PAGE_SIZE)

  return (
    <div className="container mx-auto max-w-3xl px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">产品列表</h1>
        <Button render={<Link href="/submit" />}>
          提交产品
        </Button>
      </div>

      {posts.length === 0 ? (
        <div className="rounded-lg border p-12 text-center text-muted-foreground">
          <p className="text-lg">暂无产品</p>
          <p className="text-sm mt-1">成为第一个提交产品的人吧！</p>
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((post, i) => (
            <ProductCard
              key={post.id}
              post={post}
              rank={(page - 1) * PAGE_SIZE + i + 1}
              voted={votedPostIds.has(post.id)}
            />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          {page > 1 && (
            <Button variant="outline" render={<Link href={`/products?page=${page - 1}`} />}>
              上一页
            </Button>
          )}
          <span className="flex items-center px-3 text-sm text-muted-foreground">
            {page} / {totalPages}
          </span>
          {page < totalPages && (
            <Button variant="outline" render={<Link href={`/products?page=${page + 1}`} />}>
              下一页
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
