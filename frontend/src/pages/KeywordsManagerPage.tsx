// import React, { useEffect, useMemo, useState } from 'react';
// import { AppLayout } from '../components/layout/AppLayout';
// import { Card } from '../components/ui/Card';
// import { Button } from '../components/ui/Button';
// // import { keywordsAPI, managerAPI } from '../services/api';
// import { managerKeywordsAPI, managerAPI, adminAPI } from '../services/api';
// type Keyword = {
//   keyword_id: number;
//   keyword: string;
// };

// type RepKeyword = {
//   rep_id: number;
//   rep_email: string;
//   rep_name: string;
//   keyword_id: number;
//   keyword: string;
// };

// export function KeywordsManagerPage() {
//   const [keywords, setKeywords] = useState<Keyword[]>([]);
//   const [repKeywords, setRepKeywords] = useState<RepKeyword[]>([]);
//   const [selectedRepId, setSelectedRepId] = useState<number | null>(null);
//   const [selectedKeywordIds, setSelectedKeywordIds] = useState<number[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [newKeyword, setNewKeyword] = useState('');

//   const user = JSON.parse(localStorage.getItem('user') || '{}');
//   const role: string | undefined = user?.role;

//   // Only managers/admins should access this page
//   if (role !== 'manager' && role !== 'admin') {
//     return (
//       <AppLayout pageTitle="Keywords" breadcrumb="ELVIS / Keywords">
//         <p className="text-sm text-slate-500">
//           You do not have permission to view this page.
//         </p>
//       </AppLayout>
//     );
//   }

//   const loadData = async () => {
//     try {
//       setLoading(true);
//       setError(null);

//       // const [kwRes, repKwRes] = await Promise.all([
//       //   keywordsAPI.getAll(),
//       //   managerAPI.getTeamKeywords(),
//       // ]);

//       const [kwRes, repKwRes] = await Promise.all([
//   managerKeywordsAPI.getAll(),
//   managerAPI.getTeamKeywords(),
// ]);

//       setKeywords(kwRes.data || []);
//       setRepKeywords(repKwRes.data || []);

//       // reset selection
//       setSelectedRepId(null);
//       setSelectedKeywordIds([]);
//     } catch (e: any) {
//       console.error('Error loading keyword manager data', e);
//       setError('Failed to load keyword data');
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadData();
//   }, []);

//   const reps = useMemo(() => {
//     const map = new Map<number, { rep_id: number; rep_name: string; rep_email: string }>();
//     repKeywords.forEach((rk) => {
//       if (!map.has(rk.rep_id)) {
//         map.set(rk.rep_id, {
//           rep_id: rk.rep_id,
//           rep_name: rk.rep_name,
//           rep_email: rk.rep_email,
//         });
//       }
//     });
//     return Array.from(map.values());
//   }, [repKeywords]);

//   const handleSelectRep = (repId: number | null) => {
//     setSelectedRepId(repId);
//     if (!repId) {
//       setSelectedKeywordIds([]);
//       return;
//     }
//     const current = repKeywords
//       .filter((rk) => rk.rep_id === repId)
//       .map((rk) => rk.keyword_id);
//     setSelectedKeywordIds(current);
//   };

//   const toggleKeywordForRep = (keywordId: number) => {
//     setSelectedKeywordIds((prev) =>
//       prev.includes(keywordId) ? prev.filter((id) => id !== keywordId) : [...prev, keywordId],
//     );
//   };

//   const saveRepKeywords = async () => {
//     if (!selectedRepId) return;
//     try {
//       setSaving(true);
//       await managerAPI.assignKeywords(selectedRepId, selectedKeywordIds);
//       await loadData();
//     } catch (e: any) {
//       console.error('Error saving rep keywords', e);
//       setError('Failed to save keyword assignments');
//     } finally {
//       setSaving(false);
//     }
//   };

