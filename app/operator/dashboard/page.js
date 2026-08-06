'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function OperatorDashboard() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    const { data, error } = await supabase
      .from('applications')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error) setApplications(data);
    setLoading(false);
  };

  return (
    <div style={{ padding: '30px', maxWidth: '800px', margin: ' auto' }}>
      <h2>Operator Dashboard - All Applications</h2>
      {loading ? (
        <p>Loading applications...</p>
      ) : (
        <table border="1" cellPadding="10" style={{ width: '100%', marginTop: '20px', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#f2f2f2' }}>
              <th>Name</th>
              <th>Father's Name</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app) => (
              <tr key={app.id}>
                <td>{app.full_name}</td>
                <td>{app.father_name}</td>
                <td>{app.status || 'Pending'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
              }
