import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import Markdown from 'react-markdown';
import { Loader2, UploadCloud, RefreshCw, FileCheck, Download, CheckCircle2, AlertCircle, Zap, Globe, Plus, Trash2, Camera } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function ProjectDetailPage() {
  const { projectId } = useParams();
  const [project, setProject] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [checking, setChecking] = useState(false);

  // Form states
  const [userThoughts, setUserThoughts] = useState("");
  const [includeNotes, setIncludeNotes] = useState("");
  const [activeTab, setActiveTab] = useState("context");

  // Competitor form
  const [compUrl, setCompUrl] = useState("");
  const [compTitle, setCompTitle] = useState("");
  const [compMeta, setCompMeta] = useState("");
  const [compH1, setCompH1] = useState("");
  const [compHeadings, setCompHeadings] = useState("");
  const [compWords, setCompWords] = useState("");
  const [compRank, setCompRank] = useState("");

  // Screenshot form
  const [ssUrl, setSsUrl] = useState("");

  const fetchProject = () => {
    fetch(`/api/projects/${projectId}`)
      .then(res => res.json())
      .then(data => {
         setProject(data);
         setUserThoughts(data.userThoughts || "");
         setIncludeNotes(data.includeNotes || "");
      })
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchProject();
  }, [projectId]);

  const addCompetitor = async () => {
    if (!compUrl) return toast.error("URL is required");
    const promise = fetch(`/api/projects/${projectId}/competitors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        url: compUrl,
        titleTag: compTitle,
        metaDescription: compMeta,
        h1: compH1,
        headings: compHeadings,
        wordCount: compWords,
        rankPosition: compRank
      })
    }).then(async res => {
      if (!res.ok) throw new Error("Failed");
      await fetchProject();
      setCompUrl(""); setCompTitle(""); setCompMeta(""); setCompH1(""); setCompHeadings(""); setCompWords(""); setCompRank("");
    });

    toast.promise(promise, {
      loading: 'Adding competitor data...',
      success: 'Competitor added!',
      error: 'Failed to add competitor.'
    });
  };

  const addScreenshot = async () => {
    if (!ssUrl) return toast.error("Screenshot URL is required");
    const promise = fetch(`/api/projects/${projectId}/screenshots`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ screenshotUrl: ssUrl })
    }).then(async res => {
      if (!res.ok) throw new Error("Failed");
      await fetchProject();
      setSsUrl("");
    });

    toast.promise(promise, {
      loading: 'Saving screenshot...',
      success: 'Screenshot added!',
      error: 'Failed to save screenshot.'
    });
  };

  const saveContext = async () => {
    setSaving(true);
    const promise = fetch(`/api/projects/${projectId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userThoughts, includeNotes, status: "context_added" })
    }).then(async res => {
      if (!res.ok) throw new Error("Failed to save");
      await fetchProject();
      setActiveTab("serp");
    });

    toast.promise(promise, {
      loading: 'Saving article context...',
      success: 'Context saved!',
      error: 'Could not save context.'
    });
    
    try { await promise; } catch(e) {}
    setSaving(false);
  }

  const handleBriefGenerate = async () => {
    setGenerating(true);
    const promise = fetch(`/api/projects/${projectId}/brief`, { method: 'POST' })
      .then(async res => {
        if (!res.ok) throw new Error("Generation failed");
        await fetchProject();
        setActiveTab("article");
      });

    toast.promise(promise, {
      loading: 'Architecting content brief...',
      success: 'Content brief ready!',
      error: 'Brief generation failed.'
    });

    try { await promise; } catch(err) { console.error(err); }
    setGenerating(false);
  }

  const handleArticleGenerate = async () => {
    setGenerating(true);
    const promise = fetch(`/api/projects/${projectId}/article`, { method: 'POST' })
      .then(async res => {
        if (!res.ok) throw new Error("Generation failed");
        await fetchProject();
      });

    toast.promise(promise, {
      loading: 'Writing high-quality article...',
      success: 'Article generated!',
      error: 'Article generation failed.'
    });

    try { await promise; } catch(err) { console.error(err); }
    setGenerating(false);
  }

  const handleSERPAnalysis = async () => {
    setGenerating(true);
    const promise = fetch(`/api/projects/${projectId}/analyze-serp`, { 
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}) 
    }).then(async res => {
      if (!res.ok) throw new Error("Analysis failed");
      await fetchProject();
      setActiveTab("brief");
    });

    toast.promise(promise, {
      loading: 'Analyzing SERP data...',
      success: 'SERP research compiled!',
      error: 'SERP analysis failed.'
    });

    try { await promise; } catch(err) { console.error(err); }
    setGenerating(false);
  }

  const handleQualityCheck = async () => {
     setChecking(true);
     const promise = fetch(`/api/projects/${projectId}/quality-check`, { method: 'POST' })
       .then(async res => {
         if (!res.ok) throw new Error("Check failed");
         await fetchProject();
       });

     toast.promise(promise, {
       loading: 'Running AI Quality Audit...',
       success: 'Quality report generated!',
       error: 'Quality check failed.'
     });

     try { await promise; } catch(e) {}
     setChecking(false);
  }

  const handleExport = () => {
     if (!currentDraft) return;
     const blob = new Blob([currentDraft.markdownContent], { type: 'text/markdown' });
     const url = URL.createObjectURL(blob);
     const a = document.createElement('a');
     a.href = url;
     a.download = `${project.title.replace(/\s+/g, '-').toLowerCase()}-draft.md`;
     document.body.appendChild(a);
     a.click();
     document.body.removeChild(a);
     URL.revokeObjectURL(url);
     toast.success("Article exported as Markdown");
  }

  if (!project) return <div>Loading...</div>;

  const currentBrief = project.briefs?.[project.briefs.length - 1]; // Get latest
  const currentDraft = project.drafts?.[project.drafts.length - 1]; // Get latest
  const latestCheck = currentDraft?.qualityChecks?.[currentDraft.qualityChecks.length - 1];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start pb-4 border-b border-border">
        <div>
          <h2 className="text-4xl font-bold tracking-tighter text-foreground leading-tight">{project.title}</h2>
          <div className="flex items-center space-x-4 mt-2 text-sm text-muted-foreground">
             <span className="bg-secondary/50 px-3 py-1 rounded-full font-medium text-foreground border border-border/50">Keyword: <strong className="font-bold">{project.primaryKeyword}</strong></span>
             <Badge variant="outline" className="rounded-full border-primary/30 text-primary bg-primary/5 px-4 py-1">{project.status.replace('_', ' ')}</Badge>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="flex flex-wrap w-full md:w-fit h-auto bg-secondary/50 p-1 rounded-2xl mb-8 justify-start gap-1">
          <TabsTrigger value="context" className="rounded-xl px-6 data-[state=active]:bg-primary data-[state=active]:text-white transition-all">1. Context</TabsTrigger>
          <TabsTrigger value="serp" disabled={project.status === 'draft'} className="rounded-xl px-6 data-[state=active]:bg-primary data-[state=active]:text-white transition-all">2. SERP</TabsTrigger>
          <TabsTrigger value="brief" disabled={!project.serpResearch?.length} className="rounded-xl px-6 data-[state=active]:bg-primary data-[state=active]:text-white transition-all">3. Brief</TabsTrigger>
          <TabsTrigger value="article" disabled={!currentBrief} className="rounded-xl px-6 data-[state=active]:bg-primary data-[state=active]:text-white transition-all">4. Article</TabsTrigger>
        </TabsList>

        <div className="bg-card border border-border rounded-[40px] overflow-hidden shadow-sm min-h-[600px] border-b-8 border-b-primary/10">
          <TabsContent value="context" className="p-10 m-0 outline-none space-y-8 animate-in fade-in slide-in-from-bottom-4">
            <div className="max-w-2xl">
              <h3 className="text-2xl font-bold mb-2 tracking-tight text-foreground">Content Strategy & Intelligence</h3>
              <p className="text-muted-foreground text-lg">Define the unique angle and must-have components before the AI starts researching.</p>
            </div>
            
            <div className="space-y-6 max-w-4xl">
              <div className="space-y-3">
                <Label className="text-sm font-bold uppercase tracking-widest text-muted-foreground px-1">Your Angle & Key Arguments</Label>
                <Textarea 
                  className="min-h-[150px] bg-secondary/20 border-border rounded-[24px] p-6 focus:ring-primary/20 text-base"
                  placeholder="What makes this post different? e.g. 'Most people say A, but I want to argue for B because of my experience in...'"
                  value={userThoughts}
                  onChange={e => setUserThoughts(e.target.value)}
                />
              </div>
              <div className="space-y-3">
                <Label className="text-sm font-bold uppercase tracking-widest text-muted-foreground px-1">Mandatory Facts & Entities</Label>
                <Textarea 
                  className="min-h-[100px] bg-secondary/20 border-border rounded-[24px] p-6 focus:ring-primary/20 text-base"
                  placeholder="Specific data points, internal links, or names that MUST be present..."
                  value={includeNotes}
                  onChange={e => setIncludeNotes(e.target.value)}
                />
              </div>
              <Button onClick={saveContext} disabled={saving} className="rounded-full px-10 h-14 text-lg font-bold bg-primary hover:bg-primary/90 text-white transition-all">
                {saving ? <Loader2 className="mr-2 h-5 w-5 animate-spin"/> : 'Save & Compile Context'}
              </Button>
            </div>
          </TabsContent>
          <TabsContent value="serp" className="p-10 m-0 outline-none animate-in fade-in slide-in-from-right-4">
            <h3 className="text-2xl font-bold mb-2 tracking-tight text-foreground">SERP Competitive Analysis</h3>
            <p className="text-muted-foreground text-lg mb-10">Map the search landscape and deeply analyze top-ranking competitors.</p>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
               <div className="space-y-8">
                 <div className="space-y-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Globe className="h-5 w-5 text-primary" />
                      <h4 className="font-bold text-lg">Top-Ranking Competitors</h4>
                    </div>
                    {project.competitorPages?.length > 0 ? (
                      <div className="space-y-4">
                        {project.competitorPages.map((comp: any, i: number) => (
                           <div key={comp.id} className="p-5 bg-background border border-border rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                              <div className="flex justify-between items-start mb-2">
                                <Badge variant="outline" className="rounded-full">Pos: {comp.rankPosition || i+1}</Badge>
                                <span className="text-[10px] text-muted-foreground font-mono">{comp.wordCount} words</span>
                              </div>
                              <h5 className="font-bold text-foreground truncate h-6">{comp.titleTag || comp.url}</h5>
                              <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{comp.metaDescription || "No meta description provided."}</p>
                              {comp.h1 && <p className="text-xs text-primary mt-2 font-medium">H1: {comp.h1}</p>}
                           </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-10 text-center border-2 border-dashed border-border rounded-3xl bg-secondary/5">
                        <p className="text-sm text-muted-foreground">No competitor details added yet.</p>
                      </div>
                    )}

                    <div className="p-6 bg-secondary/20 rounded-[32px] border border-border/50 space-y-4">
                       <h5 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Add Detailed Competitor Data</h5>
                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <Input placeholder="Page URL" value={compUrl} onChange={e => setCompUrl(e.target.value)} className="sm:col-span-2 rounded-xl" />
                          <Input placeholder="Title Tag" value={compTitle} onChange={e => setCompTitle(e.target.value)} className="sm:col-span-2 rounded-xl" />
                          <Textarea placeholder="Meta Description" value={compMeta} onChange={e => setCompMeta(e.target.value)} className="sm:col-span-2 rounded-xl" />
                          <Input placeholder="H1 Tag" value={compH1} onChange={e => setCompH1(e.target.value)} className="sm:col-span-2 rounded-xl" />
                          <Textarea placeholder="Other Headings (H2, H3... JSON or text)" value={compHeadings} onChange={e => setCompHeadings(e.target.value)} className="sm:col-span-2 rounded-xl h-20" />
                          <Input placeholder="Word Count" type="number" value={compWords} onChange={e => setCompWords(e.target.value)} className="rounded-xl" />
                          <Input placeholder="Rank Pos" type="number" value={compRank} onChange={e => setCompRank(e.target.value)} className="rounded-xl" />
                       </div>
                       <Button onClick={addCompetitor} variant="outline" className="w-full rounded-xl border-primary/20 text-primary hover:bg-primary/5 font-bold">
                          <Plus className="h-4 w-4 mr-2" /> Commit Competitor Intel
                       </Button>
                    </div>
                 </div>
               </div>

               <div className="space-y-8">
                  <div className="space-y-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Camera className="h-5 w-5 text-primary" />
                      <h4 className="font-bold text-lg">SERP Visual Evidence</h4>
                    </div>
                    {project.serpResearch?.[0]?.screenshotUrls && JSON.parse(project.serpResearch[0].screenshotUrls).length > 0 ? (
                      <div className="grid grid-cols-2 gap-4">
                        {JSON.parse(project.serpResearch[0].screenshotUrls).map((url: string, i: number) => (
                           <div key={i} className="aspect-video relative rounded-2xl overflow-hidden border border-border group bg-secondary/20">
                              <img src={url} alt={`SERP ${i}`} className="object-cover w-full h-full" referrerPolicy="no-referrer" />
                              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                 <Button variant="ghost" size="sm" className="text-white"><Globe className="h-4 w-4 mr-2" /> View Full</Button>
                              </div>
                           </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-10 text-center border-2 border-dashed border-border rounded-3xl bg-secondary/5">
                        <UploadCloud className="h-8 w-8 text-muted-foreground mx-auto mb-2 opacity-20" />
                        <p className="text-sm text-muted-foreground">Upload screenshots for visual SERP analysis.</p>
                      </div>
                    )}
                    
                    <div className="flex gap-2 items-center">
                       <Input 
                         placeholder="Paste screenshot URL..." 
                         value={ssUrl} 
                         onChange={e => setSsUrl(e.target.value)} 
                         className="rounded-xl flex-1" 
                       />
                       <span className="text-sm font-bold text-muted-foreground uppercase">OR</span>
                       <Input 
                         type="file"
                         accept="image/*"
                         onChange={(e) => {
                           const file = e.target.files?.[0];
                           if (file) {
                             const reader = new FileReader();
                             reader.onloadend = () => {
                               setSsUrl(reader.result as string);
                             };
                             reader.readAsDataURL(file);
                           }
                         }}
                         className="rounded-xl flex-1"
                       />
                       <Button onClick={addScreenshot} className="rounded-xl font-bold bg-foreground text-background">Add</Button>
                    </div>
                  </div>

                  <Separator className="bg-border/50" />

                  <div className="space-y-4">
                    <h4 className="font-bold text-lg">AI Market Insight</h4>
                    {project.serpResearch?.length > 0 ? (
                       <div className="p-8 bg-primary/5 border border-primary/10 rounded-[32px] text-foreground text-sm whitespace-pre-wrap leading-relaxed italic shadow-inner">
                          {project.serpResearch[0].aiAnalysis}
                       </div>
                    ) : (
                       <div className="p-8 border border-border border-dashed rounded-[32px] text-center">
                          <p className="text-muted-foreground text-sm">Run analysis to unlock AI-driven market insights.</p>
                       </div>
                    )}
                    <Button onClick={handleSERPAnalysis} disabled={generating} className="w-full rounded-full h-14 font-bold bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/20">
                        {generating ? <Loader2 className="h-5 w-5 animate-spin mr-2"/> : <Zap className="h-5 w-5 mr-2" />} 
                        {project.serpResearch?.length > 0 ? 'Recalculate AI Analysis' : 'Run Deep SERP Analysis'}
                    </Button>
                    <Button onClick={() => setActiveTab("brief")} disabled={!project.serpResearch?.length} className="w-full rounded-full h-14 font-bold variant-outline border-border">
                        Advance to Briefing →
                    </Button>
                  </div>
               </div>
            </div>
          </TabsContent>
          <TabsContent value="brief" className="p-10 m-0 outline-none animate-in fade-in slide-in-from-right-4">
            <h3 className="text-2xl font-bold mb-2 tracking-tight text-foreground">Strategic Content Brief</h3>
            <p className="text-muted-foreground text-lg mb-10">Refine the architectural plan before generating the full draft.</p>
            
            {!currentBrief ? (
              <div className="flex flex-col items-center justify-center h-[300px] border border-border border-dashed rounded-[40px]">
                <Button onClick={handleBriefGenerate} disabled={generating} size="lg" className="rounded-full px-10 h-14 font-bold">
                  {generating ? <Loader2 className="mr-2 h-5 w-5 animate-spin"/> : <><RefreshCw className="mr-2 h-5 w-5" /> Generate SEO Content Brief</>}
                </Button>
              </div>
            ) : (
              <div className="space-y-8 pb-8">
                <Card className="rounded-[32px] border-border overflow-hidden shadow-sm">
                  <div className="bg-primary/5 p-8 border-b border-border">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-primary mb-2 block">Primary H1 Headline</Label>
                    <CardTitle className="text-3xl font-bold tracking-tight">{currentBrief.h1}</CardTitle>
                  </div>
                  <CardContent className="p-8 space-y-10">
                    <div>
                      <h4 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">Meta Optimization</h4>
                      <div className="grid gap-3">
                         {JSON.parse(currentBrief.seoTitleOptions || "[]").map((t: string, i: number) => (
                           <div key={i} className="p-4 bg-secondary/30 rounded-xl border border-border/50 text-sm font-medium">Title Choice {i+1}: {t}</div>
                         ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">Article Structure (H-Tags)</h4>
                      <div className="space-y-4">
                        {JSON.parse(currentBrief.outline || "[]").map((sec: any, i: number) => (
                           <div key={i} className="p-6 bg-background border border-border rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                              <div className="flex items-center gap-3 mb-2">
                                 <Badge variant="secondary" className="rounded-md">H{sec.level}</Badge>
                                 <h5 className="font-bold text-lg text-foreground">{sec.heading}</h5>
                              </div>
                              <p className="text-muted-foreground text-sm pl-11">{sec.instructions}</p>
                           </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <div className="flex gap-4">
                  <Button variant="outline" className="rounded-full px-8 h-12 border-border font-bold hover:bg-secondary"><RefreshCw className="mr-2 h-4 w-4" /> Regenerate</Button>
                  <Button onClick={() => setActiveTab("article")} className="rounded-full px-12 h-12 flex-1 md:flex-none font-bold bg-primary text-white hover:bg-primary/90">Approve & Draft Full Article</Button>
                </div>
              </div>
            )}
          </TabsContent>
          <TabsContent value="article" className="p-10 m-0 outline-none animate-in fade-in slide-in-from-right-4">
             <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10 pb-6 border-b border-border">
               <div>
                  <h3 className="text-2xl font-bold mb-1 text-foreground tracking-tight">Full Article Editorial</h3>
                  <p className="text-muted-foreground text-lg">Finalize your content with AI quality checks and direct editing.</p>
               </div>
               {!currentDraft && (
                 <Button onClick={handleArticleGenerate} disabled={generating || !currentBrief} size="lg" className="rounded-full px-10 h-14 bg-primary text-white hover:bg-primary/90 font-bold shadow-lg shadow-primary/20">
                   {generating ? <Loader2 className="mr-2 h-5 w-5 animate-spin"/> : <><FileCheck className="mr-2 h-5 w-5" /> Generate 1st Draft</>}
                 </Button>
               )}
             </div>

             {currentDraft && (
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                  <div className="lg:col-span-3 space-y-6">
                    <div className="border border-border rounded-[32px] p-10 bg-background min-h-[800px] shadow-sm relative">
                      <div className="absolute top-8 right-8 flex gap-2">
                         <Button onClick={handleExport} variant="outline" size="sm" className="rounded-full text-foreground border-border hover:bg-secondary"><Download className="mr-2 h-4 w-4"/> Export MD</Button>
                         <Button variant="ghost" size="sm" className="rounded-full text-muted-foreground hover:text-primary">Edit Markdown</Button>
                      </div>
                      <div className="markdown-body prose prose-slate max-w-none prose-h1:text-5xl prose-h1:tracking-tighter prose-h2:tracking-tight prose-p:leading-relaxed prose-lg">
                         <Markdown>{currentDraft.markdownContent}</Markdown>
                      </div>
                    </div>
                  </div>
                  
                  <div className="lg:col-span-1 space-y-6">
                     <Card className="rounded-[32px] border-border overflow-hidden sticky top-8 shadow-sm">
                       <CardHeader className="bg-secondary/30 pb-4">
                         <CardTitle className="text-lg font-bold uppercase tracking-widest text-muted-foreground">Draft Insights</CardTitle>
                       </CardHeader>
                       <CardContent className="p-6 pt-8 space-y-8">
                          {latestCheck ? (
                            <div className="space-y-6">
                              <div className="space-y-3">
                                <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                   <span>SEO Score</span>
                                   <span className="text-foreground">{latestCheck.seoScore}/100</span>
                                </div>
                                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                                   <div className="h-full bg-emerald-500 transition-all duration-1000" style={{ width: `${latestCheck.seoScore}%` }}></div>
                                </div>
                              </div>
                              <div className="space-y-3">
                                <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                   <span>Readability</span>
                                   <span className="text-foreground">{latestCheck.brandScore}/100</span>
                                </div>
                                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                                   <div className="h-full bg-blue-500 transition-all duration-1000" style={{ width: `${latestCheck.brandScore}%` }}></div>
                                </div>
                              </div>
                              <div className="space-y-3">
                                <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                   <span>Utility</span>
                                   <span className="text-foreground">{latestCheck.usefulnessScore}/100</span>
                                </div>
                                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                                   <div className="h-full bg-purple-500 transition-all duration-1000" style={{ width: `${latestCheck.usefulnessScore}%` }}></div>
                                </div>
                              </div>
                              <div className="space-y-3">
                                <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                   <span>Originality</span>
                                   <span className="text-foreground">{latestCheck.originalityScore || 0}/100</span>
                                </div>
                                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                                   <div className="h-full bg-orange-500 transition-all duration-1000" style={{ width: `${latestCheck.originalityScore || 0}%` }}></div>
                                </div>
                              </div>
                              <div className="space-y-3">
                                <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                   <span>Safety</span>
                                   <span className="text-foreground">{latestCheck.safetyScore || 0}/100</span>
                                </div>
                                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                                   <div className="h-full bg-red-500 transition-all duration-1000" style={{ width: `${latestCheck.safetyScore || 0}%` }}></div>
                                </div>
                              </div>
                              
                              <Separator className="bg-border/50" />
                              
                              <div className="space-y-4">
                                <h5 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Critical Issues</h5>
                                {JSON.parse(latestCheck.issues || "[]").length === 0 ? (
                                   <p className="text-xs text-emerald-500 flex items-center gap-2"><CheckCircle2 className="h-3 w-3" /> No critical issues found.</p>
                                ) : (
                                   <ul className="space-y-2">
                                      {JSON.parse(latestCheck.issues || "[]").map((iss: string, i: number) => (
                                        <li key={i} className="text-xs text-foreground flex items-start gap-2 bg-destructive/5 p-2 rounded-lg border border-destructive/10 leading-tight">
                                          <AlertCircle className="h-3 w-3 text-destructive shrink-0 mt-0.5" />
                                          {iss}
                                        </li>
                                      ))}
                                   </ul>
                                )}
                              </div>
                            </div>
                          ) : (
                            <div className="text-center py-6">
                                <Zap className="h-10 w-10 text-primary/20 mx-auto mb-4" />
                                <p className="text-sm text-muted-foreground">Run a quality check to unlock deep insights.</p>
                            </div>
                          )}

                          <Button 
                            onClick={handleQualityCheck} 
                            disabled={checking} 
                            className="w-full rounded-full h-12 font-bold transition-all shadow-md" 
                            variant={latestCheck ? "outline" : "default"}
                          >
                            {checking ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Checking...</> : 'Run Quality Audit'}
                          </Button>
                          
                          <Button onClick={handleExport} className="w-full rounded-full h-12 font-bold bg-foreground text-background hover:bg-foreground/90 transition-all shadow-lg">
                            <Download className="mr-2 h-4 w-4" /> Export Document
                          </Button>
                       </CardContent>
                     </Card>
                  </div>
                </div>
             )}
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
