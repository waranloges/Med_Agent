import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { loginRequest, signupRequest } from '../api/client';

export default function AuthScreen({ onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  // New Demographics
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Male');

  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError("Username and password are required.");
      return;
    }

    if (!isLogin && (!firstName.trim() || !lastName.trim() || !age)) {
       setError("Please fill out all demographic fields.");
       return;
    }

    setIsLoading(true);

    try {
      if (isLogin) {
        const data = await loginRequest(username, password);
        onAuthSuccess(data.user);
      } else {
        const data = await signupRequest(username, password, {
           first_name: firstName,
           last_name: lastName,
           age: parseInt(age, 10),
           gender: gender
        });
        onAuthSuccess(data.user);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      width: '100vw',
      backgroundColor: '#f0fdf4', // Light green tailwind background
      fontFamily: 'Inter, sans-serif'
    }}>
      <motion.div
        layout
        style={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          maxWidth: 420,
          background: '#ffffff',
          padding: '40px 32px',
          borderRadius: 24,
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 20px 40px -10px rgba(22, 163, 74, 0.15), 0 0 0 1px rgba(22, 163, 74, 0.05)'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 44, marginBottom: 12 }}>🌿</div>
          <h2 style={{ margin: 0, color: '#064e3b', fontSize: 24, fontWeight: 700 }}>Med-Agent-X</h2>
          <p style={{ margin: 0, color: '#475569', fontSize: 14, marginTop: 6 }}>
            {isLogin ? 'Sign in to access your dashboard' : 'Create your secure profile'}
          </p>
        </div>

        {error && (
          <div style={{
            background: '#fef2f2',
            color: '#ef4444',
            padding: '12px',
            borderRadius: 8,
            fontSize: 13,
            marginBottom: 20,
            textAlign: 'center',
            border: '1px solid #fca5a5'
          }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Base Logic Inputs */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: 12, color: '#334155', fontWeight: 600 }}>USERNAME</label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              disabled={isLoading}
              style={{
                background: '#f8fafc',
                border: '1px solid #cbd5e1',
                padding: '12px 14px',
                borderRadius: 8,
                color: '#0f172a',
                outline: 'none',
                transition: 'border-color 0.2s',
              }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: 12, color: '#334155', fontWeight: 600 }}>PASSWORD</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              disabled={isLoading}
              style={{
                background: '#f8fafc',
                border: '1px solid #cbd5e1',
                padding: '12px 14px',
                borderRadius: 8,
                color: '#0f172a',
                outline: 'none',
                transition: 'border-color 0.2s',
              }}
            />
          </div>

          {/* Extended Logic Inputs for Signup */}
          <AnimatePresence>
            {!isLogin && (
              <motion.div 
                initial={{ opacity: 0, height: 0, overflow: 'hidden' }}
                animate={{ opacity: 1, height: 'auto', overflow: 'visible' }}
                exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
                style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 4 }}
              >
                <div style={{ display: 'flex', gap: 12 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
                    <label style={{ fontSize: 12, color: '#334155', fontWeight: 600 }}>FIRST NAME</label>
                    <input
                      type="text"
                      value={firstName}
                      onChange={e => setFirstName(e.target.value)}
                      disabled={isLoading}
                      style={{ background: '#f8fafc', border: '1px solid #cbd5e1', padding: '12px 14px', borderRadius: 8, color: '#0f172a', outline: 'none' }}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
                    <label style={{ fontSize: 12, color: '#334155', fontWeight: 600 }}>LAST NAME</label>
                    <input
                      type="text"
                      value={lastName}
                      onChange={e => setLastName(e.target.value)}
                      disabled={isLoading}
                      style={{ background: '#f8fafc', border: '1px solid #cbd5e1', padding: '12px 14px', borderRadius: 8, color: '#0f172a', outline: 'none' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 12 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
                    <label style={{ fontSize: 12, color: '#334155', fontWeight: 600 }}>AGE</label>
                    <input
                      type="number"
                      value={age}
                      onChange={e => setAge(e.target.value)}
                      disabled={isLoading}
                      min="1"
                      style={{ background: '#f8fafc', border: '1px solid #cbd5e1', padding: '12px 14px', borderRadius: 8, color: '#0f172a', outline: 'none' }}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
                    <label style={{ fontSize: 12, color: '#334155', fontWeight: 600 }}>GENDER</label>
                    <select
                      value={gender}
                      onChange={e => setGender(e.target.value)}
                      disabled={isLoading}
                      style={{ background: '#f8fafc', border: '1px solid #cbd5e1', padding: '12px 14px', borderRadius: 8, color: '#0f172a', outline: 'none' }}
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="submit"
            disabled={isLoading}
            style={{
              marginTop: 12,
              backgroundColor: isLoading ? '#94a3b8' : '#16a34a',
              color: '#ffffff',
              border: 'none',
              padding: '14px',
              borderRadius: 8,
              fontSize: 15,
              fontWeight: 600,
              cursor: isLoading ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
              boxShadow: isLoading ? 'none' : '0 4px 12px rgba(22, 163, 74, 0.3)'
            }}
          >
            {isLoading ? 'Processing...' : (isLogin ? 'Login to Dashboard' : 'Create Account')}
          </button>
        </form>

        <div style={{ marginTop: 28, textAlign: 'center', fontSize: 14, color: '#64748b' }}>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <span
            onClick={() => setIsLogin(!isLogin)}
            style={{ color: '#16a34a', cursor: 'pointer', fontWeight: 600 }}
          >
            {isLogin ? 'Sign up' : 'Sign in'}
          </span>
        </div>
      </motion.div>
    </div>
  );
}
