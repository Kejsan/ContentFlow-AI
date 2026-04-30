import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { Toaster } from 'sonner';
import { SidebarProvider, Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Home, Database, FileText, Settings, Sparkles } from "lucide-react"

// Pages
import DashboardPage from './pages/Dashboard.tsx';
import BrandPacksPage from './pages/BrandPacks.tsx';
import NewProjectPage from './pages/NewProject.tsx';
import ProjectDetailPage from './pages/ProjectDetail.tsx';
import SettingsPage from './pages/Settings.tsx';
import BrandConfigPage from './pages/BrandConfig.tsx';

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <Sidebar className="border-r border-border">
        <div className="p-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white">C</div>
            <span className="text-xl font-bold tracking-tight uppercase text-foreground">ContentFlow</span>
          </div>
        </div>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel className="text-xs uppercase tracking-widest text-muted-foreground font-bold px-4">Main Menu</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton 
                    isActive={window.location.pathname === '/'}
                    render={<Link to="/" className="flex items-center gap-2" />}
                  >
                    <Home className="h-4 w-4" /> Dashboard
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton 
                    isActive={window.location.pathname === '/brands'}
                    render={<Link to="/brands" className="flex items-center gap-2" />}
                  >
                    <Database className="h-4 w-4" /> Projects & Sites
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton 
                    isActive={window.location.pathname === '/project/new'}
                    render={<Link to="/project/new" className="flex items-center gap-2" />}
                  >
                    <FileText className="h-4 w-4" /> New Article
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton 
                    isActive={window.location.pathname === '/settings'}
                    render={<Link to="/settings" className="flex items-center gap-2" />}
                  >
                    <Settings className="h-4 w-4" /> Settings
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset className="bg-background">
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4 md:px-8">
          <SidebarTrigger />
          <div className="flex-1"></div>
        </header>
        <div className="flex-1 overflow-auto p-4 md:p-8">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default function App() {
  return (
    <Router>
      <Toaster position="top-right" expand={false} richColors />
      <AppLayout>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/brands" element={<BrandPacksPage />} />
          <Route path="/brands/:brandId" element={<BrandConfigPage />} />
          <Route path="/project/new" element={<NewProjectPage />} />
          <Route path="/project/:projectId" element={<ProjectDetailPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </AppLayout>
    </Router>
  );
}
