import { notFound } from "next/navigation"
import Link from "next/link"
import type { Metadata } from "next"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { TagBadge } from "@/components/products/tag-badge"
import { CommentForm } from "@/components/comments/comment-form"
import { CommentItem } from "@/components/comments/comment-item"
import { VoteButton } from "@/components/products/vote-button"
import { DeleteButton } from "@/components/products/delete-button"
import { ArrowUp, ExternalLink, Eye, MessageCircle } from "lucide-react"

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params
  const post = await prisma.post.findUnique({
    where: { slug },
    select: { title: true, tagline: true, description: true, slug: true },
  })

  if (!post) return { title: "产品未找到" }

  return {
    title: `${post.title} - IndieDiscover`,
    description: post.tagline,
    openGraph: {
      title: post.title,
      description: post.tagline,
      url: `/products/${post.slug}`,
      type: "website",
    },
  }
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { slug } = await params

  const post = await prisma.post.findUnique({
    where: { slug },
    include: {
      author: { select: { id: true, name: true, username: true, image: true, bio: true } },
      tags: { include: { tag: { select: { id: true, name: true, slug: true } } } },
      comments: {
        where: { parentId: null },
        include: {
          author: { select: { id: true, name: true, username: true, image: true } },
          replies: {
            include: {
              author: { select: { id: true, name: true, username: true, image: true } },
            },
            orderBy: { createdAt: "asc" },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  })

  if (!post) notFound()

  // Increment view count (fire and forget)
  prisma.post.update({
    where: { id: post.id },
    data: { viewCount: { increment: 1 } },
  }).catch(() => {})

  const session = await auth()
  const userVote = session?.user?.id
    ? await prisma.vote.findUnique({
        where: { userId_postId: { userId: session.user.id, postId: post.id } },
      })
    : null
  const voted = !!userVote
  const isAuthor = session?.user?.id === post.authorId

  // Related products
  const related = await prisma.post.findMany({
    where: {
      id: { not: post.id },
      status: "PUBLISHED",
      tags: { some: { tagId: { in: post.tags.map((t) => t.tagId) } } },
    },
    orderBy: [{ voteCount: "desc" }, { createdAt: "desc" }],
    take: 3,
    include: {
      author: { select: { id: true, name: true, username: true, image: true } },
      tags: { include: { tag: { select: { id: true, name: true, slug: true } } } },
    },
  })

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8">
      {/* Breadcrumb */}
      <nav className="text-sm text-muted-foreground mb-6 flex items-center gap-1.5">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-foreground">Products</Link>
        <span>/</span>
        <span className="text-foreground line-clamp-1">{post.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        {/* Main Column */}
        <div className="space-y-6 min-w-0">
          {/* Product Header Card */}
          <div className="rounded-lg border p-6">
            <div className="flex items-start gap-4">
              <div className="flex size-16 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 text-2xl font-bold text-primary">
                {post.title.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0 space-y-2">
                <h1 className="text-2xl font-bold">{post.title}</h1>
                <p className="text-muted-foreground">{post.tagline}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {post.tags.map(({ tag }) => (
                    <TagBadge key={tag.id} tag={tag} />
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Button render={<a href={post.websiteUrl} target="_blank" rel="noopener noreferrer" />}>
                <ExternalLink className="size-4" />
                访问产品
              </Button>
              {isAuthor && (
                <>
                  <Button variant="outline" size="sm" render={<Link href={`/products/${post.slug}/edit`} />}>
                    编辑
                  </Button>
                  <DeleteButton postId={post.id} />
                </>
              )}
            </div>

            <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <ArrowUp className="size-3.5" />
                {post.voteCount} 票
              </span>
              <span className="flex items-center gap-1">
                <MessageCircle className="size-3.5" />
                {post.commentCount} 评论
              </span>
              <span className="flex items-center gap-1">
                <Eye className="size-3.5" />
                {post.viewCount} 浏览
              </span>
            </div>
          </div>

          {/* Description */}
          {post.description && (
            <div className="rounded-lg border p-6">
              <h2 className="text-lg font-semibold mb-3">产品介绍</h2>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                {post.description}
              </p>
            </div>
          )}

          {/* Comments */}
          <div className="rounded-lg border p-6">
            <h2 className="text-lg font-semibold mb-4">
              评论 ({post.commentCount})
            </h2>

            {session?.user && (
              <div className="mb-6">
                <CommentForm postId={post.id} />
              </div>
            )}

            {post.comments.length === 0 ? (
              <div className="rounded-md bg-muted/30 p-8 text-center text-sm text-muted-foreground">
                暂无评论，来发表第一条评论吧
              </div>
            ) : (
              <div className="space-y-3">
                {post.comments.map((comment) => (
                  <CommentItem
                    key={comment.id}
                    comment={comment}
                    postId={post.id}
                    currentUserId={session?.user?.id}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <aside className="space-y-4">
          {/* Developer Card */}
          <div className="rounded-lg border p-5">
            <h3 className="text-sm font-semibold mb-3">开发者</h3>
            <Link
              href={post.author.username ? `/users/${post.author.username}` : "#"}
              className="flex items-center gap-3 hover:opacity-80 transition-opacity"
            >
              <Avatar className="size-10">
                <AvatarImage src={post.author.image ?? undefined} />
                <AvatarFallback>
                  {post.author.name?.charAt(0) ?? "?"}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <div className="font-medium text-sm truncate">
                  {post.author.name}
                </div>
                {post.author.username && (
                  <div className="text-xs text-muted-foreground truncate">
                    @{post.author.username}
                  </div>
                )}
              </div>
            </Link>
            {post.author.bio && (
              <p className="mt-3 text-xs text-muted-foreground leading-relaxed">
                {post.author.bio}
              </p>
            )}
          </div>

          {/* Vote Card */}
          <div className="rounded-lg border p-5">
            <h3 className="text-sm font-semibold mb-3">支持这个产品</h3>
            <VoteButton
              postId={post.id}
              initialVoteCount={post.voteCount}
              initialVoted={voted}
            />
            <p className="mt-2 text-xs text-muted-foreground text-center">
              投票支持你最爱的产品
            </p>
          </div>

          {/* Related Products */}
          {related.length > 0 && (
            <div className="rounded-lg border p-5">
              <h3 className="text-sm font-semibold mb-3">相关产品</h3>
              <div className="space-y-2">
                {related.map((p) => (
                  <Link
                    key={p.id}
                    href={`/products/${p.slug}`}
                    className="block rounded-md p-2 hover:bg-muted/50 transition-colors"
                  >
                    <div className="font-medium text-sm line-clamp-1">
                      {p.title}
                    </div>
                    <div className="text-xs text-muted-foreground line-clamp-1">
                      {p.tagline}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
