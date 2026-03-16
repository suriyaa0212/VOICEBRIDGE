import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const FEATURES = [
  {
    icon: '🎙',
    title: 'Speech to Text',
    desc: 'Speak naturally and watch your words transcribe instantly in real-time with high accuracy.',
    color: '#6366f1',
    glow: 'rgba(99,102,241,0.3)',
  },
  {
    icon: '🔊',
    title: 'Text to Speech',
    desc: 'Convert any text to natural-sounding speech with multiple voices and adjustable tone.',
    color: '#06b6d4',
    glow: 'rgba(6,182,212,0.3)',
  },
  {
    icon: '🤖',
    title: 'AI Assistant',
    desc: 'Ask anything — science, history, coding, creative writing. Powered by Gemini 2.0.',
    color: '#8b5cf6',
    glow: 'rgba(139,92,246,0.3)',
  },
  {
    icon: '📚',
    title: 'AI Storytelling',
    desc: 'Generate immersive stories in any genre — fantasy, sci-fi, mystery and more.',
    color: '#ec4899',
    glow: 'rgba(236,72,153,0.3)',
  },
  {
    icon: '🎓',
    title: 'Voice Learning',
    desc: 'Learn any topic at your pace with structured AI lessons read aloud to you.',
    color: '#10b981',
    glow: 'rgba(16,185,129,0.3)',
  },
  {
    icon: '📄',
    title: 'PDF & Web Reader',
    desc: 'Upload PDFs or enter any URL and have the content read aloud instantly.',
    color: '#f59e0b',
    glow: 'rgba(245,158,11,0.3)',
  },
];

const VOICES = [
  { name: 'Aria', lang: 'en-US', tone: 'Warm & Friendly' },
  { name: 'Marcus', lang: 'en-US', tone: 'Deep & Professional' },
  { name: 'Sofia', lang: 'en-GB', tone: 'British Elegant' },
  { name: 'Ravi', lang: 'en-IN', tone: 'Indian Accent' },
];

