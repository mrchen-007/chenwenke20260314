import { prisma } from "@/lib/prisma"
import { AdminPostActions } from "@/components/admin/admin-post-actions"

export const metadata = {
  title: "产品管理 - IndieDiscover",
}

export default async function AdminPostsPage() {
  const posts = await prisma.post.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      author: { select: { name: true, username: true } },
    },
  })

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">产品管理</h2>
      <div className="rounded-lg border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="text-left p-3">标题</th>
              <th className="text-left p-3">作者</th>
              <th className="text-left p-3">状态</th>
              <th className="text-left p-3">投票</th>
              <th className="text-left p-3">操作</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id} className="border-t">
                <td className="p-3 font-medium">{post.title}</td>
                <td className="p-3 text-muted-foreground">
                  {post.author.name ?? post.author.username}
                </td>
                <td className="p-3">
                  <span
                    className={
                      post.status === "PUBLISHED"
                        ? "text-green-600"
                        : "text-red-600"
                    }
                  >
                    {post.status}
                  </span>
                </td>
                <td className="p-3">{post.voteCount}</td>
                <td className="p-3">
                  <AdminPostActions
                    postId={post.id}
                    status={post.status}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
