import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Settings, Save, User, Shield, Zap, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function SettingsPage() {
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [saved, setSaved] = useState(false);
  
  const [preferredModel, setPreferredModel] = useState("gemini-3.1-pro-preview");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    fetch('/api/user/preferences')
      .then(res => res.json())
      .then(data => {
        if (data.preferredModel) setPreferredModel(data.preferredModel);
        if (data.user) {
          setName(data.user.name || "");
          setEmail(data.user.email || "");
        }
        setFetching(false);
      })
      .catch(err => {
        console.error(err);
        setFetching(false);
      });
  }, []);

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/user/preferences', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preferredModel, name })
      });
      if (res.ok) {
        setSaved(true);
        toast.success("Preferences updated successfully");
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (e) {
      toast.error("Failed to save changes");
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <Settings className="h-8 w-8 text-primary" /> Settings
        </h2>
        <p className="text-muted-foreground mt-1 text-lg">Manage your account preferences and application settings.</p>
      </div>

      <div className="grid gap-6">
        {/* Profile Settings */}
        <Card className="rounded-[32px] border-border overflow-hidden">
          <CardHeader className="bg-secondary/30 pb-6 pt-8 px-8">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/10 rounded-xl">
                 <User className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <CardTitle>Profile Information</CardTitle>
                <CardDescription>Update your personal details and how others see you.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-8 pt-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" value={name} onChange={e => setName(e.target.value)} placeholder="Display name" className="rounded-xl border-border" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" value={email} disabled className="rounded-xl border-border bg-secondary/50" />
              </div>
            </div>
          </CardContent>
          <CardFooter className="px-8 pb-8 pt-0 flex justify-end">
             <Button onClick={handleSave} disabled={loading} className="rounded-full px-6">
               <Save className="mr-2 h-4 w-4" /> {loading ? "Saving..." : "Save Changes"}
             </Button>
          </CardFooter>
        </Card>

        {/* AI Configuration */}
        <Card className="rounded-[32px] border-border overflow-hidden">
          <CardHeader className="bg-purple-500/5 pb-6 pt-8 px-8">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-500/10 rounded-xl">
                 <Zap className="h-5 w-5 text-purple-500" />
              </div>
              <div>
                <CardTitle>AI Intelligence Layer</CardTitle>
                <CardDescription>Configure the neural engine responsible for research and writing.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-8 pt-6 space-y-8">
             <div className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                   <div className="max-w-md">
                      <h5 className="font-bold text-foreground text-lg tracking-tight">Core Reasoning Model</h5>
                      <p className="text-sm text-muted-foreground">Select the specific LLM architecture for your content generation workflows.</p>
                   </div>
                   <div className="w-full md:w-[300px]">
                      {fetching ? (
                        <div className="h-10 w-full bg-secondary animate-pulse rounded-xl" />
                      ) : (
                        <Select value={preferredModel} onValueChange={setPreferredModel}>
                          <SelectTrigger className="rounded-xl h-12 border-border bg-background focus:ring-primary/20">
                            <SelectValue placeholder="Select a model" />
                          </SelectTrigger>
                          <SelectContent className="rounded-xl border-border shadow-xl">
                            <SelectItem value="gemini-3.1-pro-preview">Gemini 3.1 Pro (Recommended)</SelectItem>
                            <SelectItem value="gemini-3-flash-preview">Gemini 3 Flash (Fastest)</SelectItem>
                            <SelectItem value="gemma-3-4b-it">Gemma 3 4B IT (Agile & Open)</SelectItem>
                            <SelectItem value="gemma-2-9b-it">Gemma 2 9B IT (Balanced)</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                   </div>
                </div>
                
                <Separator className="bg-border/50" />
                
                <div className="flex items-center justify-between">
                   <div>
                      <h5 className="font-bold text-foreground tracking-tight">Real-time Information Retrieval</h5>
                      <p className="text-sm text-muted-foreground">Enables AI to fetch current search engine results during research.</p>
                   </div>
                   <div className="w-12 h-6 bg-primary rounded-full relative flex items-center px-1 cursor-pointer">
                      <div className="w-4 h-4 bg-white rounded-full ml-auto shadow-sm"></div>
                   </div>
                </div>
             </div>
          </CardContent>
          <CardFooter className="px-8 pb-8 pt-0 flex justify-end">
             <Button onClick={handleSave} disabled={loading || fetching} className="rounded-full px-8 h-12 font-bold shadow-lg shadow-primary/20">
               {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />} 
               {loading ? "Saving Preferences..." : "Commit Intelligence Config"}
             </Button>
          </CardFooter>
        </Card>
      </div>

      {saved && (
        <div className="fixed bottom-8 right-8 bg-emerald-500 text-white px-6 py-3 rounded-full shadow-lg flex items-center gap-2 animate-in fade-in slide-in-from-bottom-5">
           <Save className="h-4 w-4" /> Preferences saved successfully
        </div>
      )}
    </div>
  );
}
