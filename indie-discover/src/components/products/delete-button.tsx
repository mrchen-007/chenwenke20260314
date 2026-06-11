"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { deletePost } from "@/actions/posts"

interface DeleteButtonProps {
  postId: string
}

export function DeleteButton({ postId }: DeleteButtonProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [confirming, setConfirming] = useState(false)

  function handleDelete() {
    if (!confirming) {
      setConfirming(true)
      return
    }

    startTransition(async () => {
      const result = await deletePost(postId)
      if (result.success) {
        router.push("/products")
      }
    })
  }

  return (
    <Button
      variant="destructive"
      size="sm"
      onClick={handleDelete}
      disabled={isPending}
    >
      {isPending ? "删除中..." : confirming ? "确认删除？" : "删除产品"}
    </Button>
  )
}
