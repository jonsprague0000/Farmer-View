import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Leaf, Mail, Phone, MapPin, Briefcase, Calendar, Edit2, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
} from "@/components/ui/form";

export default function ProfilePage() {
  const [, setLocation] = useLocation();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "Hank",
    lastName: "Dawson",
    email: "hank@farm.local",
    phone: "(555) 123-4567",
    farmName: "Dawson Family Farm",
    location: "Los Angeles, CA",
    cropType: "Organic Vegetables",
    acreage: "45",
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = () => {
    setIsEditing(false);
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
        <div className="flex items-center gap-2 font-heading font-bold">
          <Leaf className="h-5 w-5 text-primary" />
          <span className="hidden sm:inline">My Profile</span>
        </div>
      </header>

      <main className="container mx-auto p-4 md:p-6 lg:p-8 max-w-2xl">
        {/* Profile Header Card */}
        <Card className="border-none shadow-lg bg-white overflow-hidden mb-6">
          <div className="h-1 bg-gradient-to-r from-primary via-primary/80 to-primary/60"></div>
          <CardHeader className="pb-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16 border-4 border-primary/20">
                  <AvatarImage src="https://github.com/shadcn.png" alt="@hank" />
                  <AvatarFallback>HD</AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className="text-2xl font-heading">
                    {formData.firstName} {formData.lastName}
                  </CardTitle>
                  <CardDescription className="text-base mt-1">
                    Premium Farm Member
                  </CardDescription>
                </div>
              </div>
              <Button
                onClick={() => setIsEditing(!isEditing)}
                className="bg-primary hover:bg-primary/90 text-white gap-2"
              >
                {isEditing ? (
                  <>
                    <Save className="h-4 w-4" />
                    Save Changes
                  </>
                ) : (
                  <>
                    <Edit2 className="h-4 w-4" />
                    Edit
                  </>
                )}
              </Button>
            </div>
          </CardHeader>
        </Card>

        {/* Personal Information */}
        <Card className="border-none shadow-md bg-white overflow-hidden mb-6">
          <CardHeader>
            <CardTitle className="text-lg font-heading">Personal Information</CardTitle>
            <CardDescription>Your account details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-sm font-medium">First Name</Label>
                {isEditing ? (
                  <Input
                    value={formData.firstName}
                    onChange={(e) => handleInputChange("firstName", e.target.value)}
                    className="bg-muted/30 border-muted-foreground/20 focus:bg-white"
                  />
                ) : (
                  <div className="px-3 py-2 bg-muted/20 rounded-md text-foreground">
                    {formData.firstName}
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Last Name</Label>
                {isEditing ? (
                  <Input
                    value={formData.lastName}
                    onChange={(e) => handleInputChange("lastName", e.target.value)}
                    className="bg-muted/30 border-muted-foreground/20 focus:bg-white"
                  />
                ) : (
                  <div className="px-3 py-2 bg-muted/20 rounded-md text-foreground">
                    {formData.lastName}
                  </div>
                )}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-sm font-medium flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  Email
                </Label>
                {isEditing ? (
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    className="bg-muted/30 border-muted-foreground/20 focus:bg-white"
                  />
                ) : (
                  <div className="px-3 py-2 bg-muted/20 rounded-md text-foreground">
                    {formData.email}
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  Phone
                </Label>
                {isEditing ? (
                  <Input
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                    className="bg-muted/30 border-muted-foreground/20 focus:bg-white"
                  />
                ) : (
                  <div className="px-3 py-2 bg-muted/20 rounded-md text-foreground">
                    {formData.phone}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Farm Information */}
        <Card className="border-none shadow-md bg-white overflow-hidden mb-6">
          <CardHeader>
            <CardTitle className="text-lg font-heading">Farm Information</CardTitle>
            <CardDescription>Your farm details and operations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-muted-foreground" />
                Farm Name
              </Label>
              {isEditing ? (
                <Input
                  value={formData.farmName}
                  onChange={(e) => handleInputChange("farmName", e.target.value)}
                  className="bg-muted/30 border-muted-foreground/20 focus:bg-white"
                />
              ) : (
                <div className="px-3 py-2 bg-muted/20 rounded-md text-foreground">
                  {formData.farmName}
                </div>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-sm font-medium flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  Location
                </Label>
                {isEditing ? (
                  <Input
                    value={formData.location}
                    onChange={(e) => handleInputChange("location", e.target.value)}
                    className="bg-muted/30 border-muted-foreground/20 focus:bg-white"
                  />
                ) : (
                  <div className="px-3 py-2 bg-muted/20 rounded-md text-foreground">
                    {formData.location}
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Acreage</Label>
                {isEditing ? (
                  <Input
                    value={formData.acreage}
                    onChange={(e) => handleInputChange("acreage", e.target.value)}
                    className="bg-muted/30 border-muted-foreground/20 focus:bg-white"
                  />
                ) : (
                  <div className="px-3 py-2 bg-muted/20 rounded-md text-foreground">
                    {formData.acreage} acres
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-2">
                <Leaf className="h-4 w-4 text-muted-foreground" />
                Crop Type
              </Label>
              {isEditing ? (
                <Input
                  value={formData.cropType}
                  onChange={(e) => handleInputChange("cropType", e.target.value)}
                  className="bg-muted/30 border-muted-foreground/20 focus:bg-white"
                />
              ) : (
                <div className="px-3 py-2 bg-muted/20 rounded-md text-foreground">
                  {formData.cropType}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Account Stats */}
        <Card className="border-none shadow-md bg-white overflow-hidden">
          <CardHeader>
            <CardTitle className="text-lg font-heading">Account Stats</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="p-4 bg-gradient-to-br from-primary/5 to-primary/10 rounded-lg border border-primary/20">
                <p className="text-sm text-muted-foreground">Total Requests</p>
                <p className="text-2xl font-bold text-primary mt-1">28</p>
              </div>
              <div className="p-4 bg-gradient-to-br from-green-500/5 to-green-500/10 rounded-lg border border-green-500/20">
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold text-green-600 mt-1">25</p>
              </div>
              <div className="p-4 bg-gradient-to-br from-blue-500/5 to-blue-500/10 rounded-lg border border-blue-500/20">
                <p className="text-sm text-muted-foreground">Member Since</p>
                <p className="text-lg font-bold text-blue-600 mt-1">Jan 2024</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        {isEditing && (
          <div className="flex gap-4 mt-6">
            <Button
              onClick={handleSave}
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
