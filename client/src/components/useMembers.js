import { useEffect, useState, useCallback } from 'react';
import { api } from '../api.js';

// readOnly = caregiver endpoint
export default function useMembers(readOnly = false) {
  const [members, setMembers] = useState([]);
  const [selected, setSelected] = useState('');
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    const list = await api(readOnly ? '/caregiver/patients' : '/members').catch(() => []);
    setMembers(list);
    setSelected((cur) => (list.some((m) => m._id === cur) ? cur : list[0]?._id || ''));
    setLoading(false);
  }, [readOnly]);

  useEffect(() => { reload(); }, [reload]);
  return { members, selected, setSelected, loading, reload };
}
