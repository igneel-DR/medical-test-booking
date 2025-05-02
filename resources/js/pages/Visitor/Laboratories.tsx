import React from "react"
import { Head, Link } from "@inertiajs/react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { 
  BuildingIcon, 
  MapPinIcon, 
  SearchIcon, 
  StarIcon,
  MicroscopeIcon,
  ArrowLeftIcon 
} from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface Laboratory {
  id: number
  name: string
  location: string
  image: string | null
  rating: number
  tests: number
}

interface LaboratoriesProps {
  laboratories: Laboratory[]
}

export default function Laboratories({ laboratories }: LaboratoriesProps) {
  return (
    <>
      <Head title="Medical Laboratories" />
      
      <div className="min-h-screen bg-gradient-to-b from-background to-muted">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <div className="mb-2">
              <Link 
                href="/" 
                className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition-colors"
              >
                <ArrowLeftIcon className="h-4 w-4" />
                <span>Back to Home</span>
              </Link>
            </div>
            <h1 className="text-3xl font-bold mb-2">Medical Laboratories</h1>
            <p className="text-muted-foreground">
              Find the perfect laboratory for your testing needs
            </p>
          </div>
          
          {/* Search and Filters */}
          <div className="mb-8">
            <div className="relative mb-6">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search laboratories..." 
                className="pl-10"
              />
            </div>
            
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="cursor-pointer hover:bg-secondary/20 transition-colors">
                All
              </Badge>
              <Badge variant="outline" className="cursor-pointer hover:bg-secondary/20 transition-colors">
                Highest Rated
              </Badge>
              <Badge variant="outline" className="cursor-pointer hover:bg-secondary/20 transition-colors">
                Most Tests
              </Badge>
              <Badge variant="outline" className="cursor-pointer hover:bg-secondary/20 transition-colors">
                Nearest
              </Badge>
            </div>
          </div>
          
          {/* Laboratories List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {laboratories.length > 0 ? (
              laboratories.map((lab) => (
                <Card
                  key={lab.id}
                  className="overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div className="h-40 bg-gradient-to-r from-primary/20 to-secondary/20 flex items-center justify-center">
                    {lab.image ? (
                      <img 
                        src={lab.image} 
                        alt={lab.name} 
                        className="h-full w-full object-cover" 
                      />
                    ) : (
                      <BuildingIcon className="h-16 w-16 text-primary/60" />
                    )}
                  </div>
                  <CardContent className="p-6">
                    <h2 className="text-xl font-semibold mb-2">{lab.name}</h2>
                    
                    <div className="flex items-center gap-2 text-muted-foreground mb-3">
                      <MapPinIcon className="h-4 w-4" />
                      <span className="text-sm truncate">{lab.location}</span>
                    </div>
                    
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center">
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <StarIcon
                              key={i}
                              className={`h-4 w-4 ${
                                i < Math.floor(lab.rating) 
                                  ? "text-yellow-500 fill-yellow-500" 
                                  : "text-gray-300"
                              }`}
                            />
                          ))}
                        </div>
                        <span className="ml-2 text-sm font-medium">
                          {typeof lab.rating === 'number' 
                            ? lab.rating.toFixed(1) 
                            : parseFloat(String(lab.rating)).toFixed(1)}
                        </span>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {lab.tests} Tests
                      </Badge>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button className="w-full" size="sm" asChild>
                        <Link href={`/labs/${lab.id}`}>
                          View Details
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <MicroscopeIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-medium mb-2">No laboratories found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search or filters
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
} 