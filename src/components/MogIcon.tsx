import React from 'react';
import {
  BookOpen,
  Bot,
  Briefcase,
  Camera,
  Code2,
  Compass,
  Download,
  Gamepad2,
  Globe,
  History,
  Home,
  LayoutGrid,
  Settings,
  Star,
  StickyNote,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string; size?: number }>> = {
  Home,
  Star,
  History,
  Download,
  StickyNote,
  Code2,
  Bot,
  LayoutGrid,
  Camera,
  Settings,
  Compass,
  BookOpen,
  Briefcase,
  Gamepad2,
  Globe,
};

export const MogDynamicIcon: React.FC<{ name: string; className?: string; size?: number }> = ({
  name,
  className,
  size = 16,
}) => {
  const IconComp = ICON_MAP[name] || Globe;
  return <IconComp className={className} size={size} />;
};
