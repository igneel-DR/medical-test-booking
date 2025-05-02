import { useState } from 'react';
import { CardElement, useStripe, useElements, Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { Button } from './button';
import { toast } from 'sonner';
import axios from 'axios';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select';
import { Input } from './input';
import { Label } from './label';
import { CreditCard, Lock } from 'lucide-react';

// Initialize Stripe with your public key
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_KEY);

// Country options for the dropdown
const countries = [
  { code: 'US', name: 'United States' },
  { code: 'CA', name: 'Canada' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'AU', name: 'Australia' },
  { code: 'DE', name: 'Germany' },
  { code: 'FR', name: 'France' },
  { code: 'JP', name: 'Japan' },
  { code: 'CN', name: 'China' },
  { code: 'IN', name: 'India' },
  { code: 'BR', name: 'Brazil' },
  { code: 'MX', name: 'Mexico' },
  // Add more countries as needed
];

interface StripeFormProps {
  testTypeId: number;
  laboratoryId: number;
  appointmentDate: string;
  appointmentTime: string;
  price: number;
  testName: string;
  onPaymentSuccess: () => void;
  disabled?: boolean;
}

const StripeForm = ({ 
  testTypeId, 
  laboratoryId, 
  appointmentDate, 
  appointmentTime,
  price,
  testName,
  onPaymentSuccess,
  disabled = false 
}: StripeFormProps) => {
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('US');
  const stripe = useStripe();
  const elements = useElements();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) {
      // Stripe.js has not loaded yet
      return;
    }

    if (!name.trim()) {
      toast.error("Please enter your name");
      return;
    }

    if (!email.trim()) {
      toast.error("Please enter your email");
      return;
    }

    const cardElement = elements.getElement(CardElement);

    if (!cardElement) {
      toast.error("Card element not found");
      return;
    }

    try {
      setLoading(true);
      
      // Create payment intent on the server
      console.log('Creating payment intent with data:', {
        test_type_id: testTypeId,
        laboratory_id: laboratoryId,
        appointment_date: appointmentDate,
        appointment_time: appointmentTime,
      });
      
      const response = await axios.post('/api/create-payment-intent', {
        test_type_id: testTypeId,
        laboratory_id: laboratoryId,
        appointment_date: appointmentDate,
        appointment_time: appointmentTime,
      });
      
      console.log('Payment intent created:', response.data);
      const { clientSecret } = response.data;
      
      // Confirm the payment with Stripe.js
      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: {
            name,
            email,
            address: {
              country
            }
          }
        }
      });
      
      if (error) {
        console.error('Payment confirmation error:', error);
        throw new Error(error.message);
      }
      
      console.log('Payment succeeded:', paymentIntent);
      
      if (paymentIntent.status === 'succeeded') {
        // Send payment intent ID to backend to complete the appointment booking
        console.log('Sending payment success data to backend:', {
          payment_intent_id: paymentIntent.id,
          email: email,
          name: name,
          country: country
        });
        
        const successResponse = await axios.post('/api/payment-success', {
          payment_intent_id: paymentIntent.id,
          email: email,
          name: name,
          country: country
        });
        
        console.log('Backend processed payment:', successResponse.data);
        
        // Check if invoice was sent
        if (successResponse.data.invoice_sent) {
          toast.success(`Payment successful! An invoice has been sent to ${successResponse.data.email}`);
        } else {
          toast.success('Payment successful!');
        }
        
        onPaymentSuccess();
      }
      
    } catch (error) {
      console.error('Error processing payment:', error);
      toast.error('Unable to process payment: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const cardElementOptions = {
    style: {
      base: {
        fontSize: '16px',
        fontFamily: 'system-ui, sans-serif',
        color: '#32325d',
        '::placeholder': {
          color: '#aab7c4',
        },
        iconColor: '#6366f1',
      },
      invalid: {
        color: '#ef4444',
        iconColor: '#ef4444',
      },
    },
    hidePostalCode: true, // Hide the ZIP field as we'll use country instead
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="mb-5 bg-gradient-to-r from-indigo-50 to-blue-50 p-4 rounded-lg border border-indigo-100">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-800">{testName}</h3>
            <p className="text-2xl font-bold text-indigo-600">${Number(price).toFixed(2)}</p>
          </div>
          <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
            <CreditCard className="w-6 h-6 text-indigo-600" />
          </div>
        </div>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input 
              id="email" 
              type="email" 
              placeholder="your.email@example.com" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-1"
            />
          </div>
          
          <div>
            <Label htmlFor="name">Cardholder Name</Label>
            <Input 
              id="name" 
              type="text" 
              placeholder="John Smith" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="mt-1"
            />
          </div>
          
          <div>
            <Label htmlFor="card-element">Card Details</Label>
            <div className="mt-1 p-3 border rounded-md focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-indigo-500 transition-all">
              <CardElement id="card-element" options={cardElementOptions} />
            </div>
          </div>
          
          <div>
            <Label htmlFor="country">Country</Label>
            <Select
              value={country}
              onValueChange={setCountry}
            >
              <SelectTrigger id="country" className="mt-1">
                <SelectValue placeholder="Select your country" />
              </SelectTrigger>
              <SelectContent>
                {countries.map((country) => (
                  <SelectItem key={country.code} value={country.code}>
                    {country.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <div className="pt-2">
          <Button 
            type="submit"
            disabled={!stripe || disabled || loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3"
          >
            {loading ? 'Processing Payment...' : `Pay $${Number(price).toFixed(2)}`}
            {!loading && <Lock className="ml-2 h-4 w-4" />}
          </Button>
          <p className="text-xs text-center mt-2 text-gray-500">
            Secured by Stripe. Your payment information is encrypted.
          </p>
        </div>
      </form>
    </div>
  );
};

export default function StripePaymentForm(props: StripeFormProps) {
  return (
    <Elements stripe={stripePromise}>
      <StripeForm {...props} />
    </Elements>
  );
} 