import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { CalendarIcon, ClockIcon, UserIcon, PhoneIcon, MailIcon, FileTextIcon, UploadIcon, PenSquare, Save } from "lucide-react"
import type { Appointment } from "./recent-appointments"
import { toast } from "react-hot-toast"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { router } from "@inertiajs/react"

interface AppointmentDetailsModalProps {
  appointment: Appointment
  isOpen: boolean
  onClose: () => void
  onUpdate?: (id: number, status: "confirmed" | "cancelled" | "completed") => void
}

export function AppointmentDetailsModal({ 
  appointment, 
  isOpen, 
  onClose,
  onUpdate
}: AppointmentDetailsModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [testStarted, setTestStarted] = useState(false);
  const [activeTab, setActiveTab] = useState("upload");
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [isRescheduling, setIsRescheduling] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTime, setRescheduleTime] = useState("");
  const [manualResultParams, setManualResultParams] = useState<{
    name: string;
    value: string;
    unit: string;
    reference_range: string;
    status: "normal" | "abnormal" | "critical";
  }[]>([
    { name: "", value: "", unit: "", reference_range: "", status: "normal" }
  ]);
  const [resultData, setResultData] = useState({
    doctor_name: "",
    status: "normal",
    summary: "",
    recommendations: "",
    notes: ""
  });

  const handleConfirmAppointment = async () => {
    try {
      setIsLoading(true);
      await router.put(`/laboratory/appointments/${appointment.id}/confirm`);
      toast.success('Appointment confirmed successfully');
      
      if (onUpdate) {
        onUpdate(appointment.id, 'confirmed');
      }
      
      onClose();
    } catch (error: any) {
      console.error('Error confirming appointment:', error);
      toast.error(error.response?.data?.message || 'Failed to confirm appointment');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRejectAppointment = async () => {
    try {
      setIsLoading(true);
      await router.put(`/laboratory/appointments/${appointment.id}/reject`);
      toast.success('Appointment rejected successfully');
      
      if (onUpdate) {
        onUpdate(appointment.id, 'cancelled');
      }
      
      onClose();
    } catch (error: any) {
      console.error('Error rejecting appointment:', error);
      toast.error(error.response?.data?.message || 'Failed to reject appointment');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartTest = () => {
    setTestStarted(true);
  };

  const handleCsvFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setCsvFile(e.target.files[0]);
    }
  };

  const handleAddParameter = () => {
    setManualResultParams([
      ...manualResultParams,
      { name: "", value: "", unit: "", reference_range: "", status: "normal" }
    ]);
  };

  const handleRemoveParameter = (index: number) => {
    const updatedParams = [...manualResultParams];
    updatedParams.splice(index, 1);
    setManualResultParams(updatedParams);
  };

  const handleParameterChange = (index: number, field: string, value: string) => {
    const updatedParams = [...manualResultParams];
    updatedParams[index] = {
      ...updatedParams[index],
      [field]: value
    };
    setManualResultParams(updatedParams);
  };

  const handleResultDataChange = (field: string, value: string) => {
    setResultData({
      ...resultData,
      [field]: value
    });
  };

  const handleSubmitResults = async () => {
    try {
      setIsLoading(true);
      
      // Create form data
      const formData = new FormData();
      formData.append('appointment_id', appointment.id.toString());
      formData.append('user_id', appointment.patientId.toString());
      formData.append('test_name', appointment.testName);
      formData.append('doctor_name', resultData.doctor_name);
      formData.append('status', resultData.status);
      formData.append('summary', resultData.summary);
      formData.append('recommendations', resultData.recommendations);
      formData.append('notes', resultData.notes);
      
      if (activeTab === 'upload' && csvFile) {
        formData.append('result_file', csvFile);
      } else {
        // Add manual parameters as JSON
        formData.append('parameters', JSON.stringify(manualResultParams));
      }
      
      // Use axios for FormData submission instead of Inertia
      // Inertia doesn't handle FormData the same way as axios
      router.post('/laboratory/results', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      toast.success('Test results saved successfully');
      
      if (onUpdate) {
        onUpdate(appointment.id, 'completed');
      }
      
      onClose();
    } catch (error: any) {
      console.error('Error submitting test results:', error);
      toast.error(error.response?.data?.message || 'Failed to save test results');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRescheduleAppointment = async () => {
    try {
      if (!isRescheduling) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        setRescheduleDate(tomorrow.toISOString().split('T')[0]);
        setRescheduleTime("10:00");
        setIsRescheduling(true);
        return;
      }
      
      if (!rescheduleDate || !rescheduleTime) {
        toast.error('Please select both date and time');
        return;
      }
      
      const selectedDate = new Date(rescheduleDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (selectedDate <= today) {
        toast.error('Please select a future date');
        return;
      }
      
      setIsLoading(true);
      router.put(`/laboratory/appointments/${appointment.id}/reschedule`, {
        appointment_date: rescheduleDate,
        appointment_time: rescheduleTime,
      });
      
      toast.success('Appointment rescheduled successfully');
      
      if (onUpdate) {
        onUpdate(appointment.id, 'confirmed');
      }
      
      setIsRescheduling(false);
      onClose();
    } catch (error: any) {
      console.error('Error rescheduling appointment:', error);
      toast.error(error.response?.data?.message || 'Failed to reschedule appointment');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelReschedule = () => {
    setIsRescheduling(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className={`${testStarted ? "sm:max-w-2xl" : "sm:max-w-md"} max-h-[90vh] overflow-y-auto`}>
        <DialogHeader>
          <DialogTitle>
            {testStarted 
              ? "Record Test Results" 
              : isRescheduling 
                ? "Reschedule Appointment" 
                : "Appointment Details"
            }
          </DialogTitle>
          <DialogDescription>
            {testStarted 
              ? "Enter test results or upload a CSV file with the results" 
              : isRescheduling
                ? "Select a new date and time for this appointment"
                : "Complete information about this appointment"
            }
          </DialogDescription>
        </DialogHeader>

        {isRescheduling ? (
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="reschedule-date">New Date</Label>
              <Input
                id="reschedule-date"
                type="date"
                value={rescheduleDate}
                onChange={(e) => setRescheduleDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]} // Min date is today
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="reschedule-time">New Time (24-hour format)</Label>
              <Input
                id="reschedule-time"
                type="time"
                value={rescheduleTime}
                onChange={(e) => setRescheduleTime(e.target.value)}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Enter time in 24-hour format (e.g., 14:30 for 2:30 PM)
              </p>
            </div>
          </div>
        ) : !testStarted ? (
          <div className="space-y-4 py-2">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-lg">{appointment.patientName}</h3>
              <Badge
                variant={
                  appointment.status === "confirmed"
                    ? "success"
                    : appointment.status === "pending"
                      ? "warning"
                      : "destructive"
                }
              >
                {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Patient ID</p>
                <p>{appointment.patientId}</p>
              </div>

              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Test</p>
                <p>{appointment.testName}</p>
              </div>

              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Date</p>
                <div className="flex items-center">
                  <CalendarIcon className="mr-1 h-3 w-3 text-muted-foreground" />
                  {new Date(appointment.date).toLocaleDateString()}
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Time</p>
                <div className="flex items-center">
                  <ClockIcon className="mr-1 h-3 w-3 text-muted-foreground" />
                  {appointment.time}
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <h4 className="font-medium mb-2">Patient Information</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Age</p>
                  <div className="flex items-center">
                    <UserIcon className="mr-1 h-3 w-3 text-muted-foreground" />
                    {appointment.patientAge || "N/A"} years
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Gender</p>
                  <p>{appointment.patientGender || "N/A"}</p>
                </div>

                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Phone</p>
                  <div className="flex items-center">
                    <PhoneIcon className="mr-1 h-3 w-3 text-muted-foreground" />
                    {appointment.patientPhone || "N/A"}
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Email</p>
                  <div className="flex items-center">
                    <MailIcon className="mr-1 h-3 w-3 text-muted-foreground" />
                    {appointment.patientEmail || "N/A"}
                  </div>
                </div>
              </div>
            </div>

            {appointment.notes && (
              <div className="border-t pt-4">
                <h4 className="font-medium mb-2">Notes</h4>
                <div className="rounded-md bg-muted p-3 text-sm">
                  <div className="flex gap-2">
                    <FileTextIcon className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                    <p>{appointment.notes}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="upload">Upload Results</TabsTrigger>
              <TabsTrigger value="manual">Manual Entry</TabsTrigger>
            </TabsList>
            
            <TabsContent value="upload" className="space-y-4 py-4">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="csv-file">Upload CSV File with Results</Label>
                  <Input 
                    id="csv-file" 
                    type="file" 
                    onChange={handleCsvFileChange} 
                    accept=".csv"
                    className="mt-1"
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    Upload a CSV file with the test results. The file should have columns for parameter name, value, unit, reference range, and status.
                  </p>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="manual" className="space-y-4 py-4">
              <div className="space-y-4">
                {manualResultParams.map((param, index) => (
                  <div key={index} className="grid grid-cols-12 gap-2 items-start pb-4 border-b">
                    <div className="col-span-3">
                      <Label htmlFor={`param-name-${index}`}>Parameter</Label>
                      <Input 
                        id={`param-name-${index}`}
                        value={param.name}
                        onChange={(e) => handleParameterChange(index, "name", e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <div className="col-span-2">
                      <Label htmlFor={`param-value-${index}`}>Value</Label>
                      <Input 
                        id={`param-value-${index}`}
                        value={param.value}
                        onChange={(e) => handleParameterChange(index, "value", e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <div className="col-span-2">
                      <Label htmlFor={`param-unit-${index}`}>Unit</Label>
                      <Input 
                        id={`param-unit-${index}`}
                        value={param.unit}
                        onChange={(e) => handleParameterChange(index, "unit", e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <div className="col-span-2">
                      <Label htmlFor={`param-range-${index}`}>Ref. Range</Label>
                      <Input 
                        id={`param-range-${index}`}
                        value={param.reference_range}
                        onChange={(e) => handleParameterChange(index, "reference_range", e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <div className="col-span-2">
                      <Label htmlFor={`param-status-${index}`}>Status</Label>
                      <Select 
                        value={param.status}
                        onValueChange={(value) => handleParameterChange(index, "status", value)}
                      >
                        <SelectTrigger id={`param-status-${index}`} className="mt-1">
                          <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="normal">Normal</SelectItem>
                          <SelectItem value="abnormal">Abnormal</SelectItem>
                          <SelectItem value="critical">Critical</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-1 flex items-end justify-center">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="mt-6" 
                        onClick={() => handleRemoveParameter(index)}
                        disabled={manualResultParams.length <= 1}
                      >
                        &times;
                      </Button>
                    </div>
                  </div>
                ))}
                
                <Button variant="outline" onClick={handleAddParameter} className="w-full">
                  + Add Parameter
                </Button>
              </div>
            </TabsContent>
            
            <div className="space-y-4 border-t pt-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="doctor-name">Doctor Name</Label>
                  <Input 
                    id="doctor-name"
                    value={resultData.doctor_name}
                    onChange={(e) => handleResultDataChange("doctor_name", e.target.value)}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="status">Overall Status</Label>
                  <Select 
                    value={resultData.status}
                    onValueChange={(value) => handleResultDataChange("status", value)}
                  >
                    <SelectTrigger id="status">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="abnormal">Abnormal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="summary">Summary</Label>
                <Textarea 
                  id="summary"
                  value={resultData.summary}
                  onChange={(e) => handleResultDataChange("summary", e.target.value)}
                  rows={2}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="recommendations">Recommendations</Label>
                <Textarea 
                  id="recommendations"
                  value={resultData.recommendations}
                  onChange={(e) => handleResultDataChange("recommendations", e.target.value)}
                  rows={2}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea 
                  id="notes"
                  value={resultData.notes}
                  onChange={(e) => handleResultDataChange("notes", e.target.value)}
                  rows={2}
                />
              </div>
            </div>
          </Tabs>
        )}

        <DialogFooter className="flex flex-col sm:flex-row gap-2">
          {isRescheduling ? (
            <>
              <Button 
                variant="outline" 
                className="sm:w-auto w-full"
                onClick={handleCancelReschedule}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button 
                className="sm:w-auto w-full"
                onClick={handleRescheduleAppointment}
                disabled={isLoading || !rescheduleDate || !rescheduleTime}
              >
                Confirm Reschedule
              </Button>
            </>
          ) : !testStarted ? (
            <>
              {appointment.status === "pending" && (
                <>
                  <Button 
                    variant="outline" 
                    className="sm:w-auto w-full text-destructive"
                    onClick={handleRejectAppointment}
                    disabled={isLoading}
                  >
                    Reject Appointment
                  </Button>
                  <Button 
                    className="sm:w-auto w-full"
                    onClick={handleConfirmAppointment}
                    disabled={isLoading}
                  >
                    Confirm Appointment
                  </Button>
                </>
              )}

              {appointment.status === "confirmed" && (
                <>
                  <Button 
                    variant="outline" 
                    className="sm:w-auto w-full"
                    onClick={handleRescheduleAppointment}
                    disabled={isLoading}
                  >
                    Reschedule
                  </Button>
                  <Button 
                    className="sm:w-auto w-full" 
                    onClick={handleStartTest}
                    disabled={isLoading}
                  >
                    Start Test
                  </Button>
                </>
              )}

              {appointment.status === "cancelled" && <Button className="sm:w-auto w-full">Restore Appointment</Button>}
            </>
          ) : (
            <>
              <Button 
                variant="outline" 
                className="sm:w-auto w-full"
                onClick={() => setTestStarted(false)}
              >
                Back to Details
              </Button>
              <Button 
                className="sm:w-auto w-full"
                onClick={handleSubmitResults}
                disabled={isLoading || (activeTab === 'upload' && !csvFile) || (activeTab === 'manual' && (!manualResultParams[0].name || !resultData.doctor_name))}
              >
                <Save className="mr-2 h-4 w-4" />
                Save Results
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

