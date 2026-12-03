"use client";
import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  MessageSquare,
  Star,
  ChevronDown,
  RotateCw,
  ArrowUp,
  ArrowDown,
  CornerDownRight,
  MoreVertical,
  Check,
  Award,
  Heart,
  Sparkles,
  Film,
  Pencil,
  Trash2,
  Copy,
  Flag,
} from 'lucide-react';
import {
  VideoItem,
  VideoComment,
  VideoReview,
  AvatarShape,
  CommentBadgeKind,
  getDefaultCommentsForVideo,
  getDefaultReviewsForVideo,
} from '../../data/pimp-catalog';
import { UserProfilePopup, SelectedCommentUser } from './UserProfilePopup';

interface CommentSectionProps {
  video: VideoItem;
  onSelectCreator: (creatorName: string) => void;
  onSelectMemberProfile?: (user: SelectedCommentUser) => void;
}

type ActiveTab = 'comments' | 'reviews';
type SortOption = 'new' | 'top' | 'oldest';

const MAX_COMMENT_CHARS = 400;

const QUICK_EMOJIS = [
  '😀', '😃', '😄', '🙂', '🙃', '😉', '😊', '😇', '🥰', '😍', '🤩', '😘',
  '😋', '😜', '🤪', '🤗', '🤔', '🤫', '😏', '😌', '😴', '😎', '😮', '🙄',
  '🥳', '🤓', '🤯', '👍', '👎', '🫶', '🫰', '👋', '👏', '🙌', '❤️', '💜',
  '🔥', '💯', '⭐', '🌟', '✨', '🎬', '🎥', '🎞️', '📽️', '🎧', '🎨', '⚡',
];

const BADGE_META: Record<
  CommentBadgeKind,
  { label: string; bg: string; icon: React.ReactNode }
> = {
  creator: {
    label: 'Creator',
    bg: '#f261b8',
    icon: <Film className="w-2.5 h-2.5 text-white" />,
  },
  verified: {
    label: 'Verified Studio',
    bg: '#38bdf8',
    icon: <Check className="w-2.5 h-2.5 text-white stroke-[3]" />,
  },
  '4k': {
    label: '4K Curator',
    bg: '#a855f7',
    icon: <Sparkles className="w-2.5 h-2.5 text-white" />,
  },
  supporter: {
    label: 'Community Supporter',
    bg: '#2bc85a',
    icon: <Heart className="w-2.5 h-2.5 text-white fill-current" />,
  },
  critic: {
    label: 'Top Critic',
    bg: '#f59e0b',
    icon: <Award className="w-2.5 h-2.5 text-white" />,
  },
};

function countAllComments(list: VideoComment[]): number {
  return list.reduce((acc, item) => acc + 1 + (item.replies ? countAllComments(item.replies) : 0), 0);
}

function addReplyToTree(
  list: VideoComment[],
  targetId: string,
  newReply: VideoComment,
  attachAsSibling?: boolean
): VideoComment[] {
  if (attachAsSibling) {
    const out: VideoComment[] = [];
    for (const item of list) {
      out.push(
        item.replies
          ? { ...item, replies: addReplyToTree(item.replies, targetId, newReply, true) }
          : item
      );
      if (item.id === targetId) {
        out.push(newReply);
      }
    }
    return out;
  }

  return list.map((item) => {
    if (item.id === targetId) {
      return {
        ...item,
        replies: [...(item.replies ?? []), newReply],
      };
    }
    if (item.replies && item.replies.length > 0) {
      return {
        ...item,
        replies: addReplyToTree(item.replies, targetId, newReply, false),
      };
    }
    return item;
  });
}

function updateCommentInTree(
  list: VideoComment[],
  targetId: string,
  nextText: string
): VideoComment[] {
  return list.map((item) => {
    if (item.id === targetId) {
      return { ...item, text: nextText, edited: true };
    }
    if (item.replies && item.replies.length > 0) {
      return { ...item, replies: updateCommentInTree(item.replies, targetId, nextText) };
    }
    return item;
  });
}

