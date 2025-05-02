import type React from "react"

import type { SharedData, userRoleType, WorkingHour, Review, LaboratorySummary, TestCategory, TestPackage } from "@/types"
import { useState, useEffect } from "react"
import { Head, Link, usePage, router } from "@inertiajs/react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Toaster } from "@/components/ui/sonner"
import {
  MicroscopeIcon,
  CalendarIcon,
  FileTextIcon,
  UserIcon,
  ClockIcon,
  StarIcon,
  MessageCircleIcon,
  BuildingIcon,
  TestTubeIcon,
  X,
} from "lucide-react"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import Login from "@/pages/auth/login"
import Register from "@/pages/auth/register"
import bgImage from '@/assets/img/bg.png';
// Contact Modal Component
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

export default function Welcome() {
  const { auth, workingHours = [], feedbacks = [], availableLabs = [], testCategories = [], testPackages = [] } = usePage<SharedData>().props
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false)
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false)
  const [isContactModalOpen, setIsContactModalOpen] = useState(false)
  const [fromConsult, setFromConsult] = useState(false)

  // Check URL parameters on component mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    if (urlParams.get("from") === "consult") {
      setFromConsult(true)
      setIsRegisterModalOpen(true)
    }
  }, [])

  const roleDashboards: Record<userRoleType, string> = {
    client: "client.dashboard",
    admin: "admin.dashboard",
    lab_owner: "lab.dashboard",
    assistant: "assistant.dashboard",
  }

  // Modal component with animation
  const Modal = ({
    isOpen,
    onClose,
    children,
  }: { isOpen: boolean; onClose: () => void; children: React.ReactNode }) => {
    // Close on escape key
    useEffect(() => {
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === "Escape") onClose()
      }

      if (isOpen) {
        document.addEventListener("keydown", handleEscape)
        document.body.style.overflow = "hidden"
      }

      return () => {
        document.removeEventListener("keydown", handleEscape)
        document.body.style.overflow = ""
      }
    }, [isOpen, onClose])

    if (!isOpen) return null

    return (
      <>
        <div 
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200" 
          onClick={onClose}
        />
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md relative
                      animate-in fade-in zoom-in-95 duration-200"
            onClick={e => e.stopPropagation()}
          >
            <button
              className="absolute top-4 right-4 p-1 rounded-full
                          text-gray-500 hover:text-gray-700 hover:bg-gray-100
                          dark:text-gray-300 dark:hover:text-gray-100 dark:hover:bg-gray-700
                          transition-colors cursor-pointer"
              onClick={onClose}
              type="button"
            >
              <X className="h-4 w-4" />
            </button>
            {children}
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <Head title="Welcome">
        <link rel="preconnect" href="https://fonts.bunny.net" />
        <link href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600" rel="stylesheet" />
      </Head>
      <div className="min-h-screen bg-gradient-to-b from-background to-muted">
        <header className="sticky top-0 z-40 container mx-auto px-4 py-4 flex justify-between items-center bg-white/80 dark:bg-gray-900/80 backdrop-blur-md shadow-md">
          <div className="flex items-center gap-3">
            <MicroscopeIcon className="h-8 w-8 text-primary transition-transform hover:scale-110" />
            <h1 className="text-2xl font-bold text-primary tracking-tight">MediTest</h1>
          </div>
          <nav className="flex items-center gap-6">
            {auth.user ? (
              <>
                {auth.user.role && roleDashboards[auth.user.role as userRoleType] && (
                  <Link
                    href={route(roleDashboards[auth.user.role as userRoleType])}
                    className="inline-flex items-center px-4 py-2 text-sm font-medium
                                    text-gray-700 dark:text-gray-200
                                    bg-gray-100 dark:bg-gray-800 rounded-md
                                    hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors
                                    duration-200"
                  >
                    Dashboard
                  </Link>
                )}

                <Link className="block w-full cursor-pointer" method="post" href={route("logout")} as="button">
                  Log out
                </Link>
              </>
            ) : (
              <div className="flex gap-4">
                <Button className="cursor-pointer" variant="ghost" onClick={() => setIsLoginModalOpen(true)}>
                  Login
                </Button>
                <Button className="cursor-pointer" onClick={() => setIsRegisterModalOpen(true)}>
                  Register
                </Button>
              </div>
            )}
          </nav>
        </header>

        {/* Login Modal */}
        <Modal isOpen={isLoginModalOpen} onClose={() => setIsLoginModalOpen(false)}>
          <Login canResetPassword={true} asModal={true} onClose={() => setIsLoginModalOpen(false)} />
        </Modal>

        {/* Register Modal */}
        <Modal isOpen={isRegisterModalOpen} onClose={() => setIsRegisterModalOpen(false)}>
          <Register asModal={true} onClose={() => setIsRegisterModalOpen(false)} />
        </Modal>

        {/* Contact Modal */}
        <ContactModal
          isOpen={isContactModalOpen}
          onClose={() => setIsContactModalOpen(false)}
          labs={availableLabs}
        />

        <main className="container mx-auto px-4 py-12">
          {/* Hero Section */}
          <section style={{ backgroundImage: `url(${bgImage})` }} className="relative rounded-3xl overflow-hidden mb-16 bg-cover bg-center">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/90 to-secondary/90 z-0"></div>
            <div className="relative z-10 py-16 px-8 md:px-16 text-white">
              <h2 className="text-4xl md:text-5xl font-bold mb-4">Medical Testing Made Simple</h2>
              <p className="text-xl md:text-2xl max-w-2xl mb-8 text-white/90">
                Book your medical tests online, manage appointments, and access your results securely from anywhere.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button
                  size="lg"
                  variant="outline"
                  className="bg-white text-primary hover:bg-white/90 cursor-pointer"
                  onClick={() => setIsRegisterModalOpen(true)}
                >
                  Get Started
                </Button>
                <Button size="lg" variant="outline" className="border-white text-black hover:bg-white/10" asChild>
                  <Link href="/about">Learn More</Link>
                </Button>
              </div>
            </div>
          </section>

          {/* Features Section */}
          <section className="mb-20">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-2">Why Choose MediTest?</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                We provide a seamless experience for all your medical testing needs
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-card rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <CalendarIcon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Easy Booking</h3>
                <p className="text-muted-foreground">
                  Choose from a wide range of medical tests, select your preferred laboratory, and book an appointment
                  at your convenience.
                </p>
              </div>

              <div className="bg-card rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <FileTextIcon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Quick Results</h3>
                <p className="text-muted-foreground">
                  View and download your test results securely through our platform as soon as they're available.
                </p>
              </div>

              <div className="bg-card rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <UserIcon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Doctor Access</h3>
                <p className="text-muted-foreground">
                  Easily share your test results with your doctors for quick consultations and better healthcare
                  management.
                </p>
              </div>
            </div>
          </section>

          {/* Working Hours Section */}
          <section className="mb-20">
            <div className="bg-card rounded-3xl overflow-hidden shadow-md">
              <div className="grid grid-cols-1 md:grid-cols-2">
                <div className="p-8 md:p-12">
                  <div className="flex items-center gap-2 mb-6">
                    <ClockIcon className="h-6 w-6 text-primary" />
                    <h2 className="text-2xl font-bold">Working Hours</h2>
                  </div>
                  <div className="space-y-4 mb-8">
                    {workingHours.map((item: WorkingHour, index: number) => (
                      <div key={index} className="flex justify-between items-center pb-2 border-b border-border">
                        <span className="font-medium">{item.day}</span>
                        <span className="text-muted-foreground">{item.hours}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-muted-foreground mb-6">
                    Our laboratories are staffed with experienced professionals ready to assist you with all your
                    medical testing needs.
                  </p>
                  <Button onClick={() => setIsContactModalOpen(true)} className="cursor-pointer">
                    Contact Us
                  </Button>
                </div>
                <div style={{ backgroundImage: `url(${bgImage})` }} className="relative rounded-3xl overflow-hidden mb-16 bg-cover bg-center">
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/90 to-secondary/90 z-0 p-8 md:p-12 text-white flex flex-col justify-center">
                    <h3 className="text-2xl font-bold mb-6">Need Emergency Testing?</h3>
                    <p className="mb-6">
                      We offer expedited services for urgent medical tests. Contact our emergency line for immediate
                      assistance.
                    </p>
                    <div className="text-2xl font-bold">(123) 456-7890</div>
                    <div className="text-white/80">Available 24/7</div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Patient Feedback Section */}
          <section className="mb-20">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-2">What Our Patients Say</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Read testimonials from patients who have used our services
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {feedbacks.map((feedback: Review) => (
                <Card key={feedback.id} className="overflow-hidden">
                  <CardContent className="p-6">
                    <div className="flex mb-4">
                      {[...Array(5)].map((_, i) => (
                        <StarIcon
                          key={i}
                          className={`h-5 w-5 ${i < feedback.rating ? "text-yellow-500 fill-yellow-500" : "text-gray-300"}`}
                        />
                      ))}
                    </div>
                    <p className="italic mb-4">"{feedback.text}"</p>
                    <div className="text-sm font-medium">— {feedback.author}</div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="text-center mt-8">
              <Button variant="outline" asChild>
                <Link href="/testimonials">View All Testimonials</Link>
              </Button>
            </div>
          </section>

          {/* Browse Labs Section */}
          <section className="mb-20">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <BuildingIcon className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-bold">Browse Available Labs</h2>
                </div>
                <p className="text-muted-foreground">Find the perfect laboratory for your needs</p>
              </div>
              <Button className="mt-4 md:mt-0" asChild>
                <Link href="/labs">View All Laboratories</Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {availableLabs.map((lab: LaboratorySummary) => (
                <div
                  key={lab.id}
                  className="bg-card rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="h-40 bg-gradient-to-r from-primary/20 to-secondary/20 flex items-center justify-center">
                    {lab.image ? (
                      <img src={lab.image} alt={lab.name} className="h-full w-full object-cover" />
                    ) : (
                      <BuildingIcon className="h-16 w-16 text-primary/60" />
                    )}
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-semibold mb-2">{lab.name}</h3>
                    <div className="flex justify-between text-sm text-muted-foreground mb-4">
                      <span>Location: {lab.location}</span>
                      <span>{lab.tests} Tests Available</span>
                    </div>
                    <Button variant="outline" className="w-full" asChild>
                      <Link href={`/labs/${lab.id}`}>View Details</Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Test Types Section */}
          <section className="mb-20">
            <div className="bg-card rounded-3xl overflow-hidden shadow-md">
              <div className="grid grid-cols-1 md:grid-cols-2">
                <div className="p-8 md:p-12">
                  <div className="flex items-center gap-2 mb-6">
                    <TestTubeIcon className="h-6 w-6 text-primary" />
                    <h2 className="text-2xl font-bold">Types of Tests Offered</h2>
                  </div>
                  <p className="text-muted-foreground mb-6">
                    We offer a comprehensive range of medical tests to meet all your healthcare needs
                  </p>
                  <div className="space-y-4 mb-8">
                    {testCategories.map((category: TestCategory) => (
                      <div key={category.id} className="flex justify-between items-center pb-2 border-b border-border">
                        <span className="font-medium">{category.name}</span>
                        <span className="text-sm text-muted-foreground">{category.count} tests</span>
                      </div>
                    ))}
                  </div>
                  <Button asChild>
                    <Link href="/tests">Browse All Test Types</Link>
                  </Button>
                </div>
                <div className="bg-gradient-to-br from-primary/10 to-secondary/10 p-8 md:p-12 flex flex-col justify-center">
                  <h3 className="text-2xl font-bold mb-4">Popular Test Packages</h3>
                  <div className="space-y-4">
                    {testPackages.map((pkg: TestPackage, index: number) => (
                      <div key={index} className="bg-background rounded-lg p-4 shadow-sm">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-semibold">{pkg.name}</h4>
                            <p className="text-sm text-muted-foreground">{pkg.description}</p>
                          </div>
                          <div className="text-primary font-bold">${pkg.price}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* CTA Section */}
          <section className="bg-gradient-to-r from-primary to-secondary rounded-3xl p-8 md:p-12 text-white text-center mb-20">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to take control of your health?</h2>
            <p className="text-xl md:text-2xl mb-8 text-white/90 max-w-2xl mx-auto">
              Join thousands of patients who trust our platform for their medical testing needs.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Button
                size="lg"
                variant="outline"
                className="bg-white text-primary hover:bg-white/90 cursor-pointer"
                onClick={() => setIsRegisterModalOpen(true)}
              >
                Sign Up Now
              </Button>
              <Button size="lg" variant="outline" className="border-white text-black hover:bg-white/10" asChild>
                <Link href="/about">Learn More</Link>
              </Button>
            </div>
          </section>
        </main>

        <footer className="bg-secondary text-secondary-foreground py-8">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div>
                <h3 className="font-bold text-lg mb-4">MediTest</h3>
                <p>Making medical testing accessible and convenient for everyone.</p>
              </div>
              <div>
                <h4 className="font-bold mb-4">Quick Links</h4>
                <ul className="space-y-2">
                  <li>
                    <Link href="/about" className="hover:underline">
                      About Us
                    </Link>
                  </li>
                  <li>
                    <Link href="/services" className="hover:underline">
                      Services
                    </Link>
                  </li>
                  <li>
                    <Link href="/contact" className="hover:underline">
                      Contact
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold mb-4">Legal</h4>
                <ul className="space-y-2">
                  <li>
                    <Link href="/privacy" className="hover:underline">
                      Privacy Policy
                    </Link>
                  </li>
                  <li>
                    <Link href="/terms" className="hover:underline">
                      Terms of Service
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold mb-4">Contact Us</h4>
                <address className="not-italic">
                  <p>123 Medical Avenue</p>
                  <p>Healthcare City, HC 12345</p>
                  <p className="mt-2">support@meditest.com</p>
                  <p>(123) 456-7890</p>
                </address>
              </div>
            </div>
            <div className="border-t border-secondary-foreground/20 mt-8 pt-8 text-center">
              <p>© {new Date().getFullYear()} MediTest. All rights reserved.</p>
            </div>
          </div>
        </footer>
      </div>
      <Toaster position="bottom-right" />
    </>
  )
}

