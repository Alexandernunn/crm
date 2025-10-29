-- Create contacts table
CREATE TABLE IF NOT EXISTS contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  company TEXT,
  job_title TEXT,
  tags JSONB DEFAULT '[]'::jsonb NOT NULL,
  last_contact TIMESTAMP,
  source TEXT DEFAULT 'manual',
  created_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Create campaigns table
CREATE TABLE IF NOT EXISTS campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT,
  status TEXT NOT NULL DEFAULT 'draft',
  recipient_count INTEGER DEFAULT 0 NOT NULL,
  open_rate INTEGER,
  click_rate INTEGER,
  scheduled_date TIMESTAMP,
  sent_date TIMESTAMP,
  segment_criteria JSONB,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Create email_interactions table
CREATE TABLE IF NOT EXISTS email_interactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id UUID NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  sent_at TIMESTAMP,
  opened_at TIMESTAMP,
  clicked_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Create activities table
CREATE TABLE IF NOT EXISTS activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  timestamp TIMESTAMP DEFAULT NOW() NOT NULL,
  metadata JSONB
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_contacts_email ON contacts(email);
CREATE INDEX IF NOT EXISTS idx_contacts_tags ON contacts USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_campaigns_status ON campaigns(status);
CREATE INDEX IF NOT EXISTS idx_email_interactions_contact ON email_interactions(contact_id);
CREATE INDEX IF NOT EXISTS idx_email_interactions_campaign ON email_interactions(campaign_id);
CREATE INDEX IF NOT EXISTS idx_activities_timestamp ON activities(timestamp DESC);

-- Insert sample data for demonstration
INSERT INTO contacts (name, email, company, job_title, tags, last_contact) VALUES
  ('Sarah Johnson', 'sarah.j@techcorp.com', 'TechCorp', 'Product Manager', '["VIP", "Enterprise"]'::jsonb, NOW() - INTERVAL '2 days'),
  ('Michael Chen', 'm.chen@startup.io', 'StartupIO', 'CTO', '["Tech", "Startup"]'::jsonb, NOW() - INTERVAL '1 week'),
  ('Emily Rodriguez', 'emily@designco.com', 'DesignCo', 'Creative Director', '["Design", "Agency"]'::jsonb, NOW() - INTERVAL '3 days'),
  ('David Park', 'david.park@enterprise.com', 'Enterprise Solutions', 'VP of Sales', '["VIP", "Enterprise", "Sales"]'::jsonb, NOW() - INTERVAL '5 hours'),
  ('Lisa Anderson', 'l.anderson@marketing.agency', 'Marketing Agency', 'Marketing Director', '["Marketing", "Agency"]'::jsonb, NOW() - INTERVAL '1 week'),
  ('James Wilson', 'j.wilson@fintech.com', 'FinTech Plus', 'CEO', '["VIP", "Finance", "Executive"]'::jsonb, NOW() - INTERVAL '4 days')
ON CONFLICT (email) DO NOTHING;

INSERT INTO campaigns (name, subject, status, recipient_count, open_rate, click_rate, sent_date) VALUES
  ('Q1 Product Launch', 'Introducing our latest innovation', 'sent', 145, 68, 24, NOW() - INTERVAL '30 days'),
  ('Summer Newsletter', 'Your summer update is here', 'scheduled', 203, NULL, NULL, NULL),
  ('Customer Feedback Survey', 'We value your feedback', 'sent', 89, 72, 45, NOW() - INTERVAL '10 days'),
  ('New Features Announcement', 'Check out what''s new', 'draft', 0, NULL, NULL, NULL),
  ('Holiday Special Offer', 'Exclusive holiday savings inside', 'scheduled', 312, NULL, NULL, NULL),
  ('Product Update v2.0', 'Big improvements you''ll love', 'sent', 167, 65, 31, NOW() - INTERVAL '20 days')
ON CONFLICT DO NOTHING;

INSERT INTO activities (type, title, description, timestamp) VALUES
  ('email_sent', 'Campaign email sent', 'Q1 Product Launch sent to 145 recipients', NOW() - INTERVAL '2 hours'),
  ('contact_added', 'New contact added', 'Sarah Johnson from TechCorp', NOW() - INTERVAL '5 hours'),
  ('campaign_scheduled', 'Campaign scheduled', 'Summer Newsletter scheduled for June 15', NOW() - INTERVAL '1 day'),
  ('sync_completed', 'Outlook sync completed', '12 contacts updated, 3 new contacts added', NOW() - INTERVAL '1 day')
ON CONFLICT DO NOTHING;
