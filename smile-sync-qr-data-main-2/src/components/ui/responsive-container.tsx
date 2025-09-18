
import React from "react";
import { cn } from "@/lib/utils";

interface ResponsiveContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  as?: React.ElementType;
  fullWidth?: boolean;
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl" | "full";
}

const ResponsiveContainer = ({
  children,
  className,
  as: Component = "div",
  fullWidth = false,
  maxWidth = "2xl",
  ...props
}: ResponsiveContainerProps) => {
  const maxWidthClasses = {
    sm: "max-w-sm",
    md: "max-w-md", 
    lg: "max-w-lg",
    xl: "max-w-xl",
    "2xl": "max-w-2xl",
    full: "max-w-full"
  };

  return (
    <Component
      className={cn(
        "w-full mx-auto", 
        fullWidth ? "" : "px-2 xs:px-3 sm:px-4 md:px-6 lg:px-8 xl:px-12", 
        maxWidth !== "full" && maxWidthClasses[maxWidth],
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
};

export { ResponsiveContainer };
