'use client';

import { Check } from 'lucide-react';
import { STREAMING_PLATFORMS, type StreamingPlatform } from '@/types';
import { cn } from '@/lib/utils';

interface StreamingPickerProps {
  selected: string[];
  onChange: (platforms: string[]) => void;
  disabled?: boolean;
}

export default function StreamingPicker({
  selected,
  onChange,
  disabled = false,
}: StreamingPickerProps) {
  const togglePlatform = (platformId: string) => {
    if (disabled) return;

    if (selected.includes(platformId)) {
      onChange(selected.filter((id) => id !== platformId));
    } else {
      onChange([...selected, platformId]);
    }
  };

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {STREAMING_PLATFORMS.map((platform) => (
        <StreamingPlatformButton
          key={platform.id}
          platform={platform}
          isSelected={selected.includes(platform.id)}
          onClick={() => togglePlatform(platform.id)}
          disabled={disabled}
        />
      ))}
    </div>
  );
}

interface StreamingPlatformButtonProps {
  platform: StreamingPlatform;
  isSelected: boolean;
  onClick: () => void;
  disabled?: boolean;
}

function StreamingPlatformButton({
  platform,
  isSelected,
  onClick,
  disabled = false,
}: StreamingPlatformButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all',
        isSelected
          ? 'border-red-500 bg-red-500/10'
          : 'border-gray-700 bg-gray-800 hover:border-gray-600',
        disabled && 'cursor-not-allowed opacity-50'
      )}
    >
      <div className="relative">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-700 text-xl font-bold">
          {platform.name.charAt(0)}
        </div>
        {isSelected && (
          <div className="absolute -right-1 -top-1 rounded-full bg-red-500 p-0.5">
            <Check className="h-3 w-3" />
          </div>
        )}
      </div>
      <span className="text-center text-xs">{platform.name}</span>
    </button>
  );
}

interface StreamingBadgeListProps {
  platforms: string[];
  className?: string;
}

export function StreamingBadgeList({ platforms, className }: StreamingBadgeListProps) {
  const selectedPlatforms = STREAMING_PLATFORMS.filter((p) => platforms.includes(p.id));

  if (selectedPlatforms.length === 0) {
    return <span className="text-gray-500">No platforms selected</span>;
  }

  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {selectedPlatforms.map((platform) => (
        <span key={platform.id} className="rounded-full bg-gray-800 px-3 py-1 text-sm">
          {platform.name}
        </span>
      ))}
    </div>
  );
}
