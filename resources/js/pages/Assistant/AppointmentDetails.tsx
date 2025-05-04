import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import { Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { User, Calendar, Clock, CreditCard, Phone, Mail, MapPin, CheckCircle, AlertCircle, Info } from 'lucide-react';
import axios from 'axios';
import MainLayout from '@/layouts/main-layout';
import { toast } from 'react-hot-toast';
import { Textarea } from '@/components/ui/textarea';

interface Payment {
  id: number;
  amount: number;
  status: string;
  payment_method: string;
  created_at: string;
}

interface Appointment {
  id: number;
  user: {
    id: number;
    name: string;
    email: string;
    phone_number: string;
    address: string;
  };
  test_type: {
    id: number;
    name: string;
    description: string;
  };
  laboratory: {
    id: number;
    name: string;
    address: string;
  };
  appointment_date: string;
  appointment_time: string;
  status: string;
  notes: string;
  pin_code: string;
  payment: Payment | null;
  created_at: string;
  updated_at: string;
}

interface AppointmentDetailsProps {
  appointment: Appointment;
}

export default function AppointmentDetails({ appointment }: AppointmentDetailsProps) {
  const [message, setMessage] = useState('');
  const [isSendingNotification, setIsSendingNotification] = useState(false);
  const [notificationSuccess, setNotificationSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notificationChannel, setNotificationChannel] = useState('email');

  const handleSendNotification = async () => {
    if (!message.trim()) return;
    
    setIsSendingNotification(true);
    
    try {
      const response = await axios.post(route('assistant.send-notification'), {
        appointment_id: appointment.id,
        message,
        channel: notificationChannel
      });
      
      toast.success(`Notification sent successfully via ${response.data.channels.join(' and ')}`);
      setMessage('');
    } catch (error) {
      console.error('Failed to send notification:', error);
      toast.error('Failed to send notification. Please try again.');
    } finally {
      setIsSendingNotification(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatTime = (timeString: string) => {
    return timeString.substring(0, 5);
  };

  return (
    <MainLayout>
      <Head title="Appointment Details" />

      <div className="py-12">
        <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-semibold">Appointment Details</h1>
            
            <div className="flex gap-2">
              <Link href={route('assistant.appointments')}>
                <Button variant="outline">Back to Appointments</Button>
              </Link>
              <Link href={route('assistant.verify-pin')}>
                <Button variant="outline">Verify Another PIN</Button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <Card>
              <CardHeader className="bg-gray-50 border-b">
                <CardTitle className="flex items-center">
                  <User className="h-5 w-5 mr-2" />
                  Patient Information
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm text-gray-500">Name</h3>
                    <p className="font-medium">{appointment.user?.name || 'Unknown Patient'}</p>
                  </div>
                  <div className="flex items-start">
                    <Mail className="h-4 w-4 mr-2 mt-0.5 text-gray-500" />
                    <div>
                      <h3 className="text-sm text-gray-500">Email</h3>
                      <p className="font-medium">{appointment.user?.email || 'No email provided'}</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Phone className="h-4 w-4 mr-2 mt-0.5 text-gray-500" />
                    <div>
                      <h3 className="text-sm text-gray-500">Phone</h3>
                      <p className="font-medium">{appointment.user?.phone_number || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <MapPin className="h-4 w-4 mr-2 mt-0.5 text-gray-500" />
                    <div>
                      <h3 className="text-sm text-gray-500">Address</h3>
                      <p className="font-medium">{appointment.user?.address || 'N/A'}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="bg-gray-50 border-b">
                <CardTitle className="flex items-center">
                  <Calendar className="h-5 w-5 mr-2" />
                  Appointment Details
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm text-gray-500">Test Type</h3>
                    <p className="font-medium">{appointment.test_type?.name || 'N/A'}</p>
                  </div>
                  <div>
                    <h3 className="text-sm text-gray-500">Date</h3>
                    <p className="font-medium">{formatDate(appointment.appointment_date)}</p>
                  </div>
                  <div>
                    <h3 className="text-sm text-gray-500">Time</h3>
                    <p className="font-medium">{formatTime(appointment.appointment_time)}</p>
                  </div>
                  <div>
                    <h3 className="text-sm text-gray-500">Status</h3>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      appointment.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                      appointment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      appointment.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                      appointment.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm text-gray-500">PIN Code</h3>
                    <p className="font-medium">{appointment.pin_code}</p>
                  </div>
                  {appointment.notes && (
                    <div>
                      <h3 className="text-sm text-gray-500">Notes</h3>
                      <p className="font-medium">{appointment.notes}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {appointment.payment ? (
              <Card>
                <CardHeader className="bg-gray-50 border-b">
                  <CardTitle className="flex items-center">
                    <CreditCard className="h-5 w-5 mr-2" />
                    Payment Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm text-gray-500">Amount</h3>
                      <p className="font-medium">${
                        typeof appointment.payment?.amount === 'number' 
                          ? appointment.payment.amount.toFixed(2) 
                          : parseFloat(appointment.payment?.amount || '0').toFixed(2)
                      }</p>
                    </div>
                    <div>
                      <h3 className="text-sm text-gray-500">Status</h3>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        appointment.payment?.status === 'completed' ? 'bg-green-100 text-green-800' :
                        appointment.payment?.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        appointment.payment?.status === 'failed' ? 'bg-red-100 text-red-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {appointment.payment?.status 
                          ? appointment.payment.status.charAt(0).toUpperCase() + appointment.payment.status.slice(1)
                          : 'Unknown'}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-sm text-gray-500">Payment Method</h3>
                      <p className="font-medium">{appointment.payment?.payment_method || 'N/A'}</p>
                    </div>
                    <div>
                      <h3 className="text-sm text-gray-500">Payment Date</h3>
                      <p className="font-medium">{appointment.payment?.created_at ? formatDate(appointment.payment.created_at) : 'N/A'}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader className="bg-gray-50 border-b">
                  <CardTitle className="flex items-center">
                    <CreditCard className="h-5 w-5 mr-2" />
                    Payment Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <p className="text-gray-500">No payment information available for this appointment.</p>
                </CardContent>
              </Card>
            )}
          </div>

          <Card>
            <CardHeader className="bg-gray-50 border-b">
              <CardTitle className="flex items-center">
                <Info className="h-5 w-5 mr-2" />
                Send Notification to Patient
              </CardTitle>
              <CardDescription>
                Send a reminder or information to the patient about this appointment
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Send Notification</h3>
                <div className="space-y-2">
                  <Textarea
                    placeholder="Enter your message here..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={4}
                  />
                  
                  <div className="flex flex-col space-y-2 mt-2">
                    <div className="text-sm font-medium">Send via:</div>
                    <div className="flex space-x-4">
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input 
                          type="radio" 
                          name="notificationChannel" 
                          value="email" 
                          checked={notificationChannel === 'email'}
                          onChange={() => setNotificationChannel('email')}
                          className="h-4 w-4 text-primary"
                        />
                        <span>Email</span>
                      </label>
                      
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input 
                          type="radio" 
                          name="notificationChannel" 
                          value="whatsapp" 
                          checked={notificationChannel === 'whatsapp'}
                          onChange={() => setNotificationChannel('whatsapp')}
                          className="h-4 w-4 text-primary"
                        />
                        <span>WhatsApp</span>
                      </label>
                      
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input 
                          type="radio" 
                          name="notificationChannel" 
                          value="both" 
                          checked={notificationChannel === 'both'}
                          onChange={() => setNotificationChannel('both')}
                          className="h-4 w-4 text-primary"
                        />
                        <span>Both</span>
                      </label>
                    </div>
                  </div>
                </div>
                
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                
                {notificationSuccess && (
                  <Alert className="bg-green-50 text-green-800 border-green-200">
                    <CheckCircle className="h-4 w-4" />
                    <AlertTitle>Success</AlertTitle>
                    <AlertDescription>Notification sent successfully</AlertDescription>
                  </Alert>
                )}
              </div>
            </CardContent>
            <CardFooter className="flex justify-end border-t bg-gray-50 py-3">
              <Button 
                onClick={handleSendNotification} 
                disabled={!message.trim() || isSendingNotification}
                className="w-full"
              >
                {isSendingNotification ? 'Sending...' : 'Send Notification'}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
} 