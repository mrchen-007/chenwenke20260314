"use client"

import { useTransition } from "react"
import { Button } from "@/components/ui/button"
import { adminDeleteComment } from "@/actions/admin"

interface AdminCommentActionsProps {
  commentId: string
}

export function AdminCommentActions({ commentId }: AdminCommentActionsProps) {
  const [isPending, startTransition] = useTransition()

  return (
    <Button
      variant="ghost"
      size="xs"
      className="text-destructive"
      disabled={isPending}
      onClick={() => startTransition(() => adminDeleteComment(commentId))}
    >
      {isPending ? "删除中..." : "删除"}
    </Button>
  )
}
