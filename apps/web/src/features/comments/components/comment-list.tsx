"use client";

import { MessageSquare } from "lucide-react";

import { useComments } from "@/features/comments/hooks/use-comments";

import type { TaskComment } from "@/services/comments/comment.service";

import QueryState from "@/components/shared/query-state";

import CommentItem from "./comment-item";

import CreateCommentForm from "./create-comment-form";
import { useState } from "react";
import EditCommentDialog from "./edit-comment-dialog";
import DeleteCommentDialog from "./delete-comment-dialog";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/layout/card";

interface CommentListProps {
  taskId: string;
  projectId: string;
  organizationId: string;
  currentUserId: string;
  onEdit: (comment: TaskComment) => void;
  onDelete: (comment: TaskComment) => void;
}

export default function CommentList({
  taskId,
  projectId,
  organizationId,
  currentUserId,
  onEdit,
  onDelete,
}: CommentListProps) {
  const {
    data: commentsResponse,
    isLoading,
    isError,
    refetch,
  } = useComments(taskId, projectId, organizationId);

  const comments = commentsResponse?.data ?? [];

  const hasComments = comments.length > 0;

  const [selectedComment, setSelectedComment] =
  useState<TaskComment | null>(null);

  const [isEditOpen, setIsEditOpen] = useState(false);

  const handleEdit = (comment: TaskComment) => {
    setSelectedComment(comment);
    setIsEditOpen(true);
  };

  const handleCloseEdit = () => {
    setIsEditOpen(false);
    setSelectedComment(null);
  };

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const handleDelete = (comment: TaskComment) => {
    setSelectedComment(comment);
    setIsDeleteOpen(true);
  };

  const handleCloseDelete = () => {
    setIsDeleteOpen(false);
    setSelectedComment(null);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <MessageSquare size={19} />

          <CardTitle>Comments</CardTitle>
        </div>

        <CardDescription>
          Discuss this task and share updates with your team.
        </CardDescription>
      </CardHeader>

      {selectedComment && (
        <EditCommentDialog
          open={isEditOpen}
          onClose={handleCloseEdit}
          comment={selectedComment}
          taskId={taskId}
          projectId={projectId}
          organizationId={organizationId}
        />
      )}

      {selectedComment && (
        <DeleteCommentDialog
          open={isDeleteOpen}
          onClose={handleCloseDelete}
          comment={selectedComment}
          taskId={taskId}
          projectId={projectId}
          organizationId={organizationId}
        />
      )}

      <CardContent className="space-y-4">
        <div className="flex justify-end">
          <p className="text-xs text-[#94A3B8]">
            {comments.length}{" "}
            {comments.length === 1 ? "Comment" : "Comments"}
          </p>
        </div>

        <CreateCommentForm
          taskId={taskId}
          projectId={projectId}
          organizationId={organizationId}
        />

        <div className="border-t border-[#334155]" />

        <QueryState
          isLoading={isLoading}
          isError={isError}
          isEmpty={!isLoading && !isError && !hasComments}
          loadingMessage="Loading comments..."
          errorMessage="Unable to load comments."
          emptyMessage="No comments yet. Start the conversation."
          onRetry={() => void refetch()}
        />

        {!isLoading && !isError && hasComments && (
          <div className="space-y-3">
            {comments.map((comment: TaskComment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                currentUserId={currentUserId}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
