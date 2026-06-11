"use client"

import { useActionState } from "react"
import { signUp } from "@/actions/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function SignupForm() {
  const [state, action, isPending] = useActionState(signUp, null)

  return (
    <form action={action} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">姓名</Label>
        <Input id="name" name="name" placeholder="你的名字" required />
      </div>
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
        <Input
          id="password"
          name="password"
          type="password"
          minLength={6}
          placeholder="至少 6 位"
          required
        />
      </div>
      {state?.error && (
        <div className="text-sm text-destructive">
          {Object.values(state.error).flat().join(", ")}
        </div>
      )}
      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "注册中..." : "注册"}
      </Button>
    </form>
  )
}
