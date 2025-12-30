import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Plus, Search, MapPin, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageBanner } from "@/components/PageBanner";

type Employee = {
  employee: {
    id: number;
    firstName: string;
    lastName: string;
    email: string | null;
    phone: string | null;
    role: string;
    locationId: number | null;
    isActive: boolean;
    createdAt: Date;
  };
  location: {
    id: number;
    name: string;
  } | null;
};

type EmployeeFormData = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: "owner" | "responsible_pharmacist" | "assistant" | "staff";
  locationId?: number;
};

const roleLabels: Record<string, string> = {
  owner: "Propriétaire",
  responsible_pharmacist: "Pharmacien Responsable",
  assistant: "Assistant",
  staff: "Personnel",
};

const roleColors: Record<string, string> = {
  owner: "bg-purple-100 text-purple-800 border-purple-200",
  responsible_pharmacist: "bg-blue-100 text-blue-800 border-blue-200",
  assistant: "bg-green-100 text-green-800 border-green-200",
  staff: "bg-gray-100 text-gray-800 border-gray-200",
};

export default function Employees() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterLocation, setFilterLocation] = useState<string>("all");
  const [filterRole, setFilterRole] = useState<string>("all");
  const [formData, setFormData] = useState<EmployeeFormData>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    role: "staff",
  });

  const utils = trpc.useUtils();
  const { data: employees = [], isLoading } = trpc.employees.list.useQuery();
  const { data: locations = [] } = trpc.locations.list.useQuery();

  const createMutation = trpc.employees.create.useMutation({
    onSuccess: () => {
      utils.employees.list.invalidate();
      utils.dashboard.stats.invalidate();
      setIsDialogOpen(false);
      resetForm();
      toast.success("Employé créé avec succès");
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  const updateMutation = trpc.employees.update.useMutation({
    onSuccess: () => {
      utils.employees.list.invalidate();
      setIsDialogOpen(false);
      setEditingEmployee(null);
      resetForm();
      toast.success("Employé mis à jour avec succès");
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  const resetForm = () => {
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      role: "staff",
    });
    setEditingEmployee(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingEmployee) {
      updateMutation.mutate({ id: editingEmployee.employee.id, ...formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (employee: Employee) => {
    setEditingEmployee(employee);
    setFormData({
      firstName: employee.employee.firstName,
      lastName: employee.employee.lastName,
      email: employee.employee.email || "",
      phone: employee.employee.phone || "",
      role: employee.employee.role as "owner" | "responsible_pharmacist" | "assistant" | "staff",
      locationId: employee.employee.locationId || undefined,
    });
    setIsDialogOpen(true);
  };

  const filteredEmployees = employees.filter((employee) => {
    const matchesSearch =
      employee.employee.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.employee.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.employee.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLocation =
      filterLocation === "all" || employee.employee.locationId?.toString() === filterLocation;
    const matchesRole = filterRole === "all" || employee.employee.role === filterRole;
    return matchesSearch && matchesLocation && matchesRole;
  });

  return (
    <div className="space-y-0">
      {/* Hero Section */}
      <div className="relative h-64 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: "url(/images/pharmacy-team.jpg)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 to-slate-800/70" />
        <div className="relative h-full flex flex-col justify-center px-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20">
              <Users className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white tracking-tight">
                Gestion des Employés
              </h1>
              <p className="text-slate-300 text-lg mt-1">
                Personnel dans toutes les pharmacies CMPS
              </p>
            </div>
          </div>
          <div className="flex gap-6 mt-4">
            <div className="flex items-center gap-2 text-white/90">
              <Users className="h-5 w-5" />
              <span className="font-medium">{employees.length} employés actifs</span>
            </div>
            <div className="flex items-center gap-2 text-white/90">
              <MapPin className="h-5 w-5" />
              <span className="font-medium">{locations.length} emplacements</span>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-8 bg-slate-50 min-h-screen">
        <div className="max-w-7xl mx-auto">
          <PageBanner imageSrc="/employees-banner.jpg" alt="Employees Management" />
          {/* Filters and Actions */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
              <div className="flex flex-col sm:flex-row gap-3 flex-1 w-full">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    placeholder="Rechercher par nom ou email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-slate-50 border-slate-200"
                  />
                </div>
                <Select value={filterLocation} onValueChange={setFilterLocation}>
                  <SelectTrigger className="w-full sm:w-[200px] bg-slate-50 border-slate-200">
                    <SelectValue placeholder="Emplacement" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les emplacements</SelectItem>
                    {locations.map((location) => (
                      <SelectItem key={location.id} value={location.id.toString()}>
                        {location.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={filterRole} onValueChange={setFilterRole}>
                  <SelectTrigger className="w-full sm:w-[200px] bg-slate-50 border-slate-200">
                    <SelectValue placeholder="Rôle" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les rôles</SelectItem>
                    <SelectItem value="owner">Propriétaire</SelectItem>
                    <SelectItem value="responsible_pharmacist">Pharmacien Responsable</SelectItem>
                    <SelectItem value="assistant">Assistant</SelectItem>
                    <SelectItem value="staff">Personnel</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    onClick={() => {
                      resetForm();
                      setIsDialogOpen(true);
                    }}
                    className="bg-slate-900 hover:bg-slate-800 text-white shadow-md"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Nouvel Employé
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader>
                    <DialogTitle>
                      {editingEmployee ? "Modifier l'employé" : "Nouvel employé"}
                    </DialogTitle>
                    <DialogDescription>
                      {editingEmployee
                        ? "Modifiez les informations de l'employé"
                        : "Ajoutez un nouvel employé au système"}
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleSubmit}>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="firstName">Prénom *</Label>
                          <Input
                            id="firstName"
                            value={formData.firstName}
                            onChange={(e) =>
                              setFormData({ ...formData, firstName: e.target.value })
                            }
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="lastName">Nom *</Label>
                          <Input
                            id="lastName"
                            value={formData.lastName}
                            onChange={(e) =>
                              setFormData({ ...formData, lastName: e.target.value })
                            }
                            required
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={formData.email}
                          onChange={(e) =>
                            setFormData({ ...formData, email: e.target.value })
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Téléphone</Label>
                        <Input
                          id="phone"
                          value={formData.phone}
                          onChange={(e) =>
                            setFormData({ ...formData, phone: e.target.value })
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="role">Rôle *</Label>
                        <Select
                          value={formData.role}
                          onValueChange={(value) =>
                            setFormData({ ...formData, role: value as "owner" | "responsible_pharmacist" | "assistant" | "staff" })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="owner">Propriétaire</SelectItem>
                            <SelectItem value="responsible_pharmacist">Pharmacien Responsable</SelectItem>
                            <SelectItem value="assistant">Assistant</SelectItem>
                            <SelectItem value="staff">Personnel</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="locationId">Emplacement</Label>
                        <Select
                          value={formData.locationId?.toString() || "none"}
                          onValueChange={(value) =>
                            setFormData({ ...formData, locationId: value === "none" ? undefined : parseInt(value) })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Sélectionner un emplacement" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">Aucun</SelectItem>
                            {locations.map((location) => (
                              <SelectItem key={location.id} value={location.id.toString()}>
                                {location.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setIsDialogOpen(false);
                          resetForm();
                        }}
                      >
                        Annuler
                      </Button>
                      <Button
                        type="submit"
                        disabled={createMutation.isPending || updateMutation.isPending}
                        className="bg-slate-900 hover:bg-slate-800"
                      >
                        {editingEmployee ? "Mettre à jour" : "Créer"}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead className="font-semibold text-slate-700">Nom</TableHead>
                  <TableHead className="font-semibold text-slate-700">Email</TableHead>
                  <TableHead className="font-semibold text-slate-700">Téléphone</TableHead>
                  <TableHead className="font-semibold text-slate-700">Rôle</TableHead>
                  <TableHead className="font-semibold text-slate-700">Emplacement</TableHead>
                  <TableHead className="font-semibold text-slate-700">Statut</TableHead>
                  <TableHead className="font-semibold text-slate-700 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12 text-slate-500">
                      Chargement...
                    </TableCell>
                  </TableRow>
                ) : filteredEmployees.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12 text-slate-500">
                      Aucun employé trouvé
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredEmployees.map((employee) => (
                    <TableRow key={employee.employee.id} className="hover:bg-slate-50">
                      <TableCell className="font-medium text-slate-900">
                        {employee.employee.firstName} {employee.employee.lastName}
                      </TableCell>
                      <TableCell className="text-slate-600">{employee.employee.email || "-"}</TableCell>
                      <TableCell className="text-slate-600">{employee.employee.phone || "-"}</TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={roleColors[employee.employee.role] || roleColors.staff}
                        >
                          {roleLabels[employee.employee.role] || employee.employee.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-slate-600">
                          <MapPin className="h-4 w-4 text-slate-400" />
                          {employee.location?.name || "-"}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={
                            employee.employee.isActive
                              ? "bg-green-50 text-green-700 border-green-200"
                              : "bg-gray-50 text-gray-700 border-gray-200"
                          }
                        >
                          {employee.employee.isActive ? "Actif" : "Inactif"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(employee)}
                          className="text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                        >
                          Modifier
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  );
}
