import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Alert, AlertDescription } from './ui/alert';
import { Shield, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { trpc } from '@/lib/trpc';

interface SettingsVerificationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onVerified: () => void;
}

export function SettingsVerificationDialog({
  open,
  onOpenChange,
  onVerified,
}: SettingsVerificationDialogProps) {
  const [step, setStep] = useState<'username' | 'code'>('username');
  const [username, setUsername] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const requestCodeMutation = trpc.verification.requestCode.useMutation();
  const verifyCodeMutation = trpc.verification.verifyCode.useMutation();

  const handleRequestCode = async () => {
    setError('');
    setSuccess('');

    if (username !== '6789796811') {
      setError('Nom d\'utilisateur incorrect. Seul l\'administrateur peut accéder aux paramètres.');
      return;
    }

    try {
      const result = await requestCodeMutation.mutateAsync({
        username,
        purpose: 'settings_access',
      });

      if (result.success) {
        setSuccess(`Code de vérification envoyé au ${result.phone}. Valide pendant 5 minutes.`);
        setStep('code');
      }
    } catch (err: any) {
      setError(err.message || 'Erreur lors de l\'envoi du code');
    }
  };

  const handleVerifyCode = async () => {
    setError('');
    setSuccess('');

    if (code.length !== 4) {
      setError('Le code doit contenir 4 chiffres');
      return;
    }

    try {
      const result = await verifyCodeMutation.mutateAsync({
        username,
        code,
        purpose: 'settings_access',
      });

      if (result.valid) {
        setSuccess('Vérification réussie! Accès autorisé.');
        setTimeout(() => {
          onVerified();
          onOpenChange(false);
          // Reset state
          setStep('username');
          setUsername('');
          setCode('');
          setError('');
          setSuccess('');
        }, 1000);
      } else {
        setError('Code incorrect ou expiré. Veuillez réessayer.');
        setCode('');
      }
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la vérification');
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    // Reset state
    setStep('username');
    setUsername('');
    setCode('');
    setError('');
    setSuccess('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            <DialogTitle>Vérification d'Accès Sécurisée</DialogTitle>
          </div>
          <DialogDescription>
            {step === 'username'
              ? 'Entrez votre nom d\'utilisateur pour recevoir un code de vérification'
              : 'Entrez le code à 4 chiffres envoyé à votre téléphone'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {step === 'username' ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="username">Nom d'Utilisateur</Label>
                <Input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Entrez votre nom d'utilisateur"
                  onKeyDown={(e) => e.key === 'Enter' && handleRequestCode()}
                  autoFocus
                />
                <p className="text-xs text-muted-foreground">
                  Utilisateur autorisé: 6789796811
                </p>
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {success && (
                <Alert className="border-green-500 bg-green-50 text-green-900">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <AlertDescription>{success}</AlertDescription>
                </Alert>
              )}

              <Button
                onClick={handleRequestCode}
                disabled={!username || requestCodeMutation.isPending}
                className="w-full"
              >
                {requestCodeMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Envoi en cours...
                  </>
                ) : (
                  'Envoyer le Code'
                )}
              </Button>
            </>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="code">Code de Vérification</Label>
                <Input
                  id="code"
                  type="text"
                  maxLength={4}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="Entrez le code à 4 chiffres"
                  onKeyDown={(e) => e.key === 'Enter' && handleVerifyCode()}
                  autoFocus
                  className="text-center text-2xl tracking-widest"
                />
                <p className="text-xs text-muted-foreground">
                  Code envoyé au +1-678-979-6811
                </p>
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {success && (
                <Alert className="border-green-500 bg-green-50 text-green-900">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <AlertDescription>{success}</AlertDescription>
                </Alert>
              )}

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setStep('username');
                    setCode('');
                    setError('');
                    setSuccess('');
                  }}
                  className="flex-1"
                >
                  Retour
                </Button>
                <Button
                  onClick={handleVerifyCode}
                  disabled={code.length !== 4 || verifyCodeMutation.isPending}
                  className="flex-1"
                >
                  {verifyCodeMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Vérification...
                    </>
                  ) : (
                    'Vérifier'
                  )}
                </Button>
              </div>
            </>
          )}
        </div>

        <div className="text-xs text-muted-foreground text-center">
          Pour assistance, contactez Bertin Tshisuaka<br />
          WhatsApp: +1-678-979-6811
        </div>
      </DialogContent>
    </Dialog>
  );
}
