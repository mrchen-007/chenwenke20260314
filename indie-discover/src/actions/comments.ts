"use server"

import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"

const createCommentSchema = z.object({
  content: z.string().min(1, "评论内容不能为空").max(2000, "评论内容不能超过 2000 字"),
  postId: z.string(),
  parentId: z.string().optional(),
})

export type CreateCommentState = {
  error?: Record<string, string[]>
  success?: boolean
} | null

export async function createComment(
  _prevState: CreateCommentState,
  formData: FormData
): Promise<CreateCommentState> {
  const session = await auth()
  if (!session?.user?.id) {
    return { error: { _form: ["请先登录"] } }
  }

  const parsed = createCommentSchema.safeParse({
    content: formData.get("content"),
    postId: formData.get("postId"),
    parentId: formData.get("parentId") || undefined,
  })

  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors }
  }

  const { content, postId, parentId } = parsed.data

  await prisma.comment.create({
    data: {
      content,
      postId,
      parentId,
      authorId: session.user.id,
    },
  })

  await prisma.post.update({
    where: { id: postId },
    data: { commentCount: { increment: 1 } },
  })

  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { slug: true },
  })

  revalidatePath(`/products/${post?.slug}`)
  return { success: true }
}

export async function deleteComment(commentId: string): Promise<{ success: boolean; error?: string }> {
  const session = await auth()
  if (!session?.user?.id) {
    return { success: false, error: "请先登录" }
  }

  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    include: { replies: true },
  })

  if (!comment || comment.authorId !== session.user.id) {
    return { success: false, error: "无权删除此评论" }
  }

  if (comment.replies.length > 0) {
    // Soft delete if has replies
    await prisma.comment.update({
      where: { id: commentId },
      data: { isDeleted: true, content: "该评论已删除" },
    })
  } else {
    // Hard delete if no replies
    await prisma.comment.delete({ where: { id: commentId } })
    await prisma.post.update({
      where: { id: comment.postId },
      data: { commentCount: { decrement: 1 } },
    })
  }

  const post = await prisma.post.findUnique({
    where: { id: comment.postId },
    select: { slug: true },
  })

  revalidatePath(`/products/${post?.slug}`)
  return { success: true }
}
