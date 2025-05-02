import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText, Beaker, Users, Clock } from "lucide-react"

interface LabOverviewProps {
  laboratory: {
    description?: string
    appointmentsToday: number
    totalTests: number
    staffCount: number
    lastUpdated: string
  }
}

export const LabOverview = ({ laboratory }: LabOverviewProps) => {
  return (
    <div className="space-y-4">
      <div className="p-4 bg-muted/20 rounded-md">
        <h3 className="font-medium mb-2">Description</h3>
        <p>{laboratory.description || "No description provided."}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-sm text-muted-foreground">Tests Today</span>
                <span className="text-2xl font-bold">{laboratory.appointmentsToday}</span>
              </div>
              <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-full">
                <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-sm text-muted-foreground">Total Tests</span>
                <span className="text-2xl font-bold">{laboratory.totalTests}</span>
              </div>
              <div className="bg-green-100 dark:bg-green-900/30 p-2 rounded-full">
                <Beaker className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-sm text-muted-foreground">Staff</span>
                <span className="text-2xl font-bold">{laboratory.staffCount}</span>
              </div>
              <div className="bg-purple-100 dark:bg-purple-900/30 p-2 rounded-full">
                <Users className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Last Updated</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center">
            <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
            <span>{laboratory.lastUpdated}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}