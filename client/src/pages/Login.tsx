import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '../contexts/AuthContext';
import { trpc } from '@/lib/trpc';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Lock, AlertCircle, BookOpen } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../components/ui/dialog';

export default function Login() {
  const [pin, setPin] = useState(['', '', '', '']);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showDocDialog, setShowDocDialog] = useState(false);
  const [docPin, setDocPin] = useState(['', '', '', '']);
  const [docError, setDocError] = useState('');
  const { login, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const inputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];

  useEffect(() => {
    // If already authenticated, redirect to dashboard
    if (isAuthenticated) {
      setLocation('/');
    }
  }, [isAuthenticated, setLocation]);

  useEffect(() => {
    // Focus first input on mount
    inputRefs[0].current?.focus();
  }, []);

  const handlePinChange = (index: number, value: string) => {
    // Only allow digits
    if (value && !/^\d$/.test(value)) {
      return;
    }

    const newPin = [...pin];
    newPin[index] = value;
    setPin(newPin);
    setError('');

    // Auto-focus next input
    if (value && index < 3) {
      inputRefs[index + 1].current?.focus();
    }

    // Auto-submit when all 4 digits are entered
    if (index === 3 && value) {
      const fullPin = newPin.join('');
      handleSubmit(fullPin);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    // Handle backspace
    if (e.key === 'Backspace' && !pin[index] && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').trim();
    
    if (/^\d{4}$/.test(pastedData)) {
      const digits = pastedData.split('');
      setPin(digits);
      inputRefs[3].current?.focus();
      handleSubmit(pastedData);
    }
  };

  const handleDocPinChange = (index: number, value: string) => {
    if (value && !/^\d$/.test(value)) {
      return;
    }

    const newPin = [...docPin];
    newPin[index] = value;
    setDocPin(newPin);
    setDocError('');

    if (value && index < 3) {
      inputRefs[index + 1].current?.focus();
    }

    if (index === 3 && value) {
      const fullPin = newPin.join('');
      handleDocSubmit(fullPin);
    }
  };

  const { data: docPinData } = trpc.auth.getDocPin.useQuery();

  const handleDocSubmit = (pinValue?: string) => {
    const fullPin = pinValue || docPin.join('');
    
    if (fullPin.length !== 4) {
      setDocError('Veuillez entrer un code PIN à 4 chiffres');
      return;
    }

    if (docPinData && fullPin === docPinData.pin) {
      setShowDocDialog(false);
      setLocation('/documentation');
    } else {
      setDocError('Code PIN incorrect. Pour assistance, contactez BERTIN TSHISUAKA via WhatsApp (texte uniquement) au 001-678-979-6811');
      setDocPin(['', '', '', '']);
      inputRefs[0].current?.focus();
    }
  };

  const handleSubmit = (pinValue?: string) => {
    const fullPin = pinValue || pin.join('');
    
    if (fullPin.length !== 4) {
      setError('Veuillez entrer un code PIN à 4 chiffres');
      return;
    }

    setIsLoading(true);
    
    // Simulate a small delay for better UX
    setTimeout(() => {
      const success = login(fullPin);
      
      if (success) {
        setLocation('/');
      } else {
        setError('Code PIN incorrect. Pour assistance, contactez BERTIN TSHISUAKA via WhatsApp (texte uniquement) au 001-678-979-6811');
        setPin(['', '', '', '']);
        inputRefs[0].current?.focus();
      }
      
      setIsLoading(false);
    }, 300);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="w-full max-w-md">
        {/* CMPS Header */}
        <div className="text-center mb-8">
          <div className="mb-4">
            <img 
              src="/profile-photo.jpg" 
              alt="Professional" 
              className="w-24 h-24 rounded-full mx-auto object-cover border-4 border-slate-700 shadow-lg"
            />
          </div>
          <h1 className="text-3xl font-bold text-slate-800 mb-2">CMPS - Pharmacie</h1>
          <p className="text-slate-600 mb-1">Votre pharmacie dans la ville</p>
          <p className="text-sm text-slate-500 font-medium">Powered by Divalaser Software Solution</p>
        </div>

        {/* Login Card */}
        <Card className="shadow-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Connexion sécurisée</CardTitle>
            <CardDescription className="space-y-1">
              <span className="block">Entrez votre code PIN à 4 chiffres pour accéder au système</span>
              <span className="block text-xs text-slate-400 mt-2">Secured by Divalaser Software Solution</span>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* PIN Input */}
            <div className="flex justify-center gap-3">
              {pin.map((digit, index) => (
                <Input
                  key={index}
                  ref={inputRefs[index]}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handlePinChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  onPaste={index === 0 ? handlePaste : undefined}
                  className="w-16 h-16 text-center text-2xl font-bold"
                  disabled={isLoading}
                />
              ))}
            </div>

            {/* Error Message */}
            {error && (
              <div className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-md">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p className="text-sm">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <Button
              onClick={() => handleSubmit()}
              disabled={pin.join('').length !== 4 || isLoading}
              className="w-full h-12 text-lg"
            >
              {isLoading ? 'Vérification...' : 'Se connecter'}
            </Button>

            {/* Info Text */}
            <p className="text-center text-sm text-slate-500">
              Lubumbashi, RD Congo • cmps.pharma@gmail.com
            </p>
          </CardContent>
        </Card>

        {/* Documentation Button */}
        <div className="mt-6">
          <Button
            variant="outline"
            onClick={() => {
              setShowDocDialog(true);
              setDocPin(['', '', '', '']);
              setDocError('');
              setTimeout(() => inputRefs[0].current?.focus(), 100);
            }}
            className="w-full gap-2"
          >
            <BookOpen className="w-4 h-4" />
            Documentation
          </Button>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-slate-600 mt-6">
          Système CMPS - Gestion Pharmaceutique
        </p>

        {/* Documentation PIN Dialog */}
        <Dialog open={showDocDialog} onOpenChange={setShowDocDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Accès à la Documentation</DialogTitle>
              <DialogDescription>
                Entrez le code PIN à 4 chiffres pour accéder à la documentation technique
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="flex justify-center gap-3">
                {docPin.map((digit, index) => (
                  <Input
                    key={index}
                    ref={inputRefs[index]}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleDocPinChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    className="w-14 h-14 text-center text-xl font-bold"
                  />
                ))}
              </div>
              {docError && (
                <div className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-md">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <p className="text-sm">{docError}</p>
                </div>
              )}
              <Button
                onClick={() => handleDocSubmit()}
                disabled={docPin.join('').length !== 4}
                className="w-full"
              >
                Accéder
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
