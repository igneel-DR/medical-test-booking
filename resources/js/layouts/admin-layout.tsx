import React from 'react';
import MainLayout from './main-layout';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <MainLayout>
      {children}
    </MainLayout>
  );
} 