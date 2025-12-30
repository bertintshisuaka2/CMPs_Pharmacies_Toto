import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Users, Package, AlertTriangle, Calendar, TrendingUp, BarChart3, PieChart as PieChartIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { useMemo } from "react";

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function Dashboard() {
  const { data: stats, isLoading } = trpc.dashboard.stats.useQuery();
  const { data: lowStock } = trpc.inventory.lowStock.useQuery();
  const { data: expiring } = trpc.inventory.expiring.useQuery();
  const { data: salesList } = trpc.sales.list.useQuery();
  const { data: inventory } = trpc.inventory.list.useQuery();
  const { data: locations } = trpc.locations.list.useQuery();

  // Calculate sales trend by month (last 6 months)
  const salesTrendData = useMemo(() => {
    if (!salesList) return [];
    
    const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
    const monthlySales: Record<string, number> = {};
    
    salesList.forEach((sale) => {
      const date = new Date(sale.sale.saleDate);
      const monthKey = `${months[date.getMonth()]} ${date.getFullYear()}`;
      monthlySales[monthKey] = (monthlySales[monthKey] || 0) + parseFloat(sale.sale.totalAmount);
    });
    
    return Object.entries(monthlySales)
      .map(([month, total]) => ({ month, total: Math.round(total) }))
      .slice(-6);
  }, [salesList]);

  // Calculate top 10 selling products (using inventory data as proxy)
  const topProductsData = useMemo(() => {
    if (!inventory) return [];
    
    // Group by product and sum quantities across all locations
    const productStock: Record<string, { name: string; quantity: number }> = {};
    
    inventory.forEach((item) => {
      const productName = item.product?.name || 'Inconnu';
      if (!productStock[productName]) {
        productStock[productName] = { name: productName, quantity: 0 };
      }
      productStock[productName].quantity += item.inventory.quantity;
    });
    
    return Object.values(productStock)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10);
  }, [inventory]);

  // Calculate inventory distribution by location
  const inventoryByLocationData = useMemo(() => {
    if (!inventory || !locations) return [];
    
    const locationStock: Record<number, { name: string; value: number }> = {};
    
    inventory.forEach((item) => {
      const locationId = item.inventory.locationId;
      const location = locations.find(l => l.id === locationId);
      if (location) {
        if (!locationStock[locationId]) {
          locationStock[locationId] = { name: location.name, value: 0 };
        }
        locationStock[locationId].value += item.inventory.quantity;
      }
    });
    
    return Object.values(locationStock);
  }, [inventory, locations]);

  // Calculate expiring products timeline (30, 60, 90 days)
  const expiringTimelineData = useMemo(() => {
    if (!inventory) return [];
    
    const now = new Date();
    const timeline = [
      { period: '0-30 jours', count: 0 },
      { period: '31-60 jours', count: 0 },
      { period: '61-90 jours', count: 0 },
      { period: '90+ jours', count: 0 },
    ];
    
    inventory.forEach((item) => {
      if (item.inventory.expiryDate) {
        const expiryDate = new Date(item.inventory.expiryDate);
        const daysUntilExpiry = Math.floor((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysUntilExpiry <= 30) timeline[0].count++;
        else if (daysUntilExpiry <= 60) timeline[1].count++;
        else if (daysUntilExpiry <= 90) timeline[2].count++;
        else timeline[3].count++;
      }
    });
    
    return timeline;
  }, [inventory]);

  // Calculate sales by payment method
  const salesByPaymentData = useMemo(() => {
    if (!salesList) return [];
    
    const paymentMethods: Record<string, number> = {};
    
    salesList.forEach((sale) => {
      const method = sale.sale.paymentMethod || 'Non spécifié';
      paymentMethods[method] = (paymentMethods[method] || 0) + parseFloat(sale.sale.totalAmount);
    });
    
    return Object.entries(paymentMethods).map(([name, value]) => ({
      name,
      value: Math.round(value),
    }));
  }, [salesList]);

  if (isLoading) {
    return (
      <div className="p-8 space-y-8">
        <div>
          <Skeleton className="h-8 w-64 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Hero Section */}
      <div className="relative h-64 bg-gradient-to-r from-slate-800 to-slate-900 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="/images/pharmacy-interior.jpg"
            alt="CMPS Pharmacy Interior"
            className="w-full h-full object-cover opacity-30"
          />
        </div>
        <div className="relative h-full flex items-center justify-center text-center px-4">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Tableau de bord CMPS
            </h1>
            <p className="text-xl text-slate-200 max-w-2xl mx-auto">
              Vue d'ensemble de votre système de gestion pharmaceutique
            </p>
          </div>
        </div>
      </div>

      <div className="p-8 space-y-8">

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Employés actifs</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.employeeCount || 0}</div>
            <p className="text-xs text-muted-foreground">
              Personnel dans toutes les pharmacies
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Produits</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalProducts || 0}</div>
            <p className="text-xs text-muted-foreground">
              Produits dans le catalogue
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Stock total</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalInventory || 0}</div>
            <p className="text-xs text-muted-foreground">
              Unités dans tous les emplacements
            </p>
          </CardContent>
        </Card>

        <Card className="border-orange-200 bg-orange-50 dark:bg-orange-950/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Stock faible</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{stats?.lowStockCount || 0}</div>
            <p className="text-xs text-muted-foreground">
              Produits nécessitant réapprovisionnement
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Sales Trend Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              Tendance des ventes
            </CardTitle>
            <CardDescription>
              Évolution des ventes sur les 6 derniers mois
            </CardDescription>
          </CardHeader>
          <CardContent>
            {salesTrendData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={salesTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => `${value} FC`} />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="total" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    name="Ventes (FC)"
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                Aucune donnée de vente disponible
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Products Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-blue-600" />
              Top 10 produits vendus
            </CardTitle>
            <CardDescription>
              Produits les plus vendus par quantité
            </CardDescription>
          </CardHeader>
          <CardContent>
            {topProductsData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={topProductsData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    width={100}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip />
                  <Bar dataKey="quantity" fill="#3b82f6" name="Quantité vendue" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                Aucune donnée de vente disponible
              </div>
            )}
          </CardContent>
        </Card>

        {/* Inventory Distribution Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChartIcon className="h-5 w-5 text-purple-600" />
              Distribution du stock
            </CardTitle>
            <CardDescription>
              Répartition du stock par emplacement
            </CardDescription>
          </CardHeader>
          <CardContent>
            {inventoryByLocationData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={inventoryByLocationData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {inventoryByLocationData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                Aucune donnée d'inventaire disponible
              </div>
            )}
          </CardContent>
        </Card>

        {/* Expiring Products Timeline */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-red-600" />
              Chronologie d'expiration
            </CardTitle>
            <CardDescription>
              Produits expirant par période
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={expiringTimelineData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="period" />
                <YAxis />
                <Tooltip />
                <Area 
                  type="monotone" 
                  dataKey="count" 
                  stroke="#ef4444" 
                  fill="#fecaca"
                  name="Nombre de produits"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Alerts Section */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-red-200 bg-red-50 dark:bg-red-950/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-red-600" />
              Produits expirant bientôt
            </CardTitle>
            <CardDescription>
              Produits expirant dans les 30 prochains jours
            </CardDescription>
          </CardHeader>
          <CardContent>
            {expiring && expiring.length > 0 ? (
              <div className="space-y-2">
                {expiring.slice(0, 5).map((item) => (
                  <div key={item.inventory.id} className="flex justify-between items-center p-2 bg-background rounded-md">
                    <div>
                      <p className="font-medium">{item.product?.name}</p>
                      <p className="text-sm text-muted-foreground">{item.location?.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-red-600">
                        {item.inventory.expiryDate ? new Date(item.inventory.expiryDate).toLocaleDateString('fr-FR') : 'N/A'}
                      </p>
                      <p className="text-xs text-muted-foreground">{item.inventory.quantity} unités</p>
                    </div>
                  </div>
                ))}
                {expiring.length > 5 && (
                  <p className="text-sm text-muted-foreground text-center pt-2">
                    +{expiring.length - 5} autres produits
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Aucun produit expirant bientôt</p>
            )}
          </CardContent>
        </Card>

        <Card className="border-orange-200 bg-orange-50 dark:bg-orange-950/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              Alertes de stock faible
            </CardTitle>
            <CardDescription>
              Produits en dessous du seuil de réapprovisionnement
            </CardDescription>
          </CardHeader>
          <CardContent>
            {lowStock && lowStock.length > 0 ? (
              <div className="space-y-2">
                {lowStock.slice(0, 5).map((item) => (
                  <div key={item.product.id} className="flex justify-between items-center p-2 bg-background rounded-md">
                    <div>
                      <p className="font-medium">{item.product.name}</p>
                      <p className="text-sm text-muted-foreground">
                        Seuil: {item.product.reorderPoint} unités
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-orange-600">
                        {item.totalStock || 0} unités
                      </p>
                    </div>
                  </div>
                ))}
                {lowStock.length > 5 && (
                  <p className="text-sm text-muted-foreground text-center pt-2">
                    +{lowStock.length - 5} autres produits
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Aucune alerte de stock faible</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
    </div>
  );
}
