"use client";

import { useState } from "react";
import { Pencil, Trash2, UserRound } from "lucide-react";

import type { TaskComment } from "@/services/comments/comment.service";

import Button from "@/components/ui/button";
import Badge from "@/components/layout/badge";

interface CommentItemProps {
  comment: TaskComment;
  currentUserId: string;
  onEdit: (comment: TaskComment) => void;
  onDelete: (comment: TaskComment) => void;
}

export default function CommentItem({
  comment,
  currentUserId,
  onEdit,
  onDelete,
}: CommentItemProps) {
  const isAuthor = comment.user_id === currentUserId;

  const formattedDate = new Date(
    comment.updated_at
  ).toLocaleString();

  return (
    <article className="flex gap-3 rounded-xl border border-[#334155] p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1E3A5F] text-[#60A5FA]">
        <UserRound size={19} />
      </div>

      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-[#F8FAFC]">
              {comment.user_name || "User"}
            </p>

            {isAuthor && (
              <Badge variant="info">
                You
              </Badge>
            )}
          </div>

          <p className="text-xs text-[#64748B]">
            {formattedDate}
          </p>
        </div>

        <p className="whitespace-pre-wrap break-words text-sm leading-6 text-[#CBD5E1]">
          {comment.content}
        </p>

        {isAuthor && (
          <div className="flex items-center gap-2 pt-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onEdit(comment)}
              aria-label="Edit comment"
            >
              <Pencil size={14} />
              Edit
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onDelete(comment)}
              aria-label="Delete comment"
            >
              <Trash2 size={14} className="text-[#EF4444]" />
              Delete
            </Button>
          </div>
        )}
      </div>
    </article>
  );
}
