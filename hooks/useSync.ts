
import { useEffect } from 'react';
import * as db from '../utils/db';
import { useOnlineStatus } from './useOnlineStatus';
import { useToast } from '../contexts/ToastContext';
import { Action } from '../types';

export const useSync = (dispatch: React.Dispatch<Action>) => {
  const isOnline = useOnlineStatus();
  const { showToast } = useToast();

  useEffect(() => {
    const syncQueue = async () => {
      if (isOnline) {
        try {
          const queuedActions = await db.getQueue();
          if (queuedActions.length > 0) {
            console.log(`Syncing ${queuedActions.length} offline actions...`);
            // In a real app, you'd send these to a server.
            // Here, we just process them locally.
            for (const action of queuedActions) {
              dispatch(action);
            }
            await db.clearQueue();
            console.log('Offline queue synced and cleared.');
            showToast('Your offline actions have been successfully synced.', 'success');
          }
        } catch (error) {
          console.error('Failed to sync offline queue:', error);
          showToast('Failed to sync offline actions.', 'error');
        }
      }
    };

    syncQueue();
  }, [isOnline, dispatch, showToast]);
};