//   const createKeyword = async () => {
//     const trimmed = newKeyword.trim();
//     if (!trimmed) return;
//     try {
//       setSaving(true);
//       await keywordsAPI.create({ keyword: trimmed });
//       setNewKeyword('');
//       await loadData();
//     } catch (e: any) {
//       console.error('Error creating keyword', e);
//       setError('Failed to create keyword');
//     } finally {
//       setSaving(false);
//     }
//   };

//   const deleteKeyword = async (keywordId: number) => {
//     if (!window.confirm('Delete this keyword?')) return;
//     try {
//       setSaving(true);
//       await keywordsAPI.delete(keywordId);
//       await loadData();
//     } catch (e: any) {
//       console.error('Error deleting keyword', e);
//       setError('Failed to delete keyword');
//     } finally {
//       setSaving(false);
//     }
//   };

//   const handleMailClick = () => {
//     // simple mailto for now; later can call backend email service
//     const mailto = `mailto:?subject=Keyword update&body=Please review assigned keywords in ELVIS.`;
//     window.location.href = mailto;
//   };

//   return (
//     <AppLayout
//       pageTitle="Keyword management"
//       breadcrumb="ELVIS / Keywords"
//       actions={
//         <Button onClick={handleMailClick}>
//           Send mail
//         </Button>
//       }
//     >
//       {error && (
//         <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
//           {error}
//         </div>
//       )}

//       <div className="grid gap-4 md:grid-cols-2">
//         {/* Left: Keyword list + CRUD */}
//         <Card>
//           <h2 className="mb-3 text-sm font-semibold text-slate-900">
//             Keywords
//           </h2>

//           <div className="mb-3 flex gap-2">
//             <input
//               value={newKeyword}
//               onChange={(e) => setNewKeyword(e.target.value)}
//               placeholder="Add new keyword"
//               className="flex-1 rounded-lg border border-slate-200 px-2 py-1 text-sm"
//             />
//             <Button size="sm" onClick={createKeyword} disabled={saving}>
//               Add
//             </Button>
//           </div>

//           {loading ? (
//             <p className="text-xs text-slate-500">Loading keywords...</p>
//           ) : keywords.length === 0 ? (
//             <p className="text-xs text-slate-500">No keywords created yet.</p>
//           ) : (
//             <ul className="divide-y divide-slate-100 text-sm">
//               {keywords.map((kw) => (
//                 <li key={kw.keyword_id} className="flex items-center justify-between py-1.5">
//                   <span className="text-slate-800">{kw.keyword}</span>
//                   <Button
//                     variant="ghost"
//                     size="xs"
//                     className="text-red-500"
//                     onClick={() => deleteKeyword(kw.keyword_id)}
//                     disabled={saving}
//                   >
//                     Delete
//                   </Button>
//                 </li>
//               ))}
//             </ul>
//           )}
//         </Card>

//         {/* Right: Assignment to reps */}
//         <Card>
//           <h2 className="mb-3 text-sm font-semibold text-slate-900">
//             Assign keywords to reps
//           </h2>

//           {reps.length === 0 ? (
//             <p className="text-xs text-slate-500">
//               No representatives under your team yet.
//             </p>
//           ) : (
//             <>
//               <div className="mb-3">
//                 <select
//                   className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
//                   value={selectedRepId ?? ''}
//                   onChange={(e) => handleSelectRep(e.target.value ? Number(e.target.value) : null)}
//                 >
//                   <option value="">Select representative</option>
//                   {reps.map((rep) => (
//                     <option key={rep.rep_id} value={rep.rep_id}>
//                       {rep.rep_name || rep.rep_email}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               {selectedRepId && (
//                 <>
//                   <div className="mb-2 text-xs text-slate-500">
//                     Select keywords for this representative:
//                   </div>
//                   <div className="mb-3 flex flex-wrap gap-2">
//                     {keywords.map((kw) => {
//                       const checked = selectedKeywordIds.includes(kw.keyword_id);
//                       return (
//                         <label
//                           key={kw.keyword_id}
//                           className="flex items-center gap-1 rounded-full border border-slate-200 px-2 py-1 text-xs"
//                         >
//                           <input
//                             type="checkbox"
//                             checked={checked}
//                             onChange={() => toggleKeywordForRep(kw.keyword_id)}
//                           />
//                           {kw.keyword}
//                         </label>
//                       );
//                     })}
//                   </div>
//                   <Button size="sm" onClick={saveRepKeywords} disabled={saving}>
//                     Save assignments
//                   </Button>
//                 </>
//               )}
//             </>
//           )}
//         </Card>
//       </div>
//     </AppLayout>
//   );
// }

