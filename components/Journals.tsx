
import React, { useState, useEffect } from 'react';
import { JournalEntry } from '../types';

const Journals: React.FC = () => {
  const [entries, setEntries] = useState<JournalEntry[]>(() => {
    const saved = localStorage.getItem('mindmirror_journals');
    return saved ? JSON.parse(saved) : [];
  });
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [currentEntry, setCurrentEntry] = useState<Partial<JournalEntry>>({ title: '', content: '' });

  useEffect(() => {
    localStorage.setItem('mindmirror_journals', JSON.stringify(entries));
  }, [entries]);

  const handleSave = () => {
    if (!currentEntry.title || !currentEntry.content) return;
    
    if (editingId) {
      setEntries(prev => prev.map(entry => 
        String(entry.id) === String(editingId) 
          ? { ...entry, title: currentEntry.title!, content: currentEntry.content! } 
          : entry
      ));
    } else {
      const newEntry: JournalEntry = {
        id: Date.now().toString(),
        title: currentEntry.title!,
        content: currentEntry.content!,
        timestamp: Date.now(),
      };
      setEntries(prev => [newEntry, ...prev]);
    }
    
    closeForm();
  };

  const handleEdit = (entry: JournalEntry, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(entry.id);
    setCurrentEntry({ title: entry.title, content: entry.content });
    setIsAdding(true);
  };

  const initiateDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setConfirmDeleteId(id);
    // Auto-reset confirmation after 3 seconds if not clicked
    setTimeout(() => setConfirmDeleteId(prev => prev === id ? null : prev), 3000);
  };

  const confirmDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEntries(prev => prev.filter(item => String(item.id) !== String(id)));
    setConfirmDeleteId(null);
  };

  const closeForm = () => {
    setCurrentEntry({ title: '', content: '' });
    setIsAdding(false);
    setEditingId(null);
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-6 border-b border-slate-100 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            📖 Personal Journals
          </h2>
          <p className="text-xs text-slate-500">Your private thoughts, safe and sound.</p>
        </div>
        {!isAdding && (
          <button 
            onClick={() => setIsAdding(true)}
            className="bg-orange-600 text-white px-4 py-2 rounded-xl font-bold text-sm shadow-lg shadow-orange-100 hover:bg-orange-700 transition-all"
          >
            + New Entry
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {isAdding ? (
          <div className="space-y-4 animate-fade-in bg-slate-50 p-6 rounded-3xl border border-slate-100">
            <h3 className="text-sm font-bold text-orange-600 uppercase tracking-widest px-1">
              {editingId ? 'Edit Reflection' : 'New Reflection'}
            </h3>
            <input 
              type="text"
              placeholder="Give your reflection a title..."
              value={currentEntry.title}
              onChange={(e) => setCurrentEntry({...currentEntry, title: e.target.value})}
              className="w-full bg-white border border-slate-200 rounded-2xl px-6 py-4 text-lg font-serif font-bold text-slate-900 focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-sm"
            />
            <textarea 
              placeholder="What's on your mind today? Let it all out..."
              value={currentEntry.content}
              onChange={(e) => setCurrentEntry({...currentEntry, content: e.target.value})}
              className="w-full h-64 bg-white border border-slate-200 rounded-2xl px-6 py-4 text-slate-800 focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all resize-none leading-relaxed shadow-sm"
            />
            <div className="flex gap-3">
              <button 
                onClick={handleSave}
                className="flex-1 bg-orange-600 text-white py-4 rounded-2xl font-bold hover:bg-orange-700 transition-all shadow-xl shadow-orange-100 active:scale-[0.98]"
              >
                {editingId ? 'Save Changes' : 'Save to Journal'}
              </button>
              <button 
                onClick={closeForm}
                className="px-8 py-4 bg-white border border-slate-200 text-slate-500 rounded-2xl font-bold hover:bg-slate-100 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {entries.length === 0 ? (
              <div className="col-span-full py-20 text-center space-y-4">
                <div className="text-5xl">✍️</div>
                <p className="text-slate-400 font-medium">Your journal is empty. Start writing to clear your mind.</p>
              </div>
            ) : (
              entries.map((entry) => (
                <div key={entry.id} className="bg-white border border-slate-100 p-6 rounded-[2rem] shadow-sm hover:shadow-md transition-all group relative border-t-4 border-t-orange-100/50">
                  <div className="absolute top-4 right-4 flex gap-2 z-20">
                    {confirmDeleteId === entry.id ? (
                      <button 
                        onClick={(e) => confirmDelete(entry.id, e)}
                        className="bg-rose-500 text-white px-3 py-1.5 rounded-lg text-[10px] font-bold shadow-lg animate-pulse hover:bg-rose-600 transition-all"
                      >
                        Confirm Delete?
                      </button>
                    ) : (
                      <div className="flex gap-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all duration-300">
                        <button 
                          onClick={(e) => handleEdit(entry, e)}
                          className="text-slate-400 hover:text-indigo-600 bg-slate-50 p-2.5 rounded-full transition-colors shadow-sm border border-slate-100"
                          title="Edit Entry"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                          </svg>
                        </button>
                        <button 
                          onClick={(e) => initiateDelete(entry.id, e)}
                          className="text-slate-400 hover:text-rose-500 bg-slate-50 p-2.5 rounded-full transition-colors shadow-sm border border-slate-100"
                          title="Delete Entry"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                        </button>
                      </div>
                    )}
                  </div>
                  <p className="text-[10px] font-bold text-orange-500 uppercase tracking-widest mb-2">
                    {new Date(entry.timestamp).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                  </p>
                  <h3 className="text-xl font-serif font-bold text-slate-800 mb-3 pr-24">{entry.title}</h3>
                  <p className="text-sm text-slate-500 line-clamp-3 leading-relaxed whitespace-pre-wrap">{entry.content}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Journals;
