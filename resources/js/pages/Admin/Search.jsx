import { useState, useEffect } from 'react';
import { Head } from '@inertiajs/react';
import { 
  CalendarIcon, 
  FileTextIcon, 
  TestTubeIcon,
  UserIcon,
  BuildingIcon,
  SearchIcon,
  CreditCardIcon
} from 'lucide-react';

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';

export default function Search({ query, results }) {
  const [searchQuery, setSearchQuery] = useState(query || '');
  const [filteredResults, setFilteredResults] = useState(results || []);
  const [activeTab, setActiveTab] = useState("all");
  
  // Filter results when tab changes
  useEffect(() => {
    if (activeTab === 'all') {
      setFilteredResults(results);
    } else {
      setFilteredResults(results.filter(result => result.type === activeTab));
    }
  }, [activeTab, results]);
  
  // Count results by type
  const resultCounts = {
    all: results.length,
    patient: results.filter(r => r.type === 'patient').length,
    lab: results.filter(r => r.type === 'lab').length,
    test: results.filter(r => r.type === 'test').length,
    appointment: results.filter(r => r.type === 'appointment').length,
  };
  
  // Get icon based on result type
  const getIcon = (type) => {
    switch (type) {
      case 'appointment':
        return <CalendarIcon className="h-5 w-5 text-blue-500" />;
      case 'test':
        return <TestTubeIcon className="h-5 w-5 text-green-500" />;
      case 'result':
        return <FileTextIcon className="h-5 w-5 text-red-500" />;
      case 'patient':
        return <UserIcon className="h-5 w-5 text-purple-500" />;
      case 'lab':
        return <BuildingIcon className="h-5 w-5 text-amber-500" />;
      case 'payment':
        return <CreditCardIcon className="h-5 w-5 text-emerald-500" />;
      default:
        return <SearchIcon className="h-5 w-5 text-gray-500" />;
    }
  };
  
  return (
    <>
      <Head title="Search Results" />
      
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">Search Results</h1>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="max-w-3xl mx-auto">
            <form action="/admin/search" className="mb-6">
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <SearchIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                </div>
                <Input
                  type="search"
                  name="q"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="block w-full rounded-md pl-10"
                  placeholder="Search users, labs, tests, appointments..."
                />
                <div className="absolute inset-y-0 right-0 flex py-1.5 pr-1.5">
                  <Button type="submit">Search</Button>
                </div>
              </div>
            </form>
            
            <div className="mb-6">
              <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="w-full grid grid-cols-5">
                  <TabsTrigger value="all" className="flex items-center gap-2">
                    All
                    <Badge variant="secondary">{resultCounts.all}</Badge>
                  </TabsTrigger>
                  <TabsTrigger value="patient" className="flex items-center gap-2">
                    Users
                    <Badge variant="secondary">{resultCounts.patient}</Badge>
                  </TabsTrigger>
                  <TabsTrigger value="lab" className="flex items-center gap-2">
                    Labs
                    <Badge variant="secondary">{resultCounts.lab}</Badge>
                  </TabsTrigger>
                  <TabsTrigger value="test" className="flex items-center gap-2">
                    Tests
                    <Badge variant="secondary">{resultCounts.test}</Badge>
                  </TabsTrigger>
                  <TabsTrigger value="appointment" className="flex items-center gap-2">
                    Appts
                    <Badge variant="secondary">{resultCounts.appointment}</Badge>
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="all" className="mt-6">
                  {renderSearchResults(filteredResults, getIcon)}
                </TabsContent>
                <TabsContent value="patient" className="mt-6">
                  {renderSearchResults(filteredResults, getIcon)}
                </TabsContent>
                <TabsContent value="lab" className="mt-6">
                  {renderSearchResults(filteredResults, getIcon)}
                </TabsContent>
                <TabsContent value="test" className="mt-6">
                  {renderSearchResults(filteredResults, getIcon)}
                </TabsContent>
                <TabsContent value="appointment" className="mt-6">
                  {renderSearchResults(filteredResults, getIcon)}
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function renderSearchResults(results, getIcon) {
  if (results.length === 0) {
    return (
      <div className="text-center py-12">
        <SearchIcon className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-lg font-medium text-gray-900">No results found</h3>
        <p className="mt-1 text-sm text-gray-500">
          Try adjusting your search terms or filters to find what you're looking for.
        </p>
      </div>
    );
  }
  
  return (
    <div className="space-y-4">
      {results.map((result) => (
        <Card key={`${result.type}-${result.id}`}>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-full bg-gray-100">
                  {getIcon(result.type)}
                </div>
                <CardTitle className="text-lg">{result.title}</CardTitle>
              </div>
              <Badge>
                {result.type.charAt(0).toUpperCase() + result.type.slice(1)}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-500">{result.description}</p>
          </CardContent>
          <CardFooter>
            <Button variant="outline" asChild className="ml-auto">
              <a href={result.url}>View details</a>
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
} 