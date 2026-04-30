import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Sparkles, Target, Hash, Users, ArrowRight, Loader2, Database } from 'lucide-react';

export default function NewProjectPage() {
  const navigate = useNavigate();
  const [brands, setBrands] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    topic: '',
    primaryKeyword: '',
    secondaryKeywords: '',
    targetAudience: '',
    articleType: 'guide',
    brandId: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/brands')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setBrands(data);
        } else {
          setBrands([]);
        }
      })
      .catch(console.error);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (res.ok) {
        navigate(`/project/${data.id}`);
      }
    } catch(err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 py-4">
      <div className="pb-6 border-b border-border">
        <h2 className="text-4xl font-bold tracking-tighter text-foreground flex items-center gap-3">
          <FileText className="h-10 w-10 text-primary" /> Initiate New Article
        </h2>
        <p className="text-muted-foreground mt-2 text-lg">Define the parameters for your next high-performance SEO article.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 bg-card p-10 rounded-[40px] border border-border shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-10 opacity-[0.03] pointer-events-none">
           <Sparkles className="w-64 h-64 text-primary" />
        </div>
        
        <div className="space-y-6 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <Label htmlFor="title" className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                Article Draft Name <span className="text-destructive">*</span>
              </Label>
              <Input 
                id="title" 
                required 
                value={formData.title} 
                onChange={e => setFormData({...formData, title: e.target.value})} 
                placeholder="e.g. Q2 Strategy: Enterprise AI Benchmarks" 
                className="h-14 rounded-2xl bg-secondary/20 border-border text-lg px-6 focus:ring-primary/20" 
              />
            </div>
            
            <div className="space-y-3">
              <Label htmlFor="brandId" className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <Database className="h-4 w-4 text-purple-500" /> Map to Project / Site (Optional)
              </Label>
              <Select value={formData.brandId} onValueChange={val => setFormData({...formData, brandId: val})}>
                <SelectTrigger className="h-14 rounded-2xl bg-secondary/20 border-border px-6 focus:ring-primary/20">
                  <SelectValue placeholder="Select a site or project" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-border shadow-xl">
                  {Array.isArray(brands) && brands.map((b: any) => (
                    <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-3">
            <Label htmlFor="topic" className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <Target className="h-4 w-4 text-primary" /> Core Subject / Angle
            </Label>
            <Textarea 
              id="topic" 
              required 
              value={formData.topic} 
              onChange={e => setFormData({...formData, topic: e.target.value})} 
              placeholder="e.g. A deep dive into how large language models are transforming enterprise efficiency..." 
              className="min-h-[100px] rounded-2xl bg-secondary/20 border-border text-base p-6 focus:ring-primary/20" 
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <Label htmlFor="primaryKeyword" className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <Hash className="h-4 w-4 text-emerald-500" /> Primary Keyword
              </Label>
              <Input 
                id="primaryKeyword" 
                required 
                value={formData.primaryKeyword} 
                onChange={e => setFormData({...formData, primaryKeyword: e.target.value})} 
                placeholder="e.g. enterprise ai efficiency" 
                className="h-14 rounded-2xl bg-secondary/20 border-border px-6 focus:ring-primary/20" 
              />
            </div>
            
            <div className="space-y-3">
              <Label htmlFor="targetAudience" className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <Users className="h-4 w-4 text-blue-500" /> Target Reader
              </Label>
              <Input 
                id="targetAudience" 
                required 
                value={formData.targetAudience} 
                onChange={e => setFormData({...formData, targetAudience: e.target.value})} 
                placeholder="e.g. IT Decision Makers, CTOs" 
                className="h-14 rounded-2xl bg-secondary/20 border-border px-6 focus:ring-primary/20" 
              />
            </div>
          </div>

          <div className="space-y-3">
            <Label htmlFor="secondaryKeywords" className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
               Secondary Semantic Keywords
            </Label>
            <Input 
              id="secondaryKeywords" 
              value={formData.secondaryKeywords} 
              onChange={e => setFormData({...formData, secondaryKeywords: e.target.value})} 
              placeholder="ai roi, llvm enterprise use cases, automation scaling" 
              className="h-14 rounded-2xl bg-secondary/20 border-border px-6 focus:ring-primary/20" 
            />
            <p className="text-[10px] text-muted-foreground px-1 italic">ContentFlow will naturally weave these into the generated article to boost topical authority.</p>
          </div>
        </div>

        <Button type="submit" disabled={loading} className="w-full rounded-full h-16 text-xl font-bold bg-primary text-white hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 mt-4 group">
          {loading ? (
            <><Loader2 className="mr-2 h-6 w-6 animate-spin"/> Processing Parameters...</>
          ) : (
            <span className="flex items-center gap-2">Initialize Article Intelligence <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" /></span>
          )}
        </Button>
      </form>
    </div>
  );
}
