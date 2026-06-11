"use client"

import { useActionState, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { updatePost, type UpdatePostState } from "@/actions/posts"
import type { Tag, PostTag } from "@prisma/client"

interface EditFormProps {
  postId: string
  tags: Tag[]
  initialData: {
    title: string
    tagline: string
    websiteUrl: string
    description: string | null
    tags: (PostTag & { tag: Tag })[]
  }
}

export function EditForm({ postId, tags, initialData }: EditFormProps) {
  const [selectedTags, setSelectedTags] = useState<string[]>(
    initialData.tags.map((t) => t.tagId)
  )

  const [state, formAction, isPending] = useActionState<UpdatePostState, FormData>(
    (prevState, formData) => updatePost(postId, prevState, formData),
    null
  )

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
          defaultValue={initialData.title}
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
          defaultValue={initialData.tagline}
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
          defaultValue={initialData.websiteUrl}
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
          defaultValue={initialData.description ?? ""}
          rows={5}
        />
      </div>

      <div className="space-y-2">
        <Label>标签 *（最多 5 个）</Label>
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <button key={tag.id} type="button" onClick={() => toggleTag(tag.id)}>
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
        {isPending ? "保存中..." : "保存修改"}
      </Button>
    </form>
  )
}
