"use server"

import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

const createPostSchema = z.object({
  title: z.string().min(1, "产品名称不能为空").max(100, "产品名称不能超过 100 字"),
  tagline: z.string().min(1, "一句话介绍不能为空").max(200, "一句话介绍不能超过 200 字"),
  websiteUrl: z.string().url("请输入有效的网址"),
  description: z.string().optional(),
  tagIds: z.array(z.string()).min(1, "请至少选择一个标签").max(5, "最多选择 5 个标签"),
})

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    + "-" + Date.now().toString(36)
}

export type CreatePostState = {
  error?: Record<string, string[]>
  success?: boolean
} | null

export async function createPost(
  _prevState: CreatePostState,
  formData: FormData
): Promise<CreatePostState> {
  const session = await auth()
  if (!session?.user?.id) {
    return { error: { _form: ["请先登录"] } }
  }

  const parsed = createPostSchema.safeParse({
    title: formData.get("title"),
    tagline: formData.get("tagline"),
    websiteUrl: formData.get("websiteUrl"),
    description: formData.get("description") || undefined,
    tagIds: formData.getAll("tagIds"),
  })

  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors }
  }

  const { title, tagline, websiteUrl, description, tagIds } = parsed.data
  const slug = generateSlug(title)

  const post = await prisma.post.create({
    data: {
      title,
      slug,
      tagline,
      websiteUrl,
      description,
      authorId: session.user.id,
      tags: {
        create: tagIds.map((tagId) => ({ tagId })),
      },
    },
  })

  revalidatePath("/products")
  revalidatePath("/")
  redirect(`/products/${post.slug}`)
}

const updatePostSchema = z.object({
  title: z.string().min(1, "产品名称不能为空").max(100),
  tagline: z.string().min(1, "一句话介绍不能为空").max(200),
  websiteUrl: z.string().url("请输入有效的网址"),
  description: z.string().optional(),
  tagIds: z.array(z.string()).min(1, "请至少选择一个标签").max(5),
})

export type UpdatePostState = {
  error?: Record<string, string[]>
  success?: boolean
} | null

export async function updatePost(
  postId: string,
  _prevState: UpdatePostState,
  formData: FormData
): Promise<UpdatePostState> {
  const session = await auth()
  if (!session?.user?.id) {
    return { error: { _form: ["请先登录"] } }
  }

  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { slug: true, authorId: true }
  })
  if (!post || post.authorId !== session.user.id) {
    return { error: { _form: ["无权编辑此产品"] } }
  }

  const parsed = updatePostSchema.safeParse({
    title: formData.get("title"),
    tagline: formData.get("tagline"),
    websiteUrl: formData.get("websiteUrl"),
    description: formData.get("description") || undefined,
    tagIds: formData.getAll("tagIds"),
  })

  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors }
  }

  const { title, tagline, websiteUrl, description, tagIds } = parsed.data

  await prisma.post.update({
    where: { id: postId },
    data: {
      title,
      tagline,
      websiteUrl,
      description,
      tags: {
        deleteMany: {},
        create: tagIds.map((tagId) => ({ tagId })),
      },
    },
  })

  revalidatePath("/products")
  revalidatePath(`/products/${post.slug}`)
  redirect(`/products/${post.slug}`)
}

export async function deletePost(postId: string): Promise<{ success: boolean; error?: string }> {
  const session = await auth()
  if (!session?.user?.id) {
    return { success: false, error: "请先登录" }
  }

  const post = await prisma.post.findUnique({ where: { id: postId } })
  if (!post || post.authorId !== session.user.id) {
    return { success: false, error: "无权删除此产品" }
  }

  await prisma.post.delete({ where: { id: postId } })

  revalidatePath("/products")
  revalidatePath("/")
  return { success: true }
}
