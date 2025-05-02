"use client"

import { useState } from "react"
import { useForm } from "@inertiajs/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LockIcon } from "lucide-react"

interface Props {
    code: string
    clientName: string
    testName: string
    testId: string
    pdfId: string
}

export default function SharedResult({ code, clientName, testName, testId, pdfId }: Props) {
    const [error, setError] = useState<string | null>(null)
    const { data, setData, post, processing } = useForm({
        verification_code: code
    })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        post(route('shared.result.access', { 
            clientName, 
            testName, 
            testId,
            pdfId
        }), {
            onError: (errors) => {
                setError(errors.verification_code)
            }
        })
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle className="text-2xl font-bold text-center">Secure PDF Access</CardTitle>
                    <CardDescription className="text-center">
                        Please enter the verification code to access the test result PDF
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Input
                                type="text"
                                placeholder="Enter verification code"
                                value={data.verification_code}
                                onChange={(e) => setData('verification_code', e.target.value.toUpperCase())}
                                className="text-center text-lg tracking-widest"
                                maxLength={6}
                                autoFocus
                            />
                            {error && (
                                <p className="text-sm text-red-500 text-center">{error}</p>
                            )}
                        </div>
                        <Button
                            type="submit"
                            className="w-full"
                            disabled={processing}
                        >
                            <LockIcon className="mr-2 h-4 w-4" />
                            {processing ? 'Verifying...' : 'Access PDF'}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
} 