// code 2 important correct
// import React, { useEffect, useMemo, useState } from 'react';
// import { AppLayout } from '../components/layout/AppLayout';
// import { Card } from '../components/ui/Card';
// import { Button } from '../components/ui/Button';
// import { managerKeywordsAPI, managerAPI, adminAPI } from '../services/api';

// type Keyword = {
//   keyword_id: number;
//   keyword: string;
// };

// type RepKeyword = {
//   rep_id: number;
//   rep_email: string;
//   rep_name: string;
//   keyword_id: number;
//   keyword: string;
// };

// export function KeywordsManagerPage() {
//   const [keywords, setKeywords] = useState<Keyword[]>([]);
//   const [repKeywords, setRepKeywords] = useState<RepKeyword[]>([]);
//   const [selectedRepId, setSelectedRepId] = useState<number | null>(null);
//   const [selectedKeywordIds, setSelectedKeywordIds] = useState<number[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [newKeyword, setNewKeyword] = useState('');

//   const user = JSON.parse(localStorage.getItem('user') || '{}');
//   const role: string | undefined = user?.role;

//   // Only managers/admins should access this page
//   if (role !== 'manager' && role !== 'admin') {
//     return (
//       <AppLayout pageTitle="Keywords" breadcrumb="ELVIS / Keywords">
//         <p className="text-sm text-slate-500">
//           You do not have permission to view this page.
//         </p>
//       </AppLayout>
//     );
//   }

//   const loadData = async () => {
//     try {
//       setLoading(true);
//       setError(null);

//       const [kwRes, repKwRes] = await Promise.all([
//         managerKeywordsAPI.getAll(),
//         managerAPI.getTeamKeywords(),
//       ]);

//       setKeywords(kwRes.data || []);
//       setRepKeywords(repKwRes.data || []);

//       // reset selection
//       setSelectedRepId(null);
//       setSelectedKeywordIds([]);
//     } catch (e: any) {
//       console.error('Error loading keyword manager data', e);
//       if (e.response) {
//         console.error('Response error:', e.response.status, e.response.data);
//       }
//       setError('Failed to load keyword data');
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadData();
//   }, []);

//   const reps = useMemo(() => {
//     const map = new Map<
//       number,
//       { rep_id: number; rep_name: string; rep_email: string }
//     >();
//     repKeywords.forEach((rk) => {
//       if (!map.has(rk.rep_id)) {
//         map.set(rk.rep_id, {
//           rep_id: rk.rep_id,
//           rep_name: rk.rep_name,
//           rep_email: rk.rep_email,
//         });
//       }
//     });
//     return Array.from(map.values());
//   }, [repKeywords]);

//   const handleSelectRep = (repId: number | null) => {
//     setSelectedRepId(repId);
//     if (!repId) {
//       setSelectedKeywordIds([]);
//       return;
//     }
//     const current = repKeywords
//       .filter((rk) => rk.rep_id === repId)
//       .map((rk) => rk.keyword_id);
//     setSelectedKeywordIds(current);
//   };

//   const toggleKeywordForRep = (keywordId: number) => {
//     setSelectedKeywordIds((prev) =>
//       prev.includes(keywordId)
//         ? prev.filter((id) => id !== keywordId)
//         : [...prev, keywordId],
//     );
//   };

//   const saveRepKeywords = async () => {
//     if (!selectedRepId) return;
//     try {
//       setSaving(true);
//       await managerAPI.assignKeywords(selectedRepId, selectedKeywordIds);
//       await loadData();
//     } catch (e: any) {
//       console.error('Error saving rep keywords', e);
//       setError('Failed to save keyword assignments');
//     } finally {
//       setSaving(false);
//     }
//   };

