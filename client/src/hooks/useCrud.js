import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

// Load, add, update and delete items of one collection (e.g. '/notes').
export default function useCrud(path) {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try { setItems(await api(path)); }
    catch (e) { toast(e.message, 'error'); }
    finally { setLoading(false); }
  }, [path, toast]);

  useEffect(() => { load(); }, [load]);

  const add = async (body) => {
    try { const item = await api(path, { method: 'POST', body }); setItems((p) => [item, ...p]); return item; }
    catch (e) { toast(e.message, 'error'); return null; }
  };
  const update = async (id, body) => {
    try { const item = await api(`${path}/${id}`, { method: 'PUT', body }); setItems((p) => p.map((x) => (x._id === id ? item : x))); return item; }
    catch (e) { toast(e.message, 'error'); return null; }
  };
  const remove = async (id) => {
    try { await api(`${path}/${id}`, { method: 'DELETE' }); setItems((p) => p.filter((x) => x._id !== id)); }
    catch (e) { toast(e.message, 'error'); }
  };

  return { items, loading, add, update, remove, reload: load };
}
