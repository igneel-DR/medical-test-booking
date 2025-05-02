import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Clock, User, Search, Filter, CheckCircle, AlertCircle, X } from 'lucide-react';
import axios from 'axios';
import MainLayout from '@/layouts/main-layout';

interface Payment {
  id: number;
  amount: number;
  status: string;
  payment_method: string;
}

interface Appointment {
  id: number;
  user: {
    id: number;
    name: string;
    email: string;
  };
  test_type: {
    id: number;
    name: string;
  };
  laboratory_id: number;
  appointment_date: string;
  appointment_time: string;
  status: string;
  payment: Payment | null;
}

interface AppointmentsProps {
  appointments: {
    data: Appointment[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
  laboratory: {
    id: number;
    name: string;
  };
}

export default function Appointments({ appointments, laboratory }: AppointmentsProps) {
  console.log(appointments);
  
    const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [showPinVerification, setShowPinVerification] = useState(false);
  const [pinCode, setPinCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const filteredAppointments = appointments.data.filter(appointment => {
    // Search filter
    const matchesSearch = searchTerm === '' || 
      (appointment.user?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (appointment.user?.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (appointment.test_type?.name || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    // Status filter
    const matchesStatus = statusFilter === 'all' || appointment.status === statusFilter;
    
    // Date filter
    const matchesDate = dateFilter === '' || 
      new Date(appointment.appointment_date).toISOString().split('T')[0] === dateFilter;
    
    return matchesSearch && matchesStatus && matchesDate;
  });

  const handleSendReminderToAll = async () => {
    setIsLoading(true);
    setError(null);
    setSuccessMessage(null);
    
    try {
      const response = await axios.post(route('assistant.send-upcoming-notifications'));
      
      if (response.data.success) {
        setSuccessMessage(response.data.message);
        setTimeout(() => {
          setSuccessMessage(null);
        }, 3000);
      } else {
        setError(response.data.message || 'Failed to send notifications');
      }
    } catch (err: any) {
      console.error('Error sending notifications:', err);
      setError(err.response?.data?.message || 'Failed to send notifications');
    } finally {
      setIsLoading(false);
    }
  };

  const formatAppointmentTime = (time: string) => {
    return time.substring(0, 5);
  };

  return (
    <MainLayout>
      <Head title="Appointments" />

      <div className="py-12">
        <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
            <h1 className="text-3xl font-semibold mb-4 md:mb-0">Appointments at {laboratory.name}</h1>
            
            <div className="flex flex-col md:flex-row gap-2">
              <Button 
                onClick={() => setShowPinVerification(!showPinVerification)}
                variant="outline"
              >
                {showPinVerification ? 'Hide PIN Verification' : 'Verify PIN'}
              </Button>
              
              <Button 
                onClick={handleSendReminderToAll}
                disabled={isLoading}
              >
                {isLoading ? 'Sending...' : 'Send Reminders to Upcoming Appointments'}
              </Button>
            </div>
          </div>

          {showPinVerification && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Quick PIN Verification</CardTitle>
                <CardDescription>Enter a PIN code to quickly verify an appointment</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col md:flex-row gap-4">
                  <input 
                    type="text" 
                    placeholder="Enter 6-digit PIN code" 
                    className="px-4 py-2 border rounded-md flex-grow"
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                    maxLength={6}
                  />
                  <Link href={route('assistant.verify-pin')}>
                    <Button>Verify PIN</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}

          {error && (
            <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6">
              <div className="flex">
                <div className="flex-shrink-0">
                  <AlertCircle className="h-5 w-5 text-red-500" />
                </div>
                <div className="ml-3">
                  <p className="text-sm">{error}</p>
                </div>
              </div>
            </div>
          )}

          {successMessage && (
            <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-6">
              <div className="flex">
                <div className="flex-shrink-0">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                </div>
                <div className="ml-3">
                  <p className="text-sm">{successMessage}</p>
                </div>
              </div>
            </div>
          )}

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Filters & Search</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Search className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search by patient name, email or test"
                      className="w-full pl-10 pr-4 py-2 border rounded-md"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
                
                <div>
                  <select
                    className="px-4 py-2 border rounded-md"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
                
                <div>
                  <input
                    type="date"
                    className="px-4 py-2 border rounded-md"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                  />
                </div>

                {(searchTerm || statusFilter !== 'all' || dateFilter) && (
                  <button 
                    onClick={() => {
                      setSearchTerm('');
                      setStatusFilter('all');
                      setDateFilter('');
                    }}
                    className="px-3 py-2 border border-transparent text-sm font-medium rounded-md text-gray-700 bg-gray-100 hover:bg-gray-200 flex items-center"
                  >
                    <X className="h-4 w-4 mr-1" /> Clear Filters
                  </button>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            {filteredAppointments.length === 0 ? (
              <Card>
                <CardContent className="py-8">
                  <p className="text-center text-gray-500">No appointments found matching your filters.</p>
                </CardContent>
              </Card>
            ) : (
              filteredAppointments.map((appointment) => (
                <Card key={appointment.id}>
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row justify-between">
                      <div className="mb-4 md:mb-0">
                        <div className="flex items-center mb-2">
                          <User className="h-5 w-5 mr-2 text-gray-500" />
                          <h3 className="font-semibold text-lg">{appointment.user?.name || 'Unknown Patient'}</h3>
                        </div>
                        <p className="text-gray-600 mb-2">{appointment.user?.email || 'No email provided'}</p>
                        <p className="font-medium">{appointment.test_type?.name || 'Unknown Test'}</p>
                        
                        <div className="mt-4 flex items-center">
                          <Calendar className="h-4 w-4 mr-2 text-gray-500" />
                          <span className="mr-4">{new Date(appointment.appointment_date).toLocaleDateString()}</span>
                          <Clock className="h-4 w-4 mr-2 text-gray-500" />
                          <span>{formatAppointmentTime(appointment.appointment_time)}</span>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end">
                        <span className={`mb-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          appointment.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                          appointment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          appointment.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                          appointment.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                        </span>
                        
                        {appointment.payment && (
                          <span className={`mb-4 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            appointment.payment?.status === 'completed' ? 'bg-green-100 text-green-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {appointment.payment?.status === 'completed' 
                              ? `Paid: $${
                                  typeof appointment.payment.amount === 'number' 
                                    ? appointment.payment.amount.toFixed(2) 
                                    : parseFloat(appointment.payment.amount).toFixed(2)
                                }` 
                              : 'Payment Pending'}
                          </span>
                        )}
                        
                        <Link href={route('assistant.appointments.show', appointment.id)}>
                          <Button variant="outline" size="sm">View Details</Button>
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Pagination controls could be added here */}
          <div className="mt-6 flex justify-between">
            <div>
              Showing {filteredAppointments.length} of {appointments.total} appointments
            </div>

            <div className="flex space-x-2">
              {appointments.current_page > 1 && (
                <Link href={`?page=${appointments.current_page - 1}`}>
                  <Button variant="outline" size="sm">Previous</Button>
                </Link>
              )}
              
              {appointments.current_page < appointments.last_page && (
                <Link href={`?page=${appointments.current_page + 1}`}>
                  <Button variant="outline" size="sm">Next</Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
} 