//   const createKeyword = async () => {
//     const trimmed = newKeyword.trim();
//     if (!trimmed) return;
//     try {
//       setSaving(true);
//       await managerKeywordsAPI.create({ keyword: trimmed });
//       setNewKeyword('');
//       await loadData();
//     } catch (e: any) {
//       console.error('Error creating keyword', e);
//       setError('Failed to create keyword');
//     } finally {
//       setSaving(false);
//     }
//   };

//   const deleteKeyword = async (keywordId: number) => {
//     if (!window.confirm('Delete this keyword?')) return;
//     try {
//       setSaving(true);
//       await managerKeywordsAPI.delete(keywordId);
//       await loadData();
//     } catch (e: any) {
//       console.error('Error deleting keyword', e);
//       setError('Failed to delete keyword');
//     } finally {
//       setSaving(false);
//     }
//   };

//   const handleMailClick = () => {
//     const mailto = `mailto:?subject=Keyword update&body=Please review assigned keywords in ELVIS.`;
//     window.location.href = mailto;
//   };

//   return (
//     <AppLayout
//       pageTitle="Keyword management"
//       breadcrumb="ELVIS / Keywords"
//       actions={
//         <Button onClick={handleMailClick}>
//           Send mail
//         </Button>
//       }
//     >
//       {error && (
//         <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
//           {error}
//         </div>
//       )}

//       <div className="grid gap-4 md:grid-cols-2">
//         {/* Left: Keyword list + CRUD */}
//         <Card>
//           <h2 className="mb-3 text-sm font-semibold text-slate-900">
//             Keywords
//           </h2>

//           <div className="mb-3 flex gap-2">
//             <input
//               value={newKeyword}
//               onChange={(e) => setNewKeyword(e.target.value)}
//               placeholder="Add new keyword"
//               className="flex-1 rounded-lg border border-slate-200 px-2 py-1 text-sm"
//             />
//             <Button size="sm" onClick={createKeyword} disabled={saving}>
//               Add
//             </Button>
//           </div>

//           {loading ? (
//             <p className="text-xs text-slate-500">Loading keywords...</p>
//           ) : keywords.length === 0 ? (
//             <p className="text-xs text-slate-500">No keywords created yet.</p>
//           ) : (
//             <ul className="divide-y divide-slate-100 text-sm">
//               {keywords.map((kw) => (
//                 <li
//                   key={kw.keyword_id}
//                   className="flex items-center justify-between py-1.5"
//                 >
//                   <span className="text-slate-800">{kw.keyword}</span>
//                   <Button
//                     variant="ghost"
//                     size="xs"
//                     className="text-red-500"
//                     onClick={() => deleteKeyword(kw.keyword_id)}
//                     disabled={saving}
//                   >
//                     Delete
//                   </Button>
//                 </li>
//               ))}
//             </ul>
//           )}
//         </Card>

//         {/* Right: Assignment to reps */}
//         <Card>
//           <h2 className="mb-3 text-sm font-semibold text-slate-900">
//             Assign keywords to reps
//           </h2>

//           {reps.length === 0 ? (
//             <p className="text-xs text-slate-500">
//               No representatives under your team yet.
//             </p>
//           ) : (
//             <>
//               <div className="mb-3">
//                 <select
//                   className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
//                   value={selectedRepId ?? ''}
//                   onChange={(e) =>
//                     handleSelectRep(
//                       e.target.value ? Number(e.target.value) : null,
//                     )
//                   }
//                 >
//                   <option value="">Select representative</option>
//                   {reps.map((rep) => (
//                     <option key={rep.rep_id} value={rep.rep_id}>
//                       {rep.rep_name || rep.rep_email}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               {selectedRepId && (
//                 <>
//                   <div className="mb-2 text-xs text-slate-500">
//                     Select keywords for this representative:
//                   </div>
//                   <div className="mb-3 flex flex-wrap gap-2">
//                     {keywords.map((kw) => {
//                       const checked = selectedKeywordIds.includes(
//                         kw.keyword_id,
//                       );
//                       return (
//                         <label
//                           key={kw.keyword_id}
//                           className="flex items-center gap-1 rounded-full border border-slate-200 px-2 py-1 text-xs"
//                         >
//                           <input
//                             type="checkbox"
//                             checked={checked}
//                             onChange={() => toggleKeywordForRep(kw.keyword_id)}
//                           />
//                           {kw.keyword}
//                         </label>
//                       );
//                     })}
//                   </div>
//                   <Button
//                     size="sm"
//                     onClick={saveRepKeywords}
//                     disabled={saving}
//                   >
//                     Save assignments
//                   </Button>
//                 </>
//               )}
//             </>
//           )}
//         </Card>
//       </div>
//     </AppLayout>
//   );
// }


