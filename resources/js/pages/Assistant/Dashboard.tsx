import React from 'react';
import { Head } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, User, DollarSign, CheckCircle, AlertCircle } from 'lucide-react';
import { Link } from '@inertiajs/react';
import MainLayout from '@/layouts/main-layout';

interface Appointment {
  id: number;
  user: {
    name: string;
    email: string;
  };
  test_type: {
    name: string;
  };
  appointment_date: string;
  appointment_time: string;
  status: string;
}

interface DashboardProps {
  laboratory: {
    id: number;
    name: string;
  };
  stats: {
    todayAppointments: number;
    upcomingAppointments: number;
    pendingAppointments: number;
    totalAppointments: number;
    totalPayments: number;
  };
  recentAppointments: Appointment[];
}

export default function Dashboard({ laboratory, stats, recentAppointments }: DashboardProps) {
  return (
    <MainLayout>
      <Head title="Assistant Dashboard" />

      <div className="py-12">
        <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
          <h1 className="text-3xl font-semibold mb-6">
            Welcome to {laboratory.name} Medical Assistant Dashboard
          </h1>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Today's Appointments</CardTitle>
                <Calendar className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.todayAppointments}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Upcoming Appointments</CardTitle>
                <Clock className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.upcomingAppointments}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Pending Appointments</CardTitle>
                <AlertCircle className="h-4 w-4 text-yellow-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.pendingAppointments}</div>
              </CardContent>
            </Card>
          </div>

          {/* PIN Code Verification Section */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Verify Appointment</CardTitle>
              <CardDescription>Enter the patient's PIN code to view appointment details</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row gap-4">
                <input 
                  type="text" 
                  placeholder="Enter 6-digit PIN code" 
                  className="px-4 py-2 border rounded-md flex-grow"
                  maxLength={6}
                />
                <Link href={route('assistant.verify-pin-page')}>
                  <Button>Verify</Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Recent Appointments */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Appointments</CardTitle>
              <CardDescription>
                View the latest appointments at your laboratory
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentAppointments.length === 0 ? (
                  <p className="text-gray-500">No recent appointments found.</p>
                ) : (
                  recentAppointments.map((appointment) => (
                    <div key={appointment.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold flex items-center">
                            <User className="h-4 w-4 mr-2" />
                            {appointment.user?.name || 'Unknown Patient'}
                          </h3>
                          <p className="text-sm text-gray-500">{appointment.user?.email || 'No email provided'}</p>
                          <p className="mt-2 font-medium">{appointment.test_type?.name || 'Unknown Test'}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-sm">
                            <span className="font-medium">Date: </span>
                            {new Date(appointment.appointment_date).toLocaleDateString()}
                          </div>
                          <div className="text-sm">
                            <span className="font-medium">Time: </span>
                            {appointment.appointment_time.substring(0, 5)}
                          </div>
                          <div className="mt-2">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              appointment.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                              appointment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                              appointment.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                              'bg-blue-100 text-blue-800'
                            }`}>
                              {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
            <CardFooter>
              <Link href={route('assistant.appointments')} className="w-full">
                <Button variant="outline" className="w-full">View All Appointments</Button>
              </Link>
            </CardFooter>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
} 