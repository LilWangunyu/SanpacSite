import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color: "blue" | "red" | "yellow" | "green";
  subtitle?: string;
  trend?: {
    value: number;
    label: string;
    direction: "up" | "down";
  };
}

const colorClasses = {
  blue: {
    bg: "bg-blue-50",
    text: "text-blue-600",
    trend: "text-blue-600"
  },
  red: {
    bg: "bg-red-50",
    text: "text-red-600",
    trend: "text-red-600"
  },
  yellow: {
    bg: "bg-yellow-50",
    text: "text-yellow-600",
    trend: "text-yellow-600"
  },
  green: {
    bg: "bg-green-50",
    text: "text-green-600",
    trend: "text-green-600"
  }
};

export default function StatsCard({ title, value, icon: Icon, color, subtitle, trend }: StatsCardProps) {
  const classes = colorClasses[color];

  return (
    <Card className="border border-gray-200">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-3xl font-bold text-gray-900">{value}</p>
          </div>
          <div className={cn("p-3 rounded-lg", classes.bg)}>
            <Icon className={cn("w-6 h-6", classes.text)} />
          </div>
        </div>
        {subtitle && (
          <div className="mt-4 text-sm text-gray-600">
            <span>{subtitle}</span>
          </div>
        )}
        {trend && (
          <div className={cn("mt-4 flex items-center text-sm", 
            trend.direction === "up" ? "text-green-600" : "text-green-600"
          )}>
            {trend.direction === "up" ? (
              <TrendingUp className="w-4 h-4 mr-1" />
            ) : (
              <TrendingDown className="w-4 h-4 mr-1" />
            )}
            <span>{trend.direction === "down" ? "-" : "+"}{trend.value}% {trend.label}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
