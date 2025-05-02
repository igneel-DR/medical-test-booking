import React, { useState } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Check, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface WhatsAppVerifyProps {
  currentPhoneNumber?: string;
  onVerified?: (isVerified: boolean) => void;
}

export function WhatsAppVerify({ currentPhoneNumber = '', onVerified }: WhatsAppVerifyProps) {
  const [phoneNumber, setPhoneNumber] = useState(currentPhoneNumber);
  const [isChecking, setIsChecking] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<'unknown' | 'verified' | 'failed'>('unknown');
  
  const verifyWhatsApp = async () => {
    if (!phoneNumber.trim()) {
      toast.error('Please enter a phone number');
      return;
    }
    
    setIsChecking(true);
    setVerificationStatus('unknown');
    
    try {
      const response = await axios.post('/api/verify-whatsapp', {
        phone_number: phoneNumber
      });
      
      if (response.data.success && response.data.exists) {
        setVerificationStatus('verified');
        toast.success('Phone number is verified for WhatsApp messaging');
        if (onVerified) onVerified(true);
      } else {
        setVerificationStatus('failed');
        toast.error('This phone number is not available on WhatsApp');
        if (onVerified) onVerified(false);
      }
    } catch (error) {
      console.error('Error verifying WhatsApp:', error);
      setVerificationStatus('failed');
      toast.error('Failed to verify WhatsApp. Please try again.');
      if (onVerified) onVerified(false);
    } finally {
      setIsChecking(false);
    }
  };
  
  return (
    <div className="space-y-4">
      <div className="flex flex-col space-y-1.5">
        <Label htmlFor="whatsapp-phone">WhatsApp Phone Number</Label>
        <div className="flex items-center gap-2">
          <Input
            id="whatsapp-phone"
            placeholder="Enter your phone number with country code"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
          />
          <Button
            onClick={verifyWhatsApp}
            disabled={isChecking || !phoneNumber.trim()}
            className="shrink-0"
          >
            {isChecking ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              'Verify'
            )}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Enter your phone number with country code (e.g. +212XXXXXXXXX)
        </p>
      </div>
      
      {verificationStatus === 'verified' && (
        <div className="flex items-center gap-2 text-green-600 dark:text-green-500">
          <Check className="h-4 w-4" />
          <span className="text-sm">Phone number verified for WhatsApp messaging</span>
        </div>
      )}
      
      {verificationStatus === 'failed' && (
        <div className="flex items-center gap-2 text-destructive">
          <X className="h-4 w-4" />
          <span className="text-sm">This phone number is not available on WhatsApp</span>
        </div>
      )}
    </div>
  );
} 