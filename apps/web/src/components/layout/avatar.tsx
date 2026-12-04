import type { HTMLAttributes } from "react";

interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  name: string;
  imageUrl?: string;
  size?: "sm" | "md" | "lg";
}

interface AvatarGroupProps {
  users: {
    id: string;
    name: string;
    imageUrl?: string;
  }[];
  max?: number;
  size?: "sm" | "md" | "lg";
}

const sizeClasses = {
  sm: "h-7 w-7 text-[10px]",
  md: "h-9 w-9 text-xs",
  lg: "h-11 w-11 text-sm",
};

const avatarColors = [
  "bg-[#1D4ED8]",
  "bg-[#0F766E]",
  "bg-[#9333EA]",
  "bg-[#B45309]",
  "bg-[#BE123C]",
];

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function getAvatarColor(name: string) {
  const hash = name
    .split("")
    .reduce((total, char) => total + char.charCodeAt(0), 0);

  return avatarColors[hash % avatarColors.length];
}

export function Avatar({
  name,
  imageUrl,
  size = "md",
  className = "",
  ...props
}: AvatarProps) {
  return (
    <div
      className={`
        flex shrink-0 items-center justify-center
        overflow-hidden rounded-full
        font-semibold text-white
        ${sizeClasses[size]}
        ${!imageUrl ? getAvatarColor(name) : "bg-[#334155]"}
        ${className}
      `}
      title={name}
      {...props}
    >
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={name}
          className="h-full w-full object-cover"
        />
      ) : (
        getInitials(name)
      )}
    </div>
  );
}

export function AvatarGroup({
  users,
  max = 3,
  size = "md",
}: AvatarGroupProps) {
  const visibleUsers = users.slice(0, Math.max(0, max));
  const remainingCount = Math.max(0, users.length - visibleUsers.length);

  return (
    <div className="flex items-center">
      {visibleUsers.map((user) => (
        <Avatar
          key={user.id}
          name={user.name}
          imageUrl={user.imageUrl}
          size={size}
          className="-ml-2 border-2 border-[#151D2B] first:ml-0"
        />
      ))}

      {remainingCount > 0 && (
        <div
          className={`
            -ml-2 flex shrink-0 items-center justify-center
            rounded-full border-2 border-[#151D2B]
            bg-[#334155] font-medium text-[#F8FAFC]
            ${sizeClasses[size]}
          `}
          title={`${remainingCount} more members`}
        >
          +{remainingCount}
        </div>
      )}
    </div>
  );
}