function deleteCommentFromTree(list: VideoComment[], targetId: string): VideoComment[] {
  return list
    .filter((item) => item.id !== targetId)
    .map((item) =>
      item.replies ? { ...item, replies: deleteCommentFromTree(item.replies, targetId) } : item
    );
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return 'SG';
  return parts
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

const CommentAvatar: React.FC<{
  initials: string;
  color: string;
  shape?: AvatarShape;
  author: string;
  onClick?: () => void;
}> = ({ initials, color, shape = 'circle', author, onClick }) => {
  const shapeClass =
    shape === 'squircle'
      ? 'rounded-[10px] sm:rounded-[12px]'
      : shape === 'soft'
        ? 'rounded-[22%]'
        : shape === 'hex'
          ? '[clip-path:polygon(50%_0%,93%_25%,93%_75%,50%_100%,7%_75%,7%_25%)]'
          : 'rounded-full';

  return (
    <button
      type="button"
      onClick={onClick}
      title={`View ${author}'s card`}
      aria-label={`Open profile card for ${author}`}
      className={`w-8 h-8 sm:w-10 sm:h-10 shrink-0 inline-flex items-center justify-center text-[11px] sm:text-xs font-bold text-white select-none shadow-xs transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pb-accent)] cursor-pointer ${shapeClass}`}
      style={{ backgroundColor: color }}
    >
      {initials}
    </button>
  );
};

export const CommentSection: React.FC<CommentSectionProps> = ({
  video,
  onSelectCreator,
  onSelectMemberProfile,
}) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('comments');
  const [selectedUser, setSelectedUser] = useState<SelectedCommentUser | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('new');
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [actionToast, setActionToast] = useState<string | null>(null);

  // Quick studio sign-in state (non-blocking)
  const [studioUser, setStudioUser] = useState<string | null>(null);
  const [loginPromptOpen, setLoginPromptOpen] = useState(false);
  const [loginInput, setLoginInput] = useState('');

  // Comments state
  const [comments, setComments] = useState<VideoComment[]>(() => getDefaultCommentsForVideo(video));
  const [commentVotes, setCommentVotes] = useState<Record<string, 'up' | 'down' | null>>({});
  const [commentBody, setCommentBody] = useState('');
  const [guestName, setGuestName] = useState('');
  const commentTextareaRef = useRef<HTMLTextAreaElement>(null);

  // Reply / Edit / Kebab state
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyTargetDepth, setReplyTargetDepth] = useState<number>(0);
  const [replyTargetAuthor, setReplyTargetAuthor] = useState<string>('');
  const [replyBody, setReplyBody] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editBody, setEditBody] = useState('');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>({});

  // Reviews state
  const [reviews, setReviews] = useState<VideoReview[]>(() => getDefaultReviewsForVideo(video));
  const [helpfulVotes, setHelpfulVotes] = useState<Record<string, boolean>>({});
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewHeadline, setReviewHeadline] = useState('');
  const [reviewBody, setReviewBody] = useState('');

  const sortDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (sortDropdownRef.current && !sortDropdownRef.current.contains(e.target as Node)) {
        setSortMenuOpen(false);
      }
      const target = e.target as HTMLElement;
      if (!target.closest('[data-kebab-root="true"]')) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const triggerToast = (msg: string) => {
    setActionToast(msg);
    window.setTimeout(() => setActionToast(null), 2000);
  };

  const totalComments = useMemo(() => countAllComments(comments), [comments]);

  const sortedComments = useMemo(() => {
    const copy = [...comments];
    if (sortBy === 'top') {
      copy.sort((a, b) => {
        const aVote = commentVotes[a.id] === 'up' ? 1 : commentVotes[a.id] === 'down' ? -1 : 0;
        const bVote = commentVotes[b.id] === 'up' ? 1 : commentVotes[b.id] === 'down' ? -1 : 0;
        return b.score + bVote - (a.score + aVote);
      });
    } else if (sortBy === 'oldest') {
      copy.sort((a, b) => (a.timestampMs ?? 0) - (b.timestampMs ?? 0));
    } else {
      copy.sort((a, b) => (b.timestampMs ?? 0) - (a.timestampMs ?? 0));
    }
    return copy;
  }, [comments, sortBy, commentVotes]);

  const sortedReviews = useMemo(() => {
    const copy = [...reviews];
    if (sortBy === 'top') {
      copy.sort((a, b) => b.helpfulCount - a.helpfulCount || b.rating - a.rating);
    } else if (sortBy === 'oldest') {
      copy.sort((a, b) => (a.timestampMs ?? 0) - (b.timestampMs ?? 0));
    } else {
      copy.sort((a, b) => (b.timestampMs ?? 0) - (a.timestampMs ?? 0));
    }
    return copy;
  }, [reviews, sortBy]);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return '5.0';
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    window.setTimeout(() => {
      setIsRefreshing(false);
      triggerToast(activeTab === 'comments' ? 'Threads refreshed' : 'Reviews refreshed');
    }, 360);
  };

  const handleVote = (id: string, dir: 'up' | 'down') => {
    setCommentVotes((prev) => ({
      ...prev,
      [id]: prev[id] === dir ? null : dir,
    }));
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = loginInput.trim();
    if (!cleaned) return;
    setStudioUser(cleaned);
    setLoginInput('');
    setLoginPromptOpen(false);
    triggerToast(`Signed in as ${cleaned}`);
  };

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commentBody.trim();
    if (!trimmed) return;
    const typedName = guestName.trim();
    const authorName = typedName || studioUser || 'Studio Guest';
    if (typedName && typedName !== studioUser) {
      setStudioUser(typedName);
    }

    const newComment: VideoComment = {
      id: `comment-${Date.now()}`,
      author: authorName,
      initials: getInitials(authorName),
      color: '#f261b8',
      avatarShape: 'squircle',
      badges: typedName || studioUser ? ['supporter', '4k'] : ['supporter'],
      reputation: typedName || studioUser ? 'Member' : undefined,
      time: 'Just now',
      timestampMs: Date.now(),
      isOwn: true,
      text: trimmed,
      score: 1,
      replies: [],
    };

    setComments((prev) => [newComment, ...prev]);
    setCommentBody('');
    triggerToast('Comment posted');
  };

  const handleInsertEmoji = (emoji: string) => {
    const textarea = commentTextareaRef.current;
    setCommentBody((prev) => {
      if (prev.length + emoji.length > MAX_COMMENT_CHARS) return prev;
      if (!textarea) return `${prev}${emoji}`;
      const start = textarea.selectionStart ?? prev.length;
      const end = textarea.selectionEnd ?? prev.length;
      const next = `${prev.slice(0, start)}${emoji}${prev.slice(end)}`;
      window.requestAnimationFrame(() => {
        textarea.focus();
        const nextPos = start + emoji.length;
        textarea.setSelectionRange(nextPos, nextPos);
      });
      return next;
    });
  };

  const handleOpenReply = (comment: VideoComment, depth: number) => {
    if (replyingToId === comment.id) {
      setReplyingToId(null);
      return;
    }
    setReplyingToId(comment.id);
    setReplyTargetDepth(depth);
    setReplyTargetAuthor(comment.author);
    setReplyBody(depth >= 2 ? `@${comment.author} ` : '');
    setEditingId(null);
  };

  const handlePostReply = (e: React.FormEvent, targetId: string) => {
    e.preventDefault();
    const trimmed = replyBody.trim();
    if (!trimmed) return;
    const authorName = studioUser || 'Studio Guest';

    const newReply: VideoComment = {
      id: `reply-${Date.now()}`,
      author: authorName,
      initials: getInitials(authorName),
      color: '#f261b8',
      avatarShape: 'soft',
      badges: studioUser ? ['supporter', '4k'] : ['supporter'],
      time: 'Just now',
      timestampMs: Date.now(),
      isOwn: true,
      text: trimmed,
      score: 1,
      replies: [],
    };

    // Depth capped at 3 levels (0, 1, 2). Replying on depth 2 attaches as sibling at depth 2.
    const attachAsSibling = replyTargetDepth >= 2;
    setComments((prev) => addReplyToTree(prev, targetId, newReply, attachAsSibling));
    setReplyingToId(null);
    setReplyBody('');
    triggerToast(`Replied to ${replyTargetAuthor}`);
  };

  const handleSaveEdit = (e: React.FormEvent, id: string) => {
    e.preventDefault();
    const trimmed = editBody.trim();
    if (!trimmed) return;
    setComments((prev) => updateCommentInTree(prev, id, trimmed));
    setEditingId(null);
    setEditBody('');
    triggerToast('Comment updated');
  };

  const handleDeleteComment = (id: string) => {
    setComments((prev) => deleteCommentFromTree(prev, id));
    setOpenMenuId(null);
    triggerToast('Comment removed');
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedText = reviewBody.trim();
    if (!trimmedText) return;
    const authorName = studioUser || 'Studio Guest';

    const nextReview: VideoReview = {
      id: `rev-${Date.now()}`,
      author: authorName,
      initials: getInitials(authorName),
      color: '#f261b8',
      avatarShape: 'squircle',
      badges: ['supporter', '4k'],
      time: 'Just now',
      timestampMs: Date.now(),
      rating: reviewRating,
      headline: reviewHeadline.trim() || `${reviewRating}-star review for ${video.title}`,
      text: trimmedText,
      helpfulCount: 1,
      verifiedViewer: true,
    };

    setReviews((prev) => [nextReview, ...prev]);
    setReviewHeadline('');
    setReviewBody('');
    setReviewRating(5);
    setReviewFormOpen(false);
    triggerToast('Review published');
  };

  const sortLabel = sortBy === 'new' ? 'New' : sortBy === 'top' ? 'Top' : 'Oldest';

  const renderThreadNode = (comment: VideoComment, depth: number): React.ReactNode => {
    const userVote = commentVotes[comment.id] ?? null;
    const displayScore =
      comment.score + (userVote === 'up' ? 1 : userVote === 'down' ? -1 : 0);
    const replies = comment.replies ?? [];
    const hasReplies = replies.length > 0 && depth < 2;
    const isEditing = editingId === comment.id;
    const isReplying = replyingToId === comment.id;
    const isMenuOpen = openMenuId === comment.id;
    const isFlagged = !!flaggedIds[comment.id];

    return (
      <div key={comment.id} className="relative">
        <div className="group/comment relative flex items-start gap-3">
          {/* Vertical Spine below avatar ONLY if this node renders nested children */}
          {hasReplies && (
            <span
              aria-hidden="true"
              className="absolute left-[15px] sm:left-[19px] top-[36px] sm:top-[44px] -bottom-3 w-[2px] bg-[var(--pb-border-strong)] pointer-events-none"
            />
          )}

          {/* Left Gutter: 40px desktop / 32px mobile Avatar */}
          <div className="w-8 sm:w-10 shrink-0 relative z-10 flex justify-center">
            <CommentAvatar
              initials={comment.initials}
              color={comment.color}
              shape={comment.avatarShape}
              author={comment.author}
              onClick={() =>
                setSelectedUser({
                  author: comment.author,
                  initials: comment.initials,
                  color: comment.color,
                  avatarShape: comment.avatarShape,
                  badges: comment.badges,
                  reputation: comment.reputation,
                })
              }
            />
          </div>

          {/* Right Column: Header, Body, Actions */}
          <div className="flex-1 min-w-0">
            {/* Header Row (8px gaps) */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <button
                type="button"
                onClick={() =>
                  setSelectedUser({
                    author: comment.author,
                    initials: comment.initials,
                    color: comment.color,
                    avatarShape: comment.avatarShape,
                    badges: comment.badges,
                    reputation: comment.reputation,
                  })
                }
                className="text-sm font-bold text-[var(--pb-text-primary)] hover:text-[var(--pb-accent)] leading-tight transition-colors cursor-pointer"
              >
                {comment.author}
              </button>

              {/* Up to 5 small 14px badge squares */}
              {comment.badges && comment.badges.length > 0 && (
                <span className="inline-flex items-center gap-1" aria-label="User badges">
                  {comment.badges.slice(0, 5).map((badgeKey) => {
                    const meta = BADGE_META[badgeKey];
                    return (
                      <span
                        key={badgeKey}
                        title={meta.label}
                        className="w-3.5 h-3.5 rounded-[3px] inline-flex items-center justify-center shrink-0"
                        style={{ backgroundColor: meta.bg }}
                      >
                        {meta.icon}
                      </span>
                    );
                  })}
                </span>
              )}

              {/* Unboxed subtle role / reputation label */}
              {comment.reputation && (
                <span className="text-[11px] font-bold tracking-wide text-[var(--pb-accent)]">
                  {comment.reputation}
                </span>
              )}

              {/* 12px muted timestamp */}
              <span className="text-xs text-[var(--pb-text-muted)] tabular-nums">
                {comment.time}
              </span>

              {comment.edited && (
                <span className="text-[11px] text-[var(--pb-text-muted)] italic">(edited)</span>
              )}
            </div>

            {/* Body or Inline Edit Mode */}
            {isEditing ? (
              <form onSubmit={(e) => handleSaveEdit(e, comment.id)} className="mt-2 space-y-2">
                <textarea
                  rows={2}
                  maxLength={500}
                  value={editBody}
                  onChange={(e) => setEditBody(e.target.value)}
                  className="w-full p-2.5 rounded-[6px] text-sm bg-[var(--pb-input-bg)] text-[var(--pb-text-primary)] border border-[var(--pb-border-strong)] focus:border-[var(--pb-accent)] focus:outline-none resize-y"
                  aria-label="Edit comment"
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setEditBody('');
                    }}
                    className="h-8 px-3 rounded-[6px] text-xs font-bold bg-[var(--pb-surface)] text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface-hover)] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!editBody.trim()}
                    className="h-8 px-3.5 rounded-[6px] text-xs font-bold bg-[var(--pb-accent)] hover:bg-[var(--pb-accent-hover)] disabled:opacity-45 text-white cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </form>
            ) : (
              <p className="mt-1 text-sm leading-relaxed text-[var(--pb-text-tertiary)] break-words">
                {comment.text}
              </p>
            )}

            {/* Action Row (16px gaps) */}
            <div className="mt-1.5 flex items-center gap-4 text-xs">
              {/* Vote Group */}
              <div className="inline-flex items-center gap-1 tabular-nums">
                <button
                  type="button"
                  onClick={() => handleVote(comment.id, 'up')}
                  aria-label="Upvote comment"
                  aria-pressed={userVote === 'up'}
                  className={`w-7 h-7 sm:w-6 sm:h-6 rounded-[4px] inline-flex items-center justify-center transition-colors cursor-pointer ${
                    userVote === 'up'
                      ? 'text-[var(--pb-accent)] bg-[var(--pb-accent-tint)]'
                      : 'text-[var(--pb-text-muted)] hover:text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)]'
                  }`}
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <span
                  className={`min-w-[18px] text-center font-bold ${
                    userVote === 'up'
                      ? 'text-[var(--pb-accent)]'
                      : userVote === 'down'
                        ? 'text-[var(--pb-red)]'
                        : 'text-[var(--pb-text-primary)]'
                  }`}
                >
                  {displayScore}
                </span>
                <button
                  type="button"
                  onClick={() => handleVote(comment.id, 'down')}
                  aria-label="Downvote comment"
                  aria-pressed={userVote === 'down'}
                  className={`w-7 h-7 sm:w-6 sm:h-6 rounded-[4px] inline-flex items-center justify-center transition-colors cursor-pointer ${
                    userVote === 'down'
                      ? 'text-[var(--pb-red)] bg-[var(--pb-red)]/10'
                      : 'text-[var(--pb-text-muted)] hover:text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)]'
                  }`}
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Reply Button (hover-revealed on desktop, always accessible on touch) */}
              <button
                type="button"
                onClick={() => handleOpenReply(comment, depth)}
                className={`h-7 sm:h-6 px-1.5 -mx-1.5 rounded-[4px] inline-flex items-center gap-1.5 font-medium transition-all cursor-pointer ${
                  isReplying
                    ? 'opacity-100 text-[var(--pb-accent)] bg-[var(--pb-accent-tint)]'
                    : 'opacity-100 sm:opacity-0 sm:group-hover/comment:opacity-100 focus-visible:opacity-100 text-[var(--pb-text-muted)] hover:text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)]'
                }`}
              >
                <CornerDownRight className="w-3.5 h-3.5" />
                <span>Reply</span>
              </button>

              {/* Kebab Menu Button */}
              <div className="relative" data-kebab-root="true">
                <button
                  type="button"
                  onClick={() => setOpenMenuId((cur) => (cur === comment.id ? null : comment.id))}
                  aria-label="Comment options"
                  aria-expanded={isMenuOpen}
                  className={`w-7 h-7 sm:w-6 sm:h-6 rounded-[4px] inline-flex items-center justify-center transition-all cursor-pointer ${
                    isMenuOpen
                      ? 'opacity-100 text-[var(--pb-text-primary)] bg-[var(--pb-surface)]'
                      : 'opacity-100 sm:opacity-0 sm:group-hover/comment:opacity-100 focus-visible:opacity-100 text-[var(--pb-text-muted)] hover:text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)]'
                  }`}
                >
                  <MoreVertical className="w-3.5 h-3.5" />
                </button>

                {isMenuOpen && (
                  <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-1 w-40 rounded-[8px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border-strong)] shadow-lg py-1 z-30">
                    {comment.isOwn && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(comment.id);
                            setEditBody(comment.text);
                            setOpenMenuId(null);
                            setReplyingToId(null);
                          }}
                          className="w-full px-3 py-2 text-left text-xs font-medium text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)] flex items-center gap-2 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5 text-[var(--pb-text-muted)]" />
                          <span>Edit comment</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteComment(comment.id)}
                          className="w-full px-3 py-2 text-left text-xs font-medium text-[var(--pb-red)] hover:bg-[var(--pb-surface)] flex items-center gap-2 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(comment.text).catch(() => {});
                        setOpenMenuId(null);
                        triggerToast('Comment copied');
                      }}
                      className="w-full px-3 py-2 text-left text-xs font-medium text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)] flex items-center gap-2 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5 text-[var(--pb-text-muted)]" />
                      <span>Copy text</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFlaggedIds((prev) => ({ ...prev, [comment.id]: true }));
                        setOpenMenuId(null);
                        triggerToast('Comment flagged for review');
                      }}
                      className="w-full px-3 py-2 text-left text-xs font-medium text-[var(--pb-text-tertiary)] hover:bg-[var(--pb-surface)] flex items-center gap-2 cursor-pointer"
                    >
                      <Flag className="w-3.5 h-3.5 text-[var(--pb-text-muted)]" />
                      <span>{isFlagged ? 'Reported ✓' : 'Report'}</span>
                    </button>
                  </div>
                )}
              </div>

              {isFlagged && (
                <span className="text-[11px] text-[var(--pb-text-muted)]">Flagged</span>
              )}
            </div>

            {/* Inline Reply Composer */}
            {isReplying && (
              <form
                onSubmit={(e) => handlePostReply(e, comment.id)}
                className="mt-3 p-3 rounded-[8px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] space-y-2.5"
              >
                <div className="flex items-center justify-between text-xs text-[var(--pb-text-muted)]">
                  <span>
                    Replying to{' '}
                    <strong className="text-[var(--pb-text-primary)]">{comment.author}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setReplyingToId(null)}
                    className="hover:text-[var(--pb-text-primary)] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={replyBody}
                  onChange={(e) => setReplyBody(e.target.value)}
                  placeholder={`Reply to ${comment.author}...`}
                  aria-label={`Reply to ${comment.author}`}
                  className="w-full p-2.5 rounded-[6px] text-sm bg-[var(--pb-input-bg)] text-[var(--pb-text-primary)] placeholder:text-[var(--pb-text-muted)] border border-[var(--pb-border)] focus:border-[var(--pb-accent)] focus:outline-none resize-y"
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[var(--pb-text-muted)] tabular-nums">
                    {replyBody.length} / 500
                  </span>
                  <button
                    type="submit"
                    disabled={!replyBody.trim()}
                    className="h-8 px-4 rounded-[6px] bg-[var(--pb-accent)] hover:bg-[var(--pb-accent-hover)] disabled:opacity-45 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    Post reply
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Nested Replies (24px indented from spine on sm+, 14px rounded L-elbow stopping at last child) */}
        {hasReplies && (
          <div className="mt-3 space-y-3">
            {replies.map((reply, idx) => {
              const isLast = idx === replies.length - 1;
              return (
                <div key={reply.id} className="relative pl-[36px] sm:pl-[44px]">
                  {!isLast && (
                    <span
                      aria-hidden="true"
                      className="absolute left-[15px] sm:left-[19px] top-0 -bottom-3 w-[2px] bg-[var(--pb-border-strong)] pointer-events-none"
                    />
                  )}
                  <span
                    aria-hidden="true"
                    className="absolute left-[15px] sm:left-[19px] top-0 h-[17px] sm:h-[21px] w-[19px] sm:w-[23px] border-l-2 border-b-2 border-[var(--pb-border-strong)] rounded-bl-[14px] pointer-events-none"
                  />
                  {renderThreadNode(reply, depth + 1)}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <section
      aria-label="Discussion and Reviews"
      className="pt-5 border-t border-[var(--pb-border)] space-y-4"
    >
      {/* 1. Segmented Tab Group */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Discussion sections"
          className="inline-flex items-center p-1 rounded-[8px] bg-[var(--pb-surface)] border border-[var(--pb-border)]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'comments'}
            onClick={() => setActiveTab('comments')}
            className={`h-9 sm:h-8 px-3.5 rounded-[6px] text-xs sm:text-sm font-bold transition-all cursor-pointer tabular-nums inline-flex items-center gap-1.5 ${
              activeTab === 'comments'
                ? 'bg-[var(--pb-bg-base)] text-[var(--pb-text-primary)] shadow-sm'
                : 'text-[var(--pb-text-muted)] hover:text-[var(--pb-text-primary)]'
            }`}
          >
            <span>Comments</span>
            <span className="text-[var(--pb-text-muted)] font-medium">({totalComments})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'reviews'}
            onClick={() => setActiveTab('reviews')}
            className={`h-9 sm:h-8 px-3.5 rounded-[6px] text-xs sm:text-sm font-bold transition-all cursor-pointer tabular-nums inline-flex items-center gap-1.5 ${
              activeTab === 'reviews'
                ? 'bg-[var(--pb-bg-base)] text-[var(--pb-text-primary)] shadow-sm'
                : 'text-[var(--pb-text-muted)] hover:text-[var(--pb-text-primary)]'
            }`}
          >
            <span>Reviews</span>
            <span className="text-[var(--pb-text-muted)] font-medium">({reviews.length})</span>
          </button>
        </div>

        {actionToast && (
          <span className="text-xs font-bold text-[var(--pb-accent)] animate-fade-in">
            {actionToast}
          </span>
        )}
      </div>

      {/* 2. Section Header Row */}
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl sm:text-[26px] tracking-wide text-[var(--pb-text-primary)] flex items-baseline gap-1.5">
          <span>{activeTab === 'comments' ? 'Comments' : 'Reviews'}</span>
          <span className="tabular-nums">
            ({activeTab === 'comments' ? totalComments : reviews.length})
          </span>
        </h2>

        {activeTab === 'reviews' && (
          <div className="flex items-center gap-2 text-xs tabular-nums">
            <span className="font-bold text-[var(--pb-text-primary)]">{averageRating} / 5.0</span>
            <span className="text-[var(--pb-text-muted)]">average</span>
          </div>
        )}
      </div>

      {/* 3. Comments Rounded Composer + Emoji Tray + Rounded Name Pill */}
      {activeTab === 'comments' ? (
        <form onSubmit={handlePostComment} className="space-y-3">
          <div className="rounded-[22px] sm:rounded-[24px] border-2 border-[var(--pb-border-strong)] focus-within:border-[var(--pb-accent)] bg-[var(--pb-bg-elevated)] overflow-hidden transition-colors">
            <div className="relative px-4 sm:px-5 pt-3.5 pb-2 flex items-start gap-3">
              <textarea
                ref={commentTextareaRef}
                rows={2}
                maxLength={MAX_COMMENT_CHARS}
                value={commentBody}
                onChange={(e) => setCommentBody(e.target.value)}
                placeholder="Add a comment..."
                aria-label="Add a comment"
                className="w-full bg-transparent text-sm sm:text-[15px] text-[var(--pb-text-primary)] placeholder:text-[var(--pb-text-muted)] focus:outline-none resize-none leading-relaxed"
              />
              <span
                className={`text-xs sm:text-sm font-medium tabular-nums shrink-0 pt-0.5 ${
                  MAX_COMMENT_CHARS - commentBody.length <= 25
                    ? 'text-[var(--pb-accent)] font-bold'
                    : 'text-[var(--pb-text-muted)]'
                }`}
              >
                {MAX_COMMENT_CHARS - commentBody.length}
              </span>
            </div>

            <div className="px-3.5 sm:px-4 py-2.5 bg-[var(--pb-surface)]/80 border-t border-[var(--pb-border)] flex flex-wrap items-center gap-1 sm:gap-1.5">
              {QUICK_EMOJIS.map((emoji, idx) => (
                <button
                  key={`${emoji}-${idx}`}
                  type="button"
                  onClick={() => handleInsertEmoji(emoji)}
                  aria-label={`Insert ${emoji}`}
                  className="w-7 h-7 sm:w-[30px] sm:h-[30px] rounded-md hover:bg-[var(--pb-surface-hover)] flex items-center justify-center text-[17px] leading-none transition-transform hover:scale-110 active:scale-95 cursor-pointer"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <input
              type="text"
              maxLength={32}
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder={studioUser ? `Name (${studioUser})` : 'Name'}
              aria-label="Your display name"
              className="flex-1 h-11 px-5 rounded-full text-sm bg-[var(--pb-bg-elevated)] text-[var(--pb-text-primary)] placeholder:text-[var(--pb-text-muted)] border-2 border-[var(--pb-border-strong)] focus:border-[var(--pb-accent)] focus:outline-none transition-colors"
            />
            <button
              type="submit"
              disabled={!commentBody.trim()}
              className="h-11 px-6 rounded-full bg-[var(--pb-accent)] hover:bg-[var(--pb-accent-hover)] disabled:opacity-45 text-white text-sm font-bold transition-colors shrink-0 cursor-pointer"
            >
              Post Comment
            </button>
          </div>
        </form>
      ) : (
        <div className="rounded-[6px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] px-3.5 py-2.5">
          {loginPromptOpen ? (
            <form
              onSubmit={handleLoginSubmit}
              className="flex flex-col sm:flex-row sm:items-center gap-2"
            >
              <input
                type="text"
                maxLength={32}
                value={loginInput}
                onChange={(e) => setLoginInput(e.target.value)}
                placeholder="Choose studio display name..."
                aria-label="Studio display name"
                className="flex-1 h-9 px-3 rounded-[6px] text-xs bg-[var(--pb-input-bg)] text-[var(--pb-text-primary)] placeholder:text-[var(--pb-text-muted)] border border-[var(--pb-border)] focus:border-[var(--pb-accent)] focus:outline-none"
              />
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={!loginInput.trim()}
                  className="h-9 px-3.5 rounded-[6px] bg-[var(--pb-accent)] hover:bg-[var(--pb-accent-hover)] disabled:opacity-45 text-white text-xs font-bold cursor-pointer"
                >
                  Continue
                </button>
                <button
                  type="button"
                  onClick={() => setLoginPromptOpen(false)}
                  className="h-9 px-3 rounded-[6px] bg-[var(--pb-surface)] text-[var(--pb-text-primary)] text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              {studioUser ? (
                <span className="text-[var(--pb-text-tertiary)]">
                  Signed in as <strong className="text-[var(--pb-text-primary)]">{studioUser}</strong>
                </span>
              ) : (
                <p className="text-[var(--pb-text-muted)]">
                  <button
                    type="button"
                    onClick={() => setLoginPromptOpen(true)}
                    className="underline font-bold text-[var(--pb-text-primary)] hover:text-[var(--pb-accent)] transition-colors cursor-pointer mr-1.5"
                  >
                    Log in
                  </button>
                  to sign your review, or publish as Studio Guest.
                </p>
              )}
              <button
                type="button"
                onClick={() => setReviewFormOpen((o) => !o)}
                className="text-xs font-bold text-[var(--pb-accent)] hover:text-[var(--pb-accent-hover)] cursor-pointer"
              >
                {reviewFormOpen ? 'Cancel review' : 'Write a review'}
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'reviews' && reviewFormOpen && (
        <form
          onSubmit={handleAddReview}
          className="p-3.5 rounded-[8px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[var(--pb-text-primary)]">Your Rating</span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  aria-label={`Rate ${star} stars`}
                  className="w-8 h-8 rounded-[6px] hover:bg-[var(--pb-surface)] inline-flex items-center justify-center cursor-pointer"
                >
                  <Star
                    className={`w-4 h-4 ${
                      star <= reviewRating
                        ? 'text-[var(--pb-accent)] fill-current'
                        : 'text-[var(--pb-text-muted)]'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <input
            type="text"
            maxLength={90}
            value={reviewHeadline}
            onChange={(e) => setReviewHeadline(e.target.value)}
            placeholder="Review headline (optional)"
            aria-label="Review headline"
            className="w-full h-9 px-3 rounded-[6px] text-sm bg-[var(--pb-input-bg)] text-[var(--pb-text-primary)] placeholder:text-[var(--pb-text-muted)] border border-[var(--pb-border)] focus:border-[var(--pb-accent)] focus:outline-none"
          />

          <textarea
            rows={3}
            maxLength={600}
            value={reviewBody}
            onChange={(e) => setReviewBody(e.target.value)}
            placeholder="Share your thoughts on cinematography, pacing, or sound design..."
            aria-label="Review body"
            className="w-full p-2.5 rounded-[6px] text-sm bg-[var(--pb-input-bg)] text-[var(--pb-text-primary)] placeholder:text-[var(--pb-text-muted)] border border-[var(--pb-border)] focus:border-[var(--pb-accent)] focus:outline-none resize-y"
          />

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setReviewFormOpen(false)}
              className="h-9 px-3.5 rounded-[6px] bg-[var(--pb-surface)] text-[var(--pb-text-primary)] text-xs font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!reviewBody.trim()}
              className="h-9 px-4 rounded-[6px] bg-[var(--pb-accent)] hover:bg-[var(--pb-accent-hover)] disabled:opacity-45 text-white text-xs font-bold cursor-pointer"
            >
              Publish review
            </button>
          </div>
        </form>
      )}

      {/* 4. Filter Row: Outlined Sort Dropdown Chip + 34px Square Refresh Button */}
      <div className="flex items-center gap-2 pt-0.5">
        <div className="relative" ref={sortDropdownRef}>
          <button
            type="button"
            onClick={() => setSortMenuOpen((o) => !o)}
            aria-haspopup="listbox"
            aria-expanded={sortMenuOpen}
            className="h-[34px] px-3 rounded-[6px] bg-[var(--pb-bg-base)] border border-[var(--pb-border-strong)] hover:border-[var(--pb-accent)] text-xs font-bold text-[var(--pb-text-primary)] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>{sortLabel}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[var(--pb-text-muted)]" />
          </button>

          {sortMenuOpen && (
            <div
              role="listbox"
              aria-label="Sort discussion"
              className="absolute left-0 top-full mt-1 w-32 rounded-[8px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border-strong)] shadow-lg py-1 z-30"
            >
              {(['new', 'top', 'oldest'] as SortOption[]).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  role="option"
                  aria-selected={sortBy === opt}
                  onClick={() => {
                    setSortBy(opt);
                    setSortMenuOpen(false);
                  }}
                  className={`w-full px-3 py-2 text-left text-xs font-bold flex items-center justify-between hover:bg-[var(--pb-surface)] cursor-pointer ${
                    sortBy === opt ? 'text-[var(--pb-accent)]' : 'text-[var(--pb-text-primary)]'
                  }`}
                >
                  <span>{opt === 'new' ? 'New' : opt === 'top' ? 'Top' : 'Oldest'}</span>
                  {sortBy === opt && <Check className="w-3.5 h-3.5" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          title="Refresh discussion"
          aria-label="Refresh discussion"
          className="w-[34px] h-[34px] rounded-[6px] bg-[var(--pb-bg-base)] border border-[var(--pb-border-strong)] hover:border-[var(--pb-accent)] text-[var(--pb-text-muted)] hover:text-[var(--pb-text-primary)] inline-flex items-center justify-center transition-colors cursor-pointer"
        >
          <RotateCw
            className={`w-3.5 h-3.5 transition-transform duration-300 ${
              isRefreshing ? 'rotate-180 text-[var(--pb-accent)]' : ''
            }`}
          />
        </button>
      </div>

      {/* 5. Thread List or Reviews List (20px gaps between root items) */}
      {activeTab === 'comments' ? (
        <div className="space-y-5 pt-1">
          {sortedComments.length === 0 ? (
            <div className="p-6 rounded-[8px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] text-center text-sm text-[var(--pb-text-muted)]">
              No comments yet. Start the conversation above.
            </div>
          ) : (
            sortedComments.map((rootComment) => renderThreadNode(rootComment, 0))
          )}
        </div>
      ) : (
        <div className="space-y-5 pt-1">
          {sortedReviews.map((rev) => {
            const isHelpful = !!helpfulVotes[rev.id];
            const helpfulScore = rev.helpfulCount + (isHelpful ? 1 : 0);

            return (
              <article
                key={rev.id}
                className="flex items-start gap-3 pb-5 border-b border-[var(--pb-border)] last:border-b-0 last:pb-0"
              >
                <div className="w-8 sm:w-10 shrink-0 flex justify-center">
                  <CommentAvatar
                    initials={rev.initials}
                    color={rev.color}
                    shape={rev.avatarShape}
                    author={rev.author}
                    onClick={() =>
                      setSelectedUser({
                        author: rev.author,
                        initials: rev.initials,
                        color: rev.color,
                        avatarShape: rev.avatarShape,
                        badges: rev.badges,
                        reputation: rev.verifiedViewer ? 'Verified Watch' : undefined,
                      })
                    }
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedUser({
                          author: rev.author,
                          initials: rev.initials,
                          color: rev.color,
                          avatarShape: rev.avatarShape,
                          badges: rev.badges,
                          reputation: rev.verifiedViewer ? 'Verified Watch' : undefined,
                        })
                      }
                      className="text-sm font-bold text-[var(--pb-text-primary)] hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
                    >
                      {rev.author}
                    </button>

                    {rev.badges && rev.badges.length > 0 && (
                      <span className="inline-flex items-center gap-1">
                        {rev.badges.slice(0, 5).map((badgeKey) => {
                          const meta = BADGE_META[badgeKey];
                          return (
                            <span
                              key={badgeKey}
                              title={meta.label}
                              className="w-3.5 h-3.5 rounded-[3px] inline-flex items-center justify-center"
                              style={{ backgroundColor: meta.bg }}
                            >
                              {meta.icon}
                            </span>
                          );
                        })}
                      </span>
                    )}

                    {rev.verifiedViewer && (
                      <span className="text-[11px] font-bold text-[var(--pb-green)]">
                        Verified Watch
                      </span>
                    )}

                    <span className="text-xs text-[var(--pb-text-muted)] tabular-nums">
                      {rev.time}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div
                      className="inline-flex items-center gap-0.5"
                      aria-label={`${rev.rating} out of 5 stars`}
                    >
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= rev.rating
                              ? 'text-[var(--pb-accent)] fill-current'
                              : 'text-[var(--pb-text-muted)]/40'
                          }`}
                        />
                      ))}
                    </div>
                    <h3 className="text-sm font-bold text-[var(--pb-text-primary)]">
                      {rev.headline}
                    </h3>
                  </div>

                  <p className="text-sm leading-relaxed text-[var(--pb-text-tertiary)]">
                    {rev.text}
                  </p>

                  <div className="pt-1 flex items-center gap-4 text-xs">
                    <button
                      type="button"
                      onClick={() =>
                        setHelpfulVotes((prev) => ({ ...prev, [rev.id]: !prev[rev.id] }))
                      }
                      className={`h-7 px-2.5 rounded-[6px] border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer tabular-nums ${
                        isHelpful
                          ? 'border-[var(--pb-accent)] bg-[var(--pb-accent-tint)] text-[var(--pb-accent)]'
                          : 'border-[var(--pb-border)] text-[var(--pb-text-muted)] hover:text-[var(--pb-text-primary)] hover:border-[var(--pb-border-strong)]'
                      }`}
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                      <span>Helpful ({helpfulScore})</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <UserProfilePopup
        user={selectedUser}
        onClose={() => setSelectedUser(null)}
        onViewProfile={(authorName) => {
          if (onSelectMemberProfile && selectedUser) {
            onSelectMemberProfile(selectedUser);
          } else {
            onSelectCreator(authorName);
          }
        }}
      />
    </section>
  );
};
