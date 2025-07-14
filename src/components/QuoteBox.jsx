import { useEffect, useState } from 'react';
import './QuoteBox.css';

function QuoteBox({ mode, personalQuotes }) {
  const [quote, setQuote] = useState("Loading quote...");
  const [author, setAuthor] = useState("");

  const fetchRandomAPIQuote = () => {
    fetch('https://dummyjson.com/quotes/random')
      .then(res => res.json())
      .then(data => {
        setQuote(data.quote);
        setAuthor(data.author);
      })
      .catch(() => {
        setQuote('Discipline is choosing between what you want now and what you want most.');
        setAuthor('Unknown');
      });
  };

  const loadQuote = () => {
    if (mode === 'personal' && personalQuotes.length > 0) {
      const random = personalQuotes[Math.floor(Math.random() * personalQuotes.length)];
      setQuote(random.quote);
      setAuthor(random.author || 'Anonymous');
    } else {
      fetchRandomAPIQuote();
    }
  };

  useEffect(() => {
    loadQuote(); // load quote on mount + on mode/personalQuotes change
  }, [mode, personalQuotes]);

  return (
    <div className="quote-box">
      <h2>“{quote}”</h2>
      {author && <p className="quote-author">— {author}</p>}
    </div>
  );
}

export default QuoteBox;
