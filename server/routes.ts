import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertContactSchema, insertCampaignSchema, insertActivitySchema, insertOAuthConfigSchema } from "@shared/schema";
import { z } from "zod";
import { getAuthCodeUrl, acquireTokenByCode, getGraphClient, refreshAccessToken } from "./microsoft-auth";
import { syncContactsFromOutlook } from "./microsoft-sync";
import { supabase } from "./supabase";
import { randomUUID } from "crypto";

// Helper function to get valid access token (refresh if needed)
async function getValidAccessToken(): Promise<string> {
  // Get most recent OAuth session
  const { data: sessions } = await supabase
    .from('oauth_sessions')
    .select('*')
    .not('access_token', 'is', null)
    .order('updated_at', { ascending: false })
    .limit(1);
  
  if (!sessions || sessions.length === 0) {
    throw new Error('Not connected to Outlook');
  }
  
  const session = sessions[0];
  
  // Check if token is expired or about to expire (within 5 minutes)
  const expiresAt = new Date(session.expires_at);
  const now = new Date();
  const fiveMinutesFromNow = new Date(now.getTime() + 5 * 60 * 1000);
  
  if (expiresAt < fiveMinutesFromNow && session.refresh_token) {
    try {
      // Refresh the token
      const tokenResponse = await refreshAccessToken(session.refresh_token);
      const newExpiresAt = new Date(Date.now() + (tokenResponse.expiresIn || 3600) * 1000);
      
      // Update session with new tokens
      await storage.updateOAuthSession(session.id, {
        accessToken: tokenResponse.accessToken,
        refreshToken: tokenResponse.refreshToken || session.refresh_token,
        expiresAt: newExpiresAt,
      });
      
      return tokenResponse.accessToken;
    } catch (error) {
      console.error('Token refresh failed:', error);
      throw new Error('Token expired and refresh failed. Please reconnect to Outlook.');
    }
  }
  
  return session.access_token;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Contacts routes
  app.get("/api/contacts", async (req, res) => {
    try {
      const { search, tags } = req.query;
      const filters: any = {};
      
      if (search && typeof search === 'string') {
        filters.search = search;
      }
      
      if (tags) {
        filters.tags = typeof tags === 'string' ? [tags] : tags;
      }
      
      const contacts = await storage.getContacts(filters);
      res.json(contacts);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/contacts/:id", async (req, res) => {
    try {
      const contact = await storage.getContact(req.params.id);
      if (!contact) {
        return res.status(404).json({ error: "Contact not found" });
      }
      res.json(contact);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/contacts", async (req, res) => {
    try {
      const validatedData = insertContactSchema.parse(req.body);
      const contact = await storage.createContact(validatedData);
      res.status(201).json(contact);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/contacts/:id", async (req, res) => {
    try {
      const partialSchema = insertContactSchema.partial();
      const validatedData = partialSchema.parse(req.body);
      const contact = await storage.updateContact(req.params.id, validatedData);
      res.json(contact);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      if (error.message === 'NOT_FOUND') {
        return res.status(404).json({ error: "Contact not found" });
      }
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/contacts/:id", async (req, res) => {
    try {
      await storage.deleteContact(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Campaigns routes
  app.get("/api/campaigns", async (req, res) => {
    try {
      const { status } = req.query;
      const campaigns = await storage.getCampaigns(status as string);
      res.json(campaigns);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/campaigns/:id", async (req, res) => {
    try {
      const campaign = await storage.getCampaign(req.params.id);
      if (!campaign) {
        return res.status(404).json({ error: "Campaign not found" });
      }
      res.json(campaign);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/campaigns", async (req, res) => {
    try {
      const validatedData = insertCampaignSchema.parse(req.body);
      const campaign = await storage.createCampaign(validatedData);
      res.status(201).json(campaign);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/campaigns/:id", async (req, res) => {
    try {
      const partialSchema = insertCampaignSchema.partial();
      const validatedData = partialSchema.parse(req.body);
      const campaign = await storage.updateCampaign(req.params.id, validatedData);
      res.json(campaign);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      if (error.message === 'NOT_FOUND') {
        return res.status(404).json({ error: "Campaign not found" });
      }
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/campaigns/:id", async (req, res) => {
    try {
      await storage.deleteCampaign(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Activities routes
  app.get("/api/activities", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const activities = await storage.getActivities(limit);
      res.json(activities);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/activities", async (req, res) => {
    try {
      const validatedData = insertActivitySchema.parse(req.body);
      const activity = await storage.createActivity(validatedData);
      res.status(201).json(activity);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: error.message });
    }
  });

  // Analytics routes
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Microsoft OAuth routes
  app.get("/api/auth/microsoft", async (req, res) => {
    try {
      // Generate cryptographically secure random state for CSRF protection
      const state = randomUUID();
      
      // Store state in database
      await storage.createOAuthSession(state);
      
      const authUrl = await getAuthCodeUrl(state);
      res.json({ authUrl });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/auth/microsoft/callback", async (req, res) => {
    try {
      const { code, state } = req.query;
      
      if (!code || typeof code !== 'string') {
        return res.status(400).send('Missing authorization code');
      }
      
      if (!state || typeof state !== 'string') {
        return res.status(400).send('Missing state parameter');
      }

      // Verify state to prevent CSRF
      const session = await storage.getOAuthSessionByState(state);
      if (!session) {
        return res.status(400).send('Invalid state parameter');
      }

      // Check if state already used (prevent replay)
      if (session.accessToken) {
        return res.status(400).send('State already used');
      }

      const tokenResponse = await acquireTokenByCode(code);
      
      // Store tokens server-side and invalidate state
      const expiresAt = new Date(Date.now() + (tokenResponse.expiresIn || 3600) * 1000);
      await storage.updateOAuthSession(session.id, {
        accessToken: tokenResponse.accessToken,
        refreshToken: tokenResponse.refreshToken,
        expiresAt,
        state: randomUUID(), // Invalidate original state to prevent replay
      });
      
      res.send(`
        <html>
          <head>
            <style>
              body {
                font-family: system-ui, -apple-system, sans-serif;
                display: flex;
                align-items: center;
                justify-content: center;
                min-height: 100vh;
                margin: 0;
                background: #f5f5f5;
              }
              .container {
                background: white;
                padding: 2rem;
                border-radius: 8px;
                text-align: center;
                box-shadow: 0 2px 8px rgba(0,0,0,0.1);
              }
              .success {
                color: #22c55e;
                font-size: 3rem;
                margin-bottom: 1rem;
              }
              h1 {
                color: #333;
                margin: 0 0 0.5rem;
              }
              p {
                color: #666;
              }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="success">✓</div>
              <h1>Microsoft Account Connected!</h1>
              <p>You can close this window and return to the application.</p>
            </div>
            <script>
              window.opener.postMessage({ 
                type: 'MICROSOFT_AUTH_SUCCESS'
              }, window.location.origin);
              setTimeout(() => window.close(), 2000);
            </script>
          </body>
        </html>
      `);
    } catch (error: any) {
      res.status(500).send(`Authentication failed: ${error.message}`);
    }
  });

  // Check OAuth connection status
  app.get("/api/auth/microsoft/status", async (req, res) => {
    try {
      // Clean up expired sessions first
      await storage.deleteExpiredOAuthSessions();
      
      // Check for valid session (in production, associate with user ID)
      const { data: sessions } = await supabase
        .from('oauth_sessions')
        .select('*')
        .not('access_token', 'is', null)
        .order('updated_at', { ascending: false })
        .limit(1);
      
      const hasValidSession = sessions && sessions.length > 0;
      
      res.json({ connected: hasValidSession });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Disconnect OAuth
  app.post("/api/auth/microsoft/disconnect", async (req, res) => {
    try {
      // Delete all OAuth sessions (in production, only delete for current user)
      const { error } = await supabase
        .from('oauth_sessions')
        .delete()
        .not('access_token', 'is', null);
      
      if (error) throw error;
      
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // OAuth Config routes
  app.get("/api/oauth/config", async (req, res) => {
    try {
      const config = await storage.getOAuthConfig();
      if (!config) {
        return res.json({ configured: false });
      }
      
      // Mask the client secret for security
      res.json({
        configured: true,
        id: config.id,
        clientId: config.clientId,
        tenantId: config.tenantId,
        clientSecret: '***********',
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/oauth/config", async (req, res) => {
    try {
      const validatedData = insertOAuthConfigSchema.parse(req.body);
      
      // Check if config already exists
      const existing = await storage.getOAuthConfig();
      
      let config;
      if (existing) {
        // Update existing config
        config = await storage.updateOAuthConfig(existing.id, validatedData);
      } else {
        // Create new config
        config = await storage.createOAuthConfig(validatedData);
      }
      
      res.json({
        id: config.id,
        clientId: config.clientId,
        tenantId: config.tenantId,
        clientSecret: '***********',
      });
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/oauth/config/:id", async (req, res) => {
    try {
      await storage.deleteOAuthConfig(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Microsoft sync routes
  app.post("/api/outlook/sync-contacts", async (req, res) => {
    try {
      const accessToken = await getValidAccessToken();
      const result = await syncContactsFromOutlook(accessToken);
      res.json(result);
    } catch (error: any) {
      const statusCode = error.message.includes('Not connected') ? 401 : 500;
      res.status(statusCode).json({ error: error.message });
    }
  });

  app.post("/api/outlook/send-campaign", async (req, res) => {
    try {
      const { campaignId } = req.body;
      
      if (!campaignId) {
        return res.status(400).json({ error: 'Campaign ID required' });
      }

      const campaign = await storage.getCampaign(campaignId);
      if (!campaign) {
        return res.status(404).json({ error: 'Campaign not found' });
      }

      const accessToken = await getValidAccessToken();
      const graphClient = getGraphClient(accessToken);
      
      // Get campaign recipients based on segment criteria
      const contacts = await storage.getContacts(campaign.segmentCriteria as any);
      
      let sentCount = 0;
      for (const contact of contacts) {
        try {
          await graphClient.api('/me/sendMail').post({
            message: {
              subject: campaign.subject,
              body: {
                contentType: 'HTML',
                content: campaign.body || '',
              },
              toRecipients: [{
                emailAddress: {
                  address: contact.email,
                  name: contact.name,
                },
              }],
            },
          });
          
          // Track email sent
          await storage.createInteraction({
            contactId: contact.id,
            campaignId: campaign.id,
            sentAt: new Date(),
          });
          
          sentCount++;
        } catch (emailError) {
          console.error(`Failed to send to ${contact.email}:`, emailError);
        }
      }

      // Update campaign status
      await storage.updateCampaign(campaignId, {
        status: 'sent',
        sentDate: new Date(),
        recipientCount: sentCount,
      });

      res.json({ success: true, sentCount });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
