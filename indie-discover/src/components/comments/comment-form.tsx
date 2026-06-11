"use client"

import { useActionState, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { TiptapEditor } from "@/components/editor/tiptap-editor"
import { createComment, type CreateCommentState } from "@/actions/comments"

interface CommentFormProps {
  postId: string
  parentId?: string
  onCancel?: () => void
}

export function CommentForm({ postId, parentId, onCancel }: CommentFormProps) {
  const formRef = useRef<HTMLFormElement>(null)
  const [content, setContent] = useState("")
  const [state, formAction, isPending] = useActionState<CreateCommentState, FormData>(
    async (prevState, formData) => {
      formData.set("content", content)
      const result = await createComment(prevState, formData)
      if (result?.success) {
        setContent("")
        formRef.current?.reset()
        onCancel?.()
      }
      return result
    },
    null
  )

  const errors = state?.error

  return (
    <form ref={formRef} action={formAction} className="space-y-3">
      <input type="hidden" name="postId" value={postId} />
      {parentId && <input type="hidden" name="parentId" value={parentId} />}
      <input type="hidden" name="content" value={content} />

      <TiptapEditor
        value={content}
        onChange={setContent}
        placeholder={parentId ? "写下你的回复..." : "写下你的评论..."}
      />
      {errors?.content && (
        <p className="text-sm text-destructive">{errors.content[0]}</p>
      )}
      {errors?._form && (
        <p className="text-sm text-destructive">{errors._form[0]}</p>
      )}

      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={isPending || !content.trim()}>
          {isPending ? "提交中..." : parentId ? "回复" : "发表评论"}
        </Button>
        {onCancel && (
          <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
            取消
          </Button>
        )}
      </div>
    </form>
  )
}
