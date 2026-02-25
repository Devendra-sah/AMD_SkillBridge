import * as React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2',
  {
    variants: {
      variant: {
        default:
          'border-transparent bg-violet-500/20 text-violet-300',
        secondary:
          'border-transparent bg-white/10 text-zinc-300',
        destructive:
          'border-transparent bg-red-500/20 text-red-300',
        success:
          'border-transparent bg-emerald-500/20 text-emerald-300',
        warning:
          'border-transparent bg-amber-500/20 text-amber-300',
        outline:
          'border-white/20 text-zinc-300',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

function Badge({ className, variant, ...props }) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
