import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ProductCard } from "@/components/products/product-card"

interface UserProfilePageProps {
  params: Promise<{ username: string }>
}

export async function generateMetadata({ params }: UserProfilePageProps): Promise<Metadata> {
  const { username } = await params
  const user = await prisma.user.findUnique({
    where: { username },
    select: { name: true, username: true },
  })

  if (!user) return { title: "用户未找到" }

  return {
    title: `${user.name ?? user.username} - IndieDiscover`,
    description: `${user.name ?? user.username} 的个人主页`,
  }
}

export default async function UserProfilePage({ params }: UserProfilePageProps) {
  const { username } = await params
  const session = await auth()

  const user = await prisma.user.findUnique({
    where: { username },
    select: {
      id: true,
      name: true,
      username: true,
      image: true,
      bio: true,
      points: true,
      createdAt: true,
    },
  })

  if (!user) notFound()

  const posts = await prisma.post.findMany({
    where: { authorId: user.id, status: "PUBLISHED" },
    orderBy: [{ voteCount: "desc" }, { createdAt: "desc" }],
    include: {
      author: { select: { id: true, name: true, username: true, image: true } },
      tags: { include: { tag: { select: { id: true, name: true, slug: true } } } },
    },
  })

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

  const totalVotes = posts.reduce((sum, p) => sum + p.voteCount, 0)

  return (
    <div className="container mx-auto max-w-3xl px-4 py-10">
      {/* User Info */}
      <div className="flex items-start gap-6 mb-10">
        <Avatar className="h-20 w-20">
          <AvatarImage src={user.image ?? undefined} />
          <AvatarFallback className="text-2xl">
            {user.name?.charAt(0) ?? "?"}
          </AvatarFallback>
        </Avatar>
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">{user.name}</h1>
          {user.username && (
            <p className="text-muted-foreground">@{user.username}</p>
          )}
          {user.bio && <p className="text-sm">{user.bio}</p>}
          <div className="flex gap-4 text-sm text-muted-foreground">
            <span>{posts.length} 个产品</span>
            <span>{totalVotes} 票</span>
            <span>{user.points} 积分</span>
          </div>
        </div>
      </div>

      {/* User's Products */}
      <h2 className="text-xl font-bold mb-4">发布的产品</h2>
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
