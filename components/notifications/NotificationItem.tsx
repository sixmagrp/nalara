import Link from "next/link";
import { cn } from "@/lib/utils";

// Simple time formatter
const formatTimeAgo = (dateStr: string): string => {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffMins < 1) return 'Baru saja';
  if (diffMins < 60) return `${diffMins}m`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;
  return date.toLocaleDateString('id-ID');
};

interface NotificationItemProps {
  id: string;
  type: string;
  title: string;
  body?: string;
  action_url?: string;
  read_at?: string | null;
  created_at: string;
  action_data?: Record<string, any>;
  onMarkAsRead?: (id: string) => void;
  onAction?: (notification: NotificationItemProps) => void;
}

const notificationIcons: Record<string, string> = {
  duel_invite: "⚔️",
  duel_result: "🏆",
  follow: "👤",
  achievement: "🥇",
  system: "✨",
  daily_challenge: "📅",
};

export default function NotificationItem({
  id,
  type,
  title,
  body,
  action_url,
  read_at,
  created_at,
  action_data,
  onMarkAsRead,
  onAction,
}: NotificationItemProps) {
  const isUnread = !read_at;
  const timeAgo = formatTimeAgo(created_at);

  const handleClick = () => {
    if (isUnread && onMarkAsRead) {
      onMarkAsRead(id);
    }
    if (onAction) {
      onAction({
        id,
        type,
        title,
        body,
        action_url,
        read_at,
        created_at,
        action_data,
      });
    }
  };

  const content = (
    <div
      className={cn(
        "flex items-start gap-3 p-3 rounded-lg border border-transparent cursor-pointer transition-colors",
        isUnread
          ? "bg-green-50 dark:bg-green-950/30 hover:bg-green-100 dark:hover:bg-green-900/40"
          : "hover:bg-gray-100 dark:hover:bg-gray-800"
      )}
      onClick={handleClick}
    >
      {/* Unread indicator */}
      {isUnread && <div className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0 mt-2" />}
      
      {/* Icon */}
      <div className="text-2xl flex-shrink-0">{notificationIcons[type] || "📢"}</div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className={cn("font-semibold text-sm", isUnread ? "text-gray-900 dark:text-gray-100" : "text-gray-600 dark:text-gray-400")}>
          {title}
        </p>
        {body && <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mt-1">{body}</p>}
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{timeAgo}</p>
      </div>

      {/* Time badge */}
      <span className="text-xs text-gray-400 flex-shrink-0">{timeAgo}</span>
    </div>
  );

  if (action_url) {
    return (
      <Link href={action_url} onClick={() => handleClick()}>
        {content}
      </Link>
    );
  }

  return content;
}
