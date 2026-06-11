import { notFound, redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { EditForm } from "@/components/submit/edit-form"

interface EditProductPageProps {
  params: Promise<{ slug: string }>
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { slug } = await params
  const session = await auth()

  if (!session?.user) {
    redirect("/login")
  }

  const post = await prisma.post.findUnique({
    where: { slug },
    include: {
      tags: { include: { tag: true } },
    },
  })

  if (!post) notFound()
  if (post.authorId !== session.user.id) notFound()

  const tags = await prisma.tag.findMany({
    orderBy: { name: "asc" },
  })

  return (
    <div className="container mx-auto max-w-2xl px-4 py-10">
      <div className="space-y-2 mb-8">
        <h1 className="text-3xl font-bold">编辑产品</h1>
        <p className="text-muted-foreground">修改你的产品信息。</p>
      </div>

      <EditForm postId={post.id} tags={tags} initialData={post} />
    </div>
  )
}
