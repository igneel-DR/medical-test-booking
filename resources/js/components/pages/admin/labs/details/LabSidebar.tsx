import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { MapPin, Mail, Phone, User, Clock } from "lucide-react"

interface LabSidebarProps {
  laboratory: {
    name: string
    address: string
    image?: string
    email?: string
    phone?: string
    contactPerson?: string
    operatingHours?: string
    testCategories: string
    testsAvailable: number
    totalTests: number
    staffCount: number
    rating: number
  }
}

export const LabSidebar = ({ laboratory }: LabSidebarProps) => {
  return (
    <Card className="overflow-hidden border-none shadow-md">
      <div className="h-48 overflow-hidden">
        <img 
          src={laboratory.image || "/images/placeholder-lab.jpg"} 
          alt={laboratory.name} 
          className="w-full h-full object-cover"
          onError={(e) => {
            e.currentTarget.src = "/images/placeholder-lab.jpg"
          }}
        />
      </div>
      <CardContent className="p-6 space-y-4">
        <div>
          <h2 className="text-xl font-semibold">{laboratory.name}</h2>
          <div className="flex items-center text-muted-foreground mt-1">
            <MapPin className="h-4 w-4 mr-2" />
            <span>{laboratory.address}</span>
          </div>
        </div>

        <Separator />

        <div className="space-y-3">
          <h3 className="font-medium text-sm">Contact Information</h3>
          
          <div className="flex items-center text-sm">
            <Mail className="h-4 w-4 mr-2 text-muted-foreground" />
            <span>{laboratory.email || "No email provided"}</span>
          </div>
          
          <div className="flex items-center text-sm">
            <Phone className="h-4 w-4 mr-2 text-muted-foreground" />
            <span>{laboratory.phone || "No phone provided"}</span>
          </div>
          
          <div className="flex items-center text-sm">
            <User className="h-4 w-4 mr-2 text-muted-foreground" />
            <span>Contact: {laboratory.contactPerson || "Not specified"}</span>
          </div>
          
          <div className="flex items-center text-sm">
            <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
            <span>Hours: {laboratory.operatingHours || "Not specified"}</span>
          </div>
        </div>

        <Separator />

        <div className="space-y-3">
          <h3 className="font-medium text-sm">Test Categories</h3>
          <div className="flex flex-wrap gap-2">
            {laboratory.testCategories.split(',').map((category, index) => (
              <Badge key={index} variant="outline">
                {category.trim()}
              </Badge>
            ))}
          </div>
        </div>

        <Separator />

        <div className="space-y-3">
          <h3 className="font-medium text-sm">Key Metrics</h3>
          <div className="grid grid-cols-2 gap-2">
            <div className="p-3 bg-muted/20 rounded-md">
              <div className="text-xs text-muted-foreground">Available Tests</div>
              <div className="text-lg font-semibold">{laboratory.testsAvailable}</div>
            </div>
            <div className="p-3 bg-muted/20 rounded-md">
              <div className="text-xs text-muted-foreground">Total Tests</div>
              <div className="text-lg font-semibold">{laboratory.totalTests}</div>
            </div>
            <div className="p-3 bg-muted/20 rounded-md">
              <div className="text-xs text-muted-foreground">Staff</div>
              <div className="text-lg font-semibold">{laboratory.staffCount}</div>
            </div>
            <div className="p-3 bg-muted/20 rounded-md">
              <div className="text-xs text-muted-foreground">Rating</div>
              <div className="text-lg font-semibold">★ {laboratory.rating}</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}