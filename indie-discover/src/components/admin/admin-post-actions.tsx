"use client"

import { useTransition } from "react"
import { Button } from "@/components/ui/button"
import { adminTogglePostStatus, adminDeletePost } from "@/actions/admin"

interface AdminPostActionsProps {
  postId: string
  status: string
}

export function AdminPostActions({ postId, status }: AdminPostActionsProps) {
  const [isPending, startTransition] = useTransition()

  return (
    <div className="flex gap-1">
      <Button
        variant="ghost"
        size="xs"
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            await adminTogglePostStatus(
              postId,
              status === "PUBLISHED" ? "HIDDEN" : "PUBLISHED"
            )
          })
        }
      >
        {status === "PUBLISHED" ? "隐藏" : "恢复"}
      </Button>
      <Button
        variant="ghost"
        size="xs"
        className="text-destructive"
        disabled={isPending}
        onClick={() => startTransition(() => adminDeletePost(postId))}
      >
        删除
      </Button>
    </div>
  )
}
