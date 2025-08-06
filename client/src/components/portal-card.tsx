import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Portal } from "@/lib/types";
import { cn } from "@/lib/utils";

interface PortalCardProps {
  portal: Portal;
}

export default function PortalCard({ portal }: PortalCardProps) {
  const Icon = portal.icon;

  return (
    <Link href={portal.route}>
      <Card className="transition-all hover:border-sanpac-navy hover:bg-blue-50 cursor-pointer group">
        <CardContent className="p-4">
          <div className="flex items-center space-x-3">
            <div className={cn("p-2 rounded-lg group-hover:bg-sanpac-navy group-hover:bg-opacity-10", portal.bgColor)}>
              <Icon className={cn("w-5 h-5 group-hover:text-sanpac-navy", portal.color)} />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">{portal.name}</h3>
              <p className="text-xs text-gray-500">{portal.description}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
