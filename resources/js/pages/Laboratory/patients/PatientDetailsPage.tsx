import { useEffect, useState } from "react"
import { usePage, router } from "@inertiajs/react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar, Clock, Mail, MapPin, Phone, AlertCircle, MessageSquare, Send, Check, Edit, ClipboardList } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import MainLayout from "@/layouts/main-layout"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { toast } from "sonner"
import axios from "axios"

export default function PatientDetailsPage({ patient_data }: { patient_data?: [] }) {
  // Get patientId from props or Inertia page
  const {id}: any = patient_data

  console.log(patient_data);
  

  const [patient, setPatient] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [testHistory, setTestHistory] = useState<any[]>([])
  const [appointmentHistory, setAppointmentHistory] = useState<any[]>([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [historyError, setHistoryError] = useState<string | null>(null)
  
  // Message dialog state
  const [isMessageDialogOpen, setIsMessageDialogOpen] = useState(false)
  const [messageSubject, setMessageSubject] = useState("")
  const [messageContent, setMessageContent] = useState("")
  const [messageMethod, setMessageMethod] = useState("email")
  const [isSendingMessage, setIsSendingMessage] = useState(false)
  const [whatsappStatus, setWhatsappStatus] = useState<'initial' | 'pending' | 'success' | 'error'>('initial')

  // Edit details dialog state
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  
  // Action handlers for the three buttons
  const navigateToChat = () => {
    if (!patient?.id) return;
    router.visit(`/chat/${patient.id}`);
  };
  
  const scheduleTest = () => {
    // Navigate to appointment creation with patient ID pre-filled
    router.visit(`/laboratory/appointments/create`, {
      data: { 
        patient_id: patient?.id 
      },
      preserveState: true
    });
  };
  
  const viewReports = () => {
    // Filter patient results on the results page
    if (testHistory.length > 0) {
      router.visit('/laboratory/results', {
        data: { 
          patient_id: patient?.id 
        },
        preserveState: true
      });
    } else {
      toast.info("No test results available for this patient");
    }
  };
  
  const openEditDialog = () => {
    setIsEditDialogOpen(true);
  };
  
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await axios.patch(`/laboratory/patients/${id}`, {
        // Form data would be collected here
        name: patient.name,
        email: patient.email,
        phone_number: patient.phone_number,
        address: patient.address
      });
      
      toast.success("Patient details updated successfully");
      setIsEditDialogOpen(false);
      
      // Refresh patient data
      const updatedPatient = response.data;
      setPatient({...patient, ...updatedPatient});
      
    } catch (error: any) {
      console.error("Error updating patient:", error);
      toast.error(error.response?.data?.error || "Failed to update patient details");
    }
  };

  const handleSendMessage = async () => {
    if (!messageSubject.trim() || !messageContent.trim()) {
      toast.error("Please provide both subject and message content")
      return
    }

    try {
      setIsSendingMessage(true)
      
      if (messageMethod === 'whatsapp') {
        setWhatsappStatus('pending')
      }
      
      const response = await axios.post(`/laboratory/patients/${id}/message`, {
        subject: messageSubject,
        message: messageContent,
        method: messageMethod
      })

      toast.success("Message sent successfully")
      
      if (messageMethod === 'whatsapp') {
        setWhatsappStatus('success')
        // Auto close after success for non-whatsapp methods
        setTimeout(() => {
          setIsMessageDialogOpen(false)
          resetForm()
        }, 1500)
      } else {
        // Reset form and close dialog immediately for other methods
        setIsMessageDialogOpen(false)
        resetForm()
      }
    } catch (error: any) {
      console.error("Error sending message:", error)
      toast.error(error.response?.data?.error || "Failed to send message")
      
      if (messageMethod === 'whatsapp') {
        setWhatsappStatus('error')
      }
    } finally {
      setIsSendingMessage(false)
    }
  }
  
  const resetForm = () => {
    setMessageSubject("")
    setMessageContent("")
    setMessageMethod("email")
    setWhatsappStatus('initial')
  }
  
  // Close dialog handler with form reset
  const handleCloseDialog = () => {
    setIsMessageDialogOpen(false)
    resetForm()
  }

  useEffect(() => {
    if (!id) return
    const fetchPatient = async () => {
      try {
        setLoading(true)
        setPatient(patient_data)
        setError(null)
      } catch (err) {
        setError("Failed to load patient")
      } finally {
        setLoading(false)
      }
    }
    fetchPatient()
  }, [patient_data])

  useEffect(() => {
    if (!patient_data) return
    const fetchHistory = async () => {
      try {
        setHistoryLoading(true)
        setHistoryError(null)
        const [testsRes, apptsRes] = await Promise.all([
          fetch(`/laboratory/patients/${id}/tests`).then(r => r.json()),
          fetch(`/laboratory/patients/${id}/appointments`).then(r => r.json()),
        ])
        setTestHistory(testsRes)
        setAppointmentHistory(apptsRes)
      } catch (err) {
        setHistoryError("Failed to load patient history")
        setTestHistory([])
        setAppointmentHistory([])
      } finally {
        setHistoryLoading(false)
      }
    }
    fetchHistory()
  }, [id])

  return (
    <MainLayout>
      <div className="max-w-6xl mx-auto py-10 px-4 md:px-8">
        <Button variant="outline" className="mb-6" onClick={() => router.visit('/laboratory/patients')}>
          &larr; Back to Patients
        </Button>
        {loading ? (
          <div className="h-48 flex items-center justify-center text-muted-foreground text-lg">Loading patient...</div>
        ) : error ? (
          <div className="h-48 flex items-center justify-center text-destructive text-lg">{error}</div>
        ) : patient ? (
          <div className="flex flex-col md:flex-row h-full">
            {/* Sidebar */}
            <div className="md:w-1/3 bg-gradient-to-b from-blue-50 to-white dark:from-blue-950/30 dark:to-background p-8 flex flex-col items-center md:items-start border-r border-muted sticky top-0 z-10 min-h-[400px]">
              <div className="flex flex-col items-center w-full">
                <Avatar className="h-24 w-24 mb-4 shadow-lg border-4 border-white dark:border-blue-900">
                  <AvatarImage
                    src={`/placeholder.svg?height=96&width=96&text=${patient.name.charAt(0)}`}
                    alt={patient.name}
                  />
                  <AvatarFallback className="text-3xl">{patient.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col items-center w-full">
                  <h2 className="text-2xl font-bold flex items-center gap-2">{patient.name}
                    <Badge variant={patient.status === "active" ? "success" : "outline"} className="ml-2">
                      {patient.status === "active" ? "Active" : "Inactive"}
                    </Badge>
                  </h2>
                  <span className="text-muted-foreground text-sm mt-1">Patient ID: {patient.id}</span>
                </div>
              </div>
              <div className="mt-8 w-full">
                <Card className="bg-transparent border-0 shadow-none">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">Personal Info</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-base">
                    <div className="flex items-center gap-2"><span className="font-medium">Age:</span> {patient.age} years</div>
                    <div className="flex items-center gap-2"><span className="font-medium">Gender:</span> {patient.gender}</div>
                    <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-muted-foreground mr-1" />{patient.phone_number}</div>
                    <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-muted-foreground mr-1" />{patient.email}</div>
                    <div className="flex items-start gap-2"><MapPin className="h-4 w-4 text-muted-foreground mr-1 mt-0.5" />{patient.address}</div>
                  </CardContent>
                </Card>
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Last Visit</p>
                    <p className="font-medium">{patient.lastVisit ? new Date(patient.lastVisit).toLocaleDateString() : '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Total Tests</p>
                    <p className="font-medium">{patient.testCount}</p>
                  </div>
                </div>
                {patient.upcomingAppointment && (
                  <div className="mt-4">
                    <p className="text-xs text-muted-foreground">Upcoming Appointment</p>
                    <p className="flex items-center text-primary font-medium">
                      <Calendar className="mr-2 h-4 w-4" />
                      {new Date(patient.upcomingAppointment).toLocaleDateString()}
                    </p>
                  </div>
                )}
                <div className="mt-8">
                  <Card className="bg-transparent border-0 shadow-none">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg">Quick Actions</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 gap-3">
                        <Button className="w-full" onClick={scheduleTest}>
                          <Calendar className="mr-2 h-4 w-4" />
                          Schedule Test
                        </Button>
                        <Button variant="outline" className="w-full" onClick={viewReports}>
                          <ClipboardList className="mr-2 h-4 w-4" />
                          View Reports
                        </Button>
                        <Button variant="outline" className="w-full" onClick={navigateToChat}>
                          <MessageSquare className="mr-2 h-4 w-4" />
                          Chat with Patient
                        </Button>
                        <Button variant="outline" className="w-full" onClick={openEditDialog}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
                <div className="mt-8">
                  <Card className="bg-transparent border-0 shadow-none">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg">Notes</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground italic">No notes available for this patient.</p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
            {/* Main Content */}
            <div className="md:w-2/3 p-8 overflow-y-auto">
              <Tabs defaultValue="tests" className="w-full">
                <TabsList className="flex w-full mb-4">
                  <TabsTrigger value="tests" className="flex-1">Test History</TabsTrigger>
                  <TabsTrigger value="appointments" className="flex-1">Appointment History</TabsTrigger>
                </TabsList>
                <TabsContent value="tests" className="mt-0">
                  <Card className="shadow-none border">
                    <CardContent className="pt-6">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Test ID</TableHead>
                            <TableHead>Test Name</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Doctor</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Notes</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {historyLoading ? (
                            <TableRow><TableCell colSpan={6} className="text-center">Loading...</TableCell></TableRow>
                          ) : historyError ? (
                            <TableRow><TableCell colSpan={6} className="text-center text-destructive">{historyError}</TableCell></TableRow>
                          ) : testHistory.length === 0 ? (
                            <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground">No test history</TableCell></TableRow>
                          ) : testHistory.map((test: any) => (
                            <TableRow key={test.id}>
                              <TableCell>{test.id}</TableCell>
                              <TableCell>{test.testName}</TableCell>
                              <TableCell>{test.date ? new Date(test.date).toLocaleDateString() : '-'}</TableCell>
                              <TableCell>{test.doctor}</TableCell>
                              <TableCell>
                                <Badge variant={test.status === "completed" ? "success" : "outline"}>
                                  {test.status === "completed" ? "Completed" : "Pending"}
                                </Badge>
                              </TableCell>
                              <TableCell>{test.notes}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="appointments" className="mt-0">
                  <Card className="shadow-none border">
                    <CardContent className="pt-6">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Appointment ID</TableHead>
                            <TableHead>Date & Time</TableHead>
                            <TableHead>Test</TableHead>
                            <TableHead>Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {historyLoading ? (
                            <TableRow><TableCell colSpan={4} className="text-center">Loading...</TableCell></TableRow>
                          ) : historyError ? (
                            <TableRow><TableCell colSpan={4} className="text-center text-destructive">{historyError}</TableCell></TableRow>
                          ) : appointmentHistory.length === 0 ? (
                            <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">No appointment history</TableCell></TableRow>
                          ) : appointmentHistory.map((appointment: any) => (
                            <TableRow key={appointment.id}>
                              <TableCell>{appointment.id}</TableCell>
                              <TableCell>
                                <div className="space-y-1">
                                  <p>{appointment.date ? new Date(appointment.date).toLocaleDateString() : '-'}</p>
                                  <p className="text-xs text-muted-foreground flex items-center">
                                    <Clock className="mr-1 h-3 w-3" />
                                    {appointment.time}
                                  </p>
                                </div>
                              </TableCell>
                              <TableCell>{appointment.testName}</TableCell>
                              <TableCell>
                                <Badge
                                  variant={
                                    appointment.status === "completed"
                                      ? "success"
                                      : appointment.status === "scheduled"
                                        ? "outline"
                                        : "default"
                                  }
                                >
                                  {appointment.status === "completed"
                                    ? "Completed"
                                    : appointment.status === "scheduled"
                                      ? "Scheduled"
                                      : "Cancelled"}
                                </Badge>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        ) : null}
      </div>

      {/* Message Dialog */}
      <Dialog open={isMessageDialogOpen} onOpenChange={handleCloseDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Send Message to Patient</DialogTitle>
            <DialogDescription>
              Send a message to {patient?.name} via email, WhatsApp, or the platform.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input 
                id="subject" 
                placeholder="Message subject" 
                value={messageSubject}
                onChange={(e) => setMessageSubject(e.target.value)} 
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              <Textarea 
                id="message" 
                placeholder="Type your message here..." 
                rows={5}
                value={messageContent}
                onChange={(e) => setMessageContent(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label>Delivery Method</Label>
              <RadioGroup 
                value={messageMethod} 
                onValueChange={(value) => {
                  setMessageMethod(value)
                  setWhatsappStatus('initial')
                }} 
                className="flex flex-col space-y-1"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="email" id="email" />
                  <Label htmlFor="email" className="flex items-center">
                    <Mail className="h-4 w-4 mr-2" />
                    Email {!patient?.email && <span className="text-destructive ml-2 text-xs">(unavailable)</span>}
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="whatsapp" id="whatsapp" />
                  <Label htmlFor="whatsapp" className="flex items-center">
                    <Phone className="h-4 w-4 mr-2" />
                    WhatsApp {!patient?.phone_number && <span className="text-destructive ml-2 text-xs">(unavailable)</span>}
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="platform" id="platform" />
                  <Label htmlFor="platform" className="flex items-center">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Platform Message
                  </Label>
                </div>
              </RadioGroup>
            </div>
            
            {messageMethod === 'whatsapp' && (
              <div className={`p-3 rounded-md text-sm ${
                whatsappStatus === 'error' 
                  ? 'bg-destructive/10 text-destructive' 
                  : 'bg-muted'
              }`}>
                {whatsappStatus === 'initial' && (
                  <div className="flex items-start">
                    <AlertCircle className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0" />
                    <span>
                      For WhatsApp messaging to work, the patient must have previously opted in to 
                      receive messages from your WhatsApp business account.
                    </span>
                  </div>
                )}
                
                {whatsappStatus === 'pending' && (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary mr-2"></div>
                    <span>Sending message via WhatsApp...</span>
                  </div>
                )}
                
                {whatsappStatus === 'success' && (
                  <div className="flex items-center text-green-600">
                    <Check className="h-4 w-4 mr-2" />
                    <span>WhatsApp message sent successfully!</span>
                  </div>
                )}
                
                {whatsappStatus === 'error' && (
                  <div className="flex items-start">
                    <AlertCircle className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0" />
                    <span>
                      There was an error sending your WhatsApp message. This could be because the 
                      patient hasn't opted in or there's an issue with the WhatsApp integration.
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseDialog}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              onClick={handleSendMessage} 
              disabled={isSendingMessage}
              className="gap-2"
            >
              {isSendingMessage ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>Send Message</span>
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Patient Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Patient Details</DialogTitle>
            <DialogDescription>
              Update information for {patient?.name}
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleEditSubmit} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input 
                id="name" 
                defaultValue={patient?.name}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input 
                id="email" 
                type="email"
                defaultValue={patient?.email}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input 
                id="phone" 
                defaultValue={patient?.phone_number}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Textarea 
                id="address" 
                defaultValue={patient?.address}
                rows={3}
              />
            </div>
            
            <DialogFooter className="mt-6">
              <Button variant="outline" type="button" onClick={() => setIsEditDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </MainLayout>
  )
} 