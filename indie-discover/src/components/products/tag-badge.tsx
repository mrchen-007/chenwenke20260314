import Link from "next/link"
import { Badge } from "@/components/ui/badge"

interface TagBadgeProps {
  tag: { id: string; name: string; slug: string }
  count?: number
}

export function TagBadge({ tag, count }: TagBadgeProps) {
  return (
    <Link href={`/tags/${tag.slug}`}>
      <Badge variant="secondary" className="cursor-pointer hover:bg-primary/10 transition-colors">
        {tag.name}
        {count !== undefined && <span className="ml-1 text-xs opacity-60">{count}</span>}
      </Badge>
    </Link>
  )
}
