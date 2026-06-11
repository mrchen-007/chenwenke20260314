"use client"

import { useActionState, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { createPost, type CreatePostState } from "@/actions/posts"
import type { Tag } from "@prisma/client"

interface SubmitFormProps {
  tags: Tag[]
}

export function SubmitForm({ tags }: SubmitFormProps) {
  const [state, formAction, isPending] = useActionState<CreatePostState, FormData>(
    createPost,
    null
  )
  const [selectedTags, setSelectedTags] = useState<string[]>([])

  const errors = state?.error

  function toggleTag(tagId: string) {
    setSelectedTags((prev) =>
      prev.includes(tagId)
        ? prev.filter((id) => id !== tagId)
        : prev.length < 5
        ? [...prev, tagId]
        : prev
    )
  }

  return (
    <form action={formAction} className="space-y-6">
      {errors?._form && (
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {errors._form[0]}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="title">产品名称 *</Label>
        <Input
          id="title"
          name="title"
          placeholder="例如：IndieDiscover"
          maxLength={100}
          required
        />
        {errors?.title && (
          <p className="text-sm text-destructive">{errors.title[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="tagline">一句话介绍 *</Label>
        <Input
          id="tagline"
          name="tagline"
          placeholder="例如：面向中文独立开发者的产品发现平台"
          maxLength={200}
          required
        />
        {errors?.tagline && (
          <p className="text-sm text-destructive">{errors.tagline[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="websiteUrl">产品网址 *</Label>
        <Input
          id="websiteUrl"
          name="websiteUrl"
          type="url"
          placeholder="https://example.com"
          required
        />
        {errors?.websiteUrl && (
          <p className="text-sm text-destructive">{errors.websiteUrl[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">产品描述</Label>
        <Textarea
          id="description"
          name="description"
          placeholder="详细介绍你的产品功能、亮点..."
          rows={5}
        />
      </div>

      <div className="space-y-2">
        <Label>标签 *（最多 5 个）</Label>
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <button
              key={tag.id}
              type="button"
              onClick={() => toggleTag(tag.id)}
            >
              <Badge
                variant={selectedTags.includes(tag.id) ? "default" : "outline"}
                className="cursor-pointer"
              >
                {tag.name}
              </Badge>
            </button>
          ))}
        </div>
        {selectedTags.map((tagId) => (
          <input key={tagId} type="hidden" name="tagIds" value={tagId} />
        ))}
        {errors?.tagIds && (
          <p className="text-sm text-destructive">{errors.tagIds[0]}</p>
        )}
      </div>

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? "提交中..." : "提交产品"}
      </Button>
    </form>
  )
}
