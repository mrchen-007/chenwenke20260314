import Link from "next/link"
import { VoteButton } from "@/components/products/vote-button"
import { TagBadge } from "@/components/products/tag-badge"
import type { Post, PostTag, Tag, User } from "@prisma/client"

type PostWithRelations = Post & {
  author: Pick<User, "id" | "name" | "username" | "image">
  tags: (PostTag & { tag: Pick<Tag, "id" | "name" | "slug"> })[]
}

interface ProductCardProps {
  post: PostWithRelations
  rank?: number
  voted?: boolean
}

export function ProductCard({ post, rank, voted = false }: ProductCardProps) {
  return (
    <div className="flex items-start gap-4 rounded-lg border p-4 hover:border-primary/30 hover:bg-muted/30 transition-colors">
      {rank !== undefined && (
        <div
          className={`text-2xl font-bold w-8 text-center shrink-0 tabular-nums ${
            rank <= 3 ? "text-primary" : "text-muted-foreground"
          }`}
        >
          {rank}
        </div>
      )}

      <div className="flex-1 min-w-0 space-y-1.5">
        <Link
          href={`/products/${post.slug}`}
          className="font-semibold hover:underline line-clamp-1 block"
        >
          {post.title}
        </Link>
        <p className="text-sm text-muted-foreground line-clamp-1">
          {post.tagline}
        </p>
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {post.tags.slice(0, 3).map(({ tag }) => (
            <TagBadge key={tag.id} tag={tag} />
          ))}
        </div>
      </div>

      <VoteButton
        postId={post.id}
        initialVoteCount={post.voteCount}
        initialVoted={voted}
      />
    </div>
  )
}
