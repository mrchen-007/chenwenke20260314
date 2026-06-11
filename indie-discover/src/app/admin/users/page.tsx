import { prisma } from "@/lib/prisma"
import { AdminUserActions } from "@/components/admin/admin-user-actions"

export const metadata = {
  title: "用户管理 - IndieDiscover",
}

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      name: true,
      username: true,
      email: true,
      role: true,
      points: true,
      createdAt: true,
      _count: { select: { posts: true, comments: true } },
    },
  })

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">用户管理</h2>
      <div className="rounded-lg border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="text-left p-3">用户</th>
              <th className="text-left p-3">邮箱</th>
              <th className="text-left p-3">角色</th>
              <th className="text-left p-3">产品</th>
              <th className="text-left p-3">评论</th>
              <th className="text-left p-3">操作</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-t">
                <td className="p-3 font-medium">
                  {user.name ?? user.username ?? "未设置"}
                </td>
                <td className="p-3 text-muted-foreground">{user.email}</td>
                <td className="p-3">
                  <span
                    className={
                      user.role === "ADMIN"
                        ? "text-blue-600"
                        : user.role === "BANNED"
                        ? "text-red-600"
                        : "text-green-600"
                    }
                  >
                    {user.role}
                  </span>
                </td>
                <td className="p-3">{user._count.posts}</td>
                <td className="p-3">{user._count.comments}</td>
                <td className="p-3">
                  <AdminUserActions userId={user.id} role={user.role} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
