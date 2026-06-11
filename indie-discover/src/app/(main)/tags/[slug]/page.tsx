import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { ProductCard } from "@/components/products/product-card"

interface TagPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: TagPageProps): Promise<Metadata> {
  const { slug } = await params
  const tag = await prisma.tag.findUnique({
    where: { slug },
    select: { name: true },
  })

  if (!tag) return { title: "标签未找到" }

  return {
    title: `${tag.name} - IndieDiscover`,
    description: `浏览标签"${tag.name}"下的所有产品`,
  }
}

export default async function TagPage({ params }: TagPageProps) {
  const { slug } = await params
  const session = await auth()

  const tag = await prisma.tag.findUnique({
    where: { slug },
    include: {
      posts: {
        include: {
          post: {
            include: {
              author: { select: { id: true, name: true, username: true, image: true } },
              tags: { include: { tag: { select: { id: true, name: true, slug: true } } } },
            },
          },
        },
        orderBy: { post: { voteCount: "desc" } },
      },
    },
  })

  if (!tag) notFound()

  const posts = tag.posts.map((pt) => pt.post)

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
    <div className="container mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold mb-2">#{tag.name}</h1>
      <p className="text-muted-foreground mb-8">
        共 {posts.length} 个产品
      </p>

      {posts.length === 0 ? (
        <div className="rounded-lg border p-12 text-center text-muted-foreground">
          暂无产品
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
    </div>
  )
}
