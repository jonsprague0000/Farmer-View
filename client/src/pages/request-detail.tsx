import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, MapPin, User, FileText, Calendar } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

interface RequestDetailPageProps {
  requestId: string;
  requests: any[];
}

export default function RequestDetailPage({ requestId, requests }: RequestDetailPageProps) {
  const [, setLocation] = useLocation();
  const [isEditing, setIsEditing] = useState(false);
  
  const request = requests.find(r => r.id === requestId);
  
  if (!request) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle>Request Not Found</CardTitle>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocation("/dashboard")}>
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const [formData, setFormData] = useState({
    name: request.name || "Hank Dawson",
    notes: request.notes || "Gate code is 1234#",
    location: request.location || "34.0522° N, 118.2437° W",
    status: request.status,
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const statusColor = {
    "Complete": "bg-green-100 text-green-700",
    "Pending": "bg-yellow-50 text-yellow-700",
    "Scheduled": "bg-blue-50 text-blue-700",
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
          <span className="hidden sm:inline">Back</span>
        </Button>
        <div className="flex-1">
          <h1 className="text-lg font-semibold">Request {request.id}</h1>
        </div>
        <Badge className={statusColor[request.status as keyof typeof statusColor]}>
          {request.status}
        </Badge>
      </header>

      <main className="container mx-auto p-4 md:p-6 lg:p-8 max-w-2xl">
        {/* Request Header Card */}
        <Card className="border-none shadow-lg bg-white overflow-hidden mb-6">
          <div className="h-1 bg-gradient-to-r from-primary via-primary/80 to-primary/60"></div>
          <CardHeader className="pb-6">
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-2xl font-heading">
                  {request.id}
                </CardTitle>
                <CardDescription className="text-base mt-2">
                  Date: {request.date}
                </CardDescription>
              </div>
              <Button
                onClick={() => setIsEditing(!isEditing)}
                className="bg-primary hover:bg-primary/90 text-white"
              >
                {isEditing ? "Save" : "Edit"}
              </Button>
            </div>
          </CardHeader>
        </Card>

        {/* Request Details */}
        <Card className="border-none shadow-md bg-white overflow-hidden mb-6">
          <CardHeader>
            <CardTitle className="text-lg font-heading">Request Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Date */}
            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                Date Submitted
              </Label>
              <div className="px-3 py-2 bg-muted/20 rounded-md text-foreground">
                {request.date}
              </div>
            </div>

            {/* Name */}
            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                Contact Name
              </Label>
              {isEditing ? (
                <Input
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  className="bg-muted/30 border-muted-foreground/20 focus:bg-white"
                />
              ) : (
                <div className="px-3 py-2 bg-muted/20 rounded-md text-foreground">
                  {formData.name}
                </div>
              )}
            </div>

            {/* Location */}
            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                Pickup Location
              </Label>
              {isEditing ? (
                <Input
                  value={formData.location}
                  onChange={(e) => handleInputChange("location", e.target.value)}
                  className="bg-muted/30 border-muted-foreground/20 focus:bg-white"
                />
              ) : (
                <div className="px-3 py-2 bg-muted/20 rounded-md text-foreground font-mono text-sm">
                  {formData.location}
                </div>
              )}
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-2">
                <FileText className="h-4 w-4 text-muted-foreground" />
                Pickup Notes
              </Label>
              {isEditing ? (
                <Input
                  value={formData.notes}
                  onChange={(e) => handleInputChange("notes", e.target.value)}
                  className="bg-muted/30 border-muted-foreground/20 focus:bg-white"
                />
              ) : (
                <div className="px-3 py-2 bg-muted/20 rounded-md text-foreground">
                  {formData.notes}
                </div>
              )}
            </div>

            {/* Status */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Status</Label>
              <div className="px-3 py-2">
                <Badge className={statusColor[formData.status as keyof typeof statusColor]}>
                  {formData.status}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        {isEditing && (
          <div className="flex gap-4">
            <Button
              onClick={() => setIsEditing(false)}
              className="flex-1 bg-primary hover:bg-primary/90 text-white font-semibold"
            >
              Save Changes
            </Button>
            <Button
              onClick={() => setIsEditing(false)}
              variant="outline"
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
