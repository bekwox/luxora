import React from 'react';
import {
  Armchair,
  Dumbbell,
  Footprints,
  Gamepad2,
  Gem,
  Headphones,
  Lamp,
  Laptop,
  Package,
  Shirt,
  Smartphone,
  Sparkles,
  Watch,
} from 'lucide-react';

interface CategoryIconProps {
  iconKey: string;
  className?: string;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({ iconKey, className = 'w-5 h-5' }) => {
  switch (iconKey) {
    case 'headphones':
      return <Headphones className={className} strokeWidth={1.5} />;
    case 'smartphone':
      return <Smartphone className={className} strokeWidth={1.5} />;
    case 'laptop':
      return <Laptop className={className} strokeWidth={1.5} />;
    case 'shirt':
      return <Shirt className={className} strokeWidth={1.5} />;
    case 'footprints':
      return <Footprints className={className} strokeWidth={1.5} />;
    case 'watch':
      return <Watch className={className} strokeWidth={1.5} />;
    case 'sparkles':
      return <Sparkles className={className} strokeWidth={1.5} />;
    case 'lamp':
      return <Lamp className={className} strokeWidth={1.5} />;
    case 'armchair':
      return <Armchair className={className} strokeWidth={1.5} />;
    case 'dumbbell':
      return <Dumbbell className={className} strokeWidth={1.5} />;
    case 'gamepad':
      return <Gamepad2 className={className} strokeWidth={1.5} />;
    case 'gem':
      return <Gem className={className} strokeWidth={1.5} />;
    default:
      return <Package className={className} strokeWidth={1.5} />;
  }
};
