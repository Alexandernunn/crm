import { ConfidentialClientApplication, type AuthorizationUrlRequest, type AuthorizationCodeRequest } from '@azure/msal-node';
import { Client } from '@microsoft/microsoft-graph-client';
import 'isomorphic-fetch';
import { storage } from './storage';

const REDIRECT_URI = process.env.MICROSOFT_REDIRECT_URI || 'http://localhost:5000/api/auth/microsoft/callback';

async function getMsalClient(): Promise<ConfidentialClientApplication> {
  // Try database first, fall back to environment variables
  const config = await storage.getOAuthConfig();
  
  let clientId: string | undefined;
  let clientSecret: string | undefined;
  let tenantId: string;
  
  if (config) {
    clientId = config.clientId;
    clientSecret = config.clientSecret;
    tenantId = config.tenantId || 'common';
  } else {
    // Fallback to environment variables
    clientId = process.env.MICROSOFT_CLIENT_ID;
    clientSecret = process.env.MICROSOFT_CLIENT_SECRET;
    tenantId = process.env.MICROSOFT_TENANT_ID || 'common';
  }

  if (!clientId || !clientSecret) {
    throw new Error('Microsoft OAuth credentials not configured. Please configure them in Settings or set MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET environment variables.');
  }

  const msalConfig = {
    auth: {
      clientId,
      authority: `https://login.microsoftonline.com/${tenantId}`,
      clientSecret,
    },
  };

  return new ConfidentialClientApplication(msalConfig);
}

export async function getAuthCodeUrl(state: string): Promise<string> {
  const msalClient = await getMsalClient();
  
  const authCodeUrlParams: AuthorizationUrlRequest = {
    scopes: [
      'https://graph.microsoft.com/Contacts.ReadWrite',
      'https://graph.microsoft.com/Mail.Send',
      'https://graph.microsoft.com/User.Read',
      'offline_access',
    ],
    redirectUri: REDIRECT_URI,
    state,
  };
  
  return msalClient.getAuthCodeUrl(authCodeUrlParams);
}

export async function acquireTokenByCode(code: string): Promise<any> {
  const msalClient = await getMsalClient();
  const tokenRequest: AuthorizationCodeRequest = {
    code,
    scopes: [
      'https://graph.microsoft.com/Contacts.ReadWrite',
      'https://graph.microsoft.com/Mail.Send',
      'https://graph.microsoft.com/User.Read',
      'offline_access',
    ],
    redirectUri: REDIRECT_URI,
  };
  
  return msalClient.acquireTokenByCode(tokenRequest);
}

export function getGraphClient(accessToken: string): Client {
  return Client.init({
    authProvider: (done) => {
      done(null, accessToken);
    },
  });
}

export async function refreshAccessToken(refreshToken: string): Promise<any> {
  try {
    const msalClient = await getMsalClient();
    const tokenRequest = {
      refreshToken,
      scopes: [
        'https://graph.microsoft.com/Contacts.ReadWrite',
        'https://graph.microsoft.com/Mail.Send',
        'https://graph.microsoft.com/User.Read',
        'offline_access',
      ],
    };
    
    return await msalClient.acquireTokenByRefreshToken(tokenRequest);
  } catch (error) {
    console.error('Error refreshing token:', error);
    throw error;
  }
}

export async function isOutlookConfigured(): Promise<boolean> {
  const config = await storage.getOAuthConfig();
  if (config && config.clientId && config.clientSecret) {
    return true;
  }
  // Fallback to environment variables
  return !!(process.env.MICROSOFT_CLIENT_ID && process.env.MICROSOFT_CLIENT_SECRET);
}
