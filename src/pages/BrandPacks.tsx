import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle, Database } from 'lucide-react';

export default function BrandPacksPage() {
  const [brands, setBrands] = useState([]);

  useEffect(() => {
    fetch('/api/brands')
      .then(res => res.json())
      .then(data => setBrands(data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center pb-4 border-b border-border">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">Brand Packs</h2>
          <p className="text-muted-foreground mt-1">Manage definitions and rules for multiple brands.</p>
        </div>
        <Button className="rounded-full">
          <PlusCircle className="mr-2 h-4 w-4" /> Add Brand
        </Button>
      </div>

      {brands.length === 0 ? (
         <div className="text-center py-24 border border-border border-dashed rounded-[32px] bg-card/50 shadow-sm">
          <Database className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-1">No brand packs</h3>
          <p className="text-muted-foreground max-w-sm mx-auto mb-6">Create a brand pack to store rules, voice profiles, and internal link libraries.</p>
          <Button variant="outline" className="rounded-full border-border">Create Brand Pack</Button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
           {brands.map((brand: any) => (
             <div key={brand.id} className="bg-card border border-border rounded-[32px] p-6 flex flex-col justify-between hover:border-primary/50 transition-colors">
                 <h3 className="text-xl font-medium mb-4 text-foreground">{brand.name}</h3>
                 <p className="text-sm text-muted-foreground mb-6">{brand.description}</p>
                 <Button variant="outline" size="sm" className="w-fit rounded-full border-border">Edit Brand Rules</Button>
             </div>
           ))}
        </div>
      )}
    </div>
  );
}
