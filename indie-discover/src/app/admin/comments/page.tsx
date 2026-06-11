import { prisma } from "@/lib/prisma"
import { AdminCommentActions } from "@/components/admin/admin-comment-actions"

export const metadata = {
  title: "评论管理 - IndieDiscover",
}

export default async function AdminCommentsPage() {
  const comments = await prisma.comment.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      author: { select: { name: true, username: true } },
      post: { select: { title: true } },
    },
  })

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">评论管理</h2>
      <div className="rounded-lg border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="text-left p-3">内容</th>
              <th className="text-left p-3">作者</th>
              <th className="text-left p-3">所属产品</th>
              <th className="text-left p-3">操作</th>
            </tr>
          </thead>
          <tbody>
            {comments.map((comment) => (
              <tr key={comment.id} className="border-t">
                <td className="p-3 max-w-xs truncate">{comment.content}</td>
                <td className="p-3 text-muted-foreground">
                  {comment.author.name ?? comment.author.username}
                </td>
                <td className="p-3 text-muted-foreground">{comment.post.title}</td>
                <td className="p-3">
                  <AdminCommentActions commentId={comment.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
