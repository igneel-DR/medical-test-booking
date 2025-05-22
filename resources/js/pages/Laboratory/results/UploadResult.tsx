"use client"

import { useState, useEffect } from "react"
import MainLayout from "@/layouts/main-layout"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { 
  FileTextIcon, 
  PlusIcon, 
  TrashIcon, 
  AlertCircleIcon,
  UploadIcon,
  FileIcon,
  FilePlusIcon,
  ClipboardListIcon
} from "lucide-react"
import { toast } from "react-hot-toast"
import axios from "axios"
import { router } from "@inertiajs/react"

interface Appointment {
  id: number
  user: {
    id: number
    name: string
  }
  test_type: {
    id: number
    name: string
  }
  appointment_date: string
  appointment_time: string
  status: string
}

interface Patient {
  id: number
  name: string
  email: string
}

interface TestType {
  id: number
  name: string
  price: number
  description: string
}

interface UploadResultProps {
  appointments: Appointment[]
  patients: Patient[]
  testTypes: TestType[]
}

export default function UploadResult({ appointments, patients, testTypes }: UploadResultProps) {
  // Validate props
  if (!appointments || !patients || !testTypes) {
    throw new Error("Missing required props: appointments, patients, and testTypes must be provided");
  }

  const [activeTab, setActiveTab] = useState("appointment")
  const [selectedAppointment, setSelectedAppointment] = useState<number | null>(null)
  const [selectedPatient, setSelectedPatient] = useState<number | null>(null)
  const [selectedTestType, setSelectedTestType] = useState<number | null>(null)
  const [doctorName, setDoctorName] = useState("")
  const [testName, setTestName] = useState("")
  const [resultStatus, setResultStatus] = useState("normal")
  const [summary, setSummary] = useState("")
  const [recommendations, setRecommendations] = useState("")
  const [notes, setNotes] = useState("")
  const [uploadMethod, setUploadMethod] = useState<"manual" | "csv">("manual")
  const [parameters, setParameters] = useState<Array<{
    name: string
    value: string
    unit: string
    reference_range: string
    status: string
  }>>([{ name: "", value: "", unit: "", reference_range: "", status: "normal" }])
  
  const [csvFile, setCsvFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  
  // When appointment is selected, auto-fill patient and test type
  useEffect(() => {
    if (!selectedAppointment) return;
    
    const appointment = appointments.find(a => a?.id === selectedAppointment);
    if (!appointment) return;
    
    if (appointment.user && appointment.test_type) {
      setSelectedPatient(appointment.user.id)
      setSelectedTestType(appointment.test_type.id)
      setTestName(appointment.test_type.name)
    }
  }, [selectedAppointment, appointments])
  
  // When test type is selected in manual mode, update test name
  useEffect(() => {
    if (!selectedTestType || activeTab !== "manual") return;
    
    const testType = testTypes.find(t => t?.id === selectedTestType);
    if (testType) {
      setTestName(testType.name)
    }
  }, [selectedTestType, testTypes, activeTab])
  
  const handleAddParameter = () => {
    setParameters([
      ...parameters,
      { name: "", value: "", unit: "", reference_range: "", status: "normal" }
    ])
  }
  
  const handleRemoveParameter = (index: number) => {
    setParameters(parameters.filter((_, i) => i !== index))
  }
  
  const handleParameterChange = (index: number, field: string, value: string) => {
    const updatedParameters = [...parameters]
    updatedParameters[index] = {
      ...updatedParameters[index],
      [field]: value
    }
    setParameters(updatedParameters)
  }
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setCsvFile(e.target.files[0])
    }
  }
  
  const validateForm = () => {
    if (activeTab === "appointment" && !selectedAppointment) {
      toast.error("Please select an appointment")
      return false
    }
    
    if (activeTab === "manual" && !selectedPatient) {
      toast.error("Please select a patient")
      return false
    }
    
    if (activeTab === "manual" && !selectedTestType) {
      toast.error("Please select a test type")
      return false
    }
    
    if (!doctorName) {
      toast.error("Please enter the doctor's name")
      return false
    }
    
    if (!testName) {
      toast.error("Please enter the test name")
      return false
    }
    
    if (uploadMethod === "manual") {
      // Validate that all parameters have at least a name and value
      const invalidParameters = parameters.some(p => !p.name || !p.value)
      if (invalidParameters) {
        toast.error("All parameters must have at least a name and value")
        return false
      }
    } else if (uploadMethod === "csv" && !csvFile) {
      toast.error("Please select a CSV file to upload")
      return false
    }
    
    return true
  }
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }
    
    setUploading(true)
    
    try {
      const formData = new FormData()
      formData.append("appointment_id", selectedAppointment?.toString() || "")
      formData.append("user_id", selectedPatient?.toString() || "")
      formData.append("test_name", testName)
      formData.append("doctor_name", doctorName)
      formData.append("status", resultStatus)
      formData.append("summary", summary)
      formData.append("recommendations", recommendations)
      formData.append("notes", notes)
      
      if (uploadMethod === "manual") {
        formData.append("parameters", JSON.stringify(parameters))
      } else if (uploadMethod === "csv" && csvFile) {
        formData.append("result_file", csvFile)
      }
      
      await axios.post("/laboratory/results", formData, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      })
      
      toast.success("Test result uploaded successfully")
      router.visit("/laboratory/results")
    } catch (error: any) {
      console.error("Error uploading result:", error)
      toast.error(error.response?.data?.message || "Failed to upload test result")
    } finally {
      setUploading(false)
    }
  }

  console.log(appointments)
  
  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Upload Test Result</h1>
          <p className="text-muted-foreground">Upload new test results for patients</p>
        </div>
        
        <form onSubmit={handleSubmit}>
          <Card className="border-none shadow-md">
            <CardHeader className="pb-4">
              <CardTitle>Select Source</CardTitle>
              <CardDescription>
                Choose from a scheduled appointment or manually enter patient and test type
              </CardDescription>
              
              <Tabs 
                defaultValue="appointment" 
                className="mt-4"
                value={activeTab}
                onValueChange={setActiveTab}
              >
                <TabsList className="grid grid-cols-2 w-full max-w-md">
                  <TabsTrigger value="appointment">From Appointment</TabsTrigger>
                  <TabsTrigger value="manual">Manual Entry</TabsTrigger>
                </TabsList>
                
                <TabsContent value="appointment" className="pt-4">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="appointment">Select Appointment</Label>
                      <Select 
                        onValueChange={(value) => setSelectedAppointment(parseInt(value))}
                        value={selectedAppointment?.toString()}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select an appointment" />
                        </SelectTrigger>
                        <SelectContent>
                          {appointments.length === 0 ? (
                            <div className="py-2 px-4 text-sm text-muted-foreground">
                              No pending appointments found
                            </div>
                          ) : (
                            appointments.map((appointment) => (
                              <SelectItem 
                                key={appointment.id} 
                                value={appointment.id.toString()}
                              >
                                {appointment.user?.name || 'Unknown'} - {appointment.test_type?.name || 'Unknown Test'} - {appointment.appointment_date}
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="manual" className="pt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="patient">Patient</Label>
                      <Select 
                        onValueChange={(value) => setSelectedPatient(parseInt(value))}
                        value={selectedPatient?.toString()}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select a patient" />
                        </SelectTrigger>
                        <SelectContent>
                          {patients.map((patient) => (
                            <SelectItem 
                              key={patient.id} 
                              value={patient.id.toString()}
                            >
                              {patient.name} ({patient.email})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="test_type">Test Type</Label>
                      <Select 
                        onValueChange={(value) => setSelectedTestType(parseInt(value))}
                        value={selectedTestType?.toString()}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select a test type" />
                        </SelectTrigger>
                        <SelectContent>
                          {testTypes.map((testType) => (
                            <SelectItem 
                              key={testType.id} 
                              value={testType.id.toString()}
                            >
                              {testType.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </CardHeader>
            
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="doctor_name">Doctor's Name</Label>
                  <Input
                    id="doctor_name"
                    value={doctorName}
                    onChange={(e) => setDoctorName(e.target.value)}
                    placeholder="Enter doctor's name"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="test_name">Test Name</Label>
                  <Input
                    id="test_name"
                    value={testName}
                    onChange={(e) => setTestName(e.target.value)}
                    placeholder="Enter test name"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="status">Test Result Status</Label>
                  <Select 
                    onValueChange={setResultStatus}
                    defaultValue="normal"
                    value={resultStatus}
                  >
                    <SelectTrigger id="status">
                      <SelectValue placeholder="Result status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="abnormal">Abnormal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="summary">Summary (Optional)</Label>
                <Textarea
                  id="summary"
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Enter a brief summary of the test results"
                  rows={2}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="recommendations">Recommendations (Optional)</Label>
                <Textarea
                  id="recommendations"
                  value={recommendations}
                  onChange={(e) => setRecommendations(e.target.value)}
                  placeholder="Enter recommendations based on the test results"
                  rows={2}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Enter any additional notes"
                  rows={2}
                />
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <h3 className="text-lg font-medium">Test Parameters</h3>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setUploadMethod("manual")}
                      className={uploadMethod === "manual" ? "border-primary" : ""}
                    >
                      <ClipboardListIcon className="h-4 w-4 mr-2" />
                      Manual Entry
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setUploadMethod("csv")}
                      className={uploadMethod === "csv" ? "border-primary" : ""}
                    >
                      <FileIcon className="h-4 w-4 mr-2" />
                      CSV Upload
                    </Button>
                  </div>
                </div>
                
                {uploadMethod === "manual" ? (
                  <div className="space-y-4">
                    {parameters.map((parameter, index) => (
                      <div key={index} className="grid grid-cols-12 gap-2 items-center border p-3 rounded-md">
                        <div className="col-span-3">
                          <Label htmlFor={`parameter-name-${index}`} className="mb-1 block text-xs">Parameter Name</Label>
                          <Input
                            id={`parameter-name-${index}`}
                            value={parameter.name}
                            onChange={(e) => handleParameterChange(index, "name", e.target.value)}
                            placeholder="e.g., Hemoglobin"
                            required
                          />
                        </div>
                        
                        <div className="col-span-2">
                          <Label htmlFor={`parameter-value-${index}`} className="mb-1 block text-xs">Value</Label>
                          <Input
                            id={`parameter-value-${index}`}
                            value={parameter.value}
                            onChange={(e) => handleParameterChange(index, "value", e.target.value)}
                            placeholder="e.g., 14.2"
                            required
                          />
                        </div>
                        
                        <div className="col-span-2">
                          <Label htmlFor={`parameter-unit-${index}`} className="mb-1 block text-xs">Unit</Label>
                          <Input
                            id={`parameter-unit-${index}`}
                            value={parameter.unit}
                            onChange={(e) => handleParameterChange(index, "unit", e.target.value)}
                            placeholder="e.g., g/dL"
                          />
                        </div>
                        
                        <div className="col-span-3">
                          <Label htmlFor={`parameter-range-${index}`} className="mb-1 block text-xs">Reference Range</Label>
                          <Input
                            id={`parameter-range-${index}`}
                            value={parameter.reference_range}
                            onChange={(e) => handleParameterChange(index, "reference_range", e.target.value)}
                            placeholder="e.g., 13.5-17.5"
                          />
                        </div>
                        
                        <div className="col-span-1">
                          <Label htmlFor={`parameter-status-${index}`} className="mb-1 block text-xs">Status</Label>
                          <Select
                            value={parameter.status}
                            onValueChange={(value) => handleParameterChange(index, "status", value)}
                          >
                            <SelectTrigger id={`parameter-status-${index}`} className="h-9">
                              <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="normal">Normal</SelectItem>
                              <SelectItem value="abnormal">Abnormal</SelectItem>
                              <SelectItem value="critical">Critical</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div className="col-span-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveParameter(index)}
                            className="h-9 w-9 p-0 mt-5"
                            disabled={parameters.length === 1}
                          >
                            <TrashIcon className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleAddParameter}
                      className="mt-2"
                    >
                      <PlusIcon className="h-4 w-4 mr-2" />
                      Add Parameter
                    </Button>
                  </div>
                ) : (
                  <div className="border rounded-md p-6 space-y-4">
                    <div className="text-sm text-muted-foreground">
                      <h4 className="font-medium text-foreground mb-2">CSV Format Instructions:</h4>
                      <p>Upload a CSV file with the following headers:</p>
                      <ul className="list-disc list-inside mt-2 space-y-1">
                        <li>parameter/name - The name of the test parameter</li>
                        <li>value - The measured value</li>
                        <li>unit - The unit of measurement</li>
                        <li>reference_range/range - The normal reference range</li>
                        <li>status - The status (normal, abnormal, critical)</li>
                      </ul>
                    </div>
                    
                    <div className="flex items-center justify-center h-32 border-2 border-dashed rounded-md">
                      <label className="flex flex-col items-center cursor-pointer">
                        <UploadIcon className="h-8 w-8 text-muted-foreground mb-2" />
                        <span className="text-sm font-medium mb-1">Click to upload CSV file</span>
                        <span className="text-xs text-muted-foreground">CSV files only, max 5MB</span>
                        <Input
                          type="file"
                          accept=".csv, text/csv"
                          className="hidden"
                          onChange={handleFileChange}
                        />
                      </label>
                    </div>
                    
                    {csvFile && (
                      <div className="flex items-center text-sm gap-2 p-2 border rounded-md bg-muted">
                        <FileTextIcon className="h-4 w-4" />
                        <span>{csvFile.name}</span>
                        <span className="text-muted-foreground ml-auto">
                          {(csvFile.size / 1024).toFixed(1)} KB
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setCsvFile(null)}
                          className="h-6 w-6 p-0"
                        >
                          <TrashIcon className="h-3 w-3 text-destructive" />
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              <div className="flex justify-end gap-4 pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.visit("/laboratory/results")}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={uploading}>
                  {uploading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Uploading...
                    </>
                  ) : (
                    <>
                      <FilePlusIcon className="h-4 w-4 mr-2" />
                      Upload Result
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      </div>
    </MainLayout>
  )
} 