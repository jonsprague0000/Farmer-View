import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, MapPin, User, FileText } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface NewRequestPageProps {
  onAddRequest: (request: any) => void;
}

export default function NewRequestPage({ onAddRequest }: NewRequestPageProps) {
  const [, setLocation] = useLocation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    notes: "",
    location: "34.0522° N, 118.2437° W",
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      alert("Please enter a contact name");
      return;
    }

    setIsSubmitting(true);
    
    setTimeout(() => {
      const today = new Date().toISOString().split("T")[0];
      const newRequest = {
        date: today,
        id: `SO${Math.floor(Math.random() * 10000)}`,
        status: "Pending",
        name: formData.name,
        notes: formData.notes,
        location: formData.location,
      };

      onAddRequest(newRequest);
      setIsSubmitting(false);
      setLocation("/dashboard");
    }, 600);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b bg-white/80 px-4 md:px-6 backdrop-blur-md shadow-sm">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setLocation("/dashboard")}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Cancel</span>
        </Button>
        <h1 className="text-lg font-semibold">New Pickup Request</h1>
      </header>

      <main className="container mx-auto p-4 md:p-6 lg:p-8 max-w-2xl">
        {/* Form Card */}
        <Card className="border-none shadow-lg bg-white overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-primary via-primary/80 to-primary/60"></div>
          <CardHeader className="pb-6">
            <CardTitle className="text-2xl font-heading">Create New Request</CardTitle>
            <CardDescription>
              Schedule a pickup for your latest harvest.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            
            {/* Name */}
            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                Contact Name
              </Label>
              <Input
                placeholder="Your name"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                className="bg-muted/30 border-muted-foreground/20 focus:bg-white"
              />
            </div>

            {/* Location */}
            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                Pickup Location
              </Label>
              <Input
                placeholder="Your farm location"
                value={formData.location}
                onChange={(e) => handleInputChange("location", e.target.value)}
                className="bg-muted/30 border-muted-foreground/20 focus:bg-white"
              />
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-2">
                <FileText className="h-4 w-4 text-muted-foreground" />
                Pickup Notes
              </Label>
              <Input
                placeholder="Gate code, special instructions, etc."
                value={formData.notes}
                onChange={(e) => handleInputChange("notes", e.target.value)}
                className="bg-muted/30 border-muted-foreground/20 focus:bg-white"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-4">
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex-1 bg-primary hover:bg-primary/90 text-white font-semibold"
              >
                {isSubmitting ? "Creating..." : "Create Request"}
              </Button>
              <Button
                onClick={() => setLocation("/dashboard")}
                variant="outline"
                className="flex-1"
                disabled={isSubmitting}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
