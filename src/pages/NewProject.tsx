import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function NewProjectPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    topic: '',
    primaryKeyword: '',
    secondaryKeywords: '',
    targetAudience: '',
    articleType: 'guide'
  });
  const [loading, setLoading] = useState(false);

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
      } else {
        alert("Error creating project: " + data.error);
      }
    } catch(err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="pb-4 border-b border-border">
        <h2 className="text-3xl font-bold tracking-tight text-foreground">Create New Project</h2>
        <p className="text-muted-foreground mt-1">Set up the foundation for your SEO blog post.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 bg-card p-8 rounded-[32px] border border-border shadow-sm">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Project Title (Internal)</Label>
            <Input id="title" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="e.g. Next.js Boilerplates 2024" className="bg-background/50 border-border" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="topic">Blog Topic</Label>
            <Input id="topic" required value={formData.topic} onChange={e => setFormData({...formData, topic: e.target.value})} placeholder="e.g. A comparison of the best React boilerplates..." className="bg-background/50 border-border" />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="primaryKeyword">Primary Keyword</Label>
              <Input id="primaryKeyword" required value={formData.primaryKeyword} onChange={e => setFormData({...formData, primaryKeyword: e.target.value})} placeholder="e.g. next js boilerplates" className="bg-background/50 border-border" />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="targetAudience">Target Audience</Label>
              <Input id="targetAudience" required value={formData.targetAudience} onChange={e => setFormData({...formData, targetAudience: e.target.value})} placeholder="e.g. Frontend developers, agency owners" className="bg-background/50 border-border" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="secondaryKeywords">Secondary Keywords (Comma separated)</Label>
            <Input id="secondaryKeywords" value={formData.secondaryKeywords} onChange={e => setFormData({...formData, secondaryKeywords: e.target.value})} placeholder="react template, nextjs starter, saas boilerplate" className="bg-background/50 border-border" />
          </div>
        </div>

        <Button type="submit" disabled={loading} className="w-full rounded-full py-6 mt-4">
          {loading ? "Creating..." : "Create Project"}
        </Button>
      </form>
    </div>
  );
}
