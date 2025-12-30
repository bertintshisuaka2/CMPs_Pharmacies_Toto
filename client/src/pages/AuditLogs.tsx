import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Shield, Download, Filter } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useState, useMemo } from "react";
import { format } from "date-fns";
import { PageBanner } from "@/components/PageBanner";

const ACTION_COLORS: Record<string, string> = {
  CREATE_SALE: "bg-green-100 text-green-800",
  CREATE_INVENTORY: "bg-blue-100 text-blue-800",
  ADJUST_INVENTORY: "bg-yellow-100 text-yellow-800",
  CREATE_PURCHASE_ORDER: "bg-purple-100 text-purple-800",
  APPROVE_PURCHASE_ORDER: "bg-indigo-100 text-indigo-800",
  RECEIVE_PURCHASE_ORDER: "bg-teal-100 text-teal-800",
  CREATE_STOCK_TRANSFER: "bg-orange-100 text-orange-800",
  APPROVE_STOCK_TRANSFER: "bg-cyan-100 text-cyan-800",
  COMPLETE_STOCK_TRANSFER: "bg-emerald-100 text-emerald-800",
  CREATE_PRODUCT: "bg-pink-100 text-pink-800",
  UPDATE_PRODUCT: "bg-amber-100 text-amber-800",
  CREATE_EMPLOYEE: "bg-violet-100 text-violet-800",
  CREATE_SUPPLIER: "bg-fuchsia-100 text-fuchsia-800",
};

const ACTION_LABELS: Record<string, string> = {
  CREATE_SALE: "Vente créée",
  UPDATE_SALE: "Vente modifiée",
  DELETE_SALE: "Vente supprimée",
  CREATE_INVENTORY: "Stock créé",
  UPDATE_INVENTORY: "Stock modifié",
  ADJUST_INVENTORY: "Stock ajusté",
  DELETE_INVENTORY: "Stock supprimé",
  CREATE_PURCHASE_ORDER: "Bon de commande créé",
  UPDATE_PURCHASE_ORDER: "Bon de commande modifié",
  APPROVE_PURCHASE_ORDER: "Bon de commande approuvé",
  RECEIVE_PURCHASE_ORDER: "Bon de commande reçu",
  CANCEL_PURCHASE_ORDER: "Bon de commande annulé",
  CREATE_STOCK_TRANSFER: "Transfert créé",
  APPROVE_STOCK_TRANSFER: "Transfert approuvé",
  COMPLETE_STOCK_TRANSFER: "Transfert terminé",
  CANCEL_STOCK_TRANSFER: "Transfert annulé",
  CREATE_PRODUCT: "Produit créé",
  UPDATE_PRODUCT: "Produit modifié",
  DELETE_PRODUCT: "Produit supprimé",
  CREATE_EMPLOYEE: "Employé créé",
  UPDATE_EMPLOYEE: "Employé modifié",
  DELETE_EMPLOYEE: "Employé supprimé",
  CREATE_SUPPLIER: "Fournisseur créé",
  UPDATE_SUPPLIER: "Fournisseur modifié",
  DELETE_SUPPLIER: "Fournisseur supprimé",
  CREATE_LOCATION: "Emplacement créé",
  UPDATE_LOCATION: "Emplacement modifié",
  DELETE_LOCATION: "Emplacement supprimé",
};

const ENTITY_LABELS: Record<string, string> = {
  sale: "Vente",
  inventory: "Inventaire",
  purchase_order: "Bon de commande",
  stock_transfer: "Transfert",
  product: "Produit",
  employee: "Employé",
  supplier: "Fournisseur",
  location: "Emplacement",
};