export default function Home() {
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const featRef = useRef(null);
  const [visible, setVisible] = useState({});
  const [activeVoice, setActiveVoice] = useState(0);

  // Particle canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W = canvas.width = window.innerWidth;
    let H = canvas.height = window.innerHeight;
    const colors = ['#6366f1','#06b6d4','#8b5cf6','#ec4899','#10b981'];
    const pts = Array.from({ length: 80 }, () => ({
      x: Math.random()*W, y: Math.random()*H,
      r: Math.random()*1.5+0.3,
      dx: (Math.random()-0.5)*0.4, dy: (Math.random()-0.5)*0.4,
      c: colors[Math.floor(Math.random()*colors.length)],
      a: Math.random()*0.5+0.1
    }));
    let raf;
    const draw = () => {
      ctx.clearRect(0,0,W,H);
      pts.forEach(p => {
        ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fillStyle = p.c; ctx.globalAlpha = p.a; ctx.fill();
        p.x += p.dx; p.y += p.dy;
        if(p.x<0||p.x>W) p.dx*=-1;
        if(p.y<0||p.y>H) p.dy*=-1;
      });
      for(let i=0;i<pts.length;i++) for(let j=i+1;j<pts.length;j++){
        const dx=pts[i].x-pts[j].x, dy=pts[i].y-pts[j].y;
        const d=Math.sqrt(dx*dx+dy*dy);
        if(d<130){
          ctx.beginPath(); ctx.strokeStyle=pts[i].c;
          ctx.globalAlpha=(1-d/130)*0.15; ctx.lineWidth=0.5;
          ctx.moveTo(pts[i].x,pts[i].y); ctx.lineTo(pts[j].x,pts[j].y); ctx.stroke();
        }
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    const r = () => { W=canvas.width=window.innerWidth; H=canvas.height=window.innerHeight; };
    window.addEventListener('resize', r);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', r); };
  }, []);

  // Scroll animation observer
  useEffect(() => {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          setVisible(v => ({ ...v, [e.target.dataset.id]: true }));
        }
      });
    }, { threshold: 0.15 });
    document.querySelectorAll('[data-id]').forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  return (
    <div style={{ background:'#0a0a0f', color:'#f1f5f9', fontFamily:'Inter,sans-serif', overflowX:'hidden' }}>
      <canvas ref={canvasRef} style={{
        position:'fixed', top:0, left:0, width:'100%', height:'100%',
        pointerEvents:'none', zIndex:0, opacity:0.6
      }}/>

      {/* NAVBAR */}
      <nav style={{
        position:'fixed', top:0, left:0, right:0, zIndex:100,
        background:'rgba(10,10,15,0.85)', backdropFilter:'blur(20px)',
        borderBottom:'1px solid rgba(255,255,255,0.06)',
        height:'64px', padding:'0 40px',
        display:'flex', alignItems:'center', justifyContent:'space-between'
      }}>
        <div style={{
          fontFamily:'Orbitron,sans-serif', fontSize:'16px', fontWeight:900,
          letterSpacing:'2px',
          background:'linear-gradient(135deg,#6366f1,#06b6d4)',
          WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text'
        }}>🗣 VOICEBRIDGE</div>
        <div style={{ display:'flex', gap:'12px' }}>
          <button onClick={() => navigate('/login')} style={{
            padding:'8px 24px', borderRadius:'10px',
            background:'transparent', border:'1px solid rgba(255,255,255,0.15)',
            color:'#94a3b8', fontSize:'14px', fontWeight:500,
            cursor:'pointer', transition:'all 0.2s'
          }}>Sign In</button>
          <button onClick={() => navigate('/register')} style={{
            padding:'8px 24px', borderRadius:'10px',
            background:'linear-gradient(135deg,#6366f1,#8b5cf6)',
            border:'none', color:'white', fontSize:'14px', fontWeight:600,
            cursor:'pointer', boxShadow:'0 0 20px rgba(99,102,241,0.4)',
            transition:'all 0.2s'
          }}>Get Started</button>
        </div>
      </nav>

      {/* HERO */}
      <section style={{
        position:'relative', zIndex:1,
        minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
        padding:'80px 40px 0', textAlign:'center'
      }}>
        <div>
          <div style={{
            display:'inline-flex', alignItems:'center', gap:'8px',
            background:'rgba(99,102,241,0.1)', border:'1px solid rgba(99,102,241,0.3)',
            borderRadius:'20px', padding:'6px 16px', marginBottom:'28px',
            fontSize:'13px', color:'#a5b4fc'
          }}>
            <span style={{
              width:'6px', height:'6px', borderRadius:'50%',
              background:'#6366f1', display:'inline-block',
              boxShadow:'0 0 8px #6366f1'
            }}/>
            Powered by Gemini 2.0 Flash AI
          </div>

          <h1 style={{
            fontFamily:'Orbitron,sans-serif',
            fontSize:'clamp(36px,6vw,72px)', fontWeight:900,
            lineHeight:1.1, marginBottom:'24px',
            background:'linear-gradient(135deg,#f1f5f9 0%,#a5b4fc 50%,#06b6d4 100%)',
            WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text'
          }}>
            Voice AI for<br/>Everyone
          </h1>

          <p style={{
            fontSize:'clamp(15px,2vw,20px)', color:'#94a3b8',
            maxWidth:'560px', margin:'0 auto 40px', lineHeight:1.7
          }}>
            Speech to text, text to speech, AI assistant, storytelling and learning —
            all in one accessible voice platform.
          </p>

          <div style={{ display:'flex', gap:'14px', justifyContent:'center', flexWrap:'wrap' }}>
            <button onClick={() => navigate('/register')} style={{
              padding:'14px 36px', borderRadius:'12px',
              background:'linear-gradient(135deg,#6366f1,#8b5cf6)',
              border:'none', color:'white', fontSize:'16px', fontWeight:600,
              cursor:'pointer', boxShadow:'0 0 30px rgba(99,102,241,0.5)',
              transition:'all 0.3s'
            }}>Start Free →</button>
            <button onClick={() => navigate('/login')} style={{
              padding:'14px 36px', borderRadius:'12px',
              background:'transparent', border:'1px solid rgba(255,255,255,0.15)',
              color:'#f1f5f9', fontSize:'16px', fontWeight:500,
              cursor:'pointer', transition:'all 0.3s'
            }}>Sign In</button>
          </div>

          {/* Stats */}
          <div style={{
            display:'flex', gap:'48px', justifyContent:'center',
            marginTop:'60px', flexWrap:'wrap'
          }}>
            {[
              { val:'6+', label:'AI Features' },
              { val:'10+', label:'Voice Options' },
              { val:'100%', label:'Accessible' },
            ].map((s,i) => (
              <div key={i} style={{ textAlign:'center' }}>
                <div style={{
                  fontFamily:'Orbitron,sans-serif', fontSize:'28px', fontWeight:900,
                  background:'linear-gradient(135deg,#6366f1,#06b6d4)',
                  WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text'
                }}>{s.val}</div>
                <div style={{ fontSize:'13px', color:'#475569', marginTop:'4px' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section style={{ position:'relative', zIndex:1, padding:'120px 40px' }}>
        <div style={{ maxWidth:'1100px', margin:'0 auto' }}>
          <div data-id="feat-title" style={{
            textAlign:'center', marginBottom:'60px',
            opacity: visible['feat-title']?1:0,
            transform: visible['feat-title']?'translateY(0)':'translateY(30px)',
            transition:'all 0.7s ease'
          }}>
            <div style={{
              fontSize:'12px', fontWeight:600, letterSpacing:'3px',
              color:'#6366f1', textTransform:'uppercase', marginBottom:'12px'
            }}>EVERYTHING YOU NEED</div>
            <h2 style={{
              fontFamily:'Orbitron,sans-serif', fontSize:'clamp(24px,4vw,42px)',
              fontWeight:900, color:'#f1f5f9'
            }}>Powerful Voice Features</h2>
          </div>

          <div style={{
            display:'grid',
            gridTemplateColumns:'repeat(auto-fit,minmax(320px,1fr))',
            gap:'20px'
          }}>
            {FEATURES.map((f,i) => (
              <div key={i} data-id={`feat-${i}`} style={{
                background:'rgba(255,255,255,0.03)',
                border:'1px solid rgba(255,255,255,0.07)',
                borderRadius:'20px', padding:'28px',
                opacity: visible[`feat-${i}`]?1:0,
                transform: visible[`feat-${i}`]?'translateY(0)':'translateY(40px)',
                transition:`all 0.6s ease ${i*0.1}s`,
                cursor:'pointer',
                position:'relative', overflow:'hidden'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = f.color+'50';
                e.currentTarget.style.boxShadow = `0 0 30px ${f.glow}`;
                e.currentTarget.style.transform = 'translateY(-4px)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)';
                e.currentTarget.style.boxShadow = 'none';
                e.currentTarget.style.transform = 'translateY(0)';
              }}>
                <div style={{
                  width:'48px', height:'48px', borderRadius:'14px',
                  background:`${f.color}15`,
                  border:`1px solid ${f.color}30`,
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:'22px', marginBottom:'18px'
                }}>{f.icon}</div>
                <h3 style={{
                  fontSize:'17px', fontWeight:600, color:'#f1f5f9', marginBottom:'10px'
                }}>{f.title}</h3>
                <p style={{ fontSize:'14px', color:'#64748b', lineHeight:1.7 }}>{f.desc}</p>
                <div style={{
                  position:'absolute', bottom:'20px', right:'20px',
                  fontSize:'12px', color: f.color, fontWeight:500
                }}>→</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VOICE DEMO */}
      <section style={{ position:'relative', zIndex:1, padding:'80px 40px' }}>
        <div style={{ maxWidth:'800px', margin:'0 auto' }}>
          <div data-id="voice-demo" style={{
            background:'rgba(255,255,255,0.02)',
            border:'1px solid rgba(255,255,255,0.08)',
            borderRadius:'24px', padding:'48px',
            opacity: visible['voice-demo']?1:0,
            transform: visible['voice-demo']?'scale(1)':'scale(0.95)',
            transition:'all 0.7s ease', textAlign:'center'
          }}>
            <div style={{
              fontSize:'12px', fontWeight:600, letterSpacing:'3px',
              color:'#06b6d4', textTransform:'uppercase', marginBottom:'12px'
            }}>MULTIPLE VOICES</div>
            <h2 style={{
              fontFamily:'Orbitron,sans-serif', fontSize:'clamp(20px,3vw,32px)',
              fontWeight:900, color:'#f1f5f9', marginBottom:'12px'
            }}>Choose Your Voice</h2>
            <p style={{ color:'#64748b', marginBottom:'36px', fontSize:'15px' }}>
              Pick from different voices and tones for the perfect reading experience
            </p>
            <div style={{
              display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:'12px', marginBottom:'32px'
            }}>
              {VOICES.map((v,i) => (
                <div key={i} onClick={() => setActiveVoice(i)} style={{
                  padding:'16px', borderRadius:'14px', cursor:'pointer',
                  background: activeVoice===i ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.03)',
                  border: activeVoice===i ? '1px solid rgba(99,102,241,0.5)' : '1px solid rgba(255,255,255,0.07)',
                  transition:'all 0.2s', textAlign:'left'
                }}>
                  <div style={{ fontSize:'14px', fontWeight:600, color:'#f1f5f9', marginBottom:'4px' }}>
                    {v.name}
                  </div>
                  <div style={{ fontSize:'12px', color:'#64748b' }}>{v.tone}</div>
                  <div style={{ fontSize:'11px', color:'#475569', marginTop:'2px' }}>{v.lang}</div>
                </div>
              ))}
            </div>
            <button onClick={() => navigate('/register')} style={{
              padding:'12px 32px', borderRadius:'12px',
              background:'linear-gradient(135deg,#6366f1,#06b6d4)',
              border:'none', color:'white', fontSize:'15px', fontWeight:600,
              cursor:'pointer', boxShadow:'0 0 25px rgba(99,102,241,0.4)'
            }}>Try All Voices Free</button>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section style={{ position:'relative', zIndex:1, padding:'80px 40px 120px' }}>
        <div style={{ maxWidth:'900px', margin:'0 auto' }}>
          <div data-id="how-title" style={{
            textAlign:'center', marginBottom:'60px',
            opacity: visible['how-title']?1:0,
            transform: visible['how-title']?'translateY(0)':'translateY(30px)',
            transition:'all 0.7s ease'
          }}>
            <h2 style={{
              fontFamily:'Orbitron,sans-serif', fontSize:'clamp(22px,4vw,38px)',
              fontWeight:900, color:'#f1f5f9'
            }}>How It Works</h2>
          </div>
          <div style={{ display:'flex', gap:'0', flexWrap:'wrap' }}>
            {[
              { step:'01', title:'Sign Up', desc:'Create your free account in seconds', color:'#6366f1' },
              { step:'02', title:'Choose Feature', desc:'Pick from 8 powerful AI tools', color:'#8b5cf6' },
              { step:'03', title:'Use Voice AI', desc:'Speak, listen and learn with AI', color:'#06b6d4' },
            ].map((s,i) => (
              <div key={i} data-id={`step-${i}`} style={{
                flex:1, minWidth:'200px', padding:'32px 24px', textAlign:'center',
                opacity: visible[`step-${i}`]?1:0,
                transform: visible[`step-${i}`]?'translateY(0)':'translateY(30px)',
                transition:`all 0.6s ease ${i*0.15}s`
              }}>
                <div style={{
                  fontFamily:'Orbitron,sans-serif', fontSize:'36px', fontWeight:900,
                  color: s.color, opacity:0.3, marginBottom:'16px'
                }}>{s.step}</div>
                <h3 style={{ fontSize:'18px', fontWeight:600, marginBottom:'8px' }}>{s.title}</h3>
                <p style={{ color:'#64748b', fontSize:'14px' }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{
        position:'relative', zIndex:1, padding:'80px 40px',
        background:'linear-gradient(135deg,rgba(99,102,241,0.08),rgba(6,182,212,0.05))',
        borderTop:'1px solid rgba(255,255,255,0.05)',
        borderBottom:'1px solid rgba(255,255,255,0.05)',
        textAlign:'center'
      }}>
        <div data-id="cta" style={{
          opacity: visible['cta']?1:0,
          transform: visible['cta']?'translateY(0)':'translateY(30px)',
          transition:'all 0.7s ease'
        }}>
          <h2 style={{
            fontFamily:'Orbitron,sans-serif', fontSize:'clamp(22px,4vw,42px)',
            fontWeight:900, color:'#f1f5f9', marginBottom:'16px'
          }}>Ready to Get Started?</h2>
          <p style={{ color:'#64748b', marginBottom:'32px', fontSize:'16px' }}>
            Join thousands using VoiceBridge for accessible AI
          </p>
          <button onClick={() => navigate('/register')} style={{
            padding:'16px 48px', borderRadius:'14px',
            background:'linear-gradient(135deg,#6366f1,#8b5cf6)',
            border:'none', color:'white', fontSize:'17px', fontWeight:700,
            cursor:'pointer', boxShadow:'0 0 40px rgba(99,102,241,0.5)',
            transition:'all 0.3s'
          }}>Create Free Account →</button>
        </div>
      </section>

      <footer style={{
        position:'relative', zIndex:1, textAlign:'center',
        padding:'32px', fontSize:'13px', color:'#334155'
      }}>
        © 2025 VoiceBridge · Voice-first · Accessible · AI-powered
      </footer>
    </div>
  );
}