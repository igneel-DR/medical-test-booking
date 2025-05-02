import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Download, Plus } from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface LabHeaderProps {
  onAddLab: () => void
}

export function LabHeader({ onAddLab }: LabHeaderProps) {
  return (
    <motion.div
      className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Manage Laboratories</h1>
        <p className="text-muted-foreground">View, add, edit, or remove laboratories from the system</p>
      </div>
      <div className="flex gap-2">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm">
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Export laboratory data as CSV</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <Button size="sm" onClick={onAddLab} className="bg-primary hover:bg-primary/90 transition-colors">
          <Plus className="mr-2 h-4 w-4" />
          Add Laboratory
        </Button>
      </div>
    </motion.div>
  )
}

