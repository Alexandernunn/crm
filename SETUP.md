# CRM Platform Setup Guide

## Supabase Database Setup

Your CRM application is connected to Supabase, but the database tables need to be created first. Follow these steps:

### 1. Access Your Supabase Dashboard

1. Go to [supabase.com](https://supabase.com) and log into your project
2. Navigate to the **SQL Editor** in the left sidebar

### 2. Create Database Tables

1. Copy the entire contents of `server/init-db.sql` from this project
2. Paste it into the SQL Editor
3. Click "Run" to execute the script

This will create all necessary tables:
- `contacts` - Stores your contact information
- `campaigns` - Email campaign data
- `email_interactions` - Tracks email engagement
- `activities` - Recent activity feed

The script also includes sample data to help you get started!

### 3. Verify Setup

Once the SQL script runs successfully, refresh your application. You should see:
- Sample contacts in the Contacts page
- Sample campaigns in the Campaigns page  
- Activity feed on the Dashboard
- Real statistics on the Dashboard

## What's Next?

After the database is set up, you can:

### Current Features
- ✅ View and manage contacts with search and tag filtering
- ✅ Create, edit, and delete contacts
- ✅ View and manage email campaigns
- ✅ Track campaign performance with analytics
- ✅ Monitor recent activity
- ✅ Dashboard with real-time statistics

### Coming Soon
- Contact creation/edit modal
- Campaign builder with email template editor
- Microsoft Outlook integration for contact sync
- Email sending via Microsoft Graph API
- Advanced segmentation and filtering
- Real-time email tracking (opens, clicks)

## Troubleshooting

**If you see "Could not find the table" errors:**
- Make sure you've run the `server/init-db.sql` script in your Supabase SQL Editor
- Check that your `SUPABASE_URL` and `SUPABASE_ANON_KEY` environment variables are correct
- Verify the tables were created by checking the Table Editor in Supabase

**If the app won't load:**
- Check the workflow logs for specific error messages
- Ensure all environment variables are set correctly
- Try restarting the application workflow

## Microsoft Outlook Integration (Future)

To enable Outlook contact syncing, you'll need to:
1. Create an Azure AD app registration
2. Configure Microsoft Graph API permissions
3. Add OAuth credentials as environment variables

We'll add detailed instructions for this once the core CRM functionality is complete!
