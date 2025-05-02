import { Modal } from "@/components/ui/modal"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { format } from "date-fns"
import { useState, useEffect } from "react"
import { dashboardApi } from "@/services/api"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import axios from "axios"

interface RescheduleAppointmentModalProps {
  open: boolean
  onClose: () => void
  onConfirm: (date: string, time: string) => void
  loading?: boolean
  currentDate?: string
  currentTime?: string
  laboratoryId?: number
}

interface TimeSlot {
  id: number
  start_time: string
  end_time: string
}

export default function RescheduleAppointmentModal({
  open,
  onClose,
  onConfirm,
  loading = false,
  currentDate,
  currentTime,
  laboratoryId
}: RescheduleAppointmentModalProps) {
  const [date, setDate] = useState<string>(() => {
    if (!currentDate) {
      //console.log('No current date provided, using today')
      return format(new Date(), 'yyyy-MM-dd')
    }
    
    try {
      const parsedDate = new Date(currentDate)
      if (isNaN(parsedDate.getTime())) {
        console.error('Invalid current date:', currentDate)
        return format(new Date(), 'yyyy-MM-dd')
      }
      return format(parsedDate, 'yyyy-MM-dd')
    } catch (error) {
      console.error('Error parsing current date:', error)
      return format(new Date(), 'yyyy-MM-dd')
    }
  })
  const [time, setTime] = useState<string>(currentTime || '')
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([])
  const [loadingTimeSlots, setLoadingTimeSlots] = useState(false)

  // Fetch time slots when modal opens with current date
  useEffect(() => {
    if (open && date && laboratoryId) {
      fetchTimeSlots(date)
    }
  }, [open, date, laboratoryId])

  const fetchTimeSlots = async (selectedDate: string) => {
    try {
      setLoadingTimeSlots(true)
      const response = await axios.get(`/api/time-slots?date=${selectedDate}`)
      setTimeSlots(response.data)
    } catch (error) {
      console.error('Error fetching time slots:', error)
      toast.error('Failed to fetch available time slots')
    } finally {
      setLoadingTimeSlots(false)
    }
  }

  const handleDateChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value
    if (!newDate) {
      toast.error("Please select a date")
      return
    }
    
    try {
      const parsedDate = new Date(newDate)
      if (isNaN(parsedDate.getTime())) {
        toast.error("Invalid date selected")
        return
      }
      
      // Ensure the date is not in the past
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      if (parsedDate < today) {
        toast.error("Please select a future date")
        return
      }
      
      setDate(newDate)
      setTime('') // Reset time when date changes
      await fetchTimeSlots(newDate)
    } catch (error) {
      console.error('Error handling date change:', error)
      toast.error("Error processing date")
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!date || !time) {
      toast.error("Please select both date and time")
      return
    }
    
    try {
      const parsedDate = new Date(date)
      if (isNaN(parsedDate.getTime())) {
        toast.error("Invalid date selected")
        return
      }
      
      // Ensure the date is not in the past
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      if (parsedDate < today) {
        toast.error("Please select a future date")
        return
      }
      
      onConfirm(date, time)
    } catch (error) {
      console.error('Error submitting appointment:', error)
      toast.error("Error processing appointment")
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Reschedule Appointment</DialogTitle>
          <DialogDescription>
            Select a new date and time for your appointment
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={handleDateChange}
                min={format(new Date(), 'yyyy-MM-dd')}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="time">Time</Label>
              {loadingTimeSlots ? (
                <div className="flex items-center justify-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-primary"></div>
                </div>
              ) : timeSlots.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {timeSlots.map((slot) => (
                    <Button
                      key={slot.id}
                      type="button"
                      variant={time === slot.start_time ? "default" : "outline"}
                      onClick={() => setTime(slot.start_time)}
                      className="w-full"
                    >
                      {slot.start_time} - {slot.end_time}
                    </Button>
                  ))}
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-4">
                  No available time slots for this date
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={!date || !time || loading}>
              {loading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                  Rescheduling...
                </div>
              ) : (
                'Reschedule'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
} 