"use client"

import { useState } from "react"
import MainLayout from "@/layouts/main-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useForm } from "react-hook-form"
import { CalendarIcon, ClockIcon } from "lucide-react"
import axios from "axios"
import { toast } from "react-hot-toast"
import { router } from '@inertiajs/react'

interface TestType {
  id: number;
  name: string;
  price: number;
  description: string;
  pivot: {
    price: number;
  };
}

interface CreateAppointmentProps {
  testTypes: TestType[];
}

export default function CreateAppointment({ testTypes }: CreateAppointmentProps) {
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset, setValue, watch } = useForm();
  const [selectedTestType, setSelectedTestType] = useState<string>('');
  
  const onSubmit = async (data: any) => {
    try {
      await axios.post('/laboratory/appointments', {
        user_id: data.patient_id,
        test_type_id: parseInt(data.test_type),
        appointment_date: data.appointment_date,
        appointment_time: data.appointment_time,
        notes: data.notes
      });
      
      toast.success('Appointment created successfully');
      reset();
      router.get('/laboratory/appointments');
    } catch (error: any) {
      console.error('Error creating appointment:', error);
      toast.error(error.response?.data?.message || 'Failed to create appointment');
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Create Appointment</h1>
          <p className="text-muted-foreground">Schedule a new appointment for a patient</p>
        </div>

        <Card className="border-none shadow-md">
          <CardHeader>
            <CardTitle>Appointment Details</CardTitle>
            <CardDescription>Enter the details for the new appointment</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="patient_id">Patient ID</Label>
                  <Input
                    id="patient_id"
                    placeholder="Enter patient ID"
                    {...register("patient_id", { required: "Patient ID is required" })}
                  />
                  {errors.patient_id && (
                    <p className="text-sm text-red-500">{errors.patient_id.message as string}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="test_type">Test Type</Label>
                  <Select
                    onValueChange={(value) => {
                      setValue("test_type", value);
                      setSelectedTestType(value);
                    }}
                  >
                    <SelectTrigger id="test_type">
                      <SelectValue placeholder="Select test type" />
                    </SelectTrigger>
                    <SelectContent>
                      {testTypes.map((test) => (
                        <SelectItem key={test.id} value={test.id.toString()}>
                          {test.name} - ${test.pivot?.price || test.price || '0.00'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.test_type && (
                    <p className="text-sm text-red-500">{errors.test_type.message as string}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="appointment_date">Date</Label>
                  <div className="relative">
                    <CalendarIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="appointment_date"
                      type="date"
                      className="pl-8"
                      min={new Date().toISOString().split('T')[0]}
                      {...register("appointment_date", { required: "Appointment date is required" })}
                    />
                  </div>
                  {errors.appointment_date && (
                    <p className="text-sm text-red-500">{errors.appointment_date.message as string}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="appointment_time">Time</Label>
                  <div className="relative">
                    <ClockIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="appointment_time"
                      type="time"
                      className="pl-8"
                      {...register("appointment_time", { required: "Appointment time is required" })}
                    />
                  </div>
                  {errors.appointment_time && (
                    <p className="text-sm text-red-500">{errors.appointment_time.message as string}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Add any additional information about the appointment"
                  className="min-h-[100px]"
                  {...register("notes")}
                />
              </div>

              <div className="flex justify-end gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.get('/laboratory/appointments')}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  Create Appointment
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
} 