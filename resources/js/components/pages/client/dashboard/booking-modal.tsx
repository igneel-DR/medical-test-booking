import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { format } from "date-fns"
import { CalendarIcon, ChevronRight, Check, ChevronLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import { dashboardApi } from "@/services/api"
import { toast } from "sonner"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Modal } from "@/components/ui/modal"

interface TestType {
  id: number
  name: string
  price: number
  description: string
}

interface Laboratory {
  id: number
  name: string
  address: string
  rating: number
}

interface TimeSlot {
  id: number
  start_time: string
  end_time: string
}

interface BookingModalProps {
  open: boolean
  onClose: () => void
  testTypes: TestType[]
  onBook: (data: {
    testTypeId: number
    laboratoryId: number
    date: string
    time: string
  }) => void
}

export default function BookingModal({ open, onClose, testTypes, onBook }: BookingModalProps) {
  const [step, setStep] = useState(1)
  const [selectedTestType, setSelectedTestType] = useState<number | null>(null)
  const [selectedLaboratory, setSelectedLaboratory] = useState<number | null>(null)
  const [date, setDate] = useState<Date | undefined>(undefined)
  const [time, setTime] = useState<string>("")
  const [availableTimeSlots, setAvailableTimeSlots] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([])
  const [loadingTimeSlots, setLoadingTimeSlots] = useState(false)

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

  const fetchTimeSlots = async (selectedDate: string) => {
    if (!selectedDate || !selectedLaboratory) return
    
    try {
      setLoadingTimeSlots(true)
      const response = await dashboardApi.getAvailableTimeSlots(selectedDate, selectedLaboratory)
      setTimeSlots(response.data)
    } catch (error) {
      console.error("Error fetching time slots:", error)
      toast.error("Failed to fetch available time slots")
    } finally {
      setLoadingTimeSlots(false)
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedTestType || !selectedLaboratory || !date || !time) {
      toast.error("Please fill in all fields")
      return
    }

    try {
      setLoading(true)
      await onBook({
        testTypeId: selectedTestType,
        laboratoryId: selectedLaboratory,
        date: format(date, 'yyyy-MM-dd'),
        time: time
      })
      onClose()
    } catch (error) {
      toast.error("Failed to book appointment")
      console.error("Error booking appointment:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} className="max-w-2xl">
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
                  value={selectedTestType?.toString()}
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
                <RadioGroup
                  value={selectedLaboratory?.toString()}
                  onValueChange={(value) => setSelectedLaboratory(Number(value))}
                  className="space-y-3"
                >
                  <label
                    htmlFor="lab1"
                    className="flex cursor-pointer items-start space-x-2 rounded-md border p-4 transition-all hover:border-primary/50 hover:bg-primary/5"
                  >
                    <RadioGroupItem value="1" id="lab1" className="mt-1" />
                    <div className="flex-1">
                      <div className="text-base font-medium">LifeCare Diagnostics</div>
                      <p className="text-sm text-muted-foreground">123 Medical Center Drive</p>
                      <p className="mt-1 text-sm text-muted-foreground">Rating: 4.8/5</p>
                    </div>
                  </label>
                  <label
                    htmlFor="lab2"
                    className="flex cursor-pointer items-start space-x-2 rounded-md border p-4 transition-all hover:border-primary/50 hover:bg-primary/5"
                  >
                    <RadioGroupItem value="2" id="lab2" className="mt-1" />
                    <div className="flex-1">
                      <div className="text-base font-medium">MedExpress Labs</div>
                      <p className="text-sm text-muted-foreground">456 Health Street</p>
                      <p className="mt-1 text-sm text-muted-foreground">Rating: 4.6/5</p>
                    </div>
                  </label>
                  <label
                    htmlFor="lab3"
                    className="flex cursor-pointer items-start space-x-2 rounded-md border p-4 transition-all hover:border-primary/50 hover:bg-primary/5"
                  >
                    <RadioGroupItem value="3" id="lab3" className="mt-1" />
                    <div className="flex-1">
                      <div className="text-base font-medium">Precision Diagnostics</div>
                      <p className="text-sm text-muted-foreground">789 Test Avenue</p>
                      <p className="mt-1 text-sm text-muted-foreground">Rating: 4.9/5</p>
                    </div>
                  </label>
                </RadioGroup>
              </div>
            )}

            {step === 3 && (
              <div>
                <h3 className="mb-4 text-lg font-medium">Select Date & Time</h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="date">Date</Label>
                    <Input
                      id="date"
                      type="date"
                      value={date ? format(date, 'yyyy-MM-dd') : ''}
                      onChange={(e) => {
                        const selectedDate = new Date(e.target.value)
                        handleDateSelect(selectedDate)
                      }}
                      min={format(new Date(), 'yyyy-MM-dd')}
                      max={format(new Date(new Date().setDate(new Date().getDate() + 30)), 'yyyy-MM-dd')}
                      className="w-full"
                    />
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
                        ) : timeSlots.length > 0 ? (
                          timeSlots.map((slot) => (
                            <SelectItem 
                              key={`${slot.id}-${slot.start_time}`} 
                              value={slot.start_time}
                            >
                              {`${slot.start_time} - ${slot.end_time}`}
                            </SelectItem>
                          ))
                        ) : (
                          <div className="p-2 text-sm text-muted-foreground">
                            No time slots available for this date
                          </div>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div>
                <h3 className="mb-4 text-lg font-medium">Booking Summary</h3>
                <div className="space-y-4">
                  <div className="rounded-md border p-4">
                    <h4 className="font-medium">Test Details</h4>
                    <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                      <div className="text-muted-foreground">Test Type:</div>
                      <div>{testTypes.find((t) => t.id === selectedTestType)?.name}</div>
                      <div className="text-muted-foreground">Price:</div>
                      <div>${Number(testTypes.find((t) => t.id === selectedTestType)?.price).toFixed(2)}</div>
                    </div>
                  </div>

                  <div className="rounded-md border p-4">
                    <h4 className="font-medium">Laboratory</h4>
                    <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                      <div className="text-muted-foreground">Name:</div>
                      <div>LifeCare Diagnostics</div>
                      <div className="text-muted-foreground">Address:</div>
                      <div>123 Medical Center Drive</div>
                    </div>
                  </div>

                  <div className="rounded-md border p-4">
                    <h4 className="font-medium">Appointment</h4>
                    <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                      <div className="text-muted-foreground">Date:</div>
                      <div>{date ? format(date, 'PPP') : ''}</div>
                      <div className="text-muted-foreground">Time:</div>
                      <div>{time}</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Navigation Buttons */}
          <div className="mt-8 flex justify-between">
            {step > 1 && (
              <Button type="button" variant="outline" onClick={handleBack}>
                <ChevronLeft className="ml-2 h-4 w-4" /> Back
              </Button>
            )}
            {step < 4 ? (
              <Button type="button" onClick={handleNext} className="ml-auto">
                Next <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button type="button" onClick={handleSubmit} disabled={loading} className="ml-auto">
                {loading ? "Booking..." : "Confirm Booking"}
              </Button>
            )}
          </div>
    </Modal>
  )
}
