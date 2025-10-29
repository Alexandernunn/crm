import type { 
  Contact, 
  InsertContact, 
  Campaign, 
  InsertCampaign,
  Activity,
  InsertActivity,
  EmailInteraction,
  InsertEmailInteraction,
  User,
  InsertUser,
  OAuthSession,
  InsertOAuthSession,
  OAuthConfig,
  InsertOAuthConfig
} from "@shared/schema";
import { supabase } from "./supabase";

function toCamelCase(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(item => toCamelCase(item));
  }
  if (obj !== null && typeof obj === 'object' && !(obj instanceof Date)) {
    return Object.keys(obj).reduce((acc: any, key: string) => {
      const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
      acc[camelKey] = toCamelCase(obj[key]);
      return acc;
    }, {});
  }
  return obj;
}

function toSnakeCase(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(item => toSnakeCase(item));
  }
  if (obj !== null && typeof obj === 'object' && !(obj instanceof Date)) {
    return Object.keys(obj).reduce((acc: any, key: string) => {
      const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
      acc[snakeKey] = toSnakeCase(obj[key]);
      return acc;
    }, {});
  }
  return obj;
}

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Contacts
  getContacts(filters?: { search?: string; tags?: string[] }): Promise<Contact[]>;
  getContact(id: string): Promise<Contact | undefined>;
  createContact(contact: InsertContact): Promise<Contact>;
  updateContact(id: string, contact: Partial<InsertContact>): Promise<Contact>;
  deleteContact(id: string): Promise<void>;
  
  // Campaigns
  getCampaigns(status?: string): Promise<Campaign[]>;
  getCampaign(id: string): Promise<Campaign | undefined>;
  createCampaign(campaign: InsertCampaign): Promise<Campaign>;
  updateCampaign(id: string, campaign: Partial<InsertCampaign>): Promise<Campaign>;
  deleteCampaign(id: string): Promise<void>;
  
  // Activities
  getActivities(limit?: number): Promise<Activity[]>;
  createActivity(activity: InsertActivity): Promise<Activity>;
  
  // Email Interactions
  getInteractionsByContact(contactId: string): Promise<EmailInteraction[]>;
  getInteractionsByCampaign(campaignId: string): Promise<EmailInteraction[]>;
  createInteraction(interaction: InsertEmailInteraction): Promise<EmailInteraction>;
  
  // Analytics
  getStats(): Promise<{
    totalContacts: number;
    activeCampaigns: number;
    avgOpenRate: number;
    avgClickRate: number;
  }>;
  
  // OAuth Sessions
  createOAuthSession(state: string): Promise<OAuthSession>;
  getOAuthSessionByState(state: string): Promise<OAuthSession | undefined>;
  updateOAuthSession(id: string, session: Partial<InsertOAuthSession>): Promise<OAuthSession>;
  deleteExpiredOAuthSessions(): Promise<void>;
  
  // OAuth Config
  getOAuthConfig(): Promise<OAuthConfig | undefined>;
  createOAuthConfig(config: InsertOAuthConfig): Promise<OAuthConfig>;
  updateOAuthConfig(id: string, config: Partial<InsertOAuthConfig>): Promise<OAuthConfig>;
  deleteOAuthConfig(id: string): Promise<void>;
}

