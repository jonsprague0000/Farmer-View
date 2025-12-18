import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { MapPin, Plus, User, Menu, X, LogOut, Settings, Leaf, ChevronDown, FileText } from "lucide-react";
import { useLocation } from "wouter";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Import generated asset
import mapImage from "@assets/generated_images/clean_vector_map_with_location_pin.png";

interface DashboardProps {
  onLogout: () => void;
  requests: any[];
}

const formSchema = z.object({
  name: z.string().min(2, {
    message: "Name must be at least 2 characters.",
  }),
  notes: z.string().optional(),
});

export default function Dashboard({ onLogout, requests: initialRequests }: DashboardProps) {
  const [, setLocation] = useLocation();
  const [requests, setRequests] = useState(initialRequests);

  // Update requests when prop changes (from App.tsx after adding new request)
  useEffect(() => {
    setRequests(initialRequests);
  }, [initialRequests]);
  const [sortBy, setSortBy] = useState<"date" | "id" | "status">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [showModal, setShowModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [addressMap, setAddressMap] = useState<Record<string, string>>({});
  const [newRequestCoords, setNewRequestCoords] = useState<{lat: number, lon: number}>({lat: 37.7749, lon: -122.4194});
  const [newRequestAddress, setNewRequestAddress] = useState<string>("");
  const detailMapRef = useRef<HTMLDivElement>(null);
  const newMapRef = useRef<HTMLDivElement>(null);
  const detailMapInstance = useRef<L.Map | null>(null);
  const newMapInstance = useRef<L.Map | null>(null);
  const newMarkerRef = useRef<L.Marker | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "Hank Dawson",
      notes: "Gate code is 1234#",
    },
  });

  const sortedRequests = [...requests].sort((a, b) => {
    let aVal: any = a[sortBy];
    let bVal: any = b[sortBy];

    if (sortBy === "date" || sortBy === "id") {
      if (sortOrder === "asc") {
        return aVal.localeCompare(bVal);
      } else {
        return bVal.localeCompare(aVal);
      }
    } else {
      if (sortOrder === "asc") {
        return aVal.localeCompare(bVal);
      } else {
        return bVal.localeCompare(aVal);
      }
    }
  });

  const handleSort = (column: "date" | "id" | "status") => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("asc");
    }
  };

  // Geocode GPS coordinates to address
  useEffect(() => {
    if (selectedRequestId && !isCreatingNew) {
      const request = requests.find(r => r.id === selectedRequestId);
      if (request && request.location && !addressMap[request.location]) {
        // Parse GPS coordinates like "34.0522° N, 118.2437° W"
        const coordRegex = /(\d+\.\d+)°\s*([NS]),\s*(\d+\.\d+)°\s*([EW])/;
        const match = request.location.match(coordRegex);
        
        if (match) {
          const lat = parseFloat(match[1]) * (match[2] === 'S' ? -1 : 1);
          const lon = parseFloat(match[3]) * (match[4] === 'W' ? -1 : 1);
          
          // Use Nominatim (OpenStreetMap) for reverse geocoding - free and no API key needed
          fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`)
            .then(res => res.json())
            .then(data => {
              // Build complete address: City, State ZIP
              const city = data.address?.city || data.address?.town || data.address?.county || "";
              const state = data.address?.state || "";
              const zip = data.address?.postcode || "";
              
              const address = city && state && zip 
                ? `${city}, ${state} ${zip}`
                : city && state
                ? `${city}, ${state}`
                : city || "Address not found";
              
              setAddressMap(prev => ({
                ...prev,
                [request.location]: address
              }));
            })
            .catch(err => {
              console.error('Geocoding error:', err);
              setAddressMap(prev => ({
                ...prev,
                [request.location]: "Unable to fetch address"
              }));
            });
        }
      }
    }
  }, [selectedRequestId, isCreatingNew, requests, addressMap]);

  // Initialize detail view map
  useEffect(() => {
    if (selectedRequestId && !isCreatingNew && detailMapRef.current && !detailMapInstance.current) {
      const request = requests.find(r => r.id === selectedRequestId);
      if (request && request.location) {
        const coordRegex = /(\d+\.\d+)°\s*([NS]),\s*(\d+\.\d+)°\s*([EW])/;
        const match = request.location.match(coordRegex);
        if (match) {
          const lat = parseFloat(match[1]) * (match[2] === 'S' ? -1 : 1);
          const lon = parseFloat(match[3]) * (match[4] === 'W' ? -1 : 1);
          
          const map = L.map(detailMapRef.current).setView([lat, lon], 13);
          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
          L.marker([lat, lon]).addTo(map).bindPopup('Pickup Location');
          detailMapInstance.current = map;
        }
      }
    }
    return () => {
      if (detailMapInstance.current) {
        detailMapInstance.current.remove();
        detailMapInstance.current = null;
      }
    };
  }, [selectedRequestId, isCreatingNew, requests]);

  // Initialize new request map with draggable pin
  useEffect(() => {
    if (isCreatingNew && newMapRef.current && !newMapInstance.current) {
      const map = L.map(newMapRef.current).setView([newRequestCoords.lat, newRequestCoords.lon], 13);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
      
      const marker = L.marker([newRequestCoords.lat, newRequestCoords.lon], { draggable: true }).addTo(map);
      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        setNewRequestCoords({ lat: pos.lat, lon: pos.lng });
        
        // Fetch address for new coordinates
        fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.lat}&lon=${pos.lng}`)
          .then(res => res.json())
          .then(data => {
            const city = data.address?.city || data.address?.town || "";
            const state = data.address?.state || "";
            const zip = data.address?.postcode || "";
            const address = city && state && zip ? `${city}, ${state} ${zip}` : city && state ? `${city}, ${state}` : city || "Address";
            setNewRequestAddress(address);
          });
      });
      
      newMarkerRef.current = marker;
      newMapInstance.current = map;
    }
    return () => {
      if (newMapInstance.current) {
        newMapInstance.current.remove();
        newMapInstance.current = null;
      }
    };
  }, [isCreatingNew]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    setIsCreatingNew(true);
  }

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-50 flex h-16 items-center gap-4 border-b bg-white/80 px-4 md:px-6 backdrop-blur-md transition-all shadow-sm">
        {/* Logo */}
        <div className="flex items-center gap-2 font-heading font-bold text-lg tracking-tight">
          <div className="bg-primary text-white p-1.5 rounded-md">
            <Leaf className="h-5 w-5" />
          </div>
          <span className="hidden sm:inline text-foreground">AgriConnect</span>
        </div>

        {/* Desktop Navigation */}
        <h1 className="hidden md:block text-sm font-semibold text-muted-foreground ml-4">
          Farmer Dashboard
        </h1>
        
        {/* Right Section */}
        <div className="ml-auto flex items-center gap-2 md:gap-4">
          
          {/* User Dropdown Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="flex items-center gap-2 hover:bg-muted">
                <Avatar className="h-8 w-8 border-2 border-primary/20">
                  <AvatarImage src="https://github.com/shadcn.png" alt="@hank" />
                  <AvatarFallback>HD</AvatarFallback>
                </Avatar>
                <div className="hidden sm:flex flex-col items-start">
                  <span className="text-sm font-medium text-foreground">Hank Dawson</span>
                  <span className="text-xs text-muted-foreground">Premium Grower</span>
                </div>
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <div className="px-2 py-1.5 text-sm">
                <p className="font-medium text-foreground">Hank Dawson</p>
                <p className="text-xs text-muted-foreground">hank@farm.local</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={() => setLocation("/profile")}
                className="flex items-center gap-2 cursor-pointer hover:bg-muted py-2"
              >
                <User className="h-4 w-4" />
                <span>Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem className="flex items-center gap-2 cursor-pointer hover:bg-muted py-2">
                <Settings className="h-4 w-4" />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={onLogout}
                className="flex items-center gap-2 cursor-pointer hover:bg-red-50 hover:text-red-600 py-2 text-red-600"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Mobile Hamburger Menu */}
          <Button
            variant="ghost"
            size="sm"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </header>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b bg-white/50 backdrop-blur-sm px-4 py-4 space-y-2">
          <Button 
            variant="ghost" 
            className="w-full justify-start"
            onClick={() => setLocation("/profile")}
          >
            <User className="mr-2 h-4 w-4" />
            Profile
          </Button>
          <Button variant="ghost" className="w-full justify-start">
            <Settings className="mr-2 h-4 w-4" />
            Settings
          </Button>
          <Separator />
          <Button 
            variant="ghost" 
            className="w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700"
            onClick={onLogout}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
        </div>
      )}

      <main className="container mx-auto p-4 md:p-6 lg:p-8">
        <div className="grid gap-6 lg:grid-cols-12">
          
          {/* Left Panel: My Requests */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <Card className="h-full border-none shadow-md overflow-hidden bg-white/50 backdrop-blur-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2 gap-4">
                <div className="space-y-1 flex-1">
                  <CardTitle className="text-xl font-heading">My Requests</CardTitle>
                  <CardDescription>Track your recent pickup history</CardDescription>
                </div>
                <Button 
                  size="sm" 
                  className="bg-primary hover:bg-primary/90 text-white shadow-sm whitespace-nowrap"
                  onClick={() => {
                    setSelectedRequestId(null);
                    setIsCreatingNew(true);
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  <span className="hidden sm:inline">New Request</span>
                  <span className="sm:hidden">New</span>
                </Button>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border bg-white overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead className="w-[100px] cursor-pointer hover:bg-muted/70 transition-colors" onClick={() => handleSort("date")}>
                          <div className="flex items-center gap-2">
                            Date
                            <div className="h-3 w-3 text-muted-foreground text-xs">↕</div>
                          </div>
                        </TableHead>
                        <TableHead className="cursor-pointer hover:bg-muted/70 transition-colors" onClick={() => handleSort("id")}>
                          <div className="flex items-center gap-2">
                            Request #
                            <div className="h-3 w-3 text-muted-foreground text-xs">↕</div>
                          </div>
                        </TableHead>
                        <TableHead className="text-right cursor-pointer hover:bg-muted/70 transition-colors" onClick={() => handleSort("status")}>
                          <div className="flex items-center justify-end gap-2">
                            Status
                            <div className="h-3 w-3 text-muted-foreground text-xs">↕</div>
                          </div>
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sortedRequests.map((req) => (
                        <TableRow 
                          key={req.id} 
                          className="hover:bg-muted/30 transition-colors cursor-pointer"
                          onClick={() => {
                            setSelectedRequestId(req.id);
                            setIsCreatingNew(false);
                          }}
                        >
                          <TableCell className="font-medium text-muted-foreground">{req.date}</TableCell>
                          <TableCell className="font-mono text-sm text-primary hover:underline">{req.id}</TableCell>
                          <TableCell className="text-right">
                            <Badge 
                              variant={req.status === 'Complete' ? 'secondary' : req.status === 'Pending' ? 'outline' : 'default'}
                              className={
                                req.status === 'Complete' 
                                  ? 'bg-green-100 text-green-700 hover:bg-green-100 border-transparent' 
                                  : req.status === 'Pending'
                                  ? 'bg-yellow-50 text-yellow-700 border-yellow-200'
                                  : 'bg-blue-50 text-blue-700 border-blue-200'
                              }
                            >
                              {req.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Panel: Detail View or Create Form */}
          <div className="lg:col-span-7">
            {isCreatingNew ? (
              // New Request Form
              <Card className="border-none shadow-lg bg-white overflow-hidden relative">
                <div className="absolute top-0 left-0 w-1 h-full bg-primary/80"></div>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-2xl font-heading">Create New Pickup Request</CardTitle>
                      <CardDescription>
                        Schedule a pickup for your latest harvest.
                      </CardDescription>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsCreatingNew(false)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      ×
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="grid gap-6">
                  <div className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="col-span-2 md:col-span-1 space-y-2">
                        <Label className="text-base font-medium">Name</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input placeholder="Your Name" className="pl-9 bg-muted/30 border-muted-foreground/20 focus:bg-white transition-all" />
                        </div>
                      </div>

                      <div className="col-span-2 md:col-span-2 space-y-2">
                        <Label className="text-base font-medium">Pickup Notes</Label>
                        <Input placeholder="Enter gate code or instructions" className="bg-muted/30 border-muted-foreground/20 focus:bg-white transition-all" />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-base font-medium">Pickup Location - Drag pin to set</Label>
                      <div 
                        ref={newMapRef}
                        className="w-full rounded-lg border border-muted-foreground/20 shadow-inner"
                        style={{ minHeight: '300px' }}
                      />
                      {newRequestAddress && (
                        <p className="text-sm font-medium text-primary">
                          Address: {newRequestAddress}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        Drag the pin to select your pickup location. Address updates automatically.
                      </p>
                    </div>

                    <div className="flex justify-end pt-4">
                      <Button type="submit" size="lg" className="bg-primary hover:bg-primary/90 text-white font-semibold px-8 shadow-md hover:shadow-lg transition-all active:scale-95">
                        Submit Request
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : selectedRequestId ? (
              // Request Detail View
              <Card className="border-none shadow-lg bg-white overflow-hidden relative">
                <div className="absolute top-0 left-0 w-1 h-full bg-primary/80"></div>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-2xl font-heading">Request Details</CardTitle>
                      <CardDescription>Request {selectedRequestId}</CardDescription>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedRequestId(null)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      ×
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {requests.find(r => r.id === selectedRequestId) && (() => {
                    const req = requests.find(r => r.id === selectedRequestId)!;
                    return (
                      <>
                        <div>
                          <Label className="text-sm font-medium text-muted-foreground">Request ID</Label>
                          <p className="text-lg font-mono font-bold mt-1">{req.id}</p>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-muted-foreground">Date Submitted</Label>
                          <p className="mt-1">{req.date}</p>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <User className="h-4 w-4" />
                            Contact Name
                          </Label>
                          <p className="mt-1">{req.name}</p>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            GPS Coordinates
                          </Label>
                          <p className="mt-1 font-mono text-sm">{req.location}</p>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-muted-foreground">Address</Label>
                          <p className="mt-1">
                            {addressMap[req.location] ? (
                              addressMap[req.location]
                            ) : (
                              <span className="text-muted-foreground text-sm">Loading address...</span>
                            )}
                          </p>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-muted-foreground">Map</Label>
                          <div 
                            ref={detailMapRef} 
                            className="w-full h-64 rounded-lg border border-muted-foreground/20 mt-2"
                            style={{ minHeight: '250px' }}
                          />
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <FileText className="h-4 w-4" />
                            Notes
                          </Label>
                          <p className="mt-1">{req.notes}</p>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-muted-foreground">Status</Label>
                          <div className="mt-2">
                            <Badge 
                              className={
                                req.status === 'Complete' 
                                  ? 'bg-green-100 text-green-700' 
                                  : req.status === 'Pending'
                                  ? 'bg-yellow-50 text-yellow-700'
                                  : 'bg-blue-50 text-blue-700'
                              }
                            >
                              {req.status}
                            </Badge>
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </CardContent>
              </Card>
            ) : (
              // Placeholder
              <Card className="border-none shadow-lg bg-white/50 overflow-hidden flex items-center justify-center h-96">
                <CardContent className="text-center">
                  <p className="text-muted-foreground">Select a request or create a new one to view details</p>
                </CardContent>
              </Card>
            )}
          </div>

        </div>
      </main>

    </div>
  );
}
