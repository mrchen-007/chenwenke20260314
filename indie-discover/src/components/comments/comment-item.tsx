"use client"

import { useState, useTransition } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { CommentForm } from "@/components/comments/comment-form"
import { deleteComment } from "@/actions/comments"
import type { Comment, User } from "@prisma/client"

type CommentWithAuthor = Comment & {
  author: Pick<User, "id" | "name" | "username" | "image">
  replies: (Comment & {
    author: Pick<User, "id" | "name" | "username" | "image">
  })[]
}

interface CommentItemProps {
  comment: CommentWithAuthor
  postId: string
  currentUserId?: string
}

export function CommentItem({ comment, postId, currentUserId }: CommentItemProps) {
  const [showReply, setShowReply] = useState(false)
  const [isPending, startTransition] = useTransition()

  function handleDelete() {
    startTransition(async () => {
      await deleteComment(comment.id)
    })
  }

  return (
    <div className="rounded-lg border p-4">
      <div className="flex items-center gap-2 mb-2">
        <Avatar className="h-6 w-6">
          <AvatarImage src={comment.author.image ?? undefined} />
          <AvatarFallback className="text-xs">
            {comment.author.name?.charAt(0) ?? "?"}
          </AvatarFallback>
        </Avatar>
        <span className="text-sm font-medium">{comment.author.name}</span>
        <span className="text-xs text-muted-foreground">
          {new Date(comment.createdAt).toLocaleDateString("zh-CN")}
        </span>
      </div>

      <p className="text-sm text-muted-foreground">{comment.content}</p>

      <div className="flex gap-2 mt-2">
        {!comment.isDeleted && (
          <Button
            variant="ghost"
            size="sm"
            className="h-auto p-0 text-xs text-muted-foreground"
            onClick={() => setShowReply(!showReply)}
          >
            回复
          </Button>
        )}
        {currentUserId === comment.authorId && !comment.isDeleted && (
          <Button
            variant="ghost"
            size="sm"
            className="h-auto p-0 text-xs text-destructive"
            onClick={handleDelete}
            disabled={isPending}
          >
            {isPending ? "删除中..." : "删除"}
          </Button>
        )}
      </div>

      {showReply && (
        <div className="mt-3">
          <CommentForm
            postId={postId}
            parentId={comment.id}
            onCancel={() => setShowReply(false)}
          />
        </div>
      )}

      {/* Replies */}
      {comment.replies.length > 0 && (
        <div className="mt-3 ml-4 space-y-3 border-l-2 pl-4">
          {comment.replies.map((reply) => (
            <div key={reply.id}>
              <div className="flex items-center gap-2 mb-1">
                <Avatar className="h-5 w-5">
                  <AvatarImage src={reply.author.image ?? undefined} />
                  <AvatarFallback className="text-xs">
                    {reply.author.name?.charAt(0) ?? "?"}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium">
                  {reply.author.name}
                </span>
                <span className="text-xs text-muted-foreground">
                  {new Date(reply.createdAt).toLocaleDateString("zh-CN")}
                </span>
              </div>
              <p className="text-sm">{reply.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
