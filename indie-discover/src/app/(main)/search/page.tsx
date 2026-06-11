import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { ProductCard } from "@/components/products/product-card"
import { SearchInput } from "@/components/search/search-input"

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>
}

export const metadata = {
  title: "搜索 - IndieDiscover",
  description: "搜索独立开发者产品",
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams
  const query = params.q?.trim() ?? ""
  const session = await auth()

  const postInclude = {
    author: { select: { id: true, name: true, username: true, image: true } },
    tags: { include: { tag: { select: { id: true, name: true, slug: true } } } },
  } as const

  const posts = query
    ? await prisma.post.findMany({
        where: {
          status: "PUBLISHED",
          OR: [
            { title: { contains: query } },
            { tagline: { contains: query } },
            { description: { contains: query } },
          ],
        },
        orderBy: [{ voteCount: "desc" }, { createdAt: "desc" }],
        take: 50,
        include: postInclude,
      })
    : []

  const userVotes = session?.user?.id && posts.length > 0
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
      <h1 className="text-3xl font-bold mb-6">搜索产品</h1>

      <SearchInput />

      {query && (
        <div className="mt-8">
          <p className="text-sm text-muted-foreground mb-4">
            {posts.length > 0
              ? `找到 ${posts.length} 个与"${query}"相关的产品`
              : `未找到与"${query}"相关的产品`}
          </p>

          {posts.length > 0 && (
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
      )}
    </div>
  )
}
