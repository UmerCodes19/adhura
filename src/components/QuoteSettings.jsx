import { useEffect, useState } from 'react';
import { db, auth } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import './QuoteSettings.css';

function QuoteSettings({ quoteMode, setQuoteMode, personalQuotes, setPersonalQuotes }) {
  const [newQuote, setNewQuote] = useState('');
  const [newAuthor, setNewAuthor] = useState('');
  const [user, setUser] = useState(null); // Track user

  // ✅ Listen to auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  // ✅ Load quotes when user is available
  useEffect(() => {
    if (user) {
      const loadQuotes = async () => {
        try {
          const docRef = doc(db, "users", user.uid);
          const snap = await getDoc(docRef);
          if (snap.exists() && snap.data().quotes) {
            setPersonalQuotes(snap.data().quotes);
            console.log('[Firestore] Quotes loaded for user', user.uid);
          } else {
            console.log('[Firestore] No quotes found for user');
          }
        } catch (err) {
          console.error('[Firestore] Error loading quotes:', err);
        }
      };
      loadQuotes();
    }
  }, [user]);

  const saveQuotesToFirestore = async (quotes) => {
    if (!user) return;
    try {
      const docRef = doc(db, "users", user.uid);
      await setDoc(docRef, { quotes }, { merge: true });
      console.log('[Firestore] Quotes saved for user', user.uid);
    } catch (err) {
      console.error('[Firestore] Error saving quotes:', err);
    }
  };

  const addQuote = () => {
    if (newQuote.trim()) {
      const quoteObj = { quote: newQuote.trim(), author: newAuthor.trim() || 'Anonymous' };
      const updated = [...personalQuotes, quoteObj];
      setPersonalQuotes(updated);
      setNewQuote('');
      setNewAuthor('');
      saveQuotesToFirestore(updated);
    }
  };

  const deleteQuote = (index) => {
    const updated = [...personalQuotes];
    updated.splice(index, 1);
    setPersonalQuotes(updated);
    saveQuotesToFirestore(updated);
  };

  return (
    <div className="quote-settings">
      <div className="quote-mode-buttons">
        <button onClick={() => setQuoteMode('default')} className={quoteMode === 'default' ? 'active' : ''}>Default</button>
        <button onClick={() => setQuoteMode('personal')} className={quoteMode === 'personal' ? 'active' : ''}>Personal</button>
      </div>

      {quoteMode === 'personal' && (
        <>
          <div className="quote-form">
            <input
              type="text"
              placeholder="Enter your quote"
              value={newQuote}
              onChange={(e) => setNewQuote(e.target.value)}
            />
            <input
              type="text"
              placeholder="Author (optional)"
              value={newAuthor}
              onChange={(e) => setNewAuthor(e.target.value)}
            />
            <button onClick={addQuote}>➕ Add Quote</button>
          </div>

          <div className="quote-list">
            {personalQuotes.map((q, idx) => (
              <div key={idx} className="quote-item">
                <p>“{q.quote}” — <strong>{q.author}</strong></p>
                <button onClick={() => deleteQuote(idx)}>🗑️</button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default QuoteSettings;
