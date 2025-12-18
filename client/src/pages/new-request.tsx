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
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    notes: "",
    address: "",
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async () => {
    console.log("Button clicked!");
    alert("Button clicked! Form data:", formData);
    
    if (!formData.name.trim()) {
      setError("Please enter a contact name");
      return;
    }

    if (!formData.address.trim()) {
      setError("Please enter a pickup location");
      return;
    }

    setError("");
    setIsSubmitting(true);
    
    try {
      // Create request in database
      const today = new Date().toISOString().split("T")[0];
      const newRequestData = {
        date: today,
        name: formData.name,
        address: formData.address,
        notes: formData.notes || "",
        lat: 37.7749, // Default to San Francisco
        lon: -122.4194,
        status: "pending",
      };

      console.log("Submitting request:", newRequestData);
      
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newRequestData),
      });

      console.log("Response status:", response.status);
      const responseData = await response.json();
      console.log("Response data:", responseData);

      if (!response.ok) {
        throw new Error(responseData.message || "Failed to create request");
      }

      console.log("Request created successfully:", responseData);
      onAddRequest(responseData);
      
      // Redirect after a brief delay to show success
      setTimeout(() => {
        setLocation("/dashboard");
      }, 300);
    } catch (err) {
      console.error("Error creating request:", err);
      setError(err instanceof Error ? err.message : "Failed to create request. Please try again.");
      setIsSubmitting(false);
    }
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
          data-testid="button-cancel"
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
            
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
                {error}
              </div>
            )}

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
                data-testid="input-name"
              />
            </div>

            {/* Location */}
            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                Pickup Location
              </Label>
              <Input
                placeholder="Your farm location or address"
                value={formData.address}
                onChange={(e) => handleInputChange("address", e.target.value)}
                className="bg-muted/30 border-muted-foreground/20 focus:bg-white"
                data-testid="input-address"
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
                data-testid="input-notes"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-4">
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex-1 bg-primary hover:bg-primary/90 text-white font-semibold"
                data-testid="button-submit"
              >
                {isSubmitting ? "Creating..." : "Create Request"}
              </Button>
              <Button
                onClick={() => setLocation("/dashboard")}
                variant="outline"
                className="flex-1"
                disabled={isSubmitting}
                data-testid="button-cancel-secondary"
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
