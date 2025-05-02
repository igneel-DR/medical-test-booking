"use client"

import { useEffect, useState } from "react"
import { Modal } from "@/components/ui/modal"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { DownloadIcon, PrinterIcon, ShareIcon, ClockIcon, CalendarIcon, BuildingIcon, UserIcon, Share2Icon } from "lucide-react"
import { router } from '@inertiajs/react'
import axios from "axios"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

// Define interfaces for the test data
interface TestParameter {
  id: number
  name: string
  value: string
  unit: string
  referenceRange: string
  status: "normal" | "abnormal" | "critical"
}

interface TestDetail {
  id: number
  testName: string
  labName: string
  patientName: string
  patientId: string
  collectionDate: string
  reportDate: string
  status: "normal" | "abnormal"
  doctorName: string
  parameters: TestParameter[]
  summary: string
  recommendations: string
  notes: string
}

interface TestDetailModalProps {
  isOpen: boolean
  onClose: () => void
  testId: number | null
  testDetail?: TestDetail | null // Add this prop to receive data from parent
}

export function TestDetailModal({ isOpen, onClose, testId, testDetail: initialTestDetail = null }: TestDetailModalProps) {
  const [activeTab, setActiveTab] = useState("results")
  const [testDetail, setTestDetail] = useState<TestDetail | null>(initialTestDetail)
  const [loading, setLoading] = useState(false)
  const [isShareModalOpen, setIsShareModalOpen] = useState(false)
  const [shareUrl, setShareUrl] = useState("")
  const [shareCode, setShareCode] = useState("")

  useEffect(() => {
    if (testId && isOpen && !initialTestDetail) {
      setLoading(true);
      axios
        .get(`/api/patient/results/${testId}`)
        .then((response) => {
          setTestDetail(response.data.testDetail);
          setLoading(false);
        })
        .catch((error) => {
          console.error("Error fetching test detail:", error);
          setLoading(false);
        });
    }
  }, [testId, isOpen, initialTestDetail]);

  const handlePrint = () => {
    window.print()
  }

  const handleDownload = () => {
    if (testId) {
      window.location.href = `/patient/results/${testId}/download`
    }
  }

  const handleShare = async () => {
    if (!testId) {
      toast.error("Unable to share: Test result not found");
      return;
    }

    try {
      const response = await axios.post(`/patient/results/${testId}/share`);
      setShareUrl(response.data.share_url);
      setShareCode(response.data.share_code);
      setIsShareModalOpen(true);
      toast.success(response.data.message);
    } catch (error) {
      toast.error("Failed to generate share link");
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success("Copied to clipboard")
  }

  if (!testId || !testDetail) return null

  if (loading) {
    return (
      <Modal open={isOpen} onClose={onClose} title="Loading..." className="max-w-4xl w-full">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </Modal>
    )
  }

  return (
    <>
      <Modal open={isOpen} onClose={onClose} title={testDetail.testName} className="max-w-4xl w-full">
        <div className="space-y-6 print:space-y-4">
          {/* Test Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <UserIcon className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Patient:</span>
                <span className="text-sm font-medium">
                  {testDetail.patientName} ({testDetail.patientId})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <BuildingIcon className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Laboratory:</span>
                <span className="text-sm font-medium">{testDetail.labName}</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Collection Date:</span>
                <span className="text-sm font-medium">
                  {new Date(testDetail.collectionDate).toLocaleDateString()}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <ClockIcon className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Report Date:</span>
                <span className="text-sm font-medium">
                  {new Date(testDetail.reportDate).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Status:</span>
              <Badge variant={testDetail.status === "normal" ? "success" : "destructive"}>
                {testDetail.status === "normal" ? "Normal" : "Abnormal"}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Doctor:</span>
              <span className="text-sm font-medium">{testDetail.doctorName}</span>
            </div>
          </div>

          <Separator className="print:hidden" />

          {/* Tabs */}
          <Tabs defaultValue="results" className="print:hidden" onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="results">Test Results</TabsTrigger>
              <TabsTrigger value="summary">Summary & Recommendations</TabsTrigger>
              <TabsTrigger value="notes">Notes</TabsTrigger>
            </TabsList>

            <TabsContent value="results" className="space-y-4">
              <div className="rounded-md border">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="py-2 px-4 text-left font-medium">Parameter</th>
                      <th className="py-2 px-4 text-left font-medium">Result</th>
                      <th className="py-2 px-4 text-left font-medium">Unit</th>
                      <th className="py-2 px-4 text-left font-medium">Reference Range</th>
                      <th className="py-2 px-4 text-left font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {testDetail.parameters && testDetail.parameters.length > 0 ? (
                      testDetail.parameters.map((param) => (
                        <tr key={param.id} className="border-b last:border-0">
                          <td className="py-2 px-4">{param.name}</td>
                          <td className="py-2 px-4 font-medium">{param.value}</td>
                          <td className="py-2 px-4 text-muted-foreground">{param.unit}</td>
                          <td className="py-2 px-4 text-muted-foreground">{param.referenceRange}</td>
                          <td className="py-2 px-4">
                            <Badge
                              variant={
                                param.status === "normal"
                                  ? "success"
                                  : param.status === "critical"
                                    ? "destructive"
                                    : "default"
                              }
                              className={
                                param.status === "normal"
                                  ? "bg-green-100 text-green-800 hover:bg-green-200"
                                  : param.status === "critical"
                                    ? "bg-red-100 text-red-800 hover:bg-red-200"
                                    : "bg-amber-100 text-amber-800 hover:bg-amber-200"
                              }
                            >
                              {param.status.charAt(0).toUpperCase() + param.status.slice(1)}
                            </Badge>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="py-4 text-center text-muted-foreground">
                          No parameters available
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </TabsContent>

            <TabsContent value="summary" className="space-y-4">
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium mb-2">Summary</h4>
                  <p className="text-sm">{testDetail.summary}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium mb-2">Recommendations</h4>
                  <p className="text-sm">{testDetail.recommendations}</p>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="notes" className="space-y-4">
              <div>
                <h4 className="text-sm font-medium mb-2">Additional Notes</h4>
                <p className="text-sm">{testDetail.notes}</p>
              </div>
            </TabsContent>
          </Tabs>

          {/* Print view - only shown when printing */}
          <div className="hidden print:block space-y-6">
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Test Results</h3>
              <div className="rounded-md border">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="py-2 px-4 text-left font-medium">Parameter</th>
                      <th className="py-2 px-4 text-left font-medium">Result</th>
                      <th className="py-2 px-4 text-left font-medium">Unit</th>
                      <th className="py-2 px-4 text-left font-medium">Reference Range</th>
                      <th className="py-2 px-4 text-left font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {testDetail.parameters && testDetail.parameters.length > 0 ? (
                      testDetail.parameters.map((param) => (
                        <tr key={param.id} className="border-b last:border-0">
                          <td className="py-2 px-4">{param.name}</td>
                          <td className="py-2 px-4 font-medium">{param.value}</td>
                          <td className="py-2 px-4 text-muted-foreground">{param.unit}</td>
                          <td className="py-2 px-4 text-muted-foreground">{param.referenceRange}</td>
                          <td className="py-2 px-4">{param.status.charAt(0).toUpperCase() + param.status.slice(1)}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="py-4 text-center text-muted-foreground">
                          No parameters available
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium">Summary & Recommendations</h3>
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Summary</h4>
                <p className="text-sm">{testDetail.summary}</p>
              </div>
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Recommendations</h4>
                <p className="text-sm">{testDetail.recommendations}</p>
              </div>
            </div>

            {testDetail.notes && (
              <div className="space-y-2">
                <h3 className="text-lg font-medium">Additional Notes</h3>
                <p className="text-sm">{testDetail.notes}</p>
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-2 justify-end print:hidden">
            <Button variant="outline" size="sm" onClick={handleDownload}>
              <DownloadIcon className="mr-2 h-4 w-4" />
              Download PDF
            </Button>
            <Button variant="outline" size="sm" onClick={handleShare}>
              <Share2Icon className="mr-2 h-4 w-4" />
              Share
            </Button>
            <Button size="sm" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </Modal>

      {/* Share Modal */}
      <Dialog open={isShareModalOpen} onOpenChange={setIsShareModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share Test Results</DialogTitle>
            <DialogDescription>
              Share this link with others. They will need to enter the verification code to access the PDF.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>Share Link</Label>
              <div className="flex gap-2">
                <Input value={shareUrl} readOnly />
                <Button variant="outline" onClick={() => copyToClipboard(shareUrl)}>
                  Copy
                </Button>
              </div>
            </div>

            <div>
              <Label>Verification Code</Label>
              <div className="flex gap-2">
                <Input value={shareCode} readOnly className="font-mono" />
                <Button variant="outline" onClick={() => copyToClipboard(shareCode)}>
                  Copy
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

