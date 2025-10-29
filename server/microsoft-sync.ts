import { getGraphClient } from './microsoft-auth';
import { storage } from './storage';
import type { InsertContact } from '@shared/schema';

interface OutlookContact {
  id: string;
  displayName: string;
  emailAddresses: Array<{ address: string; name?: string }>;
  companyName?: string;
  jobTitle?: string;
  businessPhones?: string[];
  mobilePhone?: string;
}

export async function syncContactsFromOutlook(accessToken: string): Promise<{
  imported: number;
  updated: number;
  errors: number;
}> {
  const graphClient = getGraphClient(accessToken);
  
  let imported = 0;
  let updated = 0;
  let errors = 0;

  try {
    // Fetch contacts from Microsoft Graph
    const response = await graphClient
      .api('/me/contacts')
      .select('id,displayName,emailAddresses,companyName,jobTitle,businessPhones,mobilePhone')
      .top(100) // Limit to 100 for initial sync
      .get();

    const outlookContacts: OutlookContact[] = response.value || [];

    for (const outlookContact of outlookContacts) {
      try {
        // Skip contacts without email
        if (!outlookContact.emailAddresses || outlookContact.emailAddresses.length === 0) {
          continue;
        }

        const primaryEmail = outlookContact.emailAddresses[0].address;
        
        // Check if contact already exists
        const existingContacts = await storage.getContacts({ search: primaryEmail });
        const existingContact = existingContacts.find(c => c.email === primaryEmail);

        const contactData: InsertContact = {
          name: outlookContact.displayName || 'Unknown',
          email: primaryEmail,
          company: outlookContact.companyName || null,
          jobTitle: outlookContact.jobTitle || null,
          tags: ['Outlook', 'Imported'],
          source: 'outlook',
        };

        if (existingContact) {
          // Update existing contact
          await storage.updateContact(existingContact.id, contactData);
          updated++;
        } else {
          // Create new contact
          await storage.createContact(contactData);
          imported++;
        }
      } catch (contactError) {
        console.error('Error syncing contact:', contactError);
        errors++;
      }
    }

    // Log activity
    await storage.createActivity({
      type: 'sync_completed',
      title: 'Outlook sync completed',
      description: `${imported} contacts imported, ${updated} contacts updated`,
    });

    return { imported, updated, errors };
  } catch (error) {
    console.error('Error syncing contacts from Outlook:', error);
    throw error;
  }
}

export async function syncContactToOutlook(contactId: string, accessToken: string): Promise<void> {
  const contact = await storage.getContact(contactId);
  if (!contact) {
    throw new Error('Contact not found');
  }

  const graphClient = getGraphClient(accessToken);

  const outlookContactData = {
    givenName: contact.name.split(' ')[0] || contact.name,
    surname: contact.name.split(' ').slice(1).join(' ') || '',
    emailAddresses: [
      {
        address: contact.email,
        name: contact.name,
      },
    ],
    companyName: contact.company || undefined,
    jobTitle: contact.jobTitle || undefined,
  };

  await graphClient.api('/me/contacts').post(outlookContactData);
}
