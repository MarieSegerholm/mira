import { useState, useEffect } from "react";
import { Badge } from "./badge";
import { Memory } from "@/lib/memory";

interface StatusBadgeProps {
  status: 'success' | 'warning' | 'danger' | 'info';
  children?: React.ReactNode;
  className?: string;
}

const statusConfig = {
  success: {
    icon: '✓',
    label: 'Lyckades',
    variant: 'success' as const
  },
  warning: {
    icon: '⚠',
    label: 'Varning',
    variant: 'warning' as const
  },
  danger: {
    icon: '✕',
    label: 'Fel',
    variant: 'danger' as const
  },
  info: {
    icon: 'ℹ',
    label: 'Info',
    variant: 'info' as const
  }
};

export default function StatusBadge({ status, children, className }: StatusBadgeProps) {
  const [colorBlindSafe, setColorBlindSafe] = useState(false);
  
  useEffect(() => {
    const loadPrefs = async () => {
      const prefs = await Memory.getPrefs();
      setColorBlindSafe(prefs.theme?.colorBlindSafe || false);
    };
    loadPrefs();
  }, []);
  
  const config = statusConfig[status];
  
  return (
    <Badge
      variant={config.variant}
      showIcon={colorBlindSafe}
      showLabel={colorBlindSafe}
      customIcon={config.icon}
      customLabel={config.label}
      className={className}
    >
      {children}
    </Badge>
  );
}