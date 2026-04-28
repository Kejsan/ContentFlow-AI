import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PlusCircle, FileText, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';

export default function DashboardPage() {
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    fetch('/api/projects')
      .then(res => res.json())
      .then(data => setProjects(data))
      .catch(err => console.error("Could not load projects", err));
  }, []);

  return (
    <div className="flex flex-col h-full space-y-4">
      <div className="grid grid-cols-4 gap-4">
        {/* Large Header Bento */}
        <div className="col-span-4 lg:col-span-2 row-span-2 bg-card border border-border rounded-[32px] p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <div className="w-48 h-48 rounded-full border-[20px] border-primary"></div>
          </div>
          <div className="relative z-10 mb-8">
            <span className="text-primary text-xs font-bold uppercase tracking-widest mb-2 block">Dashboard</span>
            <h1 className="text-5xl font-medium tracking-tighter leading-none mb-4">Content<br />Projects</h1>
            <p className="text-muted-foreground max-w-xs">Manage your ongoing content workflows and generate new SEO optimized materials.</p>
          </div>
          <div className="flex items-center gap-4">
            <Button asChild className="rounded-full font-bold px-6 py-6 text-sm bg-foreground text-background hover:bg-foreground/90 transition-colors">
              <Link to="/project/new"><PlusCircle className="mr-2 h-4 w-4" /> New Project</Link>
            </Button>
          </div>
        </div>

        {/* Small Stat Bento 1 */}
        <div className="col-span-2 lg:col-span-1 bg-card border border-border rounded-[32px] p-6 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-500">⚡</div>
            <span className="text-xs text-muted-foreground font-medium uppercase">Active</span>
          </div>
          <div className="mt-8">
            <h3 className="text-4xl font-light mb-1">{projects.length}</h3>
            <p className="text-muted-foreground text-xs uppercase tracking-wider">Total Projects</p>
          </div>
        </div>

        {/* Small Stat Bento 2 */}
        <div className="col-span-2 lg:col-span-1 bg-primary border border-primary/50 text-white rounded-[32px] p-6 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
          <div className="flex justify-between items-start relative z-10">
            <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-[10px]">★</div>
            <span className="text-xs font-bold uppercase opacity-80">Premium</span>
          </div>
          <div className="mt-8 relative z-10">
            <h3 className="text-xl font-bold leading-tight">Unlock<br/>Insights</h3>
          </div>
        </div>
      </div>

      <div className="mt-4 flex-grow">
        <h3 className="text-xs text-muted-foreground font-bold uppercase tracking-widest mb-4 ml-2">Recent Projects</h3>
        {projects.length === 0 ? (
          <div className="text-center py-24 border border-border border-dashed rounded-[32px] bg-card/50">
            <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-1">No projects yet</h3>
            <p className="text-muted-foreground max-w-sm mx-auto mb-6 text-sm">Create your first blog post project to start researching and generating content.</p>
            <Button asChild variant="outline" className="rounded-full">
              <Link to="/project/new">Create Project</Link>
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project: any) => (
              <div key={project.id} className="bg-card border border-border rounded-[32px] p-6 flex flex-col justify-between hover:border-primary/50 transition-colors">
                <div>
                  <h3 className="text-lg font-medium leading-tight mb-2 truncate" title={project.title}>
                    <Link to={`/project/${project.id}`} className="hover:text-primary">{project.title}</Link>
                  </h3>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-xs text-muted-foreground font-medium uppercase">Keyword</span>
                    <span className="text-sm font-medium text-foreground truncate max-w-[120px]">{project.primaryKeyword || 'N/A'}</span>
                  </div>
                </div>
                <div>
                  <div className="flex gap-1 mt-2 mb-4">
                     {/* Fake progress bar based on status */}
                    <div className="h-1 w-full bg-secondary rounded-full overflow-hidden">
                      <div className={`h-full bg-primary ${
                        project.status === 'draft' ? 'w-1/4' : 
                        project.status === 'context_added' ? 'w-2/4' : 
                        project.status === 'brief_generated' ? 'w-3/4' : 'w-full'
                      }`}></div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">{project.status.replace('_', ' ')}</span>
                    <Link to={`/project/${project.id}`} className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-foreground hover:bg-primary hover:text-white transition-colors">
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
