import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertContactSchema, insertCampaignSchema, insertActivitySchema } from "@shared/schema";
import { z } from "zod";
import { getAuthCodeUrl, acquireTokenByCode, getGraphClient } from "./microsoft-auth";
import { syncContactsFromOutlook } from "./microsoft-sync";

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
      const authUrl = await getAuthCodeUrl();
      res.json({ authUrl });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/auth/microsoft/callback", async (req, res) => {
    try {
      const { code } = req.query;
      
      if (!code || typeof code !== 'string') {
        return res.status(400).send('Missing authorization code');
      }

      const tokenResponse = await acquireTokenByCode(code);
      
      // Store tokens in session or database (for demo, we'll send to frontend)
      // In production, store securely and associate with user
      
      res.send(`
        <html>
          <body>
            <h1>Microsoft Account Connected!</h1>
            <p>You can close this window and return to the application.</p>
            <script>
              window.opener.postMessage({ 
                type: 'MICROSOFT_AUTH_SUCCESS', 
                accessToken: '${tokenResponse.accessToken}',
                refreshToken: '${tokenResponse.refreshToken}'
              }, '*');
              setTimeout(() => window.close(), 2000);
            </script>
          </body>
        </html>
      `);
    } catch (error: any) {
      res.status(500).send(`Authentication failed: ${error.message}`);
    }
  });

  // Microsoft sync routes
  app.post("/api/outlook/sync-contacts", async (req, res) => {
    try {
      const { accessToken } = req.body;
      
      if (!accessToken) {
        return res.status(400).json({ error: 'Access token required' });
      }

      const result = await syncContactsFromOutlook(accessToken);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/outlook/send-campaign", async (req, res) => {
    try {
      const { accessToken, campaignId } = req.body;
      
      if (!accessToken || !campaignId) {
        return res.status(400).json({ error: 'Access token and campaign ID required' });
      }

      const campaign = await storage.getCampaign(campaignId);
      if (!campaign) {
        return res.status(404).json({ error: 'Campaign not found' });
      }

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
