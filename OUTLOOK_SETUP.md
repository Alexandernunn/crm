# Microsoft Outlook Integration Setup Guide

## Overview

This guide will help you set up Microsoft Outlook integration for your CRM. Once configured, you'll be able to:

- ✅ Sync contacts between your CRM and Outlook
- ✅ Send email campaigns through your Outlook account
- ✅ Track email delivery and engagement

## Prerequisites

- A Microsoft account (personal or work/school)
- Azure account access (free tier works fine)
- Your CRM application running on Replit

## Step 1: Register Your App in Azure

### 1.1 Go to Azure Portal

1. Visit [Azure Portal](https://portal.azure.com)
2. Sign in with your Microsoft account
3. Search for "Microsoft Entra ID" (formerly Azure Active Directory) in the top search bar
4. Click on **Microsoft Entra ID** from the results

### 1.2 Create App Registration

1. In the left sidebar, click **App registrations**
2. Click **+ New registration** at the top
3. Fill in the form:
   - **Name**: `CRM Outlook Integration` (or any name you prefer)
   - **Supported account types**: Choose "Accounts in any organizational directory and personal Microsoft accounts"
   - **Redirect URI**: 
     - Platform: **Web**
     - URI: `https://YOUR-REPLIT-URL/api/auth/microsoft/callback`
     - (Replace `YOUR-REPLIT-URL` with your actual Replit app URL, e.g., `https://myapp-username.replit.app`)
4. Click **Register**

### 1.3 Note Your Credentials

After registration, you'll see an overview page. **Copy these values** (you'll need them later):

1. **Application (client) ID** - Found on the Overview page
2. **Directory (tenant) ID** - Found on the Overview page

## Step 2: Create Client Secret

1. In your app registration, click **Certificates & secrets** in the left sidebar
2. Under "Client secrets", click **+ New client secret**
3. Add a description: `CRM Integration Secret`
4. Choose expiration: **24 months** (or longer if available)
5. Click **Add**
6. **IMPORTANT**: Copy the **Value** immediately! It won't be shown again.

## Step 3: Configure API Permissions

1. In your app registration, click **API permissions** in the left sidebar
2. Click **+ Add a permission**
3. Select **Microsoft Graph**
4. Select **Delegated permissions**
5. Search for and add these permissions:
   - `Contacts.ReadWrite` - Read and write user contacts
   - `Mail.Send` - Send mail as the user
   - `User.Read` - Read user profile
   - `offline_access` - Maintain access to data
6. Click **Add permissions**
7. Click **Grant admin consent** for your organization (if you have admin rights)
   - If you don't have admin rights, users will need to consent when they first sign in

## Step 4: Add Credentials to Your Replit Project

1. In your Replit project, click the **Secrets** tool (🔒 icon in the left sidebar)
2. Add these three secrets:

   **Secret 1:**
   - Key: `MICROSOFT_CLIENT_ID`
   - Value: [Your Application (client) ID from Step 1.3]

   **Secret 2:**
   - Key: `MICROSOFT_CLIENT_SECRET`
   - Value: [Your Client Secret value from Step 2]

   **Secret 3:**
   - Key: `MICROSOFT_TENANT_ID`
   - Value: [Your Directory (tenant) ID from Step 1.3]

   **Optional Secret 4:** (if not using default)
   - Key: `MICROSOFT_REDIRECT_URI`
   - Value: `https://YOUR-REPLIT-URL/api/auth/microsoft/callback`

3. The application will restart automatically once you save the secrets

## Step 5: Test the Integration

1. Go to your CRM application
2. Navigate to **Settings** page
3. Click **Connect to Outlook** button
4. A Microsoft login popup will appear
5. Sign in with your Microsoft account
6. Grant the requested permissions
7. You should see "Microsoft Account Connected!" message
8. The popup will close automatically

## Step 6: Sync Your Contacts

1. Once connected, click **Sync Contacts Now** button in Settings
2. The system will import contacts from your Outlook account
3. You'll see a success message showing how many contacts were imported

## Troubleshooting

### "Invalid client credential" error

**Problem**: App crashes with authentication error  
**Solution**: Make sure all three secrets (`MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET`, `MICROSOFT_TENANT_ID`) are set correctly in Replit Secrets

### "Redirect URI mismatch" error

**Problem**: OAuth fails with redirect URI error  
**Solution**: 
1. Check that your redirect URI in Azure matches exactly: `https://YOUR-REPLIT-URL/api/auth/microsoft/callback`
2. Make sure there's no trailing slash
3. Use HTTPS, not HTTP

### "Permission denied" error

**Problem**: Can't access contacts or send emails  
**Solution**: 
1. Go back to Azure Portal → Your App → API Permissions
2. Make sure all permissions are added and granted
3. Click "Grant admin consent" button if available

### Popup blocked

**Problem**: OAuth popup doesn't appear  
**Solution**: 
1. Allow popups for your Replit domain in your browser settings
2. Try clicking "Connect to Outlook" again

### Contacts not syncing

**Problem**: Sync button doesn't import any contacts  
**Solution**: 
1. Make sure you're signed into the correct Microsoft account
2. Check that the account actually has contacts in Outlook
3. Look at the browser console (F12) for error messages

## Important Notes

### Production Deployment

When you deploy your CRM to production (not just Replit dev environment):

1. Update the Redirect URI in Azure to your production URL
2. Consider using a certificate instead of client secret for better security
3. Store secrets in a secure vault, not in code or config files

### Token Security

- Access tokens are stored in browser localStorage for this demo
- For production, implement secure server-side token storage
- Tokens expire after 1 hour and need to be refreshed
- Consider implementing automatic token refresh

### Rate Limiting

Microsoft Graph API has rate limits:
- 10,000 requests per 10 minutes per app
- For bulk operations, implement batching and delays

### Privacy & Compliance

- Only request permissions your app actually needs
- Clearly communicate to users what data you'll access
- Implement data deletion on user request
- Review Microsoft's privacy guidelines

## Next Steps

Once Outlook is connected:

1. **Send Campaigns**: Create a campaign and send it through Outlook
2. **Two-way Sync**: Changes in CRM can be synced back to Outlook (coming soon)
3. **Email Tracking**: Monitor opens and clicks for campaign analytics
4. **Calendar Integration**: Sync meetings and appointments (future feature)

## Support Resources

- **Microsoft Graph Documentation**: https://learn.microsoft.com/graph
- **Azure App Registration**: https://portal.azure.com
- **Permission Reference**: https://learn.microsoft.com/graph/permissions-reference
- **Graph Explorer** (test API calls): https://developer.microsoft.com/graph/graph-explorer

## Security Best Practices

1. ✅ Never commit secrets to git
2. ✅ Use HTTPS for all OAuth redirects
3. ✅ Rotate client secrets every 6-12 months
4. ✅ Implement proper error handling
5. ✅ Log authentication events for audit
6. ✅ Request minimum necessary permissions
7. ✅ Validate all user inputs

---

Need help? Check the error messages in your browser console (F12) or the Replit logs for more details.
