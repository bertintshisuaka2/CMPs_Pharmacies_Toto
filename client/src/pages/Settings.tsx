import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Key, Shield, AlertCircle, CheckCircle2, Lock } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { SettingsVerificationDialog } from '@/components/SettingsVerificationDialog';
import { PageBanner } from "@/components/PageBanner";

export default function Settings() {
  const [isVerified, setIsVerified] = useState(false);
  const [showVerificationDialog, setShowVerificationDialog] = useState(false);

  const { data: mainPinData } = trpc.auth.getMainPin.useQuery();
  const { data: docPinData } = trpc.auth.getDocPin.useQuery();

  useEffect(() => {
    // Show verification dialog on mount
    setShowVerificationDialog(true);
  }, []);

  // Main System PIN state
  const [currentMainPin, setCurrentMainPin] = useState('');
  const [newMainPin, setNewMainPin] = useState('');
  const [confirmMainPin, setConfirmMainPin] = useState('');
  const [mainPinError, setMainPinError] = useState('');
  const [mainPinSuccess, setMainPinSuccess] = useState('');

  // Documentation PIN state
  const [currentDocPin, setCurrentDocPin] = useState('');
  const [newDocPin, setNewDocPin] = useState('');
  const [confirmDocPin, setConfirmDocPin] = useState('');
  const [docPinError, setDocPinError] = useState('');
  const [docPinSuccess, setDocPinSuccess] = useState('');

  const updateMainPinMutation = trpc.settings.updateMainPin.useMutation({
    onSuccess: () => {
      setMainPinSuccess('Code PIN principal mis à jour avec succès! Utilisez le nouveau PIN lors de votre prochaine connexion.');
      setMainPinError('');
      setCurrentMainPin('');
      setNewMainPin('');
      setConfirmMainPin('');
    },
    onError: (error) => {
      setMainPinError(error.message);
      setMainPinSuccess('');
    }
  });

  const updateDocPinMutation = trpc.settings.updateDocPin.useMutation({
    onSuccess: () => {
      setDocPinSuccess('Code PIN de documentation mis à jour avec succès!');
      setDocPinError('');
      setCurrentDocPin('');
      setNewDocPin('');
      setConfirmDocPin('');
    },
    onError: (error) => {
      setDocPinError(error.message);
      setDocPinSuccess('');
    }
  });

  const handleMainPinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMainPinError('');
    setMainPinSuccess('');

    // Validation
    if (currentMainPin.length !== 4 || newMainPin.length !== 4 || confirmMainPin.length !== 4) {
      setMainPinError('Tous les codes PIN doivent contenir exactement 4 chiffres');
      return;
    }

    if (!/^\d+$/.test(currentMainPin) || !/^\d+$/.test(newMainPin) || !/^\d+$/.test(confirmMainPin)) {
      setMainPinError('Les codes PIN ne doivent contenir que des chiffres');
      return;
    }

    if (newMainPin !== confirmMainPin) {
      setMainPinError('Le nouveau PIN et la confirmation ne correspondent pas');
      return;
    }

    if (currentMainPin === newMainPin) {
      setMainPinError('Le nouveau PIN doit être différent du PIN actuel');
      return;
    }

    updateMainPinMutation.mutate({
      currentPin: currentMainPin,
      newPin: newMainPin
    });
  };

  const handleDocPinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDocPinError('');
    setDocPinSuccess('');

    // Validation
    if (currentDocPin.length !== 4 || newDocPin.length !== 4 || confirmDocPin.length !== 4) {
      setDocPinError('Tous les codes PIN doivent contenir exactement 4 chiffres');
      return;
    }

    if (!/^\d+$/.test(currentDocPin) || !/^\d+$/.test(newDocPin) || !/^\d+$/.test(confirmDocPin)) {
      setDocPinError('Les codes PIN ne doivent contenir que des chiffres');
      return;
    }

    if (newDocPin !== confirmDocPin) {
      setDocPinError('Le nouveau PIN et la confirmation ne correspondent pas');
      return;
    }

    if (currentDocPin === newDocPin) {
      setDocPinError('Le nouveau PIN doit être différent du PIN actuel');
      return;
    }

    updateDocPinMutation.mutate({
      currentPin: currentDocPin,
      newPin: newDocPin
    });
  };

  return (
    <>
      <SettingsVerificationDialog
        open={showVerificationDialog}
        onOpenChange={setShowVerificationDialog}
        onVerified={() => setIsVerified(true)}
      />

      <div className="container mx-auto py-6 relative">
          <PageBanner imageSrc="/settings-banner.jpg" alt="Page Banner" />
        {!isVerified && (
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-10 flex items-center justify-center">
            <Card className="max-w-md">
              <CardHeader>
                <div className="flex items-center gap-2 justify-center">
                  <Lock className="h-8 w-8 text-muted-foreground" />
                  <CardTitle>Accès Protégé</CardTitle>
                </div>
                <CardDescription className="text-center">
                  Cette page est protégée. Veuillez vous authentifier pour accéder aux paramètres.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  onClick={() => setShowVerificationDialog(true)} 
                  className="w-full"
                >
                  <Shield className="mr-2 h-4 w-4" />
                  Vérifier l'Identité
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Paramètres</h1>
          <p className="text-muted-foreground">Gérer les paramètres de sécurité du système</p>
        </div>
        <Button variant="outline" onClick={() => window.history.back()}>
          Fermer
        </Button>
      </div>

      <div className="grid gap-6 max-w-4xl">
        {/* Main System PIN Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Key className="h-5 w-5" />
              <CardTitle>Code PIN Principal du Système</CardTitle>
            </div>
            <CardDescription>
              Modifier le code PIN à 4 chiffres requis pour accéder au système CMPS. 
              {mainPinData && `PIN actuel: ${mainPinData.pin}`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleMainPinSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="currentMainPin">PIN Actuel</Label>
                <Input
                  id="currentMainPin"
                  type="password"
                  maxLength={4}
                  value={currentMainPin}
                  onChange={(e) => setCurrentMainPin(e.target.value.replace(/\D/g, ''))}
                  placeholder={mainPinData ? `Entrez le PIN actuel (${mainPinData.pin})` : "Entrez le PIN actuel"}
                  className="max-w-xs"
                />
              </div>

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="newMainPin">Nouveau PIN</Label>
                <Input
                  id="newMainPin"
                  type="password"
                  maxLength={4}
                  value={newMainPin}
                  onChange={(e) => setNewMainPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="Entrez le nouveau PIN (4 chiffres)"
                  className="max-w-xs"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmMainPin">Confirmer le Nouveau PIN</Label>
                <Input
                  id="confirmMainPin"
                  type="password"
                  maxLength={4}
                  value={confirmMainPin}
                  onChange={(e) => setConfirmMainPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="Confirmez le nouveau PIN"
                  className="max-w-xs"
                />
              </div>

              {mainPinError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{mainPinError}</AlertDescription>
                </Alert>
              )}

              {mainPinSuccess && (
                <Alert className="border-green-500 bg-green-50">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">{mainPinSuccess}</AlertDescription>
                </Alert>
              )}

              <Button 
                type="submit" 
                disabled={updateMainPinMutation.isPending}
                className="w-full sm:w-auto"
              >
                {updateMainPinMutation.isPending ? 'Mise à jour...' : 'Mettre à Jour le PIN Principal'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Documentation PIN Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              <CardTitle>Code PIN de Documentation</CardTitle>
            </div>
            <CardDescription>
              Modifier le code PIN à 4 chiffres requis pour accéder à la documentation technique.
              {docPinData && `PIN actuel: ${docPinData.pin}`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleDocPinSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="currentDocPin">PIN Actuel</Label>
                <Input
                  id="currentDocPin"
                  type="password"
                  maxLength={4}
                  value={currentDocPin}
                  onChange={(e) => setCurrentDocPin(e.target.value.replace(/\D/g, ''))}
                  placeholder={docPinData ? `Entrez le PIN actuel (${docPinData.pin})` : "Entrez le PIN actuel"}
                  className="max-w-xs"
                />
              </div>

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="newDocPin">Nouveau PIN</Label>
                <Input
                  id="newDocPin"
                  type="password"
                  maxLength={4}
                  value={newDocPin}
                  onChange={(e) => setNewDocPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="Entrez le nouveau PIN (4 chiffres)"
                  className="max-w-xs"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmDocPin">Confirmer le Nouveau PIN</Label>
                <Input
                  id="confirmDocPin"
                  type="password"
                  maxLength={4}
                  value={confirmDocPin}
                  onChange={(e) => setConfirmDocPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="Confirmez le nouveau PIN"
                  className="max-w-xs"
                />
              </div>

              {docPinError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{docPinError}</AlertDescription>
                </Alert>
              )}

              {docPinSuccess && (
                <Alert className="border-green-500 bg-green-50">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">{docPinSuccess}</AlertDescription>
                </Alert>
              )}

              <Button 
                type="submit" 
                disabled={updateDocPinMutation.isPending}
                className="w-full sm:w-auto"
              >
                {updateDocPinMutation.isPending ? 'Mise à jour...' : 'Mettre à Jour le PIN de Documentation'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Security Notice */}
        <Card className="border-amber-200 bg-amber-50">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-amber-600" />
              <CardTitle className="text-amber-900">Note de Sécurité</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="text-sm text-amber-800 space-y-2">
            <p>• Les codes PIN doivent contenir exactement 4 chiffres</p>
            <p>• Conservez vos codes PIN en lieu sûr et ne les partagez pas</p>
            <p>• Après avoir changé le PIN principal, vous devrez utiliser le nouveau PIN lors de votre prochaine connexion</p>
            <p>• Le changement de PIN prend effet immédiatement pour tous les utilisateurs</p>
            <p>• En cas de perte du PIN, contactez Bertin Tshisuaka au 001-678-979-6811 (WhatsApp uniquement)</p>
          </CardContent>
        </Card>
      </div>
      </div>
    </>
  );
}
