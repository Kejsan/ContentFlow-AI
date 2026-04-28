import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { SidebarProvider, Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"
import { Home, Database, FileText, Settings, Sparkles } from "lucide-react"

// Pages
import DashboardPage from './pages/Dashboard.tsx';
import BrandPacksPage from './pages/BrandPacks.tsx';
import NewProjectPage from './pages/NewProject.tsx';
import ProjectDetailPage from './pages/ProjectDetail.tsx';

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background text-foreground">
        <Sidebar className="border-r bg-sidebar border-border w-64 flex-shrink-0">
          <div className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white">C</div>
              <span className="text-xl font-bold tracking-tight uppercase">ContentFlow</span>
            </div>
          </div>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel className="text-xs uppercase tracking-widest text-muted-foreground font-bold">Main Menu</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton 
                      render={<Link to="/" className="flex items-center gap-2 text-muted-foreground hover:text-primary hover:bg-secondary rounded-lg" />}
                    >
                      <Home className="h-4 w-4" /> Dashboard
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton 
                      render={<Link to="/brands" className="flex items-center gap-2 text-muted-foreground hover:text-primary hover:bg-secondary rounded-lg" />}
                    >
                      <Database className="h-4 w-4" /> Brand Packs
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton 
                      render={<Link to="/project/new" className="flex items-center gap-2 text-muted-foreground hover:text-primary hover:bg-secondary rounded-lg" />}
                    >
                      <FileText className="h-4 w-4" /> New Project
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton 
                      render={<Link to="/settings" className="flex items-center gap-2 text-muted-foreground hover:text-primary hover:bg-secondary rounded-lg" />}
                    >
                      <Settings className="h-4 w-4" /> Settings
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        <main className="flex-1 overflow-auto p-8 flex flex-col h-screen">
          <div className="max-w-6xl mx-auto w-full flex-grow flex flex-col">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  )
}

export default function App() {
  return (
    <Router>
      <AppLayout>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/brands" element={<BrandPacksPage />} />
          <Route path="/project/new" element={<NewProjectPage />} />
          <Route path="/project/:projectId" element={<ProjectDetailPage />} />
          <Route path="/settings" element={<div>Settings</div>} />
        </Routes>
      </AppLayout>
    </Router>
  );
}
