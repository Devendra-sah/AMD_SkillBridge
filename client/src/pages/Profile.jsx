import { useEffect, useState, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import SkillTag from '../components/SkillTag';

const API_BASE = '/api';

// Icons for the profile page
const ProfileIcons = {
  camera: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
      <circle cx="12" cy="13" r="4"/>
    </svg>
  ),
  edit: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
    </svg>
  ),
  check: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  ),
  x: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  ),
  upload: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <polyline points="17 8 12 3 7 8"/>
      <line x1="12" y1="3" x2="12" y2="15"/>
    </svg>
  ),
  certificate: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="6"/>
      <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>
    </svg>
  ),
  trash: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6"/>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
    </svg>
  ),
  file: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/>
      <polyline points="13 2 13 9 20 9"/>
    </svg>
  ),
};

export default function Profile() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState('');
  const [saving, setSaving] = useState(false);
  
  // New state for profile editing
  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState('');
  const [certificates, setCertificates] = useState([]);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingCert, setUploadingCert] = useState(false);
  
  const photoInputRef = useRef(null);
  const certInputRef = useRef(null);

  useEffect(() => {
    // Check URL params from OAuth callback
    const userId = searchParams.get('userId');
    const name = searchParams.get('name');
    const avatar = searchParams.get('avatar');
    const username = searchParams.get('username');

    if (userId && name) {
      const userData = { id: userId, name, avatarUrl: avatar, githubUsername: username };
      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('userId', userId);
      setUser(userData);
      // Clean URL
      navigate('/profile', { replace: true });
      // Fetch full user data
      fetchUser(userId);
    } else {
      // Try loading from localStorage
      const storedUser = localStorage.getItem('user');
      const storedId = localStorage.getItem('userId');
      if (storedUser && storedId) {
        setUser(JSON.parse(storedUser));
        fetchUser(storedId);
      }
    }
  }, [searchParams, navigate]);

  const fetchUser = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/auth/user/${id}`);
      const data = await res.json();
      if (data && !data.error) {
        setUser(data);
        setSkills(data.skills || []);
        setCertificates(data.certificates || []);
        localStorage.setItem('user', JSON.stringify(data));
      }
    } catch (err) {
      console.error('Error fetching user:', err);
    }
  };

  // Handle profile photo change
  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    setUploadingPhoto(true);
    
    // Convert to base64 for demo (in production, upload to cloud storage)
    const reader = new FileReader();
    reader.onload = async () => {
      const newAvatarUrl = reader.result;
      
      try {
        // Update user avatar
        const res = await fetch(`${API_BASE}/auth/user/${user.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ avatarUrl: newAvatarUrl }),
        });
        
        if (res.ok) {
          const updated = { ...user, avatarUrl: newAvatarUrl };
          setUser(updated);
          localStorage.setItem('user', JSON.stringify(updated));
        }
      } catch (err) {
        console.error('Error updating photo:', err);
        // Still update locally for demo
        const updated = { ...user, avatarUrl: newAvatarUrl };
        setUser(updated);
        localStorage.setItem('user', JSON.stringify(updated));
      }
      setUploadingPhoto(false);
    };
    reader.readAsDataURL(file);
  };

  // Handle username update
  const handleNameSave = async () => {
    if (!tempName.trim()) return;
    
    try {
      const res = await fetch(`${API_BASE}/auth/user/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: tempName.trim() }),
      });
      
      const updated = { ...user, name: tempName.trim() };
      setUser(updated);
      localStorage.setItem('user', JSON.stringify(updated));
    } catch (err) {
      console.error('Error updating name:', err);
      // Still update locally for demo
      const updated = { ...user, name: tempName.trim() };
      setUser(updated);
      localStorage.setItem('user', JSON.stringify(updated));
    }
    setEditingName(false);
  };

  // Handle certificate upload
  const handleCertificateUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingCert(true);
    
    const newCerts = [];
    for (const file of files) {
      // Convert to base64 for demo
      const reader = new FileReader();
      const cert = await new Promise((resolve) => {
        reader.onload = () => {
          resolve({
            id: Date.now() + Math.random().toString(36).substr(2, 9),
            name: file.name,
            type: file.type,
            size: file.size,
            data: reader.result,
            uploadedAt: new Date().toISOString(),
          });
        };
        reader.readAsDataURL(file);
      });
      newCerts.push(cert);
    }
    
    const updatedCerts = [...certificates, ...newCerts];
    setCertificates(updatedCerts);
    
    // Save to backend
    try {
      await fetch(`${API_BASE}/auth/user/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ certificates: updatedCerts }),
      });
      const updated = { ...user, certificates: updatedCerts };
      localStorage.setItem('user', JSON.stringify(updated));
    } catch (err) {
      console.error('Error saving certificates:', err);
    }
    
    setUploadingCert(false);
    if (certInputRef.current) certInputRef.current.value = '';
  };

  // Remove certificate
  const removeCertificate = async (certId) => {
    const updatedCerts = certificates.filter(c => c.id !== certId);
    setCertificates(updatedCerts);
    
    try {
      await fetch(`${API_BASE}/auth/user/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ certificates: updatedCerts }),
      });
      const updated = { ...user, certificates: updatedCerts };
      localStorage.setItem('user', JSON.stringify(updated));
    } catch (err) {
      console.error('Error removing certificate:', err);
    }
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const addSkill = () => {
    const skill = newSkill.trim();
    if (skill && !skills.includes(skill)) {
      setSkills([...skills, skill]);
      setNewSkill('');
    }
  };

  const removeSkill = (skill) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  const saveSkills = async () => {
    setSaving(true);
    try {
      await fetch(`${API_BASE}/auth/user/${user.id}/skills`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skills }),
      });
      // Update localStorage
      const updated = { ...user, skills };
      localStorage.setItem('user', JSON.stringify(updated));
      setUser(updated);
    } catch (err) {
      console.error('Error saving skills:', err);
    }
    setSaving(false);
  };

  if (!user) {
    return (
      <div style={{ maxWidth: '600px', margin: '0 auto', padding: '3rem 1.5rem', textAlign: 'center' }}>
        <div className="card animate-fade-in">
          <span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}>👤</span>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '0.5rem' }}>Connect Your GitHub</h2>
          <p style={{ color: 'hsl(var(--muted-foreground))', marginBottom: '1.5rem' }}>
            Sign in with GitHub to create your profile and start analyzing your skills.
          </p>
          <a href="/api/auth/github" className="btn-primary">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
            </svg>
            Connect with GitHub
          </a>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem 1.5rem' }}>
      <h1 className="section-title">Your Profile</h1>
      <p className="section-subtitle">Manage your profile, skills, and certificates</p>

      {/* Profile Card */}
      <div className="card animate-fade-in" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1.5rem', flexWrap: 'wrap' }}>
          {/* Profile Photo with Edit */}
          <div style={{ position: 'relative' }}>
            <img
              src={user.avatarUrl}
              alt={user.name}
              style={{
                width: '100px',
                height: '100px',
                borderRadius: '50%',
                border: '3px solid var(--violet)',
                objectFit: 'cover',
              }}
            />
            <input
              type="file"
              ref={photoInputRef}
              onChange={handlePhotoChange}
              accept="image/*"
              style={{ display: 'none' }}
            />
            <button
              onClick={() => photoInputRef.current?.click()}
              disabled={uploadingPhoto}
              style={{
                position: 'absolute',
                bottom: '0',
                right: '0',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'var(--primary)',
                border: '2px solid var(--card)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                transition: 'all 0.2s ease',
              }}
              title="Change photo"
            >
              {uploadingPhoto ? (
                <span className="spinner" style={{ width: '14px', height: '14px' }}></span>
              ) : (
                ProfileIcons.camera
              )}
            </button>
          </div>

          {/* User Info */}
          <div style={{ flex: 1, minWidth: '200px' }}>
            {/* Editable Name */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              {editingName ? (
                <>
                  <input
                    type="text"
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleNameSave()}
                    className="input"
                    style={{ fontSize: '1.25rem', fontWeight: 600, padding: '0.25rem 0.5rem', maxWidth: '200px' }}
                    autoFocus
                  />
                  <button
                    onClick={handleNameSave}
                    style={{
                      padding: '0.35rem',
                      borderRadius: 'var(--radius)',
                      background: 'var(--green)',
                      border: 'none',
                      cursor: 'pointer',
                      color: 'white',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                    title="Save"
                  >
                    {ProfileIcons.check}
                  </button>
                  <button
                    onClick={() => setEditingName(false)}
                    style={{
                      padding: '0.35rem',
                      borderRadius: 'var(--radius)',
                      background: 'var(--destructive)',
                      border: 'none',
                      cursor: 'pointer',
                      color: 'white',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                    title="Cancel"
                  >
                    {ProfileIcons.x}
                  </button>
                </>
              ) : (
                <>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 600, margin: 0 }}>{user.name}</h2>
                  <button
                    onClick={() => { setTempName(user.name); setEditingName(true); }}
                    style={{
                      padding: '0.35rem',
                      borderRadius: 'var(--radius)',
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      color: 'var(--muted-foreground)',
                      display: 'flex',
                      alignItems: 'center',
                      transition: 'color 0.2s ease',
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.color = 'var(--primary)'}
                    onMouseLeave={(e) => e.currentTarget.style.color = 'var(--muted-foreground)'}
                    title="Edit name"
                  >
                    {ProfileIcons.edit}
                  </button>
                </>
              )}
            </div>
            <p style={{ color: 'hsl(var(--muted-foreground))', margin: '0 0 0.25rem 0' }}>@{user.githubUsername}</p>
            <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.9rem', margin: 0 }}>{user.email}</p>
          </div>
        </div>
      </div>

      {/* Certificates Section */}
      <div className="card animate-fade-in delay-1" style={{ marginBottom: '1.5rem', opacity: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {ProfileIcons.certificate}
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, margin: 0 }}>Certificates</h3>
          </div>
          <input
            type="file"
            ref={certInputRef}
            onChange={handleCertificateUpload}
            accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
            multiple
            style={{ display: 'none' }}
          />
          <button
            className="btn-primary"
            onClick={() => certInputRef.current?.click()}
            disabled={uploadingCert}
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}
          >
            {uploadingCert ? (
              <>
                <span className="spinner" style={{ width: '14px', height: '14px' }}></span>
                Uploading...
              </>
            ) : (
              <>
                {ProfileIcons.upload}
                Upload Certificate
              </>
            )}
          </button>
        </div>
        
        <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.9rem', marginBottom: '1rem' }}>
          Upload your certificates and credentials (PDF, Images, Word documents)
        </p>

        {certificates.length === 0 ? (
          <div style={{
            padding: '2rem',
            border: '2px dashed var(--border)',
            borderRadius: 'var(--radius)',
            textAlign: 'center',
            color: 'var(--muted-foreground)',
          }}>
            <div style={{ marginBottom: '0.5rem' }}>{ProfileIcons.certificate}</div>
            <p style={{ margin: 0, fontSize: '0.9rem' }}>No certificates uploaded yet</p>
            <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.8rem' }}>Click "Upload Certificate" to add your first one</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {certificates.map((cert) => (
              <div
                key={cert.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '0.75rem 1rem',
                  background: 'var(--secondary)',
                  borderRadius: 'var(--radius)',
                  border: '1px solid var(--border)',
                }}
              >
                <div style={{ color: 'var(--primary)' }}>{ProfileIcons.file}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ 
                    margin: 0, 
                    fontWeight: 500, 
                    fontSize: '0.9rem',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}>
                    {cert.name}
                  </p>
                  <p style={{ margin: '0.15rem 0 0 0', fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>
                    {formatFileSize(cert.size)} • Uploaded {new Date(cert.uploadedAt).toLocaleDateString()}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {cert.data && (
                    <a
                      href={cert.data}
                      download={cert.name}
                      style={{
                        padding: '0.4rem',
                        borderRadius: 'var(--radius)',
                        background: 'var(--primary)',
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        textDecoration: 'none',
                      }}
                      title="Download"
                    >
                      {ProfileIcons.upload}
                    </a>
                  )}
                  <button
                    onClick={() => removeCertificate(cert.id)}
                    style={{
                      padding: '0.4rem',
                      borderRadius: 'var(--radius)',
                      background: 'var(--destructive)',
                      border: 'none',
                      cursor: 'pointer',
                      color: 'white',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                    title="Remove"
                  >
                    {ProfileIcons.trash}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Skills Section */}
      <div className="card animate-fade-in delay-2" style={{ opacity: 0 }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Your Skills</h3>
        <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.9rem', marginBottom: '1rem' }}>
          Add skills you're proficient in. These will be used for skill gap analysis.
        </p>

        {/* Add skill input */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
          <input
            type="text"
            className="input"
            placeholder="Add a skill (e.g., React, Python, AWS)..."
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addSkill()}
            style={{ flex: 1 }}
          />
          <button className="btn-primary" onClick={addSkill}>
            Add
          </button>
        </div>

        {/* Skills list */}
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
          {skills.length === 0 ? (
            <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.9rem' }}>No skills added yet.</p>
          ) : (
            skills.map((skill) => (
              <SkillTag key={skill} skill={skill} variant="violet" removable onRemove={removeSkill} />
            ))
          )}
        </div>

        {/* Save button */}
        <button className="btn-primary" onClick={saveSkills} disabled={saving}>
          {saving ? 'Saving...' : 'Save Skills'}
        </button>
      </div>

      {/* Suggested Skills */}
      <div className="card animate-fade-in delay-3" style={{ marginTop: '1.5rem', opacity: 0 }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.75rem' }}>Quick Add Suggestions</h3>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {['JavaScript', 'TypeScript', 'Python', 'React', 'Node.js', 'PostgreSQL', 'MongoDB', 'Docker', 'AWS', 'Git'].map(
            (s) =>
              !skills.includes(s) && (
                <button
                  key={s}
                  className="skill-tag skill-tag-cyan"
                  onClick={() => setSkills([...skills, s])}
                  style={{ cursor: 'pointer', border: 'none' }}
                >
                  + {s}
                </button>
              )
          )}
        </div>
      </div>
    </div>
  );
}
