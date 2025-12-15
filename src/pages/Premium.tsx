import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SpotifyLogo } from '@/components/SpotifyLogo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Check,
  Crown,
  Users,
  Home as HomeIcon,
  Sparkles,
  CreditCard,
  Lock,
  ArrowLeft,
  X,
  Smartphone,
  Loader2,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

interface Plan {
  id: string;
  name: string;
  price: string;
  priceInr: string;
  priceNum: number;
  period: string;
  description: string;
  features: string[];
  icon: React.ReactNode;
  popular?: boolean;
  color: string;
}

const plans: Plan[] = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    priceInr: '₹0',
    priceNum: 0,
    period: 'forever',
    description: 'Get started with music streaming',
    icon: <Sparkles className="h-6 w-6" />,
    color: 'zinc',
    features: [
      'Ad-supported listening',
      'Play music on shuffle',
      'Basic audio quality',
      'Listen on mobile only',
    ],
  },
  {
    id: 'individual',
    name: 'Individual',
    price: '$9.99',
    priceInr: '₹119',
    priceNum: 119,
    period: '/month',
    description: 'Ad-free music listening',
    icon: <Crown className="h-6 w-6" />,
    color: 'purple',
    popular: true,
    features: [
      'Ad-free music listening',
      'Download to listen offline',
      'Play songs in any order',
      'High audio quality',
      'Listen with friends in real time',
      'Organize listening queue',
    ],
  },
  {
    id: 'duo',
    name: 'Duo',
    price: '$12.99',
    priceInr: '₹149',
    priceNum: 149,
    period: '/month',
    description: '2 Premium accounts',
    icon: <Users className="h-6 w-6" />,
    color: 'blue',
    features: [
      '2 Premium accounts',
      'For couples who live together',
      'Ad-free music listening',
      'Download to listen offline',
      'Play songs in any order',
      'Duo Mix: playlist for two',
    ],
  },
  {
    id: 'family',
    name: 'Family',
    price: '$15.99',
    priceInr: '₹179',
    priceNum: 179,
    period: '/month',
    description: 'Up to 6 Premium accounts',
    icon: <HomeIcon className="h-6 w-6" />,
    color: 'orange',
    features: [
      'Up to 6 Premium accounts',
      'Block explicit music',
      'Ad-free music listening',
      'Download to listen offline',
      'Play songs in any order',
      'Family Mix: playlist for family',
    ],
  },
];

type PaymentMethod = 'card' | 'upi' | 'phonepe' | 'googlepay' | 'paytm' | 'netbanking';

interface PaymentForm {
  cardNumber: string;
  cardName: string;
  expiry: string;
  cvv: string;
  upiId: string;
  phoneNumber: string;
}

interface FormErrors {
  cardNumber?: string;
  cardName?: string;
  expiry?: string;
  cvv?: string;
  upiId?: string;
  phoneNumber?: string;
}

