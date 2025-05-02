import { motion } from "framer-motion"
import type { Laboratory } from "@/types/laboratory"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Mail, Phone, User, Clock, FileText, MapPin, Calendar, Users, Edit } from "lucide-react"

interface LabExpandedDetailsProps {
  lab: Laboratory
  onEdit: () => void
}

export function LabExpandedDetails({ lab, onEdit }: LabExpandedDetailsProps) {
  return (
    <motion.div className="space-y-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-medium">Contact Information</h3>
            <div className="mt-2 space-y-2">
              <div className="flex items-center text-sm">
                <Mail className="h-4 w-4 mr-2 text-muted-foreground" />
                <span>{lab.email}</span>
              </div>
              <div className="flex items-center text-sm">
                <Phone className="h-4 w-4 mr-2 text-muted-foreground" />
                <span>{lab.phone}</span>
              </div>
              {lab.contactPerson && (
                <div className="flex items-center text-sm">
                  <User className="h-4 w-4 mr-2 text-muted-foreground" />
                  <span>{lab.contactPerson}</span>
                </div>
              )}
              {lab.operatingHours && (
                <div className="flex items-center text-sm">
                  <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
                  <span>{lab.operatingHours}</span>
                </div>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-medium">Description</h3>
            <p className="mt-2 text-sm text-muted-foreground">{lab.description || "No description provided."}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-medium">Test Categories</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {lab.testCategories.length > 0 ? (
                lab.testCategories.split(',').map((category, index) => (
                  <Badge
                    key={index}
                    variant="outline"
                    className="bg-blue-50 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-0"
                  >
                    {category}
                  </Badge>
                ))
              ) : (
                <span className="text-sm text-muted-foreground">No test categories available.</span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-muted/30 p-3 rounded-lg">
              <div className="flex items-center text-sm font-medium mb-1">
                <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                Last Updated
              </div>
              <div className="text-sm">{lab.lastUpdated}</div>
            </div>
            <div className="bg-muted/30 p-3 rounded-lg">
              <div className="flex items-center text-sm font-medium mb-1">
                <Users className="h-4 w-4 mr-2 text-muted-foreground" />
                Staff Count
              </div>
              <div className="text-sm">{lab.staffCount || "Not specified"}</div>
            </div>
            <div className="bg-muted/30 p-3 rounded-lg">
              <div className="flex items-center text-sm font-medium mb-1">
                <FileText className="h-4 w-4 mr-2 text-muted-foreground" />
                Tests Available
              </div>
              <div className="text-sm">
                {lab.testsAvailable} of {lab.totalTests}
              </div>
            </div>
            <div className="bg-muted/30 p-3 rounded-lg">
              <div className="flex items-center text-sm font-medium mb-1">
                <MapPin className="h-4 w-4 mr-2 text-muted-foreground" />
                Full Address
              </div>
              <div className="text-sm truncate">{lab.address}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <Button size="sm" variant="outline" onClick={onEdit}>
          <Edit className="mr-2 h-4 w-4" />
          Edit Laboratory
        </Button>
      </div>
    </motion.div>
  )
}

