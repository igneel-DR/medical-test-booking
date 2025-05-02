import React from 'react';
import { Badge, badgeVariants } from '@/components/ui/badge';
import { VariantProps } from 'class-variance-authority';

type BadgeVariantProps = VariantProps<typeof badgeVariants>;

interface PaymentStatusBadgeProps {
  status: 'completed' | 'pending' | 'failed' | 'refunded';
}

const PaymentStatusBadge = ({ status }: PaymentStatusBadgeProps) => {
  let variant: BadgeVariantProps['variant'] = 'outline';
  let label = status.charAt(0).toUpperCase() + status.slice(1);

  switch (status) {
    case 'completed':
      variant = 'success';
      break;
    case 'pending':
      variant = 'warning';
      break;
    case 'failed':
      variant = 'destructive';
      break;
    case 'refunded':
      variant = 'outline';
      label = 'Refunded';
      break;
  }

  return <Badge variant={variant}>{label}</Badge>;
};

export default PaymentStatusBadge; 