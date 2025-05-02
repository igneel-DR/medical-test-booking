

import { useState } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon, CheckIcon, ArrowRightIcon } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { router } from "@inertiajs/react" // Import Inertia's router
import { type BreadcrumbItem } from "@/types"
import AppLayout from "@/layouts/app-layout"
import MainLayout from "@/layouts/main-layout"

export default function BookTestPage() {
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    testType: "",
    laboratory: "",
    date: undefined as Date | undefined,
    timeSlot: "",
  })

  // Mock data
  const testTypes = [
    { id: "cbc", name: "Complete Blood Count (CBC)", price: 45 },
    { id: "lipid", name: "Lipid Profile", price: 60 },
    { id: "thyroid", name: "Thyroid Function Test", price: 85 },
    { id: "glucose", name: "Glucose Test", price: 30 },
    { id: "liver", name: "Liver Function Test", price: 70 },
  ]

  const laboratories = [
    { id: "lifecare", name: "LifeCare Diagnostics", address: "123 Medical Ave, Healthcare City" },
    { id: "medexpress", name: "MedExpress Labs", address: "456 Health St, Wellness District" },
    { id: "precisiondiag", name: "Precision Diagnostics", address: "789 Science Blvd, Research Park" },
  ]

  const timeSlots = [
    "08:00 AM",
    "08:30 AM",
    "09:00 AM",
    "09:30 AM",
    "10:00 AM",
    "10:30 AM",
    "11:00 AM",
    "11:30 AM",
    "01:00 PM",
    "01:30 PM",
    "02:00 PM",
    "02:30 PM",
    "03:00 PM",
    "03:30 PM",
    "04:00 PM",
    "04:30 PM",
  ]

  const handleNext = () => {
    setStep(step + 1)
  }

  const handleBack = () => {
    setStep(step - 1)
  }

  const handleSubmit = () => {
    // In a real app, this would submit the booking to an API via Inertia
    console.log("Booking submitted:", formData)

    // Use Inertia's router to redirect
    router.visit("/dashboard/patient?booking=success", {
      method: "get",
      preserveState: true,
      preserveScroll: true,
    })
  }

  const isStepComplete = () => {
    switch (step) {
      case 1:
        return !!formData.testType
      case 2:
        return !!formData.laboratory
      case 3:
        return !!formData.date && !!formData.timeSlot
      default:
        return true
    }
  }

  const selectedTest = testTypes.find((test) => test.id === formData.testType)
  const selectedLab = laboratories.find((lab) => lab.id === formData.laboratory)
  const breadcrumbs: BreadcrumbItem[] = [
    {
      title: "Dashboard",
      href: "/dashboard/patient",
    },
  ]

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Book a Medical Test</h1>
          <p className="text-muted-foreground">Schedule your medical test in a few simple steps</p>
        </div>

        <div className="flex justify-between mb-8">
          <div className="flex items-center">
            <div
              className={`rounded-full h-8 w-8 flex items-center justify-center ${
                step >= 1 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              }`}
            >
              {step > 1 ? <CheckIcon className="h-4 w-4" /> : 1}
            </div>
            <div className={`h-1 w-12 ${step > 1 ? "bg-primary" : "bg-muted"}`}></div>
            <div
              className={`rounded-full h-8 w-8 flex items-center justify-center ${
                step >= 2 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              }`}
            >
              {step > 2 ? <CheckIcon className="h-4 w-4" /> : 2}
            </div>
            <div className={`h-1 w-12 ${step > 2 ? "bg-primary" : "bg-muted"}`}></div>
            <div
              className={`rounded-full h-8 w-8 flex items-center justify-center ${
                step >= 3 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              }`}
            >
              {step > 3 ? <CheckIcon className="h-4 w-4" /> : 3}
            </div>
            <div className={`h-1 w-12 ${step > 3 ? "bg-primary" : "bg-muted"}`}></div>
            <div
              className={`rounded-full h-8 w-8 flex items-center justify-center ${
                step >= 4 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              }`}
            >
              {step > 4 ? <CheckIcon className="h-4 w-4" /> : 4}
            </div>
          </div>
        </div>

        {step === 1 && (
          <Card>
            <CardHeader>
              <CardTitle>Select Test Type</CardTitle>
              <CardDescription>Choose the type of medical test you need</CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup
                value={formData.testType}
                onValueChange={(value) => setFormData({ ...formData, testType: value })}
                className="space-y-3"
              >
                {testTypes.map((test) => (
                  <div key={test.id} className="flex items-center space-x-2 rounded-md border p-4">
                    <RadioGroupItem value={test.id} id={test.id} />
                    <div className="flex-1">
                      <Label htmlFor={test.id} className="text-base font-medium">
                        {test.name}
                      </Label>
                      <p className="text-sm text-muted-foreground">${test.price.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </RadioGroup>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="outline" disabled>
                Back
              </Button>
              <Button onClick={handleNext} disabled={!isStepComplete()}>
                Next <ArrowRightIcon className="ml-2 h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        )}

        {step === 2 && (
          <Card>
            <CardHeader>
              <CardTitle>Select Laboratory</CardTitle>
              <CardDescription>Choose a laboratory for your {selectedTest?.name}</CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup
                value={formData.laboratory}
                onValueChange={(value) => setFormData({ ...formData, laboratory: value })}
                className="space-y-3"
              >
                {laboratories.map((lab) => (
                  <div key={lab.id} className="flex items-center space-x-2 rounded-md border p-4">
                    <RadioGroupItem value={lab.id} id={lab.id} />
                    <div className="flex-1">
                      <Label htmlFor={lab.id} className="text-base font-medium">
                        {lab.name}
                      </Label>
                      <p className="text-sm text-muted-foreground">{lab.address}</p>
                    </div>
                  </div>
                ))}
              </RadioGroup>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="outline" onClick={handleBack}>
                Back
              </Button>
              <Button onClick={handleNext} disabled={!isStepComplete()}>
                Next <ArrowRightIcon className="ml-2 h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        )}

        {step === 3 && (
          <Card>
            <CardHeader>
              <CardTitle>Select Date & Time</CardTitle>
              <CardDescription>Choose when you'd like to have your test at {selectedLab?.name}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !formData.date && "text-muted-foreground",
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.date ? format(formData.date, "PPP") : "Select a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={formData.date}
                        onSelect={(date) => setFormData({ ...formData, date })}
                        initialFocus
                        disabled={(date) =>
                          date < new Date(new Date().setHours(0, 0, 0, 0)) ||
                          date > new Date(new Date().setDate(new Date().getDate() + 30))
                        }
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label>Time Slot</Label>
                  <Select
                    value={formData.timeSlot}
                    onValueChange={(value) => setFormData({ ...formData, timeSlot: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a time slot" />
                    </SelectTrigger>
                    <SelectContent>
                      {timeSlots.map((slot) => (
                        <SelectItem key={slot} value={slot}>
                          {slot}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="outline" onClick={handleBack}>
                Back
              </Button>
              <Button onClick={handleNext} disabled={!isStepComplete()}>
                Next <ArrowRightIcon className="ml-2 h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        )}

        {step === 4 && (
          <Card>
            <CardHeader>
              <CardTitle>Booking Summary</CardTitle>
              <CardDescription>Review and confirm your booking details</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="rounded-md border p-4">
                  <h3 className="font-medium">Test Details</h3>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                    <div className="text-muted-foreground">Test Type:</div>
                    <div>{selectedTest?.name}</div>
                    <div className="text-muted-foreground">Price:</div>
                    <div>${selectedTest?.price.toFixed(2)}</div>
                  </div>
                </div>

                <div className="rounded-md border p-4">
                  <h3 className="font-medium">Laboratory</h3>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                    <div className="text-muted-foreground">Name:</div>
                    <div>{selectedLab?.name}</div>
                    <div className="text-muted-foreground">Address:</div>
                    <div>{selectedLab?.address}</div>
                  </div>
                </div>

                <div className="rounded-md border p-4">
                  <h3 className="font-medium">Appointment</h3>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                    <div className="text-muted-foreground">Date:</div>
                    <div>{formData.date ? format(formData.date, "PPP") : ""}</div>
                    <div className="text-muted-foreground">Time:</div>
                    <div>{formData.timeSlot}</div>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="outline" onClick={handleBack}>
                Back
              </Button>
              <Button onClick={handleSubmit}>Confirm Booking</Button>
            </CardFooter>
          </Card>
        )}
      </div>
    </MainLayout>
  )
}