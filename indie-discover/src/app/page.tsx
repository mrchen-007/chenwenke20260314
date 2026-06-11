import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ProductCard } from "@/components/products/product-card"
import { TagBadge } from "@/components/products/tag-badge"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { ArrowRight, Search } from "lucide-react"

export default async function HomePage() {
  const session = await auth()

  const [posts, trendingTags] = await Promise.all([
    prisma.post.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ voteCount: "desc" }, { createdAt: "desc" }],
      take: 5,
      include: {
        author: { select: { id: true, name: true, username: true, image: true } },
        tags: { include: { tag: { select: { id: true, name: true, slug: true } } } },
      },
    }),
    prisma.tag.findMany({
      take: 10,
      include: { _count: { select: { posts: true } } },
      orderBy: { posts: { _count: "desc" } },
    }),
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

  return (
    <div className="container mx-auto max-w-6xl px-4 py-10">
      {/* Hero Section */}
      <section className="flex flex-col items-center text-center space-y-5 py-10">
        <div className="inline-flex items-center gap-1.5 rounded-full border bg-muted/50 px-3 py-1 text-xs text-muted-foreground">
          <span className="size-1.5 rounded-full bg-green-500" />
          <span>发现下一个改变世界的产品</span>
        </div>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl max-w-2xl">
          发现独立开发者的
          <span className="text-primary">优秀产品</span>
        </h1>
        <p className="text-base text-muted-foreground max-w-xl">
          面向中文独立开发者的产品发现平台。分享你的产品，获取真实反馈，连接早期用户。
        </p>
        <div className="flex gap-2">
          <Button size="lg" render={<Link href="/submit" />}>
            提交你的产品
          </Button>
          <Button variant="outline" size="lg" render={<Link href="/search" />}>
            <Search className="size-4" />
            搜索产品
          </Button>
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1fr_280px] mt-6">
        {/* Main: Today's Products */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">今日产品榜</h2>
            <Link
              href="/products"
              className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
              查看全部
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
          {posts.length === 0 ? (
            <div className="rounded-lg border p-12 text-center text-muted-foreground">
              <p>暂无产品</p>
              <p className="text-sm mt-1">成为第一个提交产品的人吧！</p>
            </div>
          ) : (
            <div className="space-y-3">
              {posts.map((post, i) => (
                <ProductCard
                  key={post.id}
                  post={post}
                  rank={i + 1}
                  voted={votedPostIds.has(post.id)}
                />
              ))}
            </div>
          )}
        </section>

        {/* Sidebar */}
        <aside className="space-y-6">
          <div className="rounded-lg border p-5">
            <h3 className="font-semibold mb-3 text-sm">热门标签</h3>
            <div className="flex flex-wrap gap-1.5">
              {trendingTags.length === 0 ? (
                <p className="text-sm text-muted-foreground">暂无标签</p>
              ) : (
                trendingTags.map((tag) => (
                  <TagBadge key={tag.id} tag={tag} count={tag._count.posts} />
                ))
              )}
            </div>
          </div>

          <div className="rounded-lg border p-5">
            <h3 className="font-semibold mb-3 text-sm">关于 IndieDiscover</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              一个面向中文独立开发者的产品发现平台。在这里分享你的作品，获取真实反馈，遇见志同道合的伙伴。
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
