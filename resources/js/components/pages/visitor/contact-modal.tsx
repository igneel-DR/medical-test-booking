import { LaboratorySummary } from "@/types";
import { router } from "@inertiajs/react";
import { X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button";

export const ContactModal = ({ isOpen, onClose, labs }: { isOpen: boolean; onClose: () => void; labs: LaboratorySummary[] }) => {
    const [contactForm, setContactForm] = useState({
      laboratory_id: "",
      name: "",
      email: "",
      subject: "",
      message: "",
    })
    const [isSubmitting, setIsSubmitting] = useState(false)
  
    const handleContactInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target
      setContactForm((prev) => ({ ...prev, [name]: value }))
    }
  
    const handleLabChange = (value: string) => {
      setContactForm((prev) => ({ ...prev, laboratory_id: value }))
    }
  
    const handleContactSubmit = (e: React.FormEvent) => {
      e.preventDefault()
      setIsSubmitting(true)
  
      // Use Inertia to submit the form
      router.post(route("contact.assistant"), contactForm, {
        onSuccess: () => {
          onClose()
          setContactForm({
            laboratory_id: "",
            name: "",
            email: "",
            subject: "",
            message: "",
          })
          toast.success("Your message has been sent successfully!")
        },
        onError: (errors) => {
          console.error(errors)
          toast.error("Failed to send message. Please try again.")
        },
        onFinish: () => setIsSubmitting(false),
      })
    }
  
    if (!isOpen) return null
  
    return (
      <>
        <div 
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200" 
          onClick={onClose} 
        />
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
          <div 
            className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md relative animate-in fade-in zoom-in-95 duration-200 pointer-events-auto"
            onClick={e => e.stopPropagation()} 
          >
            <button
              className="absolute top-4 right-4 p-1 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100
                        dark:text-gray-300 dark:hover:text-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer"
              onClick={onClose}
              type="button"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-6">Contact Laboratory Assistant</h2>
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="laboratory_id">Select Laboratory</Label>
                  <Select value={contactForm.laboratory_id} onValueChange={handleLabChange} required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a laboratory" />
                    </SelectTrigger>
                    <SelectContent>
                      {labs.map((lab: LaboratorySummary) => (
                        <SelectItem key={lab.id} value={String(lab.id)}>
                          {lab.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="name">Your Name</Label>
                  <Input
                    id="name"
                    name="name"
                    value={contactForm.name}
                    onChange={handleContactInputChange}
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="email">Your Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={contactForm.email}
                    onChange={handleContactInputChange}
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    name="subject"
                    value={contactForm.subject}
                    onChange={handleContactInputChange}
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="message">Message</Label>
                  <Textarea
                    id="message"
                    name="message"
                    rows={4}
                    value={contactForm.message}
                    onChange={handleContactInputChange}
                    required
                  />
                </div>
                
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? "Sending..." : "Send Message"}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </>
    )
  }