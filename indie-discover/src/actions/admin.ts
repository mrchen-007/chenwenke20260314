"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"

async function requireAdmin() {
  const session = await auth()
  if (!session?.user?.id) throw new Error("未登录")
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  })
  if (user?.role !== "ADMIN") throw new Error("无权限")
}

export async function adminTogglePostStatus(postId: string, status: "PUBLISHED" | "HIDDEN") {
  await requireAdmin()
  await prisma.post.update({
    where: { id: postId },
    data: { status },
  })
  revalidatePath("/admin/posts")
  revalidatePath("/products")
}

export async function adminDeletePost(postId: string) {
  await requireAdmin()
  await prisma.post.delete({ where: { id: postId } })
  revalidatePath("/admin/posts")
  revalidatePath("/products")
}

export async function adminDeleteComment(commentId: string) {
  await requireAdmin()
  await prisma.comment.delete({ where: { id: commentId } })
  revalidatePath("/admin/comments")
}

export async function adminToggleUserBan(userId: string, ban: boolean) {
  await requireAdmin()
  await prisma.user.update({
    where: { id: userId },
    data: { role: ban ? "BANNED" : "USER" },
  })
  revalidatePath("/admin/users")
}
