import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { DEFAULT_ANNOUNCEMENTS, DEFAULT_ROADMAP_ITEMS } from '@/data/defaults';

export { DEFAULT_ANNOUNCEMENTS, DEFAULT_ROADMAP_ITEMS };

export async function ensureInitialFirestoreSeed(adminUid: string, adminName: string): Promise<void> {
  try {
    const roadmapSnap = await getDocs(query(collection(db, 'roadmap'), limit(1)));
    if (roadmapSnap.empty) {
      const batch = writeBatch(db);
      for (const item of DEFAULT_ROADMAP_ITEMS) {
        const ref = doc(db, 'roadmap', item.id);
        batch.set(ref, {
          phaseLabel: item.phaseLabel,
          title: item.title,
          description: item.description,
          status: item.status,
          expectedDate: item.expectedDate,
          displayOrder: item.displayOrder,
          isPublished: item.isPublished,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }

    const annSnap = await getDocs(query(collection(db, 'announcements'), limit(1)));
    if (annSnap.empty) {
      const batch = writeBatch(db);
      for (const ann of DEFAULT_ANNOUNCEMENTS) {
        const ref = doc(db, 'announcements', ann.id);
        batch.set(ref, {
          title: ann.title,
          slug: ann.slug,
          shortDescription: ann.shortDescription,
          content: ann.content,
          category: ann.category,
          coverImage: ann.coverImage || '',
          status: ann.status,
          publishedAt: serverTimestamp(),
          authorUid: adminUid,
          authorName: adminName || ann.authorName,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }

    const settingsSnap = await getDocs(query(collection(db, 'settings'), limit(1)));
    if (settingsSnap.empty) {
      await setDoc(doc(db, 'settings', 'platform'), {
        senderAddress: 'updates@leedscout.dev',
        dailyQuotaLimit: 10000,
        dailyEmailsSent: 0,
        notifyOnSpike: true,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    console.warn('Initial Firestore seed skipped or partially completed:', err);
  }
}