export class SupabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) return undefined;
    return toCamelCase(data) as User;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('username', username)
      .single();
    
    if (error) return undefined;
    return toCamelCase(data) as User;
  }

  async createUser(user: InsertUser): Promise<User> {
    const snakeUser = toSnakeCase(user);
    const { data, error } = await supabase
      .from('users')
      .insert(snakeUser)
      .select()
      .single();
    
    if (error) throw new Error(error.message);
    return toCamelCase(data) as User;
  }

  // Contacts
  async getContacts(filters?: { search?: string; tags?: string[] }): Promise<Contact[]> {
    let query = supabase.from('contacts').select('*').order('created_at', { ascending: false });
    
    if (filters?.search) {
      query = query.or(`name.ilike.%${filters.search}%,email.ilike.%${filters.search}%,company.ilike.%${filters.search}%`);
    }
    
    if (filters?.tags && filters.tags.length > 0) {
      query = query.contains('tags', filters.tags);
    }
    
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return toCamelCase(data) as Contact[];
  }

  async getContact(id: string): Promise<Contact | undefined> {
    const { data, error } = await supabase
      .from('contacts')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) return undefined;
    return toCamelCase(data) as Contact;
  }

  async createContact(contact: InsertContact): Promise<Contact> {
    const snakeContact = toSnakeCase(contact);
    const { data, error } = await supabase
      .from('contacts')
      .insert(snakeContact)
      .select()
      .single();
    
    if (error) throw new Error(error.message);
    
    // Log activity
    await this.createActivity({
      type: 'contact_added',
      title: 'New contact added',
      description: `${contact.name} from ${contact.company || 'Unknown Company'}`,
    });
    
    return toCamelCase(data) as Contact;
  }

  async updateContact(id: string, contact: Partial<InsertContact>): Promise<Contact> {
    const snakeContact = toSnakeCase(contact);
    const { data, error } = await supabase
      .from('contacts')
      .update(snakeContact)
      .eq('id', id)
      .select()
      .single();
    
    if (error) {
      if (error.code === 'PGRST116') {
        throw new Error('NOT_FOUND');
      }
      throw new Error(error.message);
    }
    return toCamelCase(data) as Contact;
  }

  async deleteContact(id: string): Promise<void> {
    const { error } = await supabase
      .from('contacts')
      .delete()
      .eq('id', id);
    
    if (error) throw new Error(error.message);
  }

  // Campaigns
  async getCampaigns(status?: string): Promise<Campaign[]> {
    let query = supabase.from('campaigns').select('*').order('created_at', { ascending: false });
    
    if (status) {
      query = query.eq('status', status);
    }
    
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return toCamelCase(data) as Campaign[];
  }

  async getCampaign(id: string): Promise<Campaign | undefined> {
    const { data, error } = await supabase
      .from('campaigns')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) return undefined;
    return toCamelCase(data) as Campaign;
  }

  async createCampaign(campaign: InsertCampaign): Promise<Campaign> {
    const snakeCampaign = toSnakeCase(campaign);
    const { data, error } = await supabase
      .from('campaigns')
      .insert(snakeCampaign)
      .select()
      .single();
    
    if (error) throw new Error(error.message);
    
    // Log activity
    await this.createActivity({
      type: 'campaign_scheduled',
      title: 'Campaign created',
      description: `${campaign.name} created`,
    });
    
    return toCamelCase(data) as Campaign;
  }

  async updateCampaign(id: string, campaign: Partial<InsertCampaign>): Promise<Campaign> {
    const updateData = toSnakeCase({
      ...campaign,
      updatedAt: new Date(),
    });
    
    const { data, error } = await supabase
      .from('campaigns')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();
    
    if (error) {
      if (error.code === 'PGRST116') {
        throw new Error('NOT_FOUND');
      }
      throw new Error(error.message);
    }
    return toCamelCase(data) as Campaign;
  }

  async deleteCampaign(id: string): Promise<void> {
    const { error } = await supabase
      .from('campaigns')
      .delete()
      .eq('id', id);
    
    if (error) throw new Error(error.message);
  }

  // Activities
  async getActivities(limit: number = 10): Promise<Activity[]> {
    const { data, error } = await supabase
      .from('activities')
      .select('*')
      .order('timestamp', { ascending: false })
      .limit(limit);
    
    if (error) throw new Error(error.message);
    return toCamelCase(data) as Activity[];
  }

  async createActivity(activity: InsertActivity): Promise<Activity> {
    const snakeActivity = toSnakeCase(activity);
    const { data, error } = await supabase
      .from('activities')
      .insert(snakeActivity)
      .select()
      .single();
    
    if (error) throw new Error(error.message);
    return toCamelCase(data) as Activity;
  }

  // Email Interactions
  async getInteractionsByContact(contactId: string): Promise<EmailInteraction[]> {
    const { data, error } = await supabase
      .from('email_interactions')
      .select('*')
      .eq('contact_id', contactId)
      .order('created_at', { ascending: false });
    
    if (error) throw new Error(error.message);
    return toCamelCase(data) as EmailInteraction[];
  }

  async getInteractionsByCampaign(campaignId: string): Promise<EmailInteraction[]> {
    const { data, error } = await supabase
      .from('email_interactions')
      .select('*')
      .eq('campaign_id', campaignId)
      .order('created_at', { ascending: false });
    
    if (error) throw new Error(error.message);
    return toCamelCase(data) as EmailInteraction[];
  }

  async createInteraction(interaction: InsertEmailInteraction): Promise<EmailInteraction> {
    const snakeInteraction = toSnakeCase(interaction);
    const { data, error } = await supabase
      .from('email_interactions')
      .insert(snakeInteraction)
      .select()
      .single();
    
    if (error) throw new Error(error.message);
    return toCamelCase(data) as EmailInteraction;
  }

  // Analytics
  async getStats(): Promise<{
    totalContacts: number;
    activeCampaigns: number;
    avgOpenRate: number;
    avgClickRate: number;
  }> {
    // Get total contacts
    const { count: totalContacts } = await supabase
      .from('contacts')
      .select('*', { count: 'exact', head: true });
    
    // Get active campaigns (scheduled or sent recently)
    const { count: activeCampaigns } = await supabase
      .from('campaigns')
      .select('*', { count: 'exact', head: true })
      .in('status', ['scheduled', 'active', 'sent']);
    
    // Get average open and click rates from sent campaigns
    const { data: sentCampaigns } = await supabase
      .from('campaigns')
      .select('open_rate, click_rate')
      .eq('status', 'sent')
      .not('open_rate', 'is', null);
    
    let avgOpenRate = 0;
    let avgClickRate = 0;
    
    if (sentCampaigns && sentCampaigns.length > 0) {
      const totalOpen = sentCampaigns.reduce((sum, c) => sum + (c.open_rate || 0), 0);
      const totalClick = sentCampaigns.reduce((sum, c) => sum + (c.click_rate || 0), 0);
      avgOpenRate = Math.round(totalOpen / sentCampaigns.length);
      avgClickRate = Math.round(totalClick / sentCampaigns.length);
    }
    
    return {
      totalContacts: totalContacts || 0,
      activeCampaigns: activeCampaigns || 0,
      avgOpenRate,
      avgClickRate,
    };
  }

  // OAuth Sessions
  async createOAuthSession(state: string): Promise<OAuthSession> {
    const { data, error} = await supabase
      .from('oauth_sessions')
      .insert({ state })
      .select()
      .single();
    
    if (error) throw new Error(error.message);
    return toCamelCase(data) as OAuthSession;
  }

  async getOAuthSessionByState(state: string): Promise<OAuthSession | undefined> {
    const { data, error } = await supabase
      .from('oauth_sessions')
      .select('*')
      .eq('state', state)
      .single();
    
    if (error) return undefined;
    return toCamelCase(data) as OAuthSession;
  }

  async updateOAuthSession(id: string, session: Partial<InsertOAuthSession>): Promise<OAuthSession> {
    const snakeSession = toSnakeCase(session);
    snakeSession.updated_at = new Date();
    
    const { data, error } = await supabase
      .from('oauth_sessions')
      .update(snakeSession)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw new Error(error.message);
    return toCamelCase(data) as OAuthSession;
  }

  async deleteExpiredOAuthSessions(): Promise<void> {
    const oneDayAgo = new Date();
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);
    
    await supabase
      .from('oauth_sessions')
      .delete()
      .lt('created_at', oneDayAgo.toISOString());
  }

  // OAuth Config
  async getOAuthConfig(): Promise<OAuthConfig | undefined> {
    const { data, error } = await supabase
      .from('oauth_config')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1)
      .single();
    
    if (error) return undefined;
    return toCamelCase(data) as OAuthConfig;
  }

  async createOAuthConfig(config: InsertOAuthConfig): Promise<OAuthConfig> {
    const snakeConfig = toSnakeCase(config);
    const { data, error } = await supabase
      .from('oauth_config')
      .insert(snakeConfig)
      .select()
      .single();
    
    if (error) throw new Error(error.message);
    return toCamelCase(data) as OAuthConfig;
  }

  async updateOAuthConfig(id: string, config: Partial<InsertOAuthConfig>): Promise<OAuthConfig> {
    const snakeConfig = toSnakeCase(config);
    snakeConfig.updated_at = new Date();
    
    const { data, error } = await supabase
      .from('oauth_config')
      .update(snakeConfig)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw new Error(error.message);
    return toCamelCase(data) as OAuthConfig;
  }

  async deleteOAuthConfig(id: string): Promise<void> {
    const { error } = await supabase
      .from('oauth_config')
      .delete()
      .eq('id', id);
    
    if (error) throw new Error(error.message);
  }
}

export const storage = new SupabaseStorage();
