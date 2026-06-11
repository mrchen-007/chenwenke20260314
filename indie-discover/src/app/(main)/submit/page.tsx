import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { SubmitForm } from "@/components/submit/submit-form"

export const metadata = {
  title: "提交产品 - IndieDiscover",
  description: "分享你的产品，获取真实反馈，连接早期用户。",
}

export default async function SubmitPage() {
  const session = await auth()
  if (!session?.user) {
    redirect("/login")
  }

  const tags = await prisma.tag.findMany({
    orderBy: { name: "asc" },
  })

  return (
    <div className="container mx-auto max-w-2xl px-4 py-10">
      <div className="space-y-2 mb-8">
        <h1 className="text-3xl font-bold">提交你的产品</h1>
        <p className="text-muted-foreground">
          分享你的产品到 IndieDiscover，让独立开发者社区发现它。
        </p>
      </div>

      <SubmitForm tags={tags} />
    </div>
  )
}
