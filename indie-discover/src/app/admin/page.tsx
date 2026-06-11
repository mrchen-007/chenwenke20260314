import { prisma } from "@/lib/prisma"

export const metadata = {
  title: "管理后台 - IndieDiscover",
}

export default async function AdminPage() {
  const [userCount, postCount, commentCount, voteCount] = await Promise.all([
    prisma.user.count(),
    prisma.post.count(),
    prisma.comment.count(),
    prisma.vote.count(),
  ])

  const stats = [
    { label: "用户总数", value: userCount },
    { label: "产品总数", value: postCount },
    { label: "评论总数", value: commentCount },
    { label: "投票总数", value: voteCount },
  ]

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">平台概览</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-lg border p-4">
            <div className="text-sm text-muted-foreground">{stat.label}</div>
            <div className="text-2xl font-bold">{stat.value}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
