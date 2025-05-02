import React, { useState } from "react"
import { Head, Link } from "@inertiajs/react"
import { 
  BuildingIcon, 
  MapPinIcon, 
  PhoneIcon, 
  MailIcon, 
  ClockIcon, 
  TestTubeIcon, 
  ArrowLeftIcon, 
  UserIcon,
  StarIcon 
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ContactModal } from "@/components/pages/visitor/contact-modal"

interface Assistant {
  id: number
  name: string
  position: string
}

interface TestType {
  id: number
  name: string
  description: string
  price: number
  category: string
}

interface TestCategory {
  name: string
}

interface LaboratoryDetails {
  id: number
  name: string
  address: string
  image: string | null
  description: string
  rating: number
  testsAvailable: number
  testCategories: TestCategory[]
  testTypes: TestType[]
  assistants: Assistant[]
  contactPerson: string | null
  email: string
  phone: string | null
  operatingHours: string | null
}

interface LaboratoryDetailsProps {
  laboratory: LaboratoryDetails
}

export default function LaboratoryDetails({ laboratory }: LaboratoryDetailsProps) {
  const [isContactModalOpen, setIsContactModalOpen] = useState(false)
  
  return (
    <>
      <Head title={laboratory.name} />
      
      <div className="min-h-screen bg-gradient-to-b from-background to-muted">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-6">
            <Link 
              href="/labs" 
              className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition-colors"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              <span>Back to Laboratories</span>
            </Link>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Hero Section */}
              <div className="bg-card rounded-xl overflow-hidden shadow-md">
                <div className="h-60 bg-gradient-to-r from-primary/20 to-secondary/20 flex items-center justify-center relative">
                  {laboratory.image ? (
                    <img 
                      src={laboratory.image} 
                      alt={laboratory.name} 
                      className="h-full w-full object-cover" 
                    />
                  ) : (
                    <BuildingIcon className="h-20 w-20 text-primary/60" />
                  )}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                    <h1 className="text-3xl font-bold text-white">{laboratory.name}</h1>
                    <div className="flex items-center gap-2 text-white/90">
                      <MapPinIcon className="h-4 w-4" />
                      <span>{laboratory.address}</span>
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex flex-wrap justify-between items-center mb-4">
                    <div className="flex items-center">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <StarIcon
                            key={i}
                            className={`h-5 w-5 ${
                              i < Math.floor(laboratory.rating) 
                                ? "text-yellow-500 fill-yellow-500" 
                                : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="ml-2 font-medium">
                        {typeof laboratory.rating === 'number' 
                          ? laboratory.rating.toFixed(1) 
                          : parseFloat(String(laboratory.rating)).toFixed(1)}
                      </span>
                    </div>
                    <Badge variant="outline" className="px-3 py-1">
                      {laboratory.testsAvailable} Tests Available
                    </Badge>
                  </div>
                  <div className="prose dark:prose-invert max-w-none">
                    <p>{laboratory.description}</p>
                  </div>
                </div>
              </div>
              
              {/* Tabs Section */}
              <Tabs defaultValue="tests" className="w-full">
                <TabsList className="w-full justify-start">
                  <TabsTrigger value="tests">Available Tests</TabsTrigger>
                  <TabsTrigger value="info">Information</TabsTrigger>
                </TabsList>
                
                <TabsContent value="tests" className="pt-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <TestTubeIcon className="h-5 w-5 text-primary" />
                        Available Tests
                      </CardTitle>
                      <CardDescription>
                        Tests and services offered by {laboratory.name}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {laboratory.testCategories.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-6">
                          {laboratory.testCategories.map((category, index) => (
                            <Badge key={index} variant="secondary">
                              {category.name}
                            </Badge>
                          ))}
                        </div>
                      )}
                      
                      <div className="space-y-4">
                        {laboratory.testTypes.length > 0 ? (
                          laboratory.testTypes.map((test) => (
                            <div 
                              key={test.id}
                              className="p-4 border border-border rounded-lg flex justify-between items-center hover:bg-muted/50 transition-colors"
                            >
                              <div>
                                <h3 className="font-medium text-lg">{test.name}</h3>
                                <p className="text-sm text-muted-foreground">{test.description}</p>
                                {test.category && (
                                  <Badge variant="outline" className="mt-2">
                                    {test.category}
                                  </Badge>
                                )}
                              </div>
                              <div className="text-right">
                                <div className="font-bold text-primary text-lg">
                                  ${typeof test.price === 'number' ? test.price.toFixed(2) : parseFloat(test.price).toFixed(2)}
                                </div>
                                <Button size="sm" className="mt-2">
                                  Book Test
                                </Button>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-8 text-muted-foreground">
                            No test information available.
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
                
                <TabsContent value="info" className="pt-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <BuildingIcon className="h-5 w-5 text-primary" />
                        Laboratory Information
                      </CardTitle>
                      <CardDescription>
                        Contact information and details about {laboratory.name}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      {/* Contact Information */}
                      <div>
                        <h3 className="text-lg font-medium mb-3">Contact Information</h3>
                        <div className="space-y-2">
                          {laboratory.email && (
                            <div className="flex items-center gap-2">
                              <MailIcon className="h-4 w-4 text-muted-foreground" />
                              <span>{laboratory.email}</span>
                            </div>
                          )}
                          
                          {laboratory.phone && (
                            <div className="flex items-center gap-2">
                              <PhoneIcon className="h-4 w-4 text-muted-foreground" />
                              <span>{laboratory.phone}</span>
                            </div>
                          )}
                          
                          <div className="flex items-center gap-2">
                            <MapPinIcon className="h-4 w-4 text-muted-foreground" />
                            <span>{laboratory.address}</span>
                          </div>
                          
                          {laboratory.contactPerson && (
                            <div className="flex items-center gap-2">
                              <UserIcon className="h-4 w-4 text-muted-foreground" />
                              <span>Contact Person: {laboratory.contactPerson}</span>
                            </div>
                          )}
                          
                          {laboratory.operatingHours && (
                            <div className="flex items-center gap-2">
                              <ClockIcon className="h-4 w-4 text-muted-foreground" />
                              <span>Operating Hours: {laboratory.operatingHours}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Assistants */}
                      {laboratory.assistants.length > 0 && (
                        <div>
                          <h3 className="text-lg font-medium mb-3">Laboratory Assistants</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {laboratory.assistants.map((assistant) => (
                              <div 
                                key={assistant.id} 
                                className="p-4 border border-border rounded-lg flex items-center gap-3"
                              >
                                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                                  <UserIcon className="h-6 w-6 text-primary" />
                                </div>
                                <div>
                                  <div className="font-medium">{assistant.name}</div>
                                  <div className="text-sm text-muted-foreground">{assistant.position}</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
            
            {/* Sidebar */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Get in Touch</CardTitle>
                  <CardDescription>
                    Contact this laboratory for inquiries or to book appointments
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button className="w-full" onClick={() => setIsContactModalOpen(true)}>
                    Contact Laboratory
                  </Button>
                  
                  {laboratory.phone && (
                    <Button variant="outline" className="w-full" asChild>
                      <a href={`tel:${laboratory.phone}`}>
                        <PhoneIcon className="h-4 w-4 mr-2" />
                        Call Now
                      </a>
                    </Button>
                  )}
                  
                  <Button variant="outline" className="w-full" asChild>
                    <Link href={`/labs/${laboratory.id}/book`}>
                      Book Appointment
                    </Link>
                  </Button>
                </CardContent>
              </Card>
              
              {/* Map placeholder - in a real app, implement a map here */}
              <Card>
                <CardHeader>
                  <CardTitle>Location</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="aspect-video bg-muted rounded-md flex items-center justify-center">
                    <div className="text-center p-4">
                      <MapPinIcon className="h-8 w-8 text-primary/60 mx-auto mb-2" />
                      <p className="text-muted-foreground">{laboratory.address}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
      
      {/* Contact Modal */}
      {isContactModalOpen && (
        <ContactModal
          isOpen={isContactModalOpen}
          onClose={() => setIsContactModalOpen(false)}
          labs={[{
            id: laboratory.id,
            name: laboratory.name,
            location: laboratory.address,
            tests: laboratory.testsAvailable
          }]}
        />
      )}
    </>
  )
}