export default function Premium() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [processing, setProcessing] = useState(false);
  const [paymentStep, setPaymentStep] = useState<'form' | 'processing' | 'success'>('form');
  const [paymentForm, setPaymentForm] = useState<PaymentForm>({
    cardNumber: '',
    cardName: '',
    expiry: '',
    cvv: '',
    upiId: '',
    phoneNumber: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});


  const paymentMethods = [
    { id: 'upi' as PaymentMethod, name: 'UPI', icon: '₹', description: 'Pay using any UPI app' },
    { id: 'phonepe' as PaymentMethod, name: 'PhonePe', icon: '📱', description: 'PhonePe wallet or UPI' },
    { id: 'googlepay' as PaymentMethod, name: 'Google Pay', icon: '🔵', description: 'GPay UPI payment' },
    { id: 'paytm' as PaymentMethod, name: 'Paytm', icon: '💳', description: 'Paytm wallet or UPI' },
    { id: 'card' as PaymentMethod, name: 'Card', icon: '💳', description: 'Credit or Debit card' },
    { id: 'netbanking' as PaymentMethod, name: 'Net Banking', icon: '🏦', description: 'All major banks' },
  ];

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    return parts.length ? parts.join(' ') : value;
  };

  const formatExpiry = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  const formatPhoneNumber = (value: string) => {
    return value.replace(/[^0-9]/g, '').slice(0, 10);
  };

  const validateUpiId = (upiId: string): boolean => {
    // UPI ID format: username@bankname
    const upiRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z]{3,}$/;
    return upiRegex.test(upiId);
  };

  const validatePhoneNumber = (phone: string): boolean => {
    return /^[6-9]\d{9}$/.test(phone);
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (paymentMethod === 'card') {
      // Card number validation (16 digits)
      const cardNum = paymentForm.cardNumber.replace(/\s/g, '');
      if (!cardNum) {
        newErrors.cardNumber = 'Card number is required';
      } else if (cardNum.length !== 16) {
        newErrors.cardNumber = 'Card number must be 16 digits';
      } else if (!/^\d+$/.test(cardNum)) {
        newErrors.cardNumber = 'Invalid card number';
      }

      // Card name validation
      if (!paymentForm.cardName.trim()) {
        newErrors.cardName = 'Name on card is required';
      } else if (paymentForm.cardName.trim().length < 3) {
        newErrors.cardName = 'Please enter full name';
      }

      // Expiry validation
      const expiryParts = paymentForm.expiry.split('/');
      if (!paymentForm.expiry) {
        newErrors.expiry = 'Expiry date is required';
      } else if (expiryParts.length !== 2 || expiryParts[0].length !== 2 || expiryParts[1].length !== 2) {
        newErrors.expiry = 'Invalid format (MM/YY)';
      } else {
        const month = parseInt(expiryParts[0]);
        const year = parseInt('20' + expiryParts[1]);
        const now = new Date();
        if (month < 1 || month > 12) {
          newErrors.expiry = 'Invalid month';
        } else if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) {
          newErrors.expiry = 'Card has expired';
        }
      }

      // CVV validation
      if (!paymentForm.cvv) {
        newErrors.cvv = 'CVV is required';
      } else if (!/^\d{3,4}$/.test(paymentForm.cvv)) {
        newErrors.cvv = 'CVV must be 3-4 digits';
      }
    } else if (paymentMethod === 'upi' || paymentMethod === 'netbanking') {
      if (!paymentForm.upiId.trim()) {
        newErrors.upiId = 'UPI ID is required';
      } else if (!validateUpiId(paymentForm.upiId)) {
        newErrors.upiId = 'Invalid UPI ID (e.g., name@upi)';
      }
    } else if (['phonepe', 'googlepay', 'paytm'].includes(paymentMethod)) {
      if (!paymentForm.phoneNumber.trim()) {
        newErrors.phoneNumber = 'Phone number is required';
      } else if (!validatePhoneNumber(paymentForm.phoneNumber)) {
        newErrors.phoneNumber = 'Invalid phone number (10 digits starting with 6-9)';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSelectPlan = (plan: Plan) => {
    if (plan.id === 'free') {
      if (user) {
        toast({ title: 'You already have a free account!' });
      } else {
        navigate('/auth?mode=signup');
      }
      return;
    }
    setSelectedPlan(plan);
    setShowCheckout(true);
    setPaymentStep('form');
  };

  const handlePayment = async () => {
    if (!validateForm()) return;

    setProcessing(true);
    setPaymentStep('processing');

    // Simulate payment processing with steps
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    // Simulate OTP/verification step for UPI apps
    if (['phonepe', 'googlepay', 'paytm'].includes(paymentMethod)) {
      toast({
        title: 'Opening payment app...',
        description: `Complete payment in ${paymentMethod === 'phonepe' ? 'PhonePe' : paymentMethod === 'googlepay' ? 'Google Pay' : 'Paytm'}`,
      });
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }

    // Simulate final processing
    await new Promise((resolve) => setTimeout(resolve, 1000));

    setProcessing(false);
    setPaymentStep('success');

    toast({
      title: 'Payment Successful! 🎉',
      description: `You are now subscribed to ${selectedPlan?.name} Premium!`,
    });
  };

  const handleGoToApp = () => {
    navigate('/app');
  };

  const resetCheckout = () => {
    setShowCheckout(false);
    setPaymentStep('form');
    setPaymentForm({
      cardNumber: '',
      cardName: '',
      expiry: '',
      cvv: '',
      upiId: '',
      phoneNumber: '',
    });
    setErrors({});
  };


  // Success Screen
  if (showCheckout && paymentStep === 'success' && selectedPlan) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center">
          <div className="w-20 h-20 bg-[#1DB954] rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
            <CheckCircle className="h-10 w-10 text-black" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Welcome to Premium! 🎉</h1>
          <p className="text-zinc-400 mb-6">
            Your {selectedPlan.name} subscription is now active
          </p>
          
          <Card className="bg-zinc-900 border-zinc-800 mb-6">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-zinc-400">Plan</span>
                <span className="font-semibold">{selectedPlan.name}</span>
              </div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-zinc-400">Amount paid</span>
                <span className="font-semibold text-[#1DB954]">{selectedPlan.priceInr}</span>
              </div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-zinc-400">Payment method</span>
                <span className="font-semibold capitalize">{paymentMethod}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Transaction ID</span>
                <span className="font-mono text-sm">TXN{Date.now()}</span>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-3">
            <Button
              onClick={handleGoToApp}
              className="w-full bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold py-6 rounded-full"
            >
              Start Listening
            </Button>
            <p className="text-xs text-zinc-500">
              A confirmation email has been sent to your registered email address
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Processing Screen
  if (showCheckout && paymentStep === 'processing' && selectedPlan) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center">
          <div className="w-20 h-20 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-6">
            <Loader2 className="h-10 w-10 text-[#1DB954] animate-spin" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Processing Payment...</h1>
          <p className="text-zinc-400 mb-6">
            {['phonepe', 'googlepay', 'paytm'].includes(paymentMethod)
              ? 'Complete the payment in your app'
              : 'Please wait while we process your payment'}
          </p>
          
          <div className="bg-zinc-900 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-zinc-400">Amount</span>
              <span className="font-bold text-xl">{selectedPlan.priceInr}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-400">Method</span>
              <span className="capitalize">{paymentMethod}</span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 text-zinc-500 text-sm">
            <Lock className="h-4 w-4" />
            <span>Secured by 256-bit encryption</span>
          </div>
        </div>
      </div>
    );
  }


  // Checkout Screen
  if (showCheckout && selectedPlan) {
    return (
      <div className="min-h-screen bg-black text-white">
        <nav className="bg-black border-b border-zinc-800 px-6 py-4">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <button
              onClick={resetCheckout}
              className="flex items-center gap-2 text-zinc-400 hover:text-white"
            >
              <ArrowLeft className="h-5 w-5" />
              Back to plans
            </button>
            <SpotifyLogo size="sm" showText={false} />
            <button onClick={resetCheckout} className="text-zinc-400 hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>
        </nav>

        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Order Summary */}
            <div>
              <h2 className="text-2xl font-bold mb-6">Order Summary</h2>
              <Card className="bg-zinc-900 border-zinc-800">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4 mb-6">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center ${
                        selectedPlan.color === 'purple'
                          ? 'bg-purple-600'
                          : selectedPlan.color === 'blue'
                            ? 'bg-blue-600'
                            : selectedPlan.color === 'orange'
                              ? 'bg-orange-600'
                              : 'bg-zinc-700'
                      }`}
                    >
                      {selectedPlan.icon}
                    </div>
                    <div>
                      <h3 className="font-bold text-white">Spotify {selectedPlan.name}</h3>
                      <p className="text-zinc-400 text-sm">{selectedPlan.description}</p>
                    </div>
                  </div>

                  <div className="border-t border-zinc-800 pt-4 space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-zinc-400">Plan price</span>
                      <span>{selectedPlan.priceInr}/month</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-zinc-400">GST (18%)</span>
                      <span>₹{Math.round(selectedPlan.priceNum * 0.18)}</span>
                    </div>
                    <div className="flex justify-between text-sm border-t border-zinc-800 pt-3">
                      <span className="font-bold">Total</span>
                      <span className="font-bold text-[#1DB954]">
                        ₹{Math.round(selectedPlan.priceNum * 1.18)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="mt-6 space-y-3">
                <div className="flex items-center gap-2 text-zinc-400 text-sm">
                  <Lock className="h-4 w-4" />
                  <span>100% secure payment</span>
                </div>
                <div className="flex items-center gap-2 text-zinc-400 text-sm">
                  <CheckCircle className="h-4 w-4 text-[#1DB954]" />
                  <span>Cancel anytime</span>
                </div>
              </div>
            </div>

            {/* Payment Methods */}
            <div>
              <h2 className="text-2xl font-bold mb-6">Payment Method</h2>
              
              {/* Payment Method Selection */}
              <div className="grid grid-cols-3 gap-2 mb-6">
                {paymentMethods.map((method) => (
                  <button
                    key={method.id}
                    onClick={() => {
                      setPaymentMethod(method.id);
                      setErrors({});
                    }}
                    className={`p-3 rounded-lg border text-center transition-all ${
                      paymentMethod === method.id
                        ? 'border-[#1DB954] bg-[#1DB954]/10'
                        : 'border-zinc-700 hover:border-zinc-600'
                    }`}
                  >
                    <div className="text-2xl mb-1">{method.icon}</div>
                    <div className="text-xs font-medium">{method.name}</div>
                  </button>
                ))}
              </div>

              {/* Payment Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handlePayment();
                }}
                className="space-y-4"
              >
                {/* UPI Payment */}
                {(paymentMethod === 'upi' || paymentMethod === 'netbanking') && (
                  <div>
                    <Label className="text-white">UPI ID</Label>
                    <Input
                      placeholder="yourname@upi"
                      value={paymentForm.upiId}
                      onChange={(e) => setPaymentForm({ ...paymentForm, upiId: e.target.value.toLowerCase() })}
                      className={`bg-zinc-800 border-zinc-700 text-white ${errors.upiId ? 'border-red-500' : ''}`}
                    />
                    {errors.upiId && <p className="text-red-500 text-xs mt-1">{errors.upiId}</p>}
                    <p className="text-zinc-500 text-xs mt-2">
                      Enter your UPI ID linked to any bank account
                    </p>
                  </div>
                )}

                {/* Phone Payment (PhonePe, GPay, Paytm) */}
                {['phonepe', 'googlepay', 'paytm'].includes(paymentMethod) && (
                  <div>
                    <Label className="text-white">Mobile Number</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400">+91</span>
                      <Input
                        placeholder="9876543210"
                        value={paymentForm.phoneNumber}
                        onChange={(e) => setPaymentForm({ ...paymentForm, phoneNumber: formatPhoneNumber(e.target.value) })}
                        className={`bg-zinc-800 border-zinc-700 text-white pl-12 ${errors.phoneNumber ? 'border-red-500' : ''}`}
                        maxLength={10}
                      />
                    </div>
                    {errors.phoneNumber && <p className="text-red-500 text-xs mt-1">{errors.phoneNumber}</p>}
                    <p className="text-zinc-500 text-xs mt-2">
                      {paymentMethod === 'phonepe' && 'A payment request will be sent to your PhonePe app'}
                      {paymentMethod === 'googlepay' && 'A payment request will be sent to your Google Pay app'}
                      {paymentMethod === 'paytm' && 'A payment request will be sent to your Paytm app'}
                    </p>
                  </div>
                )}

                {/* Card Payment */}
                {paymentMethod === 'card' && (
                  <>
                    <div>
                      <Label className="text-white">Card Number</Label>
                      <div className="relative">
                        <Input
                          placeholder="1234 5678 9012 3456"
                          value={paymentForm.cardNumber}
                          onChange={(e) =>
                            setPaymentForm({ ...paymentForm, cardNumber: formatCardNumber(e.target.value) })
                          }
                          maxLength={19}
                          className={`bg-zinc-800 border-zinc-700 text-white pl-10 ${errors.cardNumber ? 'border-red-500' : ''}`}
                        />
                        <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                      </div>
                      {errors.cardNumber && <p className="text-red-500 text-xs mt-1">{errors.cardNumber}</p>}
                    </div>

                    <div>
                      <Label className="text-white">Name on Card</Label>
                      <Input
                        placeholder="John Doe"
                        value={paymentForm.cardName}
                        onChange={(e) => setPaymentForm({ ...paymentForm, cardName: e.target.value })}
                        className={`bg-zinc-800 border-zinc-700 text-white ${errors.cardName ? 'border-red-500' : ''}`}
                      />
                      {errors.cardName && <p className="text-red-500 text-xs mt-1">{errors.cardName}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-white">Expiry Date</Label>
                        <Input
                          placeholder="MM/YY"
                          value={paymentForm.expiry}
                          onChange={(e) =>
                            setPaymentForm({ ...paymentForm, expiry: formatExpiry(e.target.value) })
                          }
                          maxLength={5}
                          className={`bg-zinc-800 border-zinc-700 text-white ${errors.expiry ? 'border-red-500' : ''}`}
                        />
                        {errors.expiry && <p className="text-red-500 text-xs mt-1">{errors.expiry}</p>}
                      </div>
                      <div>
                        <Label className="text-white">CVV</Label>
                        <Input
                          placeholder="123"
                          type="password"
                          value={paymentForm.cvv}
                          onChange={(e) =>
                            setPaymentForm({ ...paymentForm, cvv: e.target.value.replace(/\D/g, '') })
                          }
                          maxLength={4}
                          className={`bg-zinc-800 border-zinc-700 text-white ${errors.cvv ? 'border-red-500' : ''}`}
                        />
                        {errors.cvv && <p className="text-red-500 text-xs mt-1">{errors.cvv}</p>}
                      </div>
                    </div>
                  </>
                )}

                <Button
                  type="submit"
                  disabled={processing}
                  className="w-full bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold py-6 rounded-full mt-6"
                >
                  {processing ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    `Pay ₹${Math.round(selectedPlan.priceNum * 1.18)}`
                  )}
                </Button>

                <div className="flex items-center justify-center gap-4 mt-4">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/UPI-Logo-vector.svg/1200px-UPI-Logo-vector.svg.png" alt="UPI" className="h-6 opacity-50" />
                  <div className="text-zinc-600 text-xs">|</div>
                  <span className="text-zinc-500 text-xs">Secured by RBI guidelines</span>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }


  // Main Premium Page
  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/90 backdrop-blur-sm border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/">
            <SpotifyLogo size="sm" />
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <Link to="/premium" className="text-white font-semibold">
              Premium
            </Link>
            <Link to="/support" className="text-zinc-300 hover:text-white transition">
              Support
            </Link>
            <Link to="/download" className="text-zinc-300 hover:text-white transition">
              Download
            </Link>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <Link to="/app">
                <Button className="bg-white text-black hover:bg-zinc-200 rounded-full px-8">
                  Open App
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/auth?mode=signup">
                  <Button variant="ghost" className="text-zinc-300 hover:text-white">
                    Sign up
                  </Button>
                </Link>
                <Link to="/auth?mode=login">
                  <Button className="bg-white text-black hover:bg-zinc-200 rounded-full px-8">
                    Log in
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-16 px-6 bg-gradient-to-b from-purple-900 via-purple-800 to-black">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6">Get Premium free for 1 month</h1>
          <p className="text-xl text-zinc-300 mb-4">
            Enjoy ad-free music, offline listening, and more. Cancel anytime.
          </p>
          <div className="flex items-center justify-center gap-4 text-sm text-zinc-400">
            <span className="flex items-center gap-1">
              <Smartphone className="h-4 w-4" />
              UPI
            </span>
            <span>•</span>
            <span>PhonePe</span>
            <span>•</span>
            <span>Google Pay</span>
            <span>•</span>
            <span>Paytm</span>
            <span>•</span>
            <span>Cards</span>
          </div>
        </div>
      </section>

      {/* Plans */}
      <section className="py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">Pick your Premium</h2>
          <p className="text-zinc-400 text-center mb-12">
            Listen without limits on your phone, speaker, and other devices.
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {plans.map((plan) => (
              <Card
                key={plan.id}
                className={`bg-zinc-900 border-zinc-800 relative overflow-hidden cursor-pointer transition-all hover:scale-105 ${
                  selectedPlan?.id === plan.id ? 'ring-2 ring-[#1DB954]' : ''
                }`}
                onClick={() => setSelectedPlan(plan)}
              >
                {plan.popular && (
                  <div className="absolute top-0 right-0 bg-[#1DB954] text-black text-xs font-bold px-3 py-1 rounded-bl-lg">
                    MOST POPULAR
                  </div>
                )}
                <CardHeader>
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 ${
                      plan.color === 'purple'
                        ? 'bg-purple-600'
                        : plan.color === 'blue'
                          ? 'bg-blue-600'
                          : plan.color === 'orange'
                            ? 'bg-orange-600'
                            : 'bg-zinc-700'
                    }`}
                  >
                    {plan.icon}
                  </div>
                  <CardTitle className="text-white text-xl">{plan.name}</CardTitle>
                  <div className="mt-2">
                    <span className="text-3xl font-bold">{plan.priceInr}</span>
                    <span className="text-zinc-400">{plan.period}</span>
                  </div>
                  <p className="text-zinc-400 text-sm mt-2">{plan.description}</p>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <Check className="h-5 w-5 text-[#1DB954] flex-shrink-0 mt-0.5" />
                        <span className="text-zinc-300">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectPlan(plan);
                    }}
                    className={`w-full mt-6 rounded-full font-bold ${
                      plan.id === 'free'
                        ? 'bg-white text-black hover:bg-zinc-200'
                        : 'bg-[#1DB954] hover:bg-[#1ed760] text-black'
                    }`}
                  >
                    {plan.id === 'free' ? 'Sign up free' : 'Get started'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Payment Methods Banner */}
      <section className="py-12 px-6 bg-zinc-900">
        <div className="max-w-4xl mx-auto">
          <h3 className="text-xl font-bold text-center mb-6">Accepted Payment Methods</h3>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <div className="flex items-center gap-2 bg-zinc-800 px-4 py-2 rounded-lg">
              <span className="text-2xl">₹</span>
              <span>UPI</span>
            </div>
            <div className="flex items-center gap-2 bg-zinc-800 px-4 py-2 rounded-lg">
              <span className="text-2xl">📱</span>
              <span>PhonePe</span>
            </div>
            <div className="flex items-center gap-2 bg-zinc-800 px-4 py-2 rounded-lg">
              <span className="text-2xl">🔵</span>
              <span>Google Pay</span>
            </div>
            <div className="flex items-center gap-2 bg-zinc-800 px-4 py-2 rounded-lg">
              <span className="text-2xl">💳</span>
              <span>Paytm</span>
            </div>
            <div className="flex items-center gap-2 bg-zinc-800 px-4 py-2 rounded-lg">
              <CreditCard className="h-5 w-5" />
              <span>Cards</span>
            </div>
            <div className="flex items-center gap-2 bg-zinc-800 px-4 py-2 rounded-lg">
              <span className="text-2xl">🏦</span>
              <span>Net Banking</span>
            </div>
          </div>
        </div>
      </section>

      {/* Terms */}
      <section className="py-12 px-6 bg-black">
        <div className="max-w-4xl mx-auto text-center text-zinc-500 text-sm">
          <p className="mb-4">
            Premium free for 1 month, then {plans[1].priceInr} per month after. Offer available only to users who
            are new to Premium. Terms apply.
          </p>
          <p>Prices may vary. Cancel anytime. All payments are processed securely.</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 bg-black border-t border-zinc-800">
        <div className="max-w-6xl mx-auto text-center text-zinc-500 text-sm">
          © 2024 Spotify Clone. This is a demo project.
        </div>
      </footer>
    </div>
  );
}
