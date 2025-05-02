"use client"

import { useEffect, useState } from "react"
import { usePage } from "@inertiajs/react"
import { Button } from "@/components/ui/button"
import { DownloadIcon } from "lucide-react"
import MainLayout from "@/layouts/main-layout"
import { cn } from "@/lib/utils"

interface Props {
    pdfUrl: string
    filename: string
}

export default function ViewPDF({ pdfUrl, filename }: Props) {
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        // Auto-download the PDF when the component mounts
        const downloadPDF = async () => {
            try {
                const response = await fetch(pdfUrl)
                const blob = await response.blob()
                const url = window.URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url
                a.download = filename
                document.body.appendChild(a)
                a.click()
                window.URL.revokeObjectURL(url)
                document.body.removeChild(a)
            } catch (error) {
                console.error('Error downloading PDF:', error)
            } finally {
                setIsLoading(false)
            }
        }

        downloadPDF()
    }, [pdfUrl, filename])

    return (
        <div className="flex min-h-screen flex-col bg-background">
            <div className="pt-16 flex flex-1 relative">
                <main className="flex-1 overflow-auto transition-all duration-300 ease-in-out min-h-[calc(100vh-4rem)]">
                    <div className="container mx-auto p-4 md:p-6 max-w-7xl">
                        <div className="container mx-auto px-4 py-8">
                            <div className="max-w-2xl mx-auto">
                                <div className="bg-white rounded-lg shadow-lg p-6">
                                    <h1 className="text-2xl font-bold mb-4">Test Result PDF</h1>
                                    
                                    {isLoading ? (
                                        <div className="flex flex-col items-center justify-center py-8">
                                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
                                            <p className="text-muted-foreground">Preparing your PDF download...</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            <p className="text-muted-foreground">
                                                Your PDF has been downloaded. If the download didn't start automatically, click the button below.
                                            </p>
                                            <Button
                                                onClick={() => window.location.href = pdfUrl}
                                                className="w-full"
                                            >
                                                <DownloadIcon className="mr-2 h-4 w-4" />
                                                Download PDF Again
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    )
} 