import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);
  const [show, setShow]         = useState(false);
  const { register } = useAuth();
  const navigate     = useNavigate();

  useEffect(() => { setTimeout(() => setShow(true), 50); }, []);

  const handle = async () => {
    if (!name || !email || !password) return toast.error('Fill all fields');
    if (password.length < 6) return toast.error('Password min 6 chars');
    setLoading(true);
    try {
      await register(name, email, password);
      toast.success('Account created!');
      navigate('/dashboard');
    } catch(e) {
      toast.error(e.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={{
      minHeight:'100vh', background:'#0a0a0f',
      display:'flex', alignItems:'center', justifyContent:'center',
      padding:'24px', position:'relative', overflow:'hidden'
    }}>
      <div style={{
        position:'absolute', top:'-20%', right:'-10%',
        width:'500px', height:'500px', borderRadius:'50%',
        background:'radial-gradient(circle,rgba(139,92,246,0.12),transparent 70%)',
        pointerEvents:'none'
      }}/>
      <div style={{
        position:'absolute', bottom:'-20%', left:'-10%',
        width:'400px', height:'400px', borderRadius:'50%',
        background:'radial-gradient(circle,rgba(16,185,129,0.08),transparent 70%)',
        pointerEvents:'none'
      }}/>

      <div style={{
        width:'100%', maxWidth:'420px',
        background:'rgba(255,255,255,0.03)',
        border:'1px solid rgba(255,255,255,0.08)',
        borderRadius:'24px', padding:'40px',
        backdropFilter:'blur(20px)',
        boxShadow:'0 30px 80px rgba(0,0,0,0.6)',
        opacity: show?1:0,
        transform: show?'translateY(0)':'translateY(20px)',
        transition:'all 0.5s ease'
      }}>
        <div style={{ textAlign:'center', marginBottom:'32px' }}>
          <div style={{
            fontFamily:'Orbitron,sans-serif', fontSize:'18px', fontWeight:900,
            letterSpacing:'2px',
            background:'linear-gradient(135deg,#6366f1,#06b6d4)',
            WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text',
            marginBottom:'8px'
          }}>🗣 VOICEBRIDGE</div>
          <h2 style={{ fontSize:'22px', fontWeight:700, color:'#f1f5f9', marginBottom:'6px' }}>
            Create account
          </h2>
          <p style={{ fontSize:'14px', color:'#64748b' }}>Start using AI voice features</p>
        </div>

        {[
          { label:'Full Name', type:'text', val:name, set:setName, ph:'Your name' },
          { label:'Email', type:'email', val:email, set:setEmail, ph:'you@example.com' },
          { label:'Password', type:'password', val:password, set:setPassword, ph:'Min 6 characters' },
        ].map(f => (
          <div key={f.label} style={{ marginBottom:'16px' }}>
            <label style={{
              display:'block', fontSize:'13px', fontWeight:500,
              color:'#94a3b8', marginBottom:'8px'
            }}>{f.label}</label>
            <input
              type={f.type} placeholder={f.ph} value={f.val}
              onChange={e => f.set(e.target.value)}
              onKeyDown={e => e.key==='Enter' && handle()}
              style={{
                width:'100%', background:'rgba(255,255,255,0.05)',
                border:'1px solid rgba(255,255,255,0.1)',
                borderRadius:'12px', padding:'13px 16px',
                color:'#f1f5f9', fontSize:'15px', outline:'none',
                transition:'border-color 0.2s', boxSizing:'border-box'
              }}
              onFocus={e => e.target.style.borderColor='rgba(139,92,246,0.6)'}
              onBlur={e => e.target.style.borderColor='rgba(255,255,255,0.1)'}
            />
          </div>
        ))}

        <button onClick={handle} disabled={loading} style={{
          width:'100%', padding:'14px', marginTop:'8px',
          borderRadius:'12px', border:'none',
          background:'linear-gradient(135deg,#6366f1,#8b5cf6)',
          color:'white', fontSize:'15px', fontWeight:600,
          cursor: loading?'not-allowed':'pointer',
          opacity: loading?0.7:1,
          boxShadow:'0 0 25px rgba(99,102,241,0.4)',
          transition:'all 0.2s'
        }}>
          {loading ? 'Creating...' : 'Create Account →'}
        </button>

        <p style={{ textAlign:'center', marginTop:'20px', fontSize:'14px', color:'#475569' }}>
          Have an account?{' '}
          <Link to="/login" style={{ color:'#6366f1', fontWeight:500 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}