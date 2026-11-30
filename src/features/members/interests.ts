import {
  BookOpen,
  Camera,
  Candy,
  ChefHat,
  Clapperboard,
  Coffee,
  Cpu,
  CupSoda,
  Dice5,
  Dumbbell,
  Gamepad2,
  Music,
  Palette,
  PawPrint,
  Plane,
  Scissors,
  Shirt,
  Sprout,
  type LucideIcon,
} from 'lucide-react';

// IDs MUST match the check constraint on public.group_members.interests.
export const INTEREST_IDS = [
  'lectura',
  'videojuegos',
  'plantas',
  'cafe',
  'te',
  'dulces',
  'musica',
  'deporte',
  'arte',
  'cocina',
  'viajes',
  'cine',
  'tecnologia',
  'moda',
  'manualidades',
  'mascotas',
  'juegos-de-mesa',
  'fotografia',
] as const;

export type InterestId = (typeof INTEREST_IDS)[number];

export const INTERESTS: Record<InterestId, { label: string; icon: LucideIcon }> = {
  lectura: { label: 'Lectura', icon: BookOpen },
  videojuegos: { label: 'Videojuegos', icon: Gamepad2 },
  plantas: { label: 'Plantas', icon: Sprout },
  cafe: { label: 'Café', icon: Coffee },
  te: { label: 'Té', icon: CupSoda },
  dulces: { label: 'Dulces', icon: Candy },
  musica: { label: 'Música', icon: Music },
  deporte: { label: 'Deporte', icon: Dumbbell },
  arte: { label: 'Arte', icon: Palette },
  cocina: { label: 'Cocina', icon: ChefHat },
  viajes: { label: 'Viajes', icon: Plane },
  cine: { label: 'Cine y series', icon: Clapperboard },
  tecnologia: { label: 'Tecnología', icon: Cpu },
  moda: { label: 'Moda', icon: Shirt },
  manualidades: { label: 'Manualidades', icon: Scissors },
  mascotas: { label: 'Mascotas', icon: PawPrint },
  'juegos-de-mesa': { label: 'Juegos de mesa', icon: Dice5 },
  fotografia: { label: 'Fotografía', icon: Camera },
};

export const MAX_INTERESTS = 5;

export const CLOTHING_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'] as const;
