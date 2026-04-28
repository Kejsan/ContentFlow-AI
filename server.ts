import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { fileURLToPath } from 'url';
import path from 'path';
import { PrismaClient } from '@prisma/client';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

let __filename: string;
let __dirname: string;

try {
  // @ts-ignore
  __filename = fileURLToPath(import.meta.url);
  __dirname = path.dirname(__filename);
} catch (e) {
  // Fallback for CJS
  __filename = __filename || '';
  __dirname = __dirname || process.cwd();
}

async function startServer() {
  try {
    console.log("Server: Starting initialization...");
    const app = express();
    const PORT = 3000;

    const dbPath = path.resolve(process.cwd(), 'dev.db');
    const databaseUrl = process.env.DATABASE_URL || `file:${dbPath}`;
    console.log("Server: Using database URL:", databaseUrl);

    // Set environment variable explicitly for Prisma
    process.env.DATABASE_URL = databaseUrl;

    const prisma = new PrismaClient({
      // @ts-ignore - Prisma 7 might have strict typing but we need this for bundled environments
      datasourceUrl: databaseUrl
    } as any);
    let defaultUserId = "dummy-user-id";

    // Non-blocking database check
    prisma.user.findFirst()
      .then(async (user) => {
        if (!user) {
          user = await prisma.user.create({
            data: { id: defaultUserId, email: "test@example.com", name: "Test User" }
          });
        }
        defaultUserId = user.id;
        console.log("Prisma: Connection verified, user ready:", defaultUserId);
      })
      .catch(err => {
        console.error("Prisma: Error during early connection check:", err);
      });

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "dummy-key" });

    app.use(cors());
    app.use(express.json({ limit: '50mb' }));

    app.use((req, res, next) => {
      if (req.method !== 'GET' || !req.path.startsWith('/assets')) {
         console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
      }
      next();
    });

    // Health check
    app.get('/api/health', (req, res) => {
      res.json({ 
        status: 'ok', 
        time: new Date().toISOString(),
        env: process.env.NODE_ENV || 'development'
      });
    });

    // API routes
    app.get('/api/brands', async (req, res) => {
      try {
        const brands = await prisma.brand.findMany({ include: { brandPack: true } });
        res.json(brands);
      } catch(err) { res.status(500).json({error: String(err)}) }
    });

  app.get('/api/projects', async (req, res) => {
    try {
      const projects = await prisma.blogProject.findMany({
        orderBy: { updatedAt: 'desc' }
      });
      res.json(projects);
    } catch(err) { res.status(500).json({error: String(err)}) }
  });

  app.post('/api/projects', async (req, res) => {
    try {
      const { title, topic, primaryKeyword, secondaryKeywords, targetAudience, articleType } = req.body;
      const project = await prisma.blogProject.create({
        data: {
          userId: defaultUserId,
          title,
          topic,
          primaryKeyword,
          secondaryKeywords,
          targetAudience,
          articleType
        }
      });
      res.json(project);
    } catch(err) { res.status(500).json({error: String(err)}) }
  });

  app.get('/api/projects/:id', async (req, res) => {
    try {
      const project = await prisma.blogProject.findUnique({
        where: { id: req.params.id },
        include: { serpResearch: true, competitorPages: true, briefs: true, drafts: true }
      });
      if(!project) return res.status(404).json({error: "Not found"});
      res.json(project);
    } catch(err) { res.status(500).json({error: String(err)}) }
  });

  app.put('/api/projects/:id', async (req, res) => {
    try {
      const { userThoughts, includeNotes, avoidNotes, status } = req.body;
      const project = await prisma.blogProject.update({
        where: { id: req.params.id },
        data: { userThoughts, includeNotes, avoidNotes, status }
      });
      res.json(project);
    } catch(err) { res.status(500).json({error: String(err)}) }
  });

  app.post('/api/projects/:id/analyze-serp', async (req, res) => {
    try {
      const { images } = req.body; // Array of base64 strings
      const project = await prisma.blogProject.findUnique({ where: { id: req.params.id } });
      if(!project) return res.status(404).json({error: "Not found"});
      
      const parts: any[] = [];
      images.forEach((img: string) => {
         const mimeType = img.match(/data:(.*?);base64,/)?.[1] || "image/png";
         const data = img.replace(/^data:image\/\w+;base64,/, "");
         parts.push({
           inlineData: { mimeType, data }
         });
      });
      
      parts.push({
         text: `Analyze these SERP (Search Engine Results Page) screenshots for the keyword "${project.primaryKeyword}". 
         Return a JSON object containing:
         - searchIntent: (Informational, commercial, navigational, or transactional)
         - contentTypes: (What types of pages are ranking? e.g., listicles, guides, product pages)
         - commonQuestions: (List of questions users are asking based on PAA)
         - opportunities: (What is missing that we can provide?)`
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: { parts },
        config: {
           responseMimeType: "application/json",
           responseSchema: {
             type: Type.OBJECT,
             properties: {
               searchIntent: { type: Type.STRING },
               contentTypes: { type: Type.ARRAY, items: { type: Type.STRING } },
               commonQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
               opportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
             }
           }
        }
      });
      
      const analysisText = response.text || "{}";
      const analysisData = JSON.parse(analysisText);
      
      // Update Project Status
      const updatedProject = await prisma.blogProject.update({
        where: { id: project.id },
        data: { status: 'serp_analysed' }
      });
      
      const serpRecord = await prisma.sERPResearch.create({
         data: {
           projectId: project.id,
           keyword: project.primaryKeyword || "",
           aiAnalysis: analysisText,
           screenshotUrls: JSON.stringify([]) // In a real app we'd upload to S3, for now we skip storing base64 to avoid blowing up DB
         }
      });
      
      res.json({ project: updatedProject, serpRegion: serpRecord, analysis: analysisData });
    } catch(err) {
      console.error(err);
      res.status(500).json({error: String(err)});
    }
  });

  app.post('/api/projects/:id/brief', async (req, res) => {
    try {
      const project = await prisma.blogProject.findUnique({ 
         where: { id: req.params.id },
         include: { serpResearch: true, competitorPages: true }
      });
      if (!project) return res.status(404).json({error: "Not found"});
      
      const serpContext = project.serpResearch?.[0]?.aiAnalysis || "{}";

      const prompt = `You are an expert SEO Content Strategist. Create a detailed content brief for the following project:
      Topic: ${project.topic}
      Primary Keyword: ${project.primaryKeyword}
      Secondary Keywords: ${project.secondaryKeywords}
      Target Audience: ${project.targetAudience}
      User Thoughts/Direction: ${project.userThoughts}
      Must Include: ${project.includeNotes}
      SERP Analysis Context: ${serpContext}

      Create a structured brief using the required JSON schema.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: prompt,
        config: {
           responseMimeType: "application/json",
           responseSchema: {
             type: Type.OBJECT,
             properties: {
               titleOptions: { type: Type.ARRAY, items: { type: Type.STRING } },
               seoTitleOptions: { type: Type.ARRAY, items: { type: Type.STRING } },
               metaDescriptionOptions: { type: Type.ARRAY, items: { type: Type.STRING } },
               slug: { type: Type.STRING },
               h1: { type: Type.STRING },
               outline: { 
                 type: Type.ARRAY, 
                 items: { 
                   type: Type.OBJECT,
                   properties: {
                      heading: { type: Type.STRING },
                      level: { type: Type.NUMBER },
                      instructions: { type: Type.STRING }
                   }
                 } 
               },
               faqQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
             }
           }
        }
      });
      
      const briefData = JSON.parse(response.text || "{}");

      const brief = await prisma.contentBrief.create({
         data: {
            projectId: project.id,
            titleOptions: JSON.stringify(briefData.titleOptions),
            seoTitleOptions: JSON.stringify(briefData.seoTitleOptions),
            metaDescriptionOptions: JSON.stringify(briefData.metaDescriptionOptions),
            slug: briefData.slug,
            h1: briefData.h1,
            outline: JSON.stringify(briefData.outline),
            faqQuestions: JSON.stringify(briefData.faqQuestions),
            status: "draft"
         }
      });

      await prisma.blogProject.update({
         where: { id: project.id },
         data: { status: 'brief_generated' }
      });

      res.json(brief);
    } catch(err) {
      console.error(err);
      res.status(500).json({error: String(err)});
    }
  });

  app.post('/api/projects/:id/article', async (req, res) => {
    try {
      const project = await prisma.blogProject.findUnique({ 
         where: { id: req.params.id },
         include: { briefs: { orderBy: { createdAt: 'desc' }, take: 1 } }
      });
      if (!project || !project.briefs.length) return res.status(404).json({error: "Not found or no brief"});
      
      const brief = project.briefs[0];

      const prompt = `You are an expert SEO Content Writer. Write a full, high-quality, 
      helpful blog article based on this brief:
      
      H1: ${brief.h1}
      Outline & Instructions: ${brief.outline}
      Target Audience: ${project.targetAudience}
      Primary Keyword: ${project.primaryKeyword}
      Secondary Keywords: ${project.secondaryKeywords}

      Return the article in a clean Markdown format. Focus on being originally helpful, NO generic fluff.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: prompt
      });
      
      const markdownContent = response.text || "";

      const draft = await prisma.articleDraft.create({
         data: {
            projectId: project.id,
            briefId: brief.id,
            title: brief.h1,
            markdownContent: markdownContent,
            version: 1
         }
      });

      await prisma.blogProject.update({
         where: { id: project.id },
         data: { status: 'article_generated' }
      });

      res.json(draft);
    } catch(err) {
      console.error(err);
      res.status(500).json({error: String(err)});
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
        if (!req.path.startsWith('/api')) {
            res.sendFile(path.join(distPath, 'index.html'));
        }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
  } catch (err) {
    console.error("CRITICAL: Server failed to start:", err);
    process.exit(1);
  }
}

startServer();
