import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import MainLayout from '@/layouts/main-layout';
import { User, Calendar, Clock, Tag, CheckCircle, AlertCircle, CreditCard, Info } from 'lucide-react';
import axios from 'axios';

interface Appointment {
  id: number;
  user: {
    name: string;
    email: string;
    phone_number: string;
  };
  test_type: {
    id: number;
    name: string;
    description: string;
  };
  laboratory: {
    id: number;
    name: string;
  };
  appointment_date: string;
  appointment_time: string;
  status: string;
  pin_code: string;
  payment: {
    id: number;
    amount: number;
    status: string;
    payment_method: string;
    created_at: string;
  } | null;
}

export default function VerifyPin() {
  const [pinCode, setPinCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [message, setMessage] = useState('');
  const [isSendingNotification, setIsSendingNotification] = useState(false);
  const [notificationSuccess, setNotificationSuccess] = useState(false);

  const handleVerifyPin = async () => {
    if (pinCode.length !== 6) {
      setError('PIN code must be 6 digits');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await axios.post(route('assistant.verify-pin'), {
        pin_code: pinCode
      });

      if (response.data.success) {
        setAppointment(response.data.appointment);
      } else {
        setError(response.data.message || 'Invalid PIN code');
        setAppointment(null);
      }
    } catch (err: any) {
      console.error('Error verifying PIN code:', err);
      setError(err.response?.data?.message || 'Failed to verify PIN code');
      setAppointment(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendNotification = async () => {
    if (!appointment || !message.trim()) {
      return;
    }

    setIsSendingNotification(true);
    try {
      const response = await axios.post(route('assistant.send-notification'), {
        appointment_id: appointment.id,
        message: message.trim()
      });

      if (response.data.success) {
        setNotificationSuccess(true);
        setMessage('');
        setTimeout(() => {
          setNotificationSuccess(false);
        }, 3000);
      }
    } catch (err) {
      console.error('Error sending notification:', err);
    } finally {
      setIsSendingNotification(false);
    }
  };

  return (
    <MainLayout>
      <Head title="Verify PIN" />

      <div className="py-12">
        <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
          <h1 className="text-3xl font-semibold mb-6">Verify Appointment PIN</h1>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle>PIN Code Verification</CardTitle>
              <CardDescription>Enter the patient's 6-digit PIN code to view appointment details</CardDescription>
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
                <Button onClick={handleVerifyPin} disabled={isLoading}>
                  {isLoading ? 'Verifying...' : 'Verify PIN'}
                </Button>
              </div>

              {error && (
                <Alert variant="destructive" className="mt-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          {appointment && (
            <>
              <Card className="mb-8">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <User className="h-5 w-5 mr-2" />
                    Patient Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Name</p>
                      <p className="font-medium">{appointment.user?.name || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="font-medium">{appointment.user?.email || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Phone</p>
                      <p className="font-medium">{appointment.user?.phone_number || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">PIN Code</p>
                      <p className="font-medium">{appointment.pin_code}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="mb-8">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Calendar className="h-5 w-5 mr-2" />
                    Appointment Details
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Test Type</p>
                      <p className="font-medium">{appointment.test_type?.name || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Laboratory</p>
                      <p className="font-medium">{appointment.laboratory?.name || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Date</p>
                      <p className="font-medium">{new Date(appointment.appointment_date).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Time</p>
                      <p className="font-medium">{appointment.appointment_time.substring(0, 5)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Status</p>
                      <p className="font-medium">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          appointment.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                          appointment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          appointment.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                        </span>
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {appointment.payment && (
                <Card className="mb-8">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <CreditCard className="h-5 w-5 mr-2" />
                      Payment Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-500">Amount</p>
                        <p className="font-medium">
                          ${appointment.payment?.amount ? 
                            (typeof appointment.payment.amount === 'number' ? 
                              appointment.payment.amount.toFixed(2) : 
                              parseFloat(appointment.payment.amount).toFixed(2)
                            ) : '0.00'}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Status</p>
                        <p className="font-medium">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            appointment.payment?.status === 'completed' ? 'bg-green-100 text-green-800' :
                            appointment.payment?.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            appointment.payment?.status === 'failed' ? 'bg-red-100 text-red-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {appointment.payment?.status ? (appointment.payment.status.charAt(0).toUpperCase() + appointment.payment.status.slice(1)) : 'Unknown'}
                          </span>
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Payment Method</p>
                        <p className="font-medium">{appointment.payment?.payment_method || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Date</p>
                        <p className="font-medium">{appointment.payment?.created_at ? new Date(appointment.payment.created_at).toLocaleDateString() : 'N/A'}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Info className="h-5 w-5 mr-2" />
                    Send Notification to Patient
                  </CardTitle>
                  <CardDescription>
                    Send a reminder or information to the patient about this appointment
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <textarea
                      className="w-full px-4 py-2 border rounded-md"
                      rows={4}
                      placeholder="Enter your message to the patient"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    ></textarea>
                    
                    <Button 
                      onClick={handleSendNotification} 
                      disabled={isSendingNotification || !message.trim()}
                    >
                      {isSendingNotification ? 'Sending...' : 'Send Notification'}
                    </Button>

                    {notificationSuccess && (
                      <Alert className="bg-green-50 text-green-800 border-green-200">
                        <CheckCircle className="h-4 w-4" />
                        <AlertTitle>Success</AlertTitle>
                        <AlertDescription>Notification sent successfully</AlertDescription>
                      </Alert>
                    )}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </MainLayout>
  );
} 