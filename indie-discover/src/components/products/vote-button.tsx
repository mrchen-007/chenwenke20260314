"use client"

import { useOptimistic, useTransition } from "react"
import { toggleVote } from "@/actions/votes"
import { cn } from "@/lib/utils"

interface VoteButtonProps {
  postId: string
  initialVoteCount: number
  initialVoted: boolean
}

export function VoteButton({
  postId,
  initialVoteCount,
  initialVoted,
}: VoteButtonProps) {
  const [isPending, startTransition] = useTransition()
  const [optimistic, setOptimistic] = useOptimistic(
    { voteCount: initialVoteCount, voted: initialVoted },
    (state, action: { voted: boolean; delta: number }) => ({
      voteCount: state.voteCount + action.delta,
      voted: action.voted,
    })
  )

  function handleClick() {
    startTransition(async () => {
      setOptimistic({
        voted: !optimistic.voted,
        delta: optimistic.voted ? -1 : 1,
      })
      const result = await toggleVote(postId)
      if (!result.success) {
        setOptimistic({
          voted: optimistic.voted,
          delta: optimistic.voted ? 1 : -1,
        })
      }
    })
  }

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      className={cn(
        "flex flex-col items-center rounded-md border px-3 py-1.5 transition-colors cursor-pointer",
        optimistic.voted
          ? "border-primary bg-primary/10 text-primary"
          : "hover:bg-accent"
      )}
    >
      <div className="text-lg font-bold leading-none">▲</div>
      <div className="text-sm font-medium mt-0.5">{optimistic.voteCount}</div>
    </button>
  )
}
