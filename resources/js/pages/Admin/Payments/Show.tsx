import React from 'react';
import { Head, Link } from '@inertiajs/react';
import MainLayout from '@/layouts/main-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Download, ExternalLink } from 'lucide-react';
import PaymentStatusBadge from '@/components/pages/admin/payments/payment-status-badge';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useForm } from '@inertiajs/react';

interface Payment {
  id: number;
  appointment_id: number;
  amount: number;
  payment_id: string;
  status: 'completed' | 'pending' | 'failed' | 'refunded';
  payment_method: string;
  billing_name: string;
  billing_email: string;
  billing_country: string;
  created_at: string;
  updated_at: string;
  appointment: {
    id: number;
    appointment_date: string;
    laboratory: {
      id: number;
      name: string;
      address: string;
    };
    user: {
      id: number;
      name: string;
      email: string;
      phone: string;
    };
    testType: {
      id: number;
      name: string;
      price: number;
    };
  };
}

interface PageProps {
  payment: Payment;
}

const PaymentShow = ({ payment }: PageProps) => {
  const { data, setData, patch, processing } = useForm({
    status: payment.status,
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleStatusChange = (value: string) => {
    setData('status', value as 'completed' | 'pending' | 'failed' | 'refunded');
    
    patch(route('admin.payments.update-status', payment.id), {
      preserveScroll: true,
      onSuccess: () => {
        // Status updated successfully
      },
    });
  };

  return (
    <MainLayout>
      <Head title={`Payment #${payment.id} - Details`} />
      <div className="container mx-auto py-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="icon" asChild>
              <Link href={route('admin.payments')}>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <h1 className="text-2xl font-bold tracking-tight">Payment #{payment.id}</h1>
            <PaymentStatusBadge status={payment.status} />
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" />
              Download Invoice
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Payment Info */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Payment Information</CardTitle>
              <CardDescription>Details about this payment</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <h3 className="text-sm font-medium text-muted-foreground">Payment ID</h3>
                  <p className="font-medium">{payment.id}</p>
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-medium text-muted-foreground">Transaction ID</h3>
                  <p className="font-medium">{payment.payment_id || 'N/A'}</p>
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-medium text-muted-foreground">Amount</h3>
                  <p className="font-medium text-lg">{formatCurrency(payment.amount)}</p>
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-medium text-muted-foreground">Payment Method</h3>
                  <p className="font-medium">{payment.payment_method || 'Unknown'}</p>
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-medium text-muted-foreground">Payment Date</h3>
                  <p className="font-medium">{formatDate(payment.created_at)}</p>
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-medium text-muted-foreground">Status</h3>
                  <div className="flex items-center space-x-2">
                    <Select value={data.status} onValueChange={handleStatusChange} disabled={processing}>
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="failed">Failed</SelectItem>
                        <SelectItem value="refunded">Refunded</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <h3 className="text-sm font-medium mb-3">Billing Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <h3 className="text-sm font-medium text-muted-foreground">Name</h3>
                    <p className="font-medium">
                      {payment.billing_name || payment.appointment?.user?.name || 'Not available'}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-medium text-muted-foreground">Email</h3>
                    <p className="font-medium">
                      {payment.billing_email || payment.appointment?.user?.email || 'Not available'}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-medium text-muted-foreground">Country</h3>
                    <p className="font-medium">{payment.billing_country || 'N/A'}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Test and Appointment Info */}
          <Card>
            <CardHeader>
              <CardTitle>Appointment Details</CardTitle>
              <CardDescription>Information about the test appointment</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {payment.appointment ? (
                <>
                  <div className="space-y-1">
                    <h3 className="text-sm font-medium text-muted-foreground">Appointment ID</h3>
                    <p className="font-medium">#{payment.appointment.id}</p>
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-medium text-muted-foreground">Test Type</h3>
                    <p className="font-medium">{payment.appointment.testType?.name || 'Not available'}</p>
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-medium text-muted-foreground">Appointment Date</h3>
                    <p className="font-medium">{formatDate(payment.appointment.appointment_date)}</p>
                  </div>
                  <Separator />
                  {payment.appointment.laboratory && (
                    <div className="space-y-1">
                      <h3 className="text-sm font-medium text-muted-foreground">Laboratory</h3>
                      <p className="font-medium">{payment.appointment.laboratory.name}</p>
                      <p className="text-sm text-muted-foreground">{payment.appointment.laboratory.address}</p>
                    </div>
                  )}
                  <Separator />
                  {payment.appointment.user && (
                    <div className="space-y-1">
                      <h3 className="text-sm font-medium text-muted-foreground">Patient</h3>
                      <p className="font-medium">{payment.appointment.user.name}</p>
                      <p className="text-sm text-muted-foreground">{payment.appointment.user.email}</p>
                      <p className="text-sm text-muted-foreground">{payment.appointment.user.phone || 'No phone provided'}</p>
                    </div>
                  )}
                </>
              ) : (
                <div className="py-8 text-center">
                  <p className="text-muted-foreground">No appointment information available</p>
                </div>
              )}
            </CardContent>
            {payment.appointment && (
              <CardFooter className="flex-col space-y-2">
                <Button variant="outline" className="w-full" asChild>
                  <Link href={route('lab.appointments.show', payment.appointment.id)}>
                    <ExternalLink className="mr-2 h-4 w-4" />
                    View Appointment
                  </Link>
                </Button>
              </CardFooter>
            )}
          </Card>
        </div>
      </div>
    </MainLayout>
  );
};

export default PaymentShow; 