// code 3 for email 
import React, { useEffect, useMemo, useState } from 'react';
import { AppLayout } from '../components/layout/AppLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { managerKeywordsAPI, managerAPI, adminAPI } from '../services/api';

type Keyword = {
  keyword_id: number;
  keyword: string;
};

type RepKeyword = {
  rep_id: number;
  rep_email: string;
  rep_name: string;
  keyword_id: number;
  keyword: string;
};

export function KeywordsManagerPage() {
  const [keywords, setKeywords] = useState<Keyword[]>([]);
  const [repKeywords, setRepKeywords] = useState<RepKeyword[]>([]);
  const [selectedRepId, setSelectedRepId] = useState<number | null>(null);
  const [selectedKeywordIds, setSelectedKeywordIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newKeyword, setNewKeyword] = useState('');

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const role: string | undefined = user?.role;

  // Only managers/admins should access this page
  if (role !== 'manager' && role !== 'admin') {
    return (
      <AppLayout pageTitle="Keywords" breadcrumb="ELVIS / Keywords">
        <p className="text-sm text-slate-500">
          You do not have permission to view this page.
        </p>
      </AppLayout>
    );
  }

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [kwRes, repKwRes] = await Promise.all([
        managerKeywordsAPI.getAll(),
        managerAPI.getTeamKeywords(),
      ]);

      setKeywords(kwRes.data || []);
      setRepKeywords(repKwRes.data || []);

      // reset selection
      setSelectedRepId(null);
      setSelectedKeywordIds([]);
    } catch (e: any) {
      console.error('Error loading keyword manager data', e);
      if (e.response) {
        console.error('Response error:', e.response.status, e.response.data);
      }
      setError('Failed to load keyword data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const reps = useMemo(() => {
    const map = new Map<
      number,
      { rep_id: number; rep_name: string; rep_email: string }
    >();
    repKeywords.forEach((rk) => {
      if (!map.has(rk.rep_id)) {
        map.set(rk.rep_id, {
          rep_id: rk.rep_id,
          rep_name: rk.rep_name,
          rep_email: rk.rep_email,
        });
      }
    });
    return Array.from(map.values());
  }, [repKeywords]);

  // New: mapping rep -> list of keywords with IDs (for removal functionality)
  const repKeywordMap = useMemo(() => {
    const map = new Map<
      number,
      { 
        rep_id: number; 
        rep_name: string; 
        rep_email: string; 
        keywords: Array<{ keyword_id: number; keyword: string }> 
      }
    >();

    repKeywords.forEach((rk) => {
      if (!map.has(rk.rep_id)) {
        map.set(rk.rep_id, {
          rep_id: rk.rep_id,
          rep_name: rk.rep_name,
          rep_email: rk.rep_email,
          keywords: [],
        });
      }
      const entry = map.get(rk.rep_id)!;
      // Only add if keyword_id is valid (not 0) and not already in list
      if (rk.keyword_id !== 0 && !entry.keywords.some(k => k.keyword_id === rk.keyword_id)) {
        entry.keywords.push({ keyword_id: rk.keyword_id, keyword: rk.keyword });
      }
    });

    return Array.from(map.values());
  }, [repKeywords]);

  // const handleSelectRep = (repId: number | null) => {
  //   setSelectedRepId(repId);
  //   if (!repId) {
  //     setSelectedKeywordIds([]);
  //     return;
  //   }
  //   const current = repKeywords
  //     .filter((rk) => rk.rep_id === repId)
  //     .map((rk) => rk.keyword_id);
  //   setSelectedKeywordIds(current);
  // };

  const handleSelectRep = (repId: number | null) => {
  setSelectedRepId(repId);
  if (!repId) {
    setSelectedKeywordIds([]);
    return;
  }

  const current = repKeywords
    .filter((rk) => rk.rep_id === repId && rk.keyword_id !== 0) // skip dummy rows
    .map((rk) => rk.keyword_id);

  setSelectedKeywordIds(current);
};


  const toggleKeywordForRep = (keywordId: number) => {
    setSelectedKeywordIds((prev) =>
      prev.includes(keywordId)
        ? prev.filter((id) => id !== keywordId)
        : [...prev, keywordId],
    );
  };

  const saveRepKeywords = async () => {
    if (!selectedRepId) return;
    try {
      setSaving(true);
      await managerAPI.assignKeywords(selectedRepId, selectedKeywordIds);
      await loadData();
    } catch (e: any) {
      console.error('Error saving rep keywords', e);
      setError('Failed to save keyword assignments');
    } finally {
      setSaving(false);
    }
  };

  // ✅ NEW: Remove keyword from a specific rep
  const removeKeywordFromRep = async (repId: number, keywordId: number) => {
    if (!window.confirm(`Remove this keyword from ${repKeywords.find(rk => rk.rep_id === repId)?.rep_name || 'this rep'}?`)) {
      return;
    }
    try {
      setSaving(true);
      // Get current keywords for this rep
      const currentRepKeywords = repKeywords
        .filter((rk) => rk.rep_id === repId && rk.keyword_id !== 0)
        .map((rk) => rk.keyword_id);
      
      // Remove the keyword from the list
      const updatedKeywordIds = currentRepKeywords.filter((id) => id !== keywordId);
      
      // Update via assign-keywords endpoint (this safely soft-deletes the assignment)
      await managerAPI.assignKeywords(repId, updatedKeywordIds);
      
      // Refresh the data
      await loadData();
    } catch (err: any) {
      console.error('Error removing keyword', err);
      setError(err?.response?.data?.detail || 'Failed to remove keyword');
    } finally {
      setSaving(false);
    }
  };

  const createKeyword = async () => {
    const trimmed = newKeyword.trim();
    if (!trimmed) return;
    try {
      setSaving(true);
      await managerKeywordsAPI.create({ keyword: trimmed });
      setNewKeyword('');
      await loadData();
    } catch (e: any) {
      console.error('Error creating keyword', e);
      setError('Failed to create keyword');
    } finally {
      setSaving(false);
    }
  };

  // ✅ Admin-only: Global keyword deletion
  const deleteGlobalKeyword = async (keywordId: number) => {
    if (!window.confirm('⚠️ WARNING: This will delete the keyword globally for ALL managers and reps. Are you sure?')) {
      return;
    }
    try {
      setSaving(true);
      await adminAPI.deleteGlobalKeyword(keywordId);
      await loadData();
      alert('Keyword deleted globally successfully');
    } catch (e: any) {
      console.error('Error deleting global keyword', e);
      setError(e?.response?.data?.detail || 'Failed to delete global keyword');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout
      pageTitle="Keyword management"
      breadcrumb="ELVIS / Keywords"
    >
      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {/* Left: Keyword list + CRUD */}
        <Card>
          <h2 className="mb-3 text-sm font-semibold text-slate-900">
            Keywords
          </h2>

          <div className="mb-3 flex gap-2">
            <input
              value={newKeyword}
              onChange={(e) => setNewKeyword(e.target.value)}
              placeholder="Add new keyword"
              className="flex-1 rounded-lg border border-slate-200 px-2 py-1 text-sm"
            />
            
            <Button onClick={createKeyword} disabled={saving}>
              Add
            </Button>

          </div>

          {loading ? (
            <p className="text-xs text-slate-500">Loading keywords...</p>
          ) : keywords.length === 0 ? (
            <p className="text-xs text-slate-500">No keywords created yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100 text-sm">
              {keywords.map((kw) => (
                <li
                  key={kw.keyword_id}
                  className="flex items-center justify-between py-1.5"
                >
                  <span className="text-slate-800">{kw.keyword}</span>
                  {/* Admin-only: Global keyword deletion */}
                  {role === 'admin' && (
                    <button
                      onClick={() => deleteGlobalKeyword(kw.keyword_id)}
                      disabled={saving}
                      className="ml-2 text-xs text-red-600 hover:text-red-800 hover:underline disabled:opacity-50"
                      title="Delete globally (Admin only - affects all managers)"
                    >
                      Delete Globally
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Right: Assignment to reps */}
        <Card>
          <h2 className="mb-3 text-sm font-semibold text-slate-900">
            Assign keywords to reps
          </h2>

          {reps.length === 0 ? (
            <p className="text-xs text-slate-500">
              No representatives under your team yet.
            </p>
          ) : (
            <>
              <div className="mb-3">
                <select
                  className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
                  value={selectedRepId ?? ''}
                  onChange={(e) =>
                    handleSelectRep(
                      e.target.value ? Number(e.target.value) : null,
                    )
                  }
                >
                  <option value="">Select representative</option>
                  {reps.map((rep) => (
                    <option key={rep.rep_id} value={rep.rep_id}>
                      {rep.rep_name || rep.rep_email}
                    </option>
                  ))}
                </select>
              </div>

              {selectedRepId && (
                <>
                  <div className="mb-2 text-xs text-slate-500">
                    Select keywords for this representative:
                  </div>
                  <div className="mb-3 flex flex-wrap gap-2">
                    {keywords.map((kw) => {
                      const checked = selectedKeywordIds.includes(
                        kw.keyword_id,
                      );
                      return (
                        <label
                          key={kw.keyword_id}
                          className="flex items-center gap-1 rounded-full border border-slate-200 px-2 py-1 text-xs"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleKeywordForRep(kw.keyword_id)}
                          />
                          {kw.keyword}
                        </label>
                      );
                    })}
                  </div>
                 
                  <Button onClick={saveRepKeywords} disabled={saving}>
                    Save assignments
                  </Button>

                </>
              )}
            </>
          )}
        </Card>

        {/* Right: current mappings */}
        <Card className="md:col-span-2">
          <h2 className="mb-3 text-sm font-semibold text-slate-900">
            Current keyword mappings
          </h2>

          {repKeywordMap.length === 0 ? (
            <p className="text-xs text-slate-500">
              No representatives have keywords assigned yet.
            </p>
          ) : (
            <div className="space-y-4">
              {repKeywordMap.map((rep) => (
                <div
                  key={rep.rep_id}
                  className="rounded border border-slate-200 px-3 py-2"
                >
                  <div className="mb-2 font-medium text-slate-800">
                    {rep.rep_name || rep.rep_email}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {rep.keywords.length > 0 ? (
                      rep.keywords.map((kw) => (
                        <div
                          key={kw.keyword_id}
                          className="flex items-center gap-1.5 bg-blue-50 border border-blue-200 rounded-full px-3 py-1 text-xs"
                        >
                          <span className="text-slate-700">{kw.keyword}</span>
                          <button
                            onClick={() => removeKeywordFromRep(rep.rep_id, kw.keyword_id)}
                            disabled={saving}
                            className="text-red-600 hover:text-red-800 font-bold text-sm leading-none disabled:opacity-50 disabled:cursor-not-allowed"
                            title={`Remove "${kw.keyword}" from ${rep.rep_name || rep.rep_email}`}
                          >
                            ×
                          </button>
                        </div>
                      ))
                    ) : (
                      <span className="text-xs text-slate-500">No keywords assigned</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </AppLayout>
  );
}
