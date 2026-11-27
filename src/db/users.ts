import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import { users } from './schema.ts';

export async function getOrCreateUser(
  uid: string,
  email: string,
  displayName?: string | null
) {
  try {
    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName: displayName || null,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          ...(displayName ? { displayName } : {}),
          updatedAt: new Date(),
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Unable to synchronize user profile.', { cause: error });
  }
}

export async function updateUserPreferences(
  uid: string,
  prefs: {
    phone?: string;
    notificationSms?: boolean;
    notificationEmail?: boolean;
  }
) {
  try {
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    if (!existing.length) {
      throw new Error('User profile not found.');
    }

    const updated = await db
      .update(users)
      .set({
        ...(prefs.phone !== undefined ? { phone: prefs.phone } : {}),
        ...(prefs.notificationSms !== undefined
          ? { notificationSms: prefs.notificationSms }
          : {}),
        ...(prefs.notificationEmail !== undefined
          ? { notificationEmail: prefs.notificationEmail }
          : {}),
        updatedAt: new Date(),
      })
      .where(eq(users.uid, uid))
      .returning();

    return updated[0];
  } catch (error) {
    console.error('Database user update failed:', error);
    throw new Error('Unable to update user preferences.', { cause: error });
  }
}
