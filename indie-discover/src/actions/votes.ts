"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"

export async function toggleVote(postId: string): Promise<{
  success: boolean
  voted?: boolean
  voteCount?: number
  error?: string
}> {
  const session = await auth()
  if (!session?.user?.id) {
    return { success: false, error: "请先登录" }
  }

  const userId = session.user.id

  const existingVote = await prisma.vote.findUnique({
    where: { userId_postId: { userId, postId } },
  })

  if (existingVote) {
    await prisma.vote.delete({
      where: { id: existingVote.id },
    })
    const post = await prisma.post.update({
      where: { id: postId },
      data: { voteCount: { decrement: 1 } },
      select: { voteCount: true },
    })
    revalidatePath("/products")
    revalidatePath("/")
    return { success: true, voted: false, voteCount: post.voteCount }
  } else {
    await prisma.vote.create({
      data: { userId, postId },
    })
    const post = await prisma.post.update({
      where: { id: postId },
      data: { voteCount: { increment: 1 } },
      select: { voteCount: true },
    })
    revalidatePath("/products")
    revalidatePath("/")
    return { success: true, voted: true, voteCount: post.voteCount }
  }
}

export async function getUserVote(postId: string): Promise<boolean> {
  const session = await auth()
  if (!session?.user?.id) return false

  const vote = await prisma.vote.findUnique({
    where: { userId_postId: { userId: session.user.id, postId } },
  })
  return !!vote
}
