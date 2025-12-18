import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { MapPin, Plus, User, Search, Menu, ArrowUpDown, LogOut } from "lucide-react";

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
  CardFooter,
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
import { useToast } from "@/hooks/use-toast";

// Import generated asset
import mapImage from "@assets/generated_images/clean_vector_map_with_location_pin.png";

interface DashboardProps {
  onLogout: () => void;
}

// Mock Data
const MOCK_REQUESTS = [
  { date: "2024-06-01", id: "SO1001", status: "Complete" },
  { date: "2024-07-02", id: "SO1002", status: "Complete" },
  { date: "2023-06-05", id: "SO1003", status: "Complete" },
  { date: "2024-08-15", id: "SO1004", status: "Pending" },
  { date: "2024-08-20", id: "SO1005", status: "Scheduled" },
];

const formSchema = z.object({
  name: z.string().min(2, {
    message: "Name must be at least 2 characters.",
  }),
  notes: z.string().optional(),
});

export default function Dashboard({ onLogout }: DashboardProps) {
  const [requests, setRequests] = useState(MOCK_REQUESTS);
  const [sortBy, setSortBy] = useState<"date" | "id" | "status">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [showModal, setShowModal] = useState(false);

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

  function onSubmit(values: z.infer<typeof formSchema>) {
    // Simulate API call
    setTimeout(() => {
      const newRequest = {
        date: new Date().toISOString().split("T")[0],
        id: `SO${1006 + requests.length}`,
        status: "Pending",
      };
      
      setRequests([newRequest, ...requests]);
      setShowModal(true);
      
      form.reset({
        name: "Hank Dawson",
        notes: "",
      });
    }, 500);
  }

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-white/80 px-6 backdrop-blur-md transition-all">
        <div className="flex items-center gap-2 font-heading font-bold text-xl tracking-tight text-primary-foreground bg-primary px-3 py-1 rounded-md">
          <span className="text-white">Agri</span>
          <span className="text-white/90 font-medium">Connect</span>
        </div>
        <h1 className="hidden md:block text-lg font-semibold text-muted-foreground ml-2">
          Farmer Dashboard
        </h1>
        
        <div className="ml-auto flex items-center gap-4">
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-block font-medium text-sm text-right">
              <div className="text-foreground">Hank Dawson</div>
              <div className="text-xs text-muted-foreground">Premium Grower</div>
            </span>
            <Avatar className="h-9 w-9 border-2 border-primary/20">
              <AvatarImage src="https://github.com/shadcn.png" alt="@hank" />
              <AvatarFallback>HD</AvatarFallback>
            </Avatar>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={onLogout}
              className="hover:bg-red-50 hover:text-red-600 transition-colors"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4 md:p-6 lg:p-8">
        <div className="grid gap-6 lg:grid-cols-12">
          
          {/* Left Panel: My Requests */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <Card className="h-full border-none shadow-md overflow-hidden bg-white/50 backdrop-blur-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div className="space-y-1">
                  <CardTitle className="text-xl font-heading">My Requests</CardTitle>
                  <CardDescription>Track your recent pickup history</CardDescription>
                </div>
                <Button size="sm" className="bg-primary hover:bg-primary/90 text-white shadow-sm">
                  <Plus className="mr-2 h-4 w-4" />
                  New Request
                </Button>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border bg-white">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead className="w-[100px] cursor-pointer hover:bg-muted/70 transition-colors" onClick={() => handleSort("date")}>
                          <div className="flex items-center gap-2">
                            Date
                            <ArrowUpDown className="h-3 w-3 opacity-60" />
                          </div>
                        </TableHead>
                        <TableHead className="cursor-pointer hover:bg-muted/70 transition-colors" onClick={() => handleSort("id")}>
                          <div className="flex items-center gap-2">
                            Request #
                            <ArrowUpDown className="h-3 w-3 opacity-60" />
                          </div>
                        </TableHead>
                        <TableHead className="text-right cursor-pointer hover:bg-muted/70 transition-colors" onClick={() => handleSort("status")}>
                          <div className="flex items-center justify-end gap-2">
                            Status
                            <ArrowUpDown className="h-3 w-3 opacity-60" />
                          </div>
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sortedRequests.map((req) => (
                        <TableRow key={req.id} className="hover:bg-muted/30 transition-colors">
                          <TableCell className="font-medium text-muted-foreground">{req.date}</TableCell>
                          <TableCell className="font-mono text-sm">{req.id}</TableCell>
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

          {/* Right Panel: Create Request Form */}
          <div className="lg:col-span-7">
            <Card className="border-none shadow-lg bg-white overflow-hidden relative">
              <div className="absolute top-0 left-0 w-1 h-full bg-primary/80"></div>
              <CardHeader>
                <CardTitle className="text-2xl font-heading">Create New Pickup Request</CardTitle>
                <CardDescription>
                  Schedule a pickup for your latest harvest.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-6">
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    
                    <div className="grid gap-4 md:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem className="col-span-2 md:col-span-1">
                            <FormLabel className="text-base font-medium">Name</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                <Input placeholder="Your Name" {...field} className="pl-9 bg-muted/30 border-muted-foreground/20 focus:bg-white transition-all" />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="notes"
                        render={({ field }) => (
                          <FormItem className="col-span-2 md:col-span-2">
                            <FormLabel className="text-base font-medium">Pickup Notes</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter gate code or instructions" {...field} className="bg-muted/30 border-muted-foreground/20 focus:bg-white transition-all" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-base font-medium">Pickup Location</Label>
                      <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-muted-foreground/20 shadow-inner group">
                        <img 
                          src={mapImage} 
                          alt="Map Location" 
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none"></div>
                        <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur px-3 py-1.5 rounded-md text-xs font-mono shadow-sm border border-black/5">
                          34.0522° N, 118.2437° W
                        </div>
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-bounce">
                           <MapPin className="h-10 w-10 text-primary drop-shadow-md fill-current" />
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Pin is set to your registered farm location. Drag to adjust (disabled in preview).
                      </p>
                    </div>

                    <div className="flex justify-end pt-4">
                      <Button type="submit" size="lg" className="bg-primary hover:bg-primary/90 text-white font-semibold px-8 shadow-md hover:shadow-lg transition-all active:scale-95">
                        Submit Request
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>

        </div>
      </main>

      {/* Modal Dialog */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Request Submitted</DialogTitle>
            <DialogDescription>
              Hello world
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button 
              onClick={() => setShowModal(false)}
              className="bg-primary hover:bg-primary/90 text-white"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
