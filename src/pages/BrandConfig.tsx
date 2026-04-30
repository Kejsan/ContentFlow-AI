import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Save, ArrowLeft, Database, User, MessageSquare, Shield, Ban, FileText } from 'lucide-react';
import { Badge } from "@/components/ui/badge";
import { Link } from 'react-router-dom';

export default function BrandConfigPage() {
  const { brandId } = useParams();
  const navigate = useNavigate();
  const [brand, setBrand] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [articles, setArticles] = useState<any[]>([]);

  const [voiceTone, setVoiceTone] = useState('');
  const [audienceProfiles, setAudienceProfiles] = useState('');
  const [bannedWords, setBannedWords] = useState('');
  const [preferredWords, setPreferredWords] = useState('');
  const [seoRules, setSeoRules] = useState('');

  useEffect(() => {
    fetch(`/api/brands`)
      .then(res => res.json())
      .then(data => {
        const found = data.find((b: any) => b.id === brandId);
        if (found) {
          setBrand(found);
          const pack = found.brandPack || {};
          setVoiceTone(pack.voiceTone || '');
          setAudienceProfiles(pack.audienceProfiles || '');
          setBannedWords(pack.bannedWords || '');
          setPreferredWords(pack.preferredWords || '');
          setSeoRules(pack.seoRules || '');
        }
        setLoading(false);
      });
      
    // Fetch articles for this site
    fetch(`/api/projects?brandId=${brandId}`)
      .then(res => res.json())
      .then(data => {
         if(Array.isArray(data)) {
            setArticles(data.filter((p: any) => p.brandId === brandId));
         }
      })
      .catch(console.error);
  }, [brandId]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/brands/${brandId}/pack`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ voiceTone, audienceProfiles, bannedWords, preferredWords, seoRules })
      });
      if (!res.ok) throw new Error("Failed to save");
      setSaving(false);
      alert("Brand configuration saved successfully!");
    } catch(e) {
      console.error(e);
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-muted-foreground animate-pulse">Loading brand rules...</div>;
  if (!brand) return <div className="p-8 text-center">Brand not found.</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 pb-4 border-b border-border">
        <Button variant="ghost" size="icon" onClick={() => navigate('/brands')} className="rounded-full">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">{brand.name} Configuration</h2>
          <p className="text-muted-foreground mt-1">Configure AI rules and guidelines for this project site.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1">
          <Card className="rounded-[32px] border-border bg-card/50 overflow-hidden sticky top-8">
            <CardHeader className="pb-4">
              <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Site Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
               <div>
                 <Label className="text-[10px] uppercase font-bold text-muted-foreground">Website</Label>
                 <p className="text-sm font-medium text-primary mt-1 truncate">{brand.websiteUrl || 'No website'}</p>
               </div>
               <div>
                 <Label className="text-[10px] uppercase font-bold text-muted-foreground">Description</Label>
                 <p className="text-sm text-foreground mt-1 leading-relaxed">{brand.description || 'No description provided.'}</p>
               </div>
               <Separator className="bg-border/50" />
               <Button onClick={handleSave} disabled={saving} className="w-full rounded-full bg-primary text-white font-bold h-12">
                 <Save className="mr-2 h-4 w-4" /> {saving ? "Saving..." : "Save Configuration"}
               </Button>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-3">
           <Tabs defaultValue="voice" className="w-full">
              <TabsList className="flex flex-wrap h-auto w-full md:w-fit justify-start gap-1 bg-secondary/50 p-1 rounded-2xl mb-6">
                <TabsTrigger value="voice" className="rounded-xl data-[state=active]:bg-background data-[state=active]:shadow-sm">Voice & Tone</TabsTrigger>
                <TabsTrigger value="audience" className="rounded-xl data-[state=active]:bg-background data-[state=active]:shadow-sm">Audience</TabsTrigger>
                <TabsTrigger value="language" className="rounded-xl data-[state=active]:bg-background data-[state=active]:shadow-sm">Language Rules</TabsTrigger>
                <TabsTrigger value="seo" className="rounded-xl data-[state=active]:bg-background data-[state=active]:shadow-sm">SEO Rules</TabsTrigger>
                <TabsTrigger value="articles" className="rounded-xl data-[state=active]:bg-background data-[state=active]:shadow-sm">Articles ({articles.length})</TabsTrigger>
              </TabsList>
              
              <TabsContent value="voice">
                <Card className="rounded-[32px] border-border p-8 pb-10">
                   <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 bg-blue-500/10 rounded-xl">
                        <MessageSquare className="h-5 w-5 text-blue-500" />
                      </div>
                      <div>
                        <h4 className="text-xl font-bold tracking-tight">Voice & Tone Profile</h4>
                        <p className="text-sm text-muted-foreground">Describe how the AI should sound when writing for this site.</p>
                      </div>
                   </div>
                   <div className="space-y-4">
                     <div className="space-y-2">
                       <Label>Internal Voice Definition</Label>
                       <Textarea 
                          className="min-h-[200px] rounded-2xl bg-secondary/20 border-border focus:ring-primary/20" 
                          placeholder="e.g. Professional yet witty, concise, avoids marketing jargon, uses simple analogies..."
                          value={voiceTone}
                          onChange={(e) => setVoiceTone(e.target.value)}
                       />
                     </div>
                     <p className="text-xs text-muted-foreground italic">Pro-tip: Include adjectives like "Technical but accessible" or "High-energy and youthful".</p>
                   </div>
                </Card>
              </TabsContent>

              <TabsContent value="audience">
                <Card className="rounded-[32px] border-border p-8 pb-10">
                   <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 bg-emerald-500/10 rounded-xl">
                        <User className="h-5 w-5 text-emerald-500" />
                      </div>
                      <div>
                        <h4 className="text-xl font-bold tracking-tight">Audience Profiles</h4>
                        <p className="text-sm text-muted-foreground">Who are we talking to? Define their pain points and level of expertise.</p>
                      </div>
                   </div>
                   <div className="space-y-4">
                     <div className="space-y-2">
                       <Label>Target Personas</Label>
                       <Textarea 
                          className="min-h-[200px] rounded-2xl bg-secondary/20 border-border" 
                          placeholder="e.g. CTOs at mid-market SaaS companies looking for scaling solutions..."
                          value={audienceProfiles}
                          onChange={(e) => setAudienceProfiles(e.target.value)}
                       />
                     </div>
                   </div>
                </Card>
              </TabsContent>

              <TabsContent value="language">
                <Card className="rounded-[32px] border-border p-8 pb-10 space-y-8">
                   <div className="flex items-center gap-3">
                      <div className="p-2 bg-purple-500/10 rounded-xl">
                        <Ban className="h-5 w-5 text-purple-500" />
                      </div>
                      <div>
                        <h4 className="text-xl font-bold tracking-tight">Vocabulary Rules</h4>
                        <p className="text-sm text-muted-foreground">Specify words to avoid or prefer to maintain strict consistency.</p>
                      </div>
                   </div>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                         <div className="space-y-2">
                           <Label className="text-destructive font-bold">Banned Words & Phrases</Label>
                           <Textarea 
                              className="min-h-[150px] rounded-2xl bg-destructive/5 border-destructive/20" 
                              placeholder="e.g. cheap, game-changer, revolutionary"
                              value={bannedWords}
                              onChange={(e) => setBannedWords(e.target.value)}
                           />
                         </div>
                      </div>
                      <div className="space-y-4">
                         <div className="space-y-2">
                           <Label className="text-emerald-500 font-bold">Preferred Terminology</Label>
                           <Textarea 
                              className="min-h-[150px] rounded-2xl bg-emerald-500/5 border-emerald-500/20" 
                              placeholder="e.g. cost-effective, innovative, next-gen"
                              value={preferredWords}
                              onChange={(e) => setPreferredWords(e.target.value)}
                           />
                         </div>
                      </div>
                   </div>
                </Card>
              </TabsContent>

              <TabsContent value="seo">
                <Card className="rounded-[32px] border-border p-8 pb-10">
                   <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 bg-orange-500/10 rounded-xl">
                        <Shield className="h-5 w-5 text-orange-500" />
                      </div>
                      <div>
                        <h4 className="text-xl font-bold tracking-tight">AI SEO Guidelines</h4>
                        <p className="text-sm text-muted-foreground">Hard-coded rules the AI will follow for every article in this site.</p>
                      </div>
                   </div>
                   <div className="space-y-4">
                     <div className="space-y-2">
                       <Label>Custom Rules (JSON or Bullets)</Label>
                       <Textarea 
                          className="min-h-[200px] rounded-2xl bg-secondary/20 border-border" 
                          placeholder="e.g. Always include a CTA to /pricing, never mention competitors Y and Z..."
                          value={seoRules}
                          onChange={(e) => setSeoRules(e.target.value)}
                       />
                     </div>
                   </div>
                </Card>
              </TabsContent>

              <TabsContent value="articles">
                <Card className="rounded-[32px] border-border p-8 pb-10">
                   <div className="flex justify-between items-center mb-6">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-xl">
                          <FileText className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <h4 className="text-xl font-bold tracking-tight">Site Articles</h4>
                          <p className="text-sm text-muted-foreground">Articles being written under this site's brand rules.</p>
                        </div>
                      </div>
                      <Button asChild className="rounded-full font-bold">
                         <Link to="/project/new">Write New Article</Link>
                      </Button>
                   </div>
                   <div className="space-y-4">
                      {articles.length === 0 ? (
                         <div className="text-center py-12 border border-border border-dashed rounded-2xl bg-secondary/10">
                            <p className="text-muted-foreground">No articles have been assigned to this site yet.</p>
                         </div>
                      ) : (
                         <div className="grid gap-4 md:grid-cols-2">
                            {articles.map((article: any) => (
                               <Link key={article.id} to={`/project/${article.id}`} className="block">
                                  <div className="p-5 border border-border rounded-2xl hover:border-primary transition-colors bg-card h-full flex flex-col justify-between">
                                      <div>
                                        <h5 className="font-bold text-foreground mb-1 line-clamp-1">{article.title}</h5>
                                        <Badge variant="outline" className="mb-3">{article.status.replace('_', ' ')}</Badge>
                                      </div>
                                      <p className="text-xs text-muted-foreground font-medium uppercase truncate">Kw: {article.primaryKeyword || 'N/A'}</p>
                                  </div>
                               </Link>
                            ))}
                         </div>
                      )}
                   </div>
                </Card>
              </TabsContent>
           </Tabs>
        </div>
      </div>
    </div>
  );
}
