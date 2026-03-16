import React, { useEffect } from 'react';
import { auth, db } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, doc, onSnapshot } from 'firebase/firestore';
import { useStore, Player, Match } from '../store/useStore';
import { handleFirestoreError, OperationType } from '../utils/firebaseErrors';

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { setAuthReady, setAdmin, setPlayers, setMatches, setTeamStats } = useStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setAuthReady(true);
      setAdmin(currentUser?.email === 'juve@juventudefc.com' || currentUser?.email === 'djsamrmd0@gmail.com');
    });
    return () => unsubscribe();
  }, [setAuthReady, setAdmin]);

  useEffect(() => {
    const playersUnsubscribe = onSnapshot(
      collection(db, `teams/juventude-fc/players`),
      (snapshot) => {
        const playersData = snapshot.docs.map(doc => doc.data() as Player);
        setPlayers(playersData);
      },
      (error) => handleFirestoreError(error, OperationType.GET, `teams/juventude-fc/players`)
    );

    const matchesUnsubscribe = onSnapshot(
      collection(db, `teams/juventude-fc/matches`),
      (snapshot) => {
        const matchesData = snapshot.docs.map(doc => doc.data() as Match);
        setMatches(matchesData);
      },
      (error) => handleFirestoreError(error, OperationType.GET, `teams/juventude-fc/matches`)
    );

    const statsUnsubscribe = onSnapshot(
      doc(db, `teams/juventude-fc/stats`, 'teamStats'),
      (docSnap) => {
        if (docSnap.exists()) {
          setTeamStats(docSnap.data() as { wins: number; draws: number; losses: number });
        }
      },
      (error) => handleFirestoreError(error, OperationType.GET, `teams/juventude-fc/stats/teamStats`)
    );

    return () => {
      playersUnsubscribe();
      matchesUnsubscribe();
      statsUnsubscribe();
    };
  }, [setPlayers, setMatches, setTeamStats]);

  return <>{children}</>;
};
