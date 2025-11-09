import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  color: string;
  unlocked: boolean;
  progress?: number;
  maxProgress?: number;
}

interface AchievementBadgeProps {
  achievement: Achievement;
  size?: "sm" | "md" | "lg";
  showProgress?: boolean;
}

export function AchievementBadge({ achievement, size = "md", showProgress = false }: AchievementBadgeProps) {
  const { title, description, icon: Icon, color, unlocked, progress, maxProgress } = achievement;

  const sizeClasses = {
    sm: {
      container: "w-20 h-24",
      icon: "w-8 h-8",
      badge: "w-12 h-12",
      text: "text-xs",
      title: "text-[10px]"
    },
    md: {
      container: "w-28 h-32",
      icon: "w-10 h-10",
      badge: "w-16 h-16",
      text: "text-sm",
      title: "text-xs"
    },
    lg: {
      container: "w-36 h-40",
      icon: "w-12 h-12",
      badge: "w-20 h-20",
      text: "text-base",
      title: "text-sm"
    }
  };

  const sizes = sizeClasses[size];
  const progressPercent = progress && maxProgress ? (progress / maxProgress) * 100 : 0;

  return (
    <motion.div 
      className={cn(
        "flex flex-col items-center justify-start gap-2 p-2 rounded-lg",
        sizes.container
      )}
      whileHover={unlocked ? { scale: 1.05 } : undefined}
      transition={{ type: "spring", stiffness: 300 }}
    >
      <div className="relative">
        <motion.div
          className={cn(
            "rounded-full flex items-center justify-center shadow-lg",
            sizes.badge,
            unlocked 
              ? `bg-gradient-to-br ${color}` 
              : "bg-muted/50 dark:bg-muted/20"
          )}
          animate={unlocked ? {
            boxShadow: [
              "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
              "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
              "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
            ]
          } : undefined}
          transition={{
            duration: 2,
            repeat: unlocked ? Infinity : 0,
            ease: "easeInOut"
          }}
        >
          <Icon 
            className={cn(
              sizes.icon,
              unlocked 
                ? "text-white" 
                : "text-muted-foreground/30"
            )} 
          />
        </motion.div>

        {!unlocked && showProgress && progress !== undefined && maxProgress !== undefined && (
          <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-16 h-1.5 bg-muted rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-primary"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        )}
      </div>

      <div className="text-center space-y-0.5">
        <h3 
          className={cn(
            "font-semibold leading-tight line-clamp-2",
            sizes.title,
            unlocked ? "text-foreground" : "text-muted-foreground/50"
          )}
          data-testid={`badge-title-${achievement.id}`}
        >
          {title}
        </h3>
        {showProgress && !unlocked && progress !== undefined && maxProgress !== undefined && (
          <p className="text-[10px] text-muted-foreground">
            {progress}/{maxProgress}
          </p>
        )}
      </div>
    </motion.div>
  );
}
