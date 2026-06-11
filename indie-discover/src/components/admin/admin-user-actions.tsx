"use client"

import { useTransition } from "react"
import { Button } from "@/components/ui/button"
import { adminToggleUserBan } from "@/actions/admin"

interface AdminUserActionsProps {
  userId: string
  role: string
}

export function AdminUserActions({ userId, role }: AdminUserActionsProps) {
  const [isPending, startTransition] = useTransition()

  if (role === "ADMIN") return null

  return (
    <Button
      variant="ghost"
      size="xs"
      className={role === "BANNED" ? "text-green-600" : "text-destructive"}
      disabled={isPending}
      onClick={() =>
        startTransition(() => adminToggleUserBan(userId, role !== "BANNED"))
      }
    >
      {role === "BANNED" ? "解封" : "封禁"}
    </Button>
  )
}