export default function AuditLogs() {
  const { data: logs, isLoading } = trpc.auditLogs.list.useQuery();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterAction, setFilterAction] = useState<string>("all");
  const [filterEntity, setFilterEntity] = useState<string>("all");

  // Filter logs
  const filteredLogs = useMemo(() => {
    if (!logs) return [];
    
    return logs.filter((log: any) => {
      const matchesSearch = 
        log.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.userName?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesAction = filterAction === "all" || log.action === filterAction;
      const matchesEntity = filterEntity === "all" || log.entityType === filterEntity;
      
      return matchesSearch && matchesAction && matchesEntity;
    });
  }, [logs, searchTerm, filterAction, filterEntity]);

  // Export to CSV
  const handleExport = () => {
    if (!filteredLogs || filteredLogs.length === 0) return;
    
    const headers = ["Date/Heure", "Utilisateur", "Action", "Type", "Description"];
    const rows = filteredLogs.map((log: any) => [
      format(new Date(log.createdAt), "dd/MM/yyyy HH:mm:ss"),
      log.userName || "N/A",
      ACTION_LABELS[log.action] || log.action,
      ENTITY_LABELS[log.entityType] || log.entityType,
      log.description,
    ]);
    
    const csvContent = [
      headers.join(","),
      ...rows.map((row: any) => row.map((cell: any) => `"${cell}"`).join(","))
    ].join("\n");
    
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `audit_logs_${format(new Date(), "yyyyMMdd_HHmmss")}.csv`;
    link.click();
  };

  if (isLoading) {
    return (
      <div className="p-8 space-y-8">
        <PageBanner imageSrc="/audit-logs-banner.jpg" alt="Page Banner" />
        <Skeleton className="h-8 w-64 mb-2" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      <PageBanner imageSrc="/audit-logs-banner.jpg" alt="Audit Logs Banner" />
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Shield className="h-8 w-8 text-blue-600" />
          Journal d'audit
        </h1>
        <p className="text-muted-foreground">
          Suivi de toutes les opérations critiques pour la conformité et la responsabilité
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filtres et recherche</CardTitle>
          <CardDescription>
            Filtrez les journaux d'audit par action, type d'entité ou recherche de texte
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div>
              <Input
                placeholder="Rechercher..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div>
              <Select value={filterAction} onValueChange={setFilterAction}>
                <SelectTrigger>
                  <SelectValue placeholder="Toutes les actions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les actions</SelectItem>
                  <SelectItem value="CREATE_SALE">Vente créée</SelectItem>
                  <SelectItem value="ADJUST_INVENTORY">Stock ajusté</SelectItem>
                  <SelectItem value="CREATE_PURCHASE_ORDER">Bon de commande créé</SelectItem>
                  <SelectItem value="APPROVE_PURCHASE_ORDER">Bon de commande approuvé</SelectItem>
                  <SelectItem value="CREATE_STOCK_TRANSFER">Transfert créé</SelectItem>
                  <SelectItem value="COMPLETE_STOCK_TRANSFER">Transfert terminé</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Select value={filterEntity} onValueChange={setFilterEntity}>
                <SelectTrigger>
                  <SelectValue placeholder="Tous les types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les types</SelectItem>
                  <SelectItem value="sale">Vente</SelectItem>
                  <SelectItem value="inventory">Inventaire</SelectItem>
                  <SelectItem value="purchase_order">Bon de commande</SelectItem>
                  <SelectItem value="stock_transfer">Transfert</SelectItem>
                  <SelectItem value="product">Produit</SelectItem>
                  <SelectItem value="employee">Employé</SelectItem>
                  <SelectItem value="supplier">Fournisseur</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Button onClick={handleExport} variant="outline" className="w-full">
                <Download className="h-4 w-4 mr-2" />
                Exporter CSV
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Historique des opérations ({filteredLogs.length})</CardTitle>
          <CardDescription>
            Liste complète de toutes les opérations enregistrées
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date/Heure</TableHead>
                  <TableHead>Utilisateur</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>ID Entité</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLogs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground">
                      Aucun journal d'audit trouvé
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredLogs.map((log: any) => (
                    <TableRow key={log.id}>
                      <TableCell className="font-mono text-sm">
                        {format(new Date(log.createdAt), "dd/MM/yyyy HH:mm:ss")}
                      </TableCell>
                      <TableCell>{log.userName || "N/A"}</TableCell>
                      <TableCell>
                        <Badge className={ACTION_COLORS[log.action] || "bg-gray-100 text-gray-800"}>
                          {ACTION_LABELS[log.action] || log.action}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {ENTITY_LABELS[log.entityType] || log.entityType}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-md truncate">{log.description}</TableCell>
                      <TableCell className="font-mono text-sm">{log.entityId || "-"}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
