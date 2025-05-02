import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { format } from "date-fns"
import { CalendarIcon, ChevronRight, Check, ChevronLeft } from "lucide-react"
import { dashboardApi } from "@/services/api"
import { toast } from "sonner"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Modal } from "@/components/ui/modal"
import { Laboratory, TestType } from "@/types"
import StripePaymentForm from "@/components/ui/stripe-payment-form"
import { Ratings } from "@/components/ui/ratings"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { cn } from "@/lib/utils"

interface TimeSlot {
  id: number
  start_time: string
  end_time: string
  booked: boolean
}

interface BookingModalProps {
  open: boolean
  onClose: () => void
  testTypes: TestType[]
  laboratories: Laboratory[]
  onBook: (data: {
    testTypeId: number
    laboratoryId: number
    date: string
    time: string
  }) => void
}

export default function BookingModal({ open, onClose, testTypes, laboratories, onBook }: BookingModalProps) {
  const [step, setStep] = useState(1)
  const [selectedTestType, setSelectedTestType] = useState<number | null>(null)
  const [selectedLaboratory, setSelectedLaboratory] = useState<number | null>(null)
  const [date, setDate] = useState<Date | undefined>(undefined)
  const [time, setTime] = useState<string>("")
  const [loading, setLoading] = useState(false)
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([])
  const [loadingTimeSlots, setLoadingTimeSlots] = useState(false)
  const [paymentProcessing, setPaymentProcessing] = useState(false)
  const [paymentCompleted, setPaymentCompleted] = useState(false)

  // Get the selected test type object
  const selectedTestTypeObject = testTypes.find(test => test.id === selectedTestType)

  // Create controlled values for RadioGroups that are always strings, never null
  const testTypeValue = selectedTestType?.toString() || ""
  const laboratoryValue = selectedLaboratory?.toString() || ""

  const handleDateSelect = async (selectedDate: Date | undefined) => {
    setDate(selectedDate)
    if (selectedDate && selectedLaboratory) {
      try {
        setLoadingTimeSlots(true)
        const response = await dashboardApi.getAvailableTimeSlots(
          format(selectedDate, 'yyyy-MM-dd'),
          selectedLaboratory
        )
        setTimeSlots(response.data)
        setTime('') // Reset selected time when date changes
      } catch (error) {
        toast.error("Failed to fetch available time slots")
        console.error("Error fetching time slots:", error)
      } finally {
        setLoadingTimeSlots(false)
      }
    }
  }

  const handleNext = () => {
    if (step === 1 && !selectedTestType) {
      toast.error("Please select a test type")
      return
    }
    if (step === 2 && !selectedLaboratory) {
      toast.error("Please select a laboratory")
      return
    }
    if (step === 3 && !date) {
      toast.error("Please select a date")
      return
    }
    if (step === 4 && !time) {
      toast.error("Please select a time slot")
      return
    }
    setStep(step + 1)
  }

  const handleBack = () => {
    setStep(step - 1)
  }

  const handlePaymentSuccess = async () => {
    try {
      setPaymentProcessing(true)
      if (!selectedTestType || !selectedLaboratory || !date || !time) {
        toast.error("Please fill in all fields")
        return
      }

      console.log("Payment succeeded - now creating appointment")
      
      // Create the appointment after successful payment verification
      const appointmentData = {
        test_type_id: selectedTestType,
        laboratory_id: selectedLaboratory,
        appointment_date: format(date, 'yyyy-MM-dd'),
        appointment_time: time
      }
      
      // Call the API to create the appointment
      //const response = await dashboardApi.createAppointment(appointmentData)
      
      //console.log("Appointment created:", response)
      
      setPaymentCompleted(true)
      toast.success("Your appointment has been booked and confirmed!")
      
      
      setTimeout(() => {
        window.location.reload()
      }, 2000)
    } catch (error) {
      console.error("Error in handlePaymentSuccess:", error)
      toast.error("Failed to finalize appointment booking. Please contact support.")
    } finally {
      setPaymentProcessing(false)
    }
  }

  const handleResetModal = () => {
    setStep(1)
    setSelectedTestType(null)
    setSelectedLaboratory(null)
    setDate(undefined)
    setTime("")
    setTimeSlots([])
    onClose()
  }

  return (
    <Modal open={open} onClose={handleResetModal} className="max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold">Book a Medical Test</h2>
        </div>
        <p id="booking-description" className="sr-only">
          Book a new medical test appointment by selecting test type, laboratory, date, and time
        </p>
        <div className="space-y-6">
          {/* Progress Steps */}
      <div className="mb-8 flex justify-between">
        <div className="flex items-center">
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-full ${
              step >= 1 ? "bg-primary text-white" : "bg-muted text-muted-foreground"
            }`}
          >
            {step > 1 ? <Check className="h-4 w-4" /> : 1}
          </div>
          <div className={`h-1 w-12 ${step > 1 ? "bg-primary" : "bg-muted"}`}></div>
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-full ${
              step >= 2 ? "bg-primary text-white" : "bg-muted text-muted-foreground"
            }`}
          >
            {step > 2 ? <Check className="h-4 w-4" /> : 2}
          </div>
          <div className={`h-1 w-12 ${step > 2 ? "bg-primary" : "bg-muted"}`}></div>
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-full ${
              step >= 3 ? "bg-primary text-white" : "bg-muted text-muted-foreground"
            }`}
          >
            {step > 3 ? <Check className="h-4 w-4" /> : 3}
          </div>
          <div className={`h-1 w-12 ${step > 3 ? "bg-primary" : "bg-muted"}`}></div>
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-full ${
              step >= 4 ? "bg-primary text-white" : "bg-muted text-muted-foreground"
            }`}
          >
            4
          </div>
        </div>
      </div>

          {/* Step Content */}
            {step === 1 && (
              <div>
                <h3 className="mb-4 text-lg font-medium">Select Test Type</h3>
                <RadioGroup
                  value={testTypeValue}
                  onValueChange={(value) => setSelectedTestType(Number(value))}
                  className="space-y-3"
                >
                  {testTypes.map((test) => (
                    <label
                      key={test.id}
                      htmlFor={test.id.toString()}
                      className="flex cursor-pointer items-start space-x-2 rounded-md border p-4 transition-all hover:border-primary/50 hover:bg-primary/5"
                    >
                      <RadioGroupItem value={test.id.toString()} id={test.id.toString()} className="mt-1" />
                      <div className="flex-1">
                        <div className="text-base font-medium">{test.name}</div>
                        <p className="text-sm text-muted-foreground">{test.description}</p>
                        <p className="mt-1 font-medium text-primary">${Number(test.price).toFixed(2)}</p>
                      </div>
                    </label>
                  ))}
                </RadioGroup>
              </div>
            )}

            {step === 2 && (
              <div>
                <h3 className="mb-4 text-lg font-medium">Select Laboratory</h3>
                { laboratories.length > 0 ? (
                  <RadioGroup
                    value={laboratoryValue}
                    onValueChange={(value) => setSelectedLaboratory(Number(value))}
                    className="space-y-3"
                  >
                    {laboratories.map((lab) => (
                      <label
                        key={lab.id}
                        htmlFor={`lab-${lab.id}`}
                        className="flex cursor-pointer items-start space-x-2 rounded-md border p-4 transition-all hover:border-primary/50 hover:bg-primary/5"
                      >
                        <RadioGroupItem value={lab.id.toString()} id={`lab-${lab.id}`} className="mt-1" />
                        <div className="flex-1">
                          <div className="text-base font-medium">{lab.name}</div>
                          <p className="text-sm text-muted-foreground">{lab.address}</p>
                          <div className="mt-1">
                            <Ratings rating={lab.rating} variant="yellow" />
                          </div>
                        </div>
                      </label>
                    ))}
                  </RadioGroup>
                ) : (
                  <div className="py-4 text-center text-muted-foreground">
                    No laboratories available
                  </div>
                )}
              </div>
            )}

            {step === 3 && (
              <div>
                <h3 className="mb-4 text-lg font-medium">Select Date</h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="date">Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          id="date"
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !date && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {date ? format(date, "MMMM d, yyyy") : <span>Select a date</span>}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={date}
                          onSelect={(newDate) => handleDateSelect(newDate)}
                          disabled={(date) => 
                            date < new Date(new Date().setHours(0, 0, 0, 0)) || 
                            date > new Date(new Date().setDate(new Date().getDate() + 30))
                          }
                          className="rounded-md border shadow"
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="time">Time Slot</Label>
                    <Select
                      value={time}
                      onValueChange={setTime}
                      disabled={!date || loadingTimeSlots}
                    >
                      <SelectTrigger id="time">
                        <SelectValue placeholder={loadingTimeSlots ? "Loading time slots..." : "Select a time slot"} />
                      </SelectTrigger>
                      <SelectContent>
                        {loadingTimeSlots ? (
                          <div className="p-2 text-sm text-muted-foreground">
                            Loading time slots...
                          </div>
                        ) : timeSlots.length === 0 ? (
                          <div className="p-2 text-sm text-muted-foreground">
                            No time slots available. Try another date.
                          </div>
                        ) : (
                          timeSlots.map((slot) => (
                            <SelectItem 
                              key={slot.id} 
                              value={slot.start_time}
                              disabled={slot.booked}
                              className={slot.booked ? "text-gray-400 cursor-not-allowed" : ""}
                            >
                              {slot.start_time} - {slot.end_time}
                              {slot.booked && " (Unavailable)"}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div>
                <h3 className="mb-4 text-lg font-medium">Review & Pay</h3>
                <div className="rounded-lg border p-4 mb-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Test Type</p>
                      <p className="text-base">{selectedTestTypeObject?.name}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Laboratory</p>
                      <p className="text-base">{laboratories.find(lab => lab.id === selectedLaboratory)?.name}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Date</p>
                      <p className="text-base">{date ? format(date, 'MMMM d, yyyy') : ""}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Time</p>
                      <p className="text-base">{time}</p>
                    </div>
                  </div>
                </div>
                
                <div className="mt-6">
                  {selectedTestType && selectedLaboratory && date && time && selectedTestTypeObject && !paymentCompleted && (
                    <StripePaymentForm
                      testTypeId={selectedTestType}
                      laboratoryId={selectedLaboratory}
                      appointmentDate={format(date, 'yyyy-MM-dd')}
                      appointmentTime={time}
                      price={selectedTestTypeObject.price}
                      testName={selectedTestTypeObject.name}
                      onPaymentSuccess={handlePaymentSuccess}
                      disabled={paymentProcessing}
                    />
                  )}
                  
                  {paymentCompleted && (
                    <div className="p-4 bg-green-50 text-green-700 rounded-md">
                      <p className="font-medium">Payment Successful!</p>
                      <p>Your appointment has been booked and confirmed.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          
          <div className="mt-6 flex items-center justify-between">
            {step > 1 && !paymentProcessing && !paymentCompleted ? (
              <Button type="button" variant="outline" onClick={handleBack}>
                <ChevronLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
            ) : (
              <div></div>
            )}
            
            {step < 4 ? (
              <Button type="button" onClick={handleNext}>
                Next
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button 
                type="button" 
                variant="outline" 
                onClick={handleResetModal}
                disabled={paymentProcessing}
              >
                Cancel
              </Button>
            )}
          </div>
        </div>
    </Modal>
  )
}
