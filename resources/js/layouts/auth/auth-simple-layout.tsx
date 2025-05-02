import AppLogoIcon from '@/components/app-logo-icon';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from '@inertiajs/react';
import { AlertCircle, MicroscopeIcon } from 'lucide-react';
import { useState, type PropsWithChildren } from 'react';

interface AuthLayoutProps {
    name?: string;
    title?: string;
    description?: string;
}

export default function AuthSimpleLayout({ children, title, description }: PropsWithChildren<AuthLayoutProps>) {
    const [error, setError] = useState("")
    return (

        <div className="min-h-screen flex items-center justify-center bg-muted p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="flex justify-center">
                        <MicroscopeIcon className="h-12 w-12 text-primary" />
                    </div>
                    <h1 className="text-3xl font-bold mt-2">MediTest</h1>
                    <p className="text-muted-foreground">Sign in to your account</p>
                </div>
                <Card>
                    <CardHeader>
                        <CardTitle>{title}</CardTitle>
                        <CardDescription>{description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {error && (
                        <Alert variant="destructive" className="mb-4">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                        )}
                        {children}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
