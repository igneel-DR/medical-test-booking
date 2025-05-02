

import * as React from "react"
import { X } from "lucide-react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

const modalVariants = cva("fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6", {
  variants: {
    open: {
      true: "visible",
      false: "invisible",
    },
  },
  defaultVariants: {
    open: false,
  },
})

const modalContentVariants = cva(
  "relative max-h-[90vh] w-full max-w-md overflow-auto rounded-lg bg-background p-6 shadow-lg transition-all duration-200 ease-in-out",
  {
    variants: {
      open: {
        true: "scale-100 opacity-100",
        false: "scale-95 opacity-0",
      },
    },
    defaultVariants: {
      open: false,
    },
  },
)

interface ModalProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof modalVariants> {
  open: boolean
  onClose: () => void
  title?: string
}

export function Modal({ open, onClose, title, children, className, ...props }: ModalProps) {
  // Close on escape key
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }

    if (open) {
      document.addEventListener("keydown", handleEscape)
      document.body.style.overflow = "hidden"
    }

    return () => {
      document.removeEventListener("keydown", handleEscape)
      document.body.style.overflow = ""
    }
  }, [open, onClose])

  // Prevent clicks inside the modal from closing it
  const handleContentClick = (e: React.MouseEvent) => {
    e.stopPropagation()
  }

  return (
    <div className={cn(modalVariants({ open }))} onClick={onClose} aria-hidden={!open} {...props}>
      {/* Backdrop */}
      <div
        className={cn(
          "absolute inset-0 bg-black/50 transition-opacity duration-200",
          open ? "opacity-100" : "opacity-0",
        )}
      />

      {/* Modal content */}
      <div
        className={cn(modalContentVariants({ open }), className)}
        onClick={handleContentClick}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-center justify-between mb-4">
          {title && <h2 className="text-xl font-semibold">{title}</h2>}
          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full ml-auto" onClick={onClose}>
            <X className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </Button>
        </div>
        {children}
      </div>
    </div>
  )
}

