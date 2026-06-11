"use client"

import { useActionState } from "react"
import { login } from "@/actions/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function LoginForm() {
  const [state, action, isPending] = useActionState(login, null)

  return (
    <form action={action} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">邮箱</Label>
        <Input
          id="email"
          name="email"
          type="email"
          placeholder="your@email.com"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">密码</Label>
        <Input id="password" name="password" type="password" required />
      </div>
      {state?.error && (
        <div className="text-sm text-destructive">
          {Object.values(state.error).flat().join(", ")}
        </div>
      )}
      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "登录中..." : "登录"}
      </Button>
    </form>
  )
}
