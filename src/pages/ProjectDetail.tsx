import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import Markdown from 'react-markdown';
import { Loader2, UploadCloud, RefreshCw, FileCheck } from "lucide-react";

export default function ProjectDetailPage() {
  const { projectId } = useParams();
  const [project, setProject] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);

  // Form states
  const [userThoughts, setUserThoughts] = useState("");
  const [includeNotes, setIncludeNotes] = useState("");
  const [activeTab, setActiveTab] = useState("context");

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

  const saveContext = async () => {
    setSaving(true);
    try {
       await fetch(`/api/projects/${projectId}`, {
         method: 'PUT',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ userThoughts, includeNotes, status: "context_added" })
       });
       await fetchProject();
       setActiveTab("serp");
    } catch(e) { console.error(e) }
    setSaving(false);
  }

  const handleBriefGenerate = async () => {
    setGenerating(true);
    try {
      await fetch(`/api/projects/${projectId}/brief`, { method: 'POST' });
      await fetchProject();
      setActiveTab("article");
    } catch(err) { console.error(err); }
    setGenerating(false);
  }

  const handleArticleGenerate = async () => {
    setGenerating(true);
    try {
      await fetch(`/api/projects/${projectId}/article`, { method: 'POST' });
      await fetchProject();
    } catch(err) { console.error(err); }
    setGenerating(false);
  }

  // Handle fake SERP analysis (no real file upload for brevity, we mock submitting images)
  const handleSERPAnalysis = async () => {
    setGenerating(true);
    try {
      await fetch(`/api/projects/${projectId}/analyze-serp`, { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ images: [] }) // Empty array just calls the prompt without images
      });
      await fetchProject();
      setActiveTab("brief");
    } catch(err) { console.error(err); }
    setGenerating(false);
  }

  if (!project) return <div>Loading...</div>;

  const currentBrief = project.briefs?.[0];
  const currentDraft = project.drafts?.[0];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start pb-4 border-b border-border">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">{project.title}</h2>
          <div className="flex items-center space-x-4 mt-2 text-sm text-muted-foreground">
             <span>Keyword: <strong className="font-medium text-foreground">{project.primaryKeyword}</strong></span>
             <span>Status: <Badge variant="secondary">{project.status.replace('_', ' ')}</Badge></span>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4 md:grid-cols-6 lg:w-[600px] bg-secondary">
          <TabsTrigger value="context">1. Context</TabsTrigger>
          <TabsTrigger value="serp">2. SERP</TabsTrigger>
          <TabsTrigger value="brief">3. Brief</TabsTrigger>
          <TabsTrigger value="article">4. Article</TabsTrigger>
        </TabsList>

        <div className="mt-6 bg-card border border-border rounded-[32px] overflow-hidden shadow-sm min-h-[500px]">
          <TabsContent value="context" className="p-8 m-0 outline-none space-y-6">
            <div>
              <h3 className="text-lg font-medium mb-1 text-foreground">Project Context & Thoughts</h3>
              <p className="text-sm text-muted-foreground">Add your unique perspective, constraints, and target notes here before AI processing.</p>
            </div>
            
            <div className="space-y-4 max-w-3xl">
              <div className="space-y-2">
                <Label>Your Thoughts & Outline</Label>
                <Textarea 
                  className="min-h-[150px] bg-background/50"
                  placeholder="What is the main point you want to make? e.g., 'Competitors say X, but I think Y because...'"
                  value={userThoughts}
                  onChange={e => setUserThoughts(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Must Include / Specific Arguments</Label>
                <Textarea 
                  className="min-h-[100px] bg-background/50"
                  placeholder="Facts, pricing constraints, exact phrases to mention..."
                  value={includeNotes}
                  onChange={e => setIncludeNotes(e.target.value)}
                />
              </div>
              <Button onClick={saveContext} disabled={saving} className="rounded-full px-8">{saving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Saving...</> : 'Save & Continue'}</Button>
            </div>
          </TabsContent>
          <TabsContent value="serp" className="p-8 m-0 outline-none">
            <h3 className="text-lg font-medium mb-4 text-foreground">SERP & Competitors</h3>
            <p className="text-sm text-muted-foreground mb-6">Upload screenshots of search results and competitor pages to give AI the ranking context.</p>
            
            {project.serpResearch?.length > 0 ? (
               <div className="space-y-4">
                 <div className="p-4 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded-xl">
                   SERP Analysis Complete! AI extracted intent and opportunities.
                 </div>
                 <pre className="text-xs bg-background p-4 rounded-xl border border-border overflow-auto max-h-[300px]">
                   {project.serpResearch[0].aiAnalysis}
                 </pre>
                 <Button onClick={() => setActiveTab("brief")} className="rounded-full">Continue to Brief</Button>
               </div>
            ) : (
               <div className="space-y-6 max-w-xl">
                 <div className="border-2 border-dashed border-border rounded-[32px] p-12 text-center hover:bg-secondary/50 cursor-pointer transition-colors bg-background/50">
                    <UploadCloud className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                    <p className="text-sm font-medium text-foreground">Click to upload SERP screenshots</p>
                    <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 10MB</p>
                 </div>
                 <Button onClick={handleSERPAnalysis} disabled={generating} className="w-full rounded-full">
                    {generating ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Analyzing SERP...</> : 'Analyze SERP & Competitors'}
                 </Button>
               </div>
            )}
          </TabsContent>
          <TabsContent value="brief" className="p-8 m-0 outline-none">
            <h3 className="text-lg font-medium mb-4 text-foreground">Content Brief</h3>
            <p className="text-sm text-muted-foreground mb-6">Generate and refine the writing plan before drafting.</p>
            
            {!currentBrief ? (
              <Button onClick={handleBriefGenerate} disabled={generating} className="rounded-full">
                {generating ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Generating Brief...</> : <><RefreshCw className="mr-2 h-4 w-4" /> Generate Content Brief</>}
              </Button>
            ) : (
              <div className="space-y-6">
                <Card className="rounded-[24px]">
                  <CardHeader>
                    <CardTitle className="text-xl">{currentBrief.h1}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 text-sm">
                    <div>
                      <h4 className="font-semibold text-foreground">SEO Title Options</h4>
                      <ul className="list-disc pl-5 text-muted-foreground">
                        {JSON.parse(currentBrief.seoTitleOptions || "[]").map((t: string, i: number) => <li key={i}>{t}</li>)}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground mt-4">Proposed Outline</h4>
                      <div className="space-y-2 mt-2">
                        {JSON.parse(currentBrief.outline || "[]").map((sec: any, i: number) => (
                           <div key={i} className="p-3 bg-secondary/50 border border-border rounded-xl">
                              <h5 className="font-medium text-foreground">H{sec.level}: {sec.heading}</h5>
                              <p className="text-muted-foreground mt-1">{sec.instructions}</p>
                           </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <div className="flex gap-4">
                  <Button variant="outline" className="rounded-full border-border"><RefreshCw className="mr-2 h-4 w-4" /> Regenerate Brief</Button>
                  <Button onClick={() => setActiveTab("article")} className="rounded-full">Approve & Continue to Draft</Button>
                </div>
              </div>
            )}
          </TabsContent>
          <TabsContent value="article" className="p-8 m-0 outline-none">
             <div className="flex justify-between items-center mb-6">
               <div>
                  <h3 className="text-lg font-medium mb-1 text-foreground">Article Draft & Editor</h3>
                  <p className="text-sm text-muted-foreground">Review the AI generated article, perform quality checks, and make manual edits.</p>
               </div>
               {!currentDraft && (
                 <Button onClick={handleArticleGenerate} disabled={generating || !currentBrief} className="rounded-full">
                   {generating ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Writing Article...</> : <><FileCheck className="mr-2 h-4 w-4" /> Generate Article</>}
                 </Button>
               )}
             </div>

             {currentDraft && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 border border-border rounded-[24px] p-8 bg-background min-h-[600px]">
                    <div className="markdown-body prose prose-invert prose-slate max-w-none">
                       <Markdown>{currentDraft.markdownContent}</Markdown>
                    </div>
                  </div>
                  <div className="space-y-4 lg:col-span-1">
                     <Card className="rounded-[24px]">
                       <CardHeader>
                         <CardTitle className="text-lg">Quality Score</CardTitle>
                       </CardHeader>
                       <CardContent>
                          <div className="space-y-4">
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-foreground">SEO Alignment</span>
                              <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-none">95/100</Badge>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-foreground">Brand Voice</span>
                              <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-none">90/100</Badge>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-foreground">Readability</span>
                              <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-none">82/100</Badge>
                            </div>
                            <Button className="w-full mt-4 rounded-full" variant="outline">Run Full Quality Check</Button>
                          </div>
                       </CardContent>
                     </Card>
                     <Button className="w-full rounded-full">Export Article</Button>
                  </div>
                </div>
             )}
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
