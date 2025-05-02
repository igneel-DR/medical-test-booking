import { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Button } from './button';
import { toast } from 'sonner';
import axios from 'axios';

/**
 * @deprecated This component uses Stripe Checkout redirection. 
 * Please use the StripePaymentForm component instead which embeds the payment form directly.
 */
interface StripeCheckoutProps {
  testTypeId: number;
  laboratoryId: number;
  appointmentDate: string;
  appointmentTime: string;
  price: number;
  testName: string;
  disabled?: boolean;
}

/**
 * @deprecated This component uses Stripe Checkout redirection. 
 * Please use the StripePaymentForm component instead which embeds the payment form directly.
 */
export default function StripeCheckout({ 
  testTypeId, 
  laboratoryId, 
  appointmentDate, 
  appointmentTime,
  price,
  testName,
  disabled = false 
}: StripeCheckoutProps) {
  const [loading, setLoading] = useState(false);

  // Initialize Stripe with your public key
  const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_KEY);

  const handleCheckout = async () => {
    try {
      setLoading(true);
      
      // Create a checkout session
      const response = await axios.post('/create-checkout-session', {
        test_type_id: testTypeId,
        laboratory_id: laboratoryId,
        appointment_date: appointmentDate,
        appointment_time: appointmentTime,
      });
      
      // Load Stripe
      const stripe = await stripePromise;
      
      if (!stripe) {
        throw new Error('Failed to load Stripe');
      }
      
      // Redirect to Stripe Checkout
      const result = await stripe.redirectToCheckout({
        sessionId: response.data.id,
      });
      
      if (result.error) {
        throw new Error(result.error.message);
      }
      
    } catch (error) {
      console.error('Error creating checkout session:', error);
      toast.error('Unable to process payment');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="flex flex-col gap-2">
      <div className="text-sm text-muted-foreground mb-2">
        <span className="font-medium">Test:</span> {testName}<br />
        <span className="font-medium">Total Price:</span> ${Number(price).toFixed(2)}
      </div>
      
      <Button 
        onClick={handleCheckout} 
        disabled={disabled || loading}
        className="w-full"
      >
        {loading ? 'Processing...' : 'Proceed to Payment'}
      </Button>
    </div>
  );
} 