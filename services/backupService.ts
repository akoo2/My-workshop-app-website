import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase';
import { getInventory } from './inventoryService';
import { getRepairs } from './repairService';
import { getDebts } from './debtService';
import { getAccessToken } from './authService';

const SETTINGS_DOC_ID = 'backup';
const SETTINGS_COLLECTION = 'settings';

export interface BackupSettings {
  automatedEnabled: boolean;
  lastBackupTime?: string;
  lastFileId?: string;
  error?: string;
}

export const getBackupSettings = async (): Promise<BackupSettings> => {
  try {
    const docRef = doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data() as BackupSettings;
    }
  } catch (error) {
    console.error("Error fetching backup settings:", error);
  }
  return { automatedEnabled: false };
};

export const saveBackupSettings = async (settings: BackupSettings): Promise<void> => {
  try {
    const docRef = doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID);
    await setDoc(docRef, settings, { merge: true });
  } catch (error) {
    console.error("Error saving backup settings:", error);
    throw error;
  }
};

export const performBackupToGoogleDrive = async (
  accessToken: string
): Promise<{ success: boolean; fileId?: string; error?: string }> => {
  try {
    // 1. Fetch all data to back up
    const inventory = await getInventory();
    const repairs = await getRepairs();
    const debts = await getDebts();

    const backupData = {
      backupVersion: 1,
      appName: "StockMaster TV",
      timestamp: new Date().toISOString(),
      data: {
        inventory,
        repairs,
        debts,
      },
    };

    // 2. Search if StockMaster_Backup.json already exists
    const searchResponse = await fetch(
      `https://www.googleapis.com/drive/v3/files?q=name='StockMaster_Backup.json' and trashed=false&fields=files(id,name)`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );

    if (!searchResponse.ok) {
      const errorText = await searchResponse.text();
      throw new Error(`Google Drive API search failed: ${errorText}`);
    }

    const searchData = await searchResponse.json();
    const existingFile = searchData.files && searchData.files[0];

    let fileId = '';

    if (existingFile) {
      // 3a. Update existing file content
      fileId = existingFile.id;
      const updateResponse = await fetch(
        `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(backupData),
        }
      );

      if (!updateResponse.ok) {
        const errorText = await updateResponse.text();
        throw new Error(`Google Drive API update failed: ${errorText}`);
      }
    } else {
      // 3b. Create a new file using multipart upload
      const metadata = {
        name: 'StockMaster_Backup.json',
        mimeType: 'application/json',
        description: 'Auto-backup ledger for StockMaster TV inventory, repairs, and debts.',
      };

      const boundary = 'stockmaster_backup_boundary';
      const delimiter = `\r\n--${boundary}\r\n`;
      const closeDelimiter = `\r\n--${boundary}--`;

      const body =
        delimiter +
        'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
        JSON.stringify(metadata) +
        delimiter +
        'Content-Type: application/json\r\n\r\n' +
        JSON.stringify(backupData) +
        closeDelimiter;

      const createResponse = await fetch(
        'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': `multipart/related; boundary=${boundary}`,
          },
          body: body,
        }
      );

      if (!createResponse.ok) {
        const errorText = await createResponse.text();
        throw new Error(`Google Drive API creation failed: ${errorText}`);
      }

      const createData = await createResponse.json();
      fileId = createData.id;
    }

    // 4. Update the backup settings in Firestore with success metadata
    const updatedSettings: BackupSettings = {
      automatedEnabled: true, // preserve or fetch current
      lastBackupTime: new Date().toISOString(),
      lastFileId: fileId,
      error: undefined,
    };
    
    // Fetch latest setting to preserve the toggle status accurately
    const currentSettings = await getBackupSettings();
    updatedSettings.automatedEnabled = currentSettings.automatedEnabled;
    
    await saveBackupSettings(updatedSettings);

    return { success: true, fileId };
  } catch (error: any) {
    console.error("Error executing backup:", error);
    
    // Save error in Firestore settings
    try {
      const currentSettings = await getBackupSettings();
      await saveBackupSettings({
        ...currentSettings,
        error: error.message || String(error),
      });
    } catch (e) {
      console.error("Could not save backup error status:", e);
    }

    return { success: false, error: error.message || String(error) };
  }
};

/**
 * Triggers automated backup in the background if enabled and active user is the Owner.
 */
export const triggerAutoBackupIfNeeded = async (): Promise<void> => {
  const token = getAccessToken();
  if (!token) return; // Only if owner is logged in and authenticated

  const settings = await getBackupSettings();
  if (settings.automatedEnabled) {
    console.log("Triggering scheduled automated background backup...");
    await performBackupToGoogleDrive(token);
  }
};
