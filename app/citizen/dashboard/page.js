'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function CitizenDashboard() {
  const [fullName, setFullName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    // Check user login status
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
      } else {
        setUser(user);
      }
    };
    getUser();
  }, [router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Supabase 'applications' table me form submit karein
    const { error } = await supabase.from('applications').insert([
      {
        citizen_id: user.id,
        full_name: fullName,
        father_name: fatherName,
      },
    ]);

    setLoading(false);

    if (error) {
      alert('Error submitting form: ' + error.message);
    } else {
      alert('Application Submitted Successfully!');
      setFullName('');
      setFatherName('');
    }
  };

  return (
    <div style={{ padding: '30px', maxWidth: '500px', margin: '40px auto', border: '1px solid #ddd', borderRadius: '10px' }}>
      <h2>Citizen Application Form</h2>
      <form onSubmit={handleSubmit} style={{ marginTop: '20px' }}>
        
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px' }}>Full Name</label>
          <input 
            type="text" 
            value={fullName} 
            onChange={(e) => setFullName(e.target.value)} 
            required 
            style={{ width: '100%', padding: '10px', boxSizing: 'border-box' }}
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '5px' }}>Father's Name</label>
          <input 
            type="text" 
            value={fatherName} 
            onChange={(e) => setFatherName(e.target.value)} 
            required 
            style={{ width: '100%', padding: '10px', boxSizing: 'border-box' }}
          />
        </div>

        <button 
          type="submit" 
          disabled={loading}
          style={{ width: '100%', padding: '12px', backgroundColor: '#0070f3', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold' }}
        >
          {loading ? 'Submitting...' : 'Submit Application'}
        </button>
      </form>
    </div>
  );
                    }
