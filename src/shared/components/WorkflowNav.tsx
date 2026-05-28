import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

interface QuickLink {
  label: string;
  path: string;
  icon?: any;
}

export function WorkflowNav({ links }: { links: QuickLink[] }) {
  if (links.length === 0) return null;

  return (
    <div className="flex gap-2 flex-wrap">
      {links.map((link) => {
        const Icon = link.icon;
        return (
          <Link
            key={link.path}
            to={link.path}
            className="inline-flex items-center gap-2 px-3 py-2 text-sm rounded-lg border border-primary/20 bg-primary-soft/30 hover:bg-primary-soft/50 text-primary transition-colors"
          >
            {Icon && <Icon className="h-4 w-4" />}
            {link.label}
            <ArrowRight className="h-3 w-3" />
          </Link>
        );
      })}
    </div>
  );
}
