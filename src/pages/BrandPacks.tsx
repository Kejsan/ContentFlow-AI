import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { PlusCircle, Database, Globe, Info, Loader2, Sparkles } from 'lucide-react';
import { Badge } from "@/components/ui/badge";

const BRAND_TEMPLATES = [
  {
    name: "Modern SaaS",
    description: "Clean, professional, and efficient. Focuses on user benefits and rapid value delivery.",
    emoji: "🚀"
  },
  {
    name: "Agile Creative",
    description: "Bold, witty, and boundary-pushing. Uses conversational language and personal anecdotes.",
    emoji: "🎨"
  },
  {
    name: "Luxury B2B",
    description: "Sophisticated, authoritative, and exclusive. Emphasizes quality, legacy, and trust.",
    emoji: "💎"
  }
];

export default function BrandPacksPage() {
  const [brands, setBrands] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newBrand, setNewBrand] = useState({ name: '', websiteUrl: '', description: '' });
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const applyTemplate = (tmpl: any) => {
    setNewBrand({
      ...newBrand,
      description: `${tmpl.name}: ${tmpl.description}`
    });
  };

  const fetchBrands = () => {
    fetch('/api/brands')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setBrands(data);
        } else {
          setBrands([]);
        }
      })
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  const handleAddBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/brands', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newBrand)
      });
      if (res.ok) {
        setNewBrand({ name: '', websiteUrl: '', description: '' });
        setOpen(false);
        fetchBrands();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center pb-4 border-b border-border">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">Projects (Sites)</h2>
          <p className="text-muted-foreground mt-1 text-base">Organize your content by domains/sites to ensure brand consistency across articles.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={
            <Button className="rounded-full bg-primary hover:bg-primary/90 text-white font-medium px-6">
              <PlusCircle className="mr-2 h-4 w-4" /> Add Site
            </Button>
          } />
          <DialogContent className="sm:max-w-[425px] rounded-[32px] border-border p-8">
            <DialogHeader className="mb-4">
              <DialogTitle className="text-2xl font-bold tracking-tight">Create Project (Site)</DialogTitle>
              <DialogDescription className="text-muted-foreground">
                Define the site's identity and brand rules for generated articles.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddBrand} className="space-y-6 py-4">
              <div className="space-y-4">
                <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                  <Sparkles className="h-3 w-3" /> Quick-Start Templates
                </Label>
                <div className="grid grid-cols-1 gap-2">
                  {BRAND_TEMPLATES.map((tmpl) => (
                    <button
                      key={tmpl.name}
                      type="button"
                      onClick={() => applyTemplate(tmpl)}
                      className="text-left p-3 rounded-xl border border-border hover:border-primary/50 hover:bg-primary/5 transition-all group"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm">{tmpl.emoji}</span>
                        <span className="font-bold text-xs text-foreground">{tmpl.name}</span>
                      </div>
                      <p className="text-[10px] text-muted-foreground leading-tight">{tmpl.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-bold flex items-center gap-2">
                  Site or Project Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="name"
                  placeholder="e.g. Acme Cloud Solutions"
                  required
                  value={newBrand.name}
                  onChange={(e) => setNewBrand({ ...newBrand, name: e.target.value })}
                  className="rounded-xl border-border h-12"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="url" className="text-sm font-bold flex items-center gap-2">
                  <Globe className="h-3 w-3" /> Website URL
                </Label>
                <Input
                  id="url"
                  placeholder="https://acme.example.com"
                  value={newBrand.websiteUrl}
                  onChange={(e) => setNewBrand({ ...newBrand, websiteUrl: e.target.value })}
                  className="rounded-xl border-border h-12"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="desc" className="text-sm font-bold flex items-center gap-2">
                  <Info className="h-3 w-3" /> Short Description
                </Label>
                <Textarea
                  id="desc"
                  placeholder="What does your brand do? Who is it for?"
                  value={newBrand.description}
                  onChange={(e) => setNewBrand({ ...newBrand, description: e.target.value })}
                  className="rounded-xl border-border min-h-[100px]"
                />
              </div>
              <DialogFooter className="pt-4">
                <Button type="submit" disabled={loading} className="w-full rounded-full h-12 bg-primary text-white hover:bg-primary/90 font-bold">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <PlusCircle className="mr-2 h-4 w-4" />}
                  Create Site
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {brands.length === 0 ? (
         <div className="text-center py-32 border-2 border-border border-dashed rounded-[32px] bg-card/50 shadow-sm transition-all hover:bg-card/80">
          <Database className="mx-auto h-16 w-16 text-muted-foreground/30 mb-6" />
          <h3 className="text-2xl font-bold text-foreground mb-2 tracking-tight">No Sites Created Yet</h3>
          <p className="text-muted-foreground mt-2 max-w-sm mx-auto mb-8 text-lg">Create a project site to store tone of voice, audience profiles, and custom SEO rules to be applied to all your articles for this site.</p>
          <Button onClick={() => setOpen(true)} size="lg" className="rounded-full px-8 bg-foreground text-background hover:bg-foreground/90 font-bold h-14">
            <PlusCircle className="mr-2 h-5 w-5" /> Create Your First Site
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
           {Array.isArray(brands) && brands.map((brand: any) => (
             <div key={brand.id} className="bg-card border border-border rounded-[32px] p-8 flex flex-col justify-between hover:border-primary transition-all hover:shadow-lg group">
                 <div>
                   <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
                      <Database className="h-6 w-6" />
                   </div>
                   <h3 className="text-2xl font-bold mb-3 text-foreground tracking-tight">{brand.name}</h3>
                   {brand.websiteUrl && (
                     <p className="text-xs text-primary font-bold uppercase mb-4 flex items-center gap-1">
                        <Globe className="h-3 w-3" /> {(() => {
                          try {
                            return new URL(brand.websiteUrl.startsWith('http') ? brand.websiteUrl : `https://${brand.websiteUrl}`).hostname;
                          } catch (e) {
                            return brand.websiteUrl;
                          }
                        })()}
                     </p>
                   )}
                   <p className="text-muted-foreground mb-8 text-sm leading-relaxed line-clamp-3">{brand.description || "No description provided. Define your brand rules to improve content accuracy."}</p>
                 </div>
                 <div className="pt-4 border-t border-border/50">
                    <Button asChild variant="ghost" size="sm" className="w-full rounded-full text-foreground hover:bg-secondary font-bold h-12 flex items-center justify-center gap-2">
                      <Link to={`/brands/${brand.id}`}>Configure AI Rules <PlusCircle className="h-4 w-4" /></Link>
                    </Button>
                 </div>
             </div>
           ))}
        </div>
      )}
    </div>
  );
}
