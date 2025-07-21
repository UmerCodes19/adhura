import { useEffect, useState } from 'react';
import { db, auth } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import './QuoteSettings.css';

function QuoteSettings({ quoteMode, setQuoteMode, personalQuotes, setPersonalQuotes }) {
  const [newQuote, setNewQuote] = useState('');
  const [newAuthor, setNewAuthor] = useState('');
  const [user, setUser] = useState(null);
  const [selectedQuoteIndex, setSelectedQuoteIndex] = useState(-1);


  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setUser(user);
    });
    return () => unsub();
  }, []);
  // ✅ Load quotes and selection when user is available
  useEffect(() => {
  if (user) {
    const loadQuotes = async () => {
      try {
        const docRef = doc(db, "users", user.uid);
        const snap = await getDoc(docRef);

        if (snap.exists()) {
          const data = snap.data();

          if (data.quotes) {
            setPersonalQuotes(data.quotes);
          }

          if (data.selectedQuoteIndex !== undefined) {
            setSelectedQuoteIndex(data.selectedQuoteIndex);
          }

          // ✅ FIXED: Now properly inside the data block
          if (data.quoteMode) {
            setQuoteMode(data.quoteMode);
          }
        }
      } catch (err) {
        console.error('Error loading quotes:', err);
      }
    };
    loadQuotes();
  }
}, [user]);


   const saveQuotesToFirestore = async (quotes, selectedIdx, mode) => {
    if (!user) return;
    try {
      await setDoc(doc(db, "users", user.uid), {
        quotes,
        selectedQuoteIndex: selectedIdx,
        quoteMode: mode
      }, { merge: true });
    } catch (err) {
      console.error('Error saving:', err);
    }
  };


  const addQuote = async () => {
    if (newQuote.trim()) {
      const quoteObj = { 
        quote: newQuote.trim(), 
        author: newAuthor.trim() || 'Anonymous' 
      };
      const updated = [...personalQuotes, quoteObj];
      const newIndex = updated.length - 1;
      
      setPersonalQuotes(updated);
      setSelectedQuoteIndex(newIndex);
      setNewQuote('');
      setNewAuthor('');
      
await saveQuotesToFirestore(updated, newIndex, quoteMode);
    }
  };

  const deleteQuote = async (index) => {
    const updated = [...personalQuotes];
    updated.splice(index, 1);
    
    let newSelectedIndex = selectedQuoteIndex;
    if (index === selectedQuoteIndex) {
      newSelectedIndex = -1; // Reset selection if deleting selected quote
    } else if (index < selectedQuoteIndex) {
      newSelectedIndex = selectedQuoteIndex - 1; // Adjust index
    }
    
    setPersonalQuotes(updated);
    setSelectedQuoteIndex(newSelectedIndex);
await saveQuotesToFirestore(updated, newSelectedIndex, quoteMode);
  };

  const selectQuote = async (index) => {
    setSelectedQuoteIndex(index);
await saveQuotesToFirestore(personalQuotes, index, quoteMode);
  };

  return (
    <div className="quote-settings">
      <div className="quote-mode-buttons">
       <button 
  onClick={() => {
    setQuoteMode('default');
    saveQuotesToFirestore(personalQuotes, selectedQuoteIndex, 'default');
  }} 
  className={quoteMode === 'default' ? 'active' : ''}
>
  Default
</button>

<button 
  onClick={() => {
    setQuoteMode('personal');
    saveQuotesToFirestore(personalQuotes, selectedQuoteIndex, 'personal');
  }} 
  className={quoteMode === 'personal' ? 'active' : ''}
>
  Personal
</button>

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
    <div key={idx} className={`quote-item ${idx === selectedQuoteIndex ? 'selected' : ''}`}>
      <p onClick={() => selectQuote(idx)}>“{q.quote}” — <strong>{q.author}</strong></p>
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
