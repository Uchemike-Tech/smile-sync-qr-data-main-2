
import React from "react";
import { cn } from "@/lib/utils";

interface ResponsiveContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  as?: React.ElementType;
  fullWidth?: boolean;
}

const ResponsiveContainer = ({
  children,
  className,
  as: Component = "div",
  fullWidth = false,
  ...props
}: ResponsiveContainerProps) => {
  return (
    <Component
      className={cn(
        "w-full", 
        fullWidth ? "" : "px-3 sm:px-4 md:px-6 lg:px-8", 
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
};

export { ResponsiveContainer };
