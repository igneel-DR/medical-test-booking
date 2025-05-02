import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { 
  DollarSign, 
  CalendarDays, 
  CreditCard, 
  TrendingUp, 
  ArrowUpIcon, 
  ArrowDownIcon 
} from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string;
  icon: 'dollar' | 'calendar' | 'creditCard' | 'trendingUp';
  trend?: number;
  description?: string;
}

const StatCard = ({ title, value, icon, trend = 0, description }: StatCardProps) => {
  const renderIcon = () => {
    switch (icon) {
      case 'dollar':
        return <DollarSign className="h-5 w-5 text-primary" />;
      case 'calendar':
        return <CalendarDays className="h-5 w-5 text-primary" />;
      case 'creditCard':
        return <CreditCard className="h-5 w-5 text-primary" />;
      case 'trendingUp':
        return <TrendingUp className="h-5 w-5 text-primary" />;
      default:
        return <DollarSign className="h-5 w-5 text-primary" />;
    }
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10">
            {renderIcon()}
          </div>
        </div>
        {(trend !== 0 || description) && (
          <div className="mt-4 flex items-center text-sm">
            {trend !== 0 && (
              <div className={`mr-2 flex items-center ${trend > 0 ? 'text-green-500' : 'text-red-500'}`}>
                {trend > 0 ? (
                  <ArrowUpIcon className="mr-1 h-3 w-3" />
                ) : (
                  <ArrowDownIcon className="mr-1 h-3 w-3" />
                )}
                <span>{Math.abs(trend)}%</span>
              </div>
            )}
            {description && (
              <span className="text-muted-foreground">{description}</span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default StatCard; 