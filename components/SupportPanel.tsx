
import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { EmergencyContact, GroundingLink } from '../types';
import { findHospitals } from '../services/gemini';

const SupportPanel: React.FC = () => {
  const [contacts, setContacts] = useState<EmergencyContact[]>([
    { name: 'Dr. Sarah (Therapist)', relation: 'Professional', phone: '555-0123' },
    { name: 'Mom', relation: 'Family', phone: '555-0987' }
  ]);
  const [hospitals, setHospitals] = useState<string>('');
  const [links, setLinks] = useState<GroundingLink[]>([]);
  const [loadingHospitals, setLoadingHospitals] = useState(false);
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContact, setNewContact] = useState({ name: '', relation: '', phone: '' });

  const fetchNearbyHospitals = async () => {
    setLoadingHospitals(true);
    try {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async (position) => {
          const { latitude, longitude } = position.coords;
          const result = await findHospitals(latitude, longitude);
          setHospitals(result.text);
          setLinks(result.links);
          setLoadingHospitals(false);
        }, () => {
          setHospitals("Unable to get your location. Please check browser permissions.");
          setLoadingHospitals(false);
        });
      }
    } catch (error) {
      console.error(error);
      setLoadingHospitals(false);
    }
  };

  const handleAddContact = () => {
    if (newContact.name && newContact.phone) {
      setContacts([...contacts, newContact]);
      setNewContact({ name: '', relation: '', phone: '' });
      setShowAddContact(false);
    }
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto p-4 md:p-0 space-y-6 pb-24 md:pb-6">
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h3 className="text-xl font-bold text-slate-800">Support Circle</h3>
            <p className="text-sm text-slate-500">The people who walk this path with you.</p>
          </div>
          {!showAddContact && (
            <button 
              onClick={() => setShowAddContact(true)}
              className="bg-indigo-600 text-white px-5 py-2.5 rounded-2xl font-bold text-sm hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center gap-2"
            >
              <span>+</span> Add Person
            </button>
          )}
        </div>

        {showAddContact && (
          <div className="mb-10 p-8 bg-slate-50 rounded-[2rem] border border-slate-100 animate-fade-in shadow-inner">
            <div className="flex justify-between items-center mb-6">
              <h4 className="font-bold text-slate-800 text-lg">Add to Support Circle</h4>
              <button onClick={() => setShowAddContact(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 ml-1">Full Name</label>
                <input 
                  className="w-full px-5 py-4 rounded-2xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all shadow-sm" 
                  placeholder="e.g. Aunt Jane" 
                  value={newContact.name}
                  onChange={(e) => setNewContact({...newContact, name: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 ml-1">Relationship</label>
                <input 
                  className="w-full px-5 py-4 rounded-2xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all shadow-sm" 
                  placeholder="e.g. Best Friend"
                  value={newContact.relation}
                  onChange={(e) => setNewContact({...newContact, relation: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 ml-1">Phone Number</label>
                <input 
                  className="w-full px-5 py-4 rounded-2xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all shadow-sm" 
                  placeholder="e.g. (555) 000-0000"
                  value={newContact.phone}
                  onChange={(e) => setNewContact({...newContact, phone: e.target.value})}
                />
              </div>
            </div>
            
            <div className="flex gap-3 mt-8">
              <button 
                onClick={handleAddContact}
                className="flex-1 bg-indigo-600 text-white py-4 rounded-2xl font-bold shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all transform active:scale-[0.98]"
              >
                Save Supporter ✨
              </button>
              <button 
                onClick={() => setShowAddContact(false)}
                className="px-8 py-4 bg-white border border-slate-200 text-slate-500 rounded-2xl font-bold hover:bg-slate-50 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {contacts.map((contact, idx) => (
            <div key={idx} className="group flex items-center justify-between p-6 bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center gap-5">
                <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 font-bold text-xl shadow-inner">
                  {contact.name[0]}
                </div>
                <div>
                  <p className="font-bold text-slate-800 text-lg">{contact.name}</p>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{contact.relation}</p>
                </div>
              </div>
              <a 
                href={`tel:${contact.phone}`} 
                className="bg-emerald-50 text-emerald-600 p-4 rounded-2xl hover:bg-emerald-100 transition-all transform group-hover:scale-105"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                </svg>
              </a>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-rose-50 rounded-[2.5rem] p-8 border border-rose-100">
        <h3 className="text-xl font-bold text-rose-700 mb-6 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          Urgent Help Resources
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-rose-100">
            <h4 className="font-bold text-slate-800 mb-4">Hospitals Near You</h4>
            {loadingHospitals ? (
              <div className="flex items-center gap-2 py-4">
                <div className="w-2 h-2 bg-rose-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-rose-400 rounded-full animate-bounce delay-75"></div>
                <div className="w-2 h-2 bg-rose-400 rounded-full animate-bounce delay-150"></div>
                <p className="text-xs text-slate-400 ml-2">Locating care centers...</p>
              </div>
            ) : hospitals ? (
              <div className="space-y-4">
                <div className="prose prose-xs text-slate-600 leading-relaxed max-w-none">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{hospitals}</ReactMarkdown>
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  {links.map((l, i) => (
                    <a key={i} href={l.uri} target="_blank" rel="noopener noreferrer" className="text-[10px] font-bold bg-rose-50 border border-rose-100 px-3 py-1.5 rounded-full text-rose-600 hover:bg-rose-100 transition-colors">
                      {l.title}
                    </a>
                  ))}
                </div>
              </div>
            ) : (
              <button onClick={fetchNearbyHospitals} className="w-full bg-rose-500 text-white py-4 rounded-2xl font-bold text-sm shadow-xl shadow-rose-200 hover:bg-rose-600 transition-all">
                Scan for Nearby Hospitals
              </button>
            )}
          </div>
          
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-rose-100 flex items-center justify-between">
            <div>
              <p className="font-bold text-slate-800">Crisis Hotline</p>
              <p className="text-3xl font-black text-rose-600">988</p>
              <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest font-bold">24/7 Support</p>
            </div>
            <a href="tel:988" className="bg-rose-600 text-white p-5 rounded-3xl shadow-xl shadow-rose-200 hover:bg-rose-700 transition-all">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
               </svg>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupportPanel;
