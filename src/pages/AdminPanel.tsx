import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Inbox,
  Layers,
  LogOut,
  Plus,
  Quote,
  RefreshCw,
  Settings,
  Trash2,
  Lock,
  Upload,
  Images,
  Pencil,
} from 'lucide-react';
import { CaseStudy, Testimonial } from '../data/portfolio';
import '../styles/admin.css';

interface InquiryRow {
  id: string;
  name: string;
  email: string;
  service: string;
  volume: string;
  linkedin: string;
  status: 'new' | 'replied' | 'booked' | 'archived';
  created_at: string;
}

type AdminTab = 'inquiries' | 'projects' | 'testimonials' | 'settings';

export const AdminPanel: React.FC = () => {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('inquiries');
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [inquiries, setInquiries] = useState<InquiryRow[]>([]);
  const [projects, setProjects] = useState<CaseStudy[]>([]);
  const [totalProjects, setTotalProjects] = useState(0);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>({});

  // Single / Multi-slide project form state (supports both Create and Edit)
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [newProject, setNewProject] = useState({
    category: 'CAROUSEL DESIGN',
    title: '',
    summary: '',
    metric: '',
    tools: 'Figma, Photoshop',
    deliverables: 'Cover Hook, Slide Grid, CTA Closer',
    challenge: '',
    approach: '',
    accentStyle: 'carousel',
    featured: false,
  });
  const [uploadedSlides, setUploadedSlides] = useState<string[]>([]);
  const [uploadingSlides, setUploadingSlides] = useState(false);

  // Bulk upload state with per-image editable metadata queue
  const [bulkCategory, setBulkCategory] = useState('SINGLE POST');
  const [bulkStatus, setBulkStatus] = useState('');
  const [bulkUploading, setBulkUploading] = useState(false);
  const [bulkQueue, setBulkQueue] = useState<
    Array<{
      tempId: string;
      coverUrl: string;
      category: string;
      title: string;
      summary: string;
      metric: string;
    }>
  >([]);

  // New testimonial form state
  const [newTestimonial, setNewTestimonial] = useState({
    fakeQuote: '',
    realQuote: '',
    author: '',
    role: '',
  });

  const flashToast = (msg: string) => {
    setToast(msg);
    setErrorMsg('');
    window.setTimeout(() => setToast(''), 3000);
  };

  const loadAllData = useCallback(async () => {
    setLoadingData(true);
    setErrorMsg('');
    try {
      const [portfolioRes, projectsRes, inquiriesRes] = await Promise.all([
        fetch('/api/portfolio'),
        fetch('/api/projects?limit=60&page=1'),
        fetch('/api/admin/inquiries'),
      ]);
      if (inquiriesRes.status === 401) {
        setAuthenticated(false);
        return;
      }
      const portfolioJson = await portfolioRes.json();
      const projectsJson = await projectsRes.json();
      const inquiriesJson = await inquiriesRes.json();
      setProjects(projectsJson.projects || portfolioJson.projects || []);
      setTotalProjects(projectsJson.total ?? (portfolioJson.projects || []).length);
      setTestimonials(portfolioJson.testimonials || []);
      setSettings(portfolioJson.settings || {});
      setInquiries(inquiriesJson.inquiries || []);
    } catch {
      setErrorMsg('Failed to fetch data from Cloudflare Worker API.');
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    fetch('/api/admin/session')
      .then((r) => r.json())
      .then((data) => {
        setAuthenticated(Boolean(data.authenticated));
      })
      .catch(() => setAuthenticated(false))
      .finally(() => setCheckingAuth(false));
  }, []);

  useEffect(() => {
    if (authenticated) {
      loadAllData();
    }
  }, [authenticated, loadAllData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Login failed');
        return;
      }
      setPassword('');
      setAuthenticated(true);
    } catch {
      setAuthError('Could not reach /api/admin/login.');
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    setAuthenticated(false);
  };

  const updateInquiryStatus = async (id: string, status: InquiryRow['status']) => {
    const res = await fetch(`/api/admin/inquiries/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
      flashToast(`Inquiry marked as ${status}.`);
    }
  };

  const deleteInquiry = async (id: string) => {
    const res = await fetch(`/api/admin/inquiries/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setInquiries((prev) => prev.filter((i) => i.id !== id));
      flashToast('Inquiry removed.');
    }
  };

  const uploadFileToR2 = async (file: File): Promise<string> => {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Upload failed');
    return data.url as string;
  };

  const handleSlideFilesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingSlides(true);
    setErrorMsg('');
    try {
      const urls: string[] = [];
      for (const file of files) {
        const url = await uploadFileToR2(file);
        urls.push(url);
      }
      setUploadedSlides((prev) => [...prev, ...urls]);
      flashToast(`Uploaded ${urls.length} image(s) to Cloudflare R2!`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingSlides(false);
      e.target.value = '';
    }
  };

  const handleBulkFilesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setBulkUploading(true);
    setErrorMsg('');
    try {
      const staged: Array<{
        tempId: string;
        coverUrl: string;
        category: string;
        title: string;
        summary: string;
        metric: string;
      }> = [];

      for (let i = 0; i < files.length; i++) {
        setBulkStatus(`Uploading ${i + 1} / ${files.length}…`);
        const file = files[i];
        const coverUrl = await uploadFileToR2(file);
        const cleanTitle = file.name
          .replace(/\.[^.]+$/, '')
          .replace(/[-_]+/g, ' ')
          .trim();
        staged.push({
          tempId: `${Date.now()}-${i}`,
          coverUrl,
          category: bulkCategory,
          title: cleanTitle || `${bulkCategory} #${i + 1}`,
          summary: 'Designed in Figma & Photoshop for high-retention LinkedIn feeds.',
          metric: 'Shipped for LinkedIn',
        });
      }

      setBulkQueue((prev) => [...prev, ...staged]);
      setBulkStatus('');
      flashToast(`Uploaded ${staged.length} image(s) — edit titles/descriptions below, then click Publish All.`);
    } catch (err) {
      setBulkStatus('');
      setErrorMsg(err instanceof Error ? err.message : 'Bulk upload failed.');
    } finally {
      setBulkUploading(false);
      e.target.value = '';
    }
  };

  const publishBulkQueue = async () => {
    if (bulkQueue.length === 0) return;
    setBulkUploading(true);
    setBulkStatus(`Publishing ${bulkQueue.length} designs…`);
    try {
      const items = bulkQueue.map((item) => ({
        category: item.category,
        title: item.title,
        summary: item.summary,
        metric: item.metric,
        coverUrl: item.coverUrl,
        accentStyle:
          item.category === 'BANNER DESIGN'
            ? 'banner'
            : item.category === 'CAROUSEL DESIGN'
              ? 'carousel'
              : 'single',
      }));
      const res = await fetch('/api/admin/projects/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Bulk publish failed.');
      }
      setBulkQueue([]);
      setBulkStatus('');
      flashToast(`Published ${items.length} designs straight to /work Vault!`);
      loadAllData();
    } catch (err) {
      setBulkStatus('');
      setErrorMsg(err instanceof Error ? err.message : 'Bulk publish failed.');
    } finally {
      setBulkUploading(false);
    }
  };

  const startEditProject = (p: CaseStudy) => {
    setEditingProjectId(p.id);
    setNewProject({
      category: p.category,
      title: p.title,
      summary: p.summary,
      metric: p.metric,
      tools: (p.tools || ['Figma', 'Photoshop']).join(', '),
      deliverables: (p.deliverables || []).join(', '),
      challenge: p.challenge || '',
      approach: p.approach || '',
      accentStyle: p.accentStyle || 'single',
      featured: Boolean(p.featured),
    });
    setUploadedSlides(p.slides && p.slides.length > 0 ? p.slides : p.coverUrl ? [p.coverUrl] : []);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetProjectForm = () => {
    setEditingProjectId(null);
    setNewProject({
      category: 'CAROUSEL DESIGN',
      title: '',
      summary: '',
      metric: '',
      tools: 'Figma, Photoshop',
      deliverables: 'Cover Hook, Slide Grid, CTA Closer',
      challenge: '',
      approach: '',
      accentStyle: 'carousel',
      featured: false,
    });
    setUploadedSlides([]);
  };

  const saveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...newProject,
      coverUrl: uploadedSlides[0] || '',
      slides: uploadedSlides,
      tools: newProject.tools.split(',').map((s) => s.trim()).filter(Boolean),
      deliverables: newProject.deliverables.split(',').map((s) => s.trim()).filter(Boolean),
    };

    const url = editingProjectId
      ? `/api/admin/projects/${editingProjectId}`
      : '/api/admin/projects';
    const method = editingProjectId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      resetProjectForm();
      flashToast(
        editingProjectId
          ? 'Project updated in D1 & live site!'
          : 'Project published to D1 & /work Vault!'
      );
      loadAllData();
    } else {
      const err = await res.json();
      setErrorMsg(err.error || 'Failed to save project.');
    }
  };

  const deleteProject = async (id: string) => {
    const res = await fetch(`/api/admin/projects/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setProjects((prev) => prev.filter((p) => p.id !== id));
      flashToast('Project deleted.');
    }
  };

  const createTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/testimonials', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newTestimonial),
    });
    if (res.ok) {
      setNewTestimonial({ fakeQuote: '', realQuote: '', author: '', role: '' });
      flashToast('Testimonial added to D1!');
      loadAllData();
    } else {
      const err = await res.json();
      setErrorMsg(err.error || 'Failed to add testimonial.');
    }
  };

  const deleteTestimonial = async (id: string) => {
    const res = await fetch(`/api/admin/testimonials/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setTestimonials((prev) => prev.filter((t) => t.id !== id));
      flashToast('Testimonial removed.');
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      flashToast('Site settings saved to Cloudflare D1!');
    } else {
      setErrorMsg('Failed to update settings.');
    }
  };

  if (checkingAuth) {
    return (
      <div className="admin-login-wrap">
        <p className="body-copy">Checking Cloudflare Worker session…</p>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="admin-login-wrap">
        <form className="admin-login-card" onSubmit={handleLogin}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--crimson)' }}>
            <Lock size={20} />
            <span className="eyebrow">CLOUDFLARE D1 ADMIN GATE</span>
          </div>
          <h1 className="brush-heading" style={{ fontSize: 30 }}>
            GAZI STUDIO ADMIN
          </h1>
          <p className="body-copy" style={{ fontSize: 14 }}>
            Sign in to manage client inquiries, portfolio case studies, testimonials, and live site
            stats.
          </p>

          {authError && <div className="admin-error">{authError}</div>}

          <input
            type="password"
            required
            placeholder="Admin password"
            className="form-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
          />

          <button type="submit" className="btn-send-it">
            UNLOCK STUDIO
          </button>

          <a
            href="/"
            style={{
              fontSize: 13,
              color: 'var(--crimson)',
              textAlign: 'center',
              textDecoration: 'underline',
            }}
          >
            ← Back to Gazi Al Sahab Portfolio
          </a>
        </form>
      </div>
    );
  }

  const newLeadsCount = inquiries.filter((i) => i.status === 'new').length;

  return (
    <div className="admin-shell">
      <div className="admin-container">
        <header className="admin-header">
          <div>
            <span className="eyebrow">CLOUDFLARE WORKERS + D1 BACKEND</span>
            <h1 className="brush-heading" style={{ fontSize: 34, marginTop: 2 }}>
              GAZI AL SAHAB · STUDIO ADMIN
            </h1>
          </div>

          <div className="admin-header-actions">
            <button type="button" className="admin-icon-btn" onClick={loadAllData}>
              <RefreshCw size={14} className={loadingData ? 'spin' : ''} /> Refresh
            </button>
            <a href="/work" className="admin-icon-btn">
              <Images size={14} /> Open /work Vault
            </a>
            <a href="/" className="admin-icon-btn">
              <ArrowLeft size={14} /> View Live Site
            </a>
            <button type="button" className="admin-icon-btn" onClick={handleLogout}>
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </header>

        {toast && <div className="admin-toast">{toast}</div>}
        {errorMsg && <div className="admin-error">{errorMsg}</div>}

        {/* KPI Overview */}
        <section className="admin-kpis" aria-label="Studio summary">
          <div className="admin-kpi-card">
            <span className="eyebrow">NEW INQUIRIES</span>
            <span className="admin-kpi-value">{newLeadsCount}</span>
          </div>
          <div className="admin-kpi-card">
            <span className="eyebrow">TOTAL LEADS</span>
            <span className="admin-kpi-value">{inquiries.length}</span>
          </div>
          <div className="admin-kpi-card">
            <span className="eyebrow">VAULT DESIGNS</span>
            <span className="admin-kpi-value">{totalProjects || projects.length}</span>
          </div>
          <div className="admin-kpi-card">
            <span className="eyebrow">TESTIMONIALS</span>
            <span className="admin-kpi-value">{testimonials.length}</span>
          </div>
        </section>

        {/* Navigation Tabs */}
        <nav className="admin-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'inquiries'}
            className={`admin-tab-btn ${activeTab === 'inquiries' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('inquiries')}
          >
            <Inbox size={15} /> Inquiries ({inquiries.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'projects'}
            className={`admin-tab-btn ${activeTab === 'projects' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('projects')}
          >
            <Layers size={15} /> Projects ({projects.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'testimonials'}
            className={`admin-tab-btn ${activeTab === 'testimonials' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('testimonials')}
          >
            <Quote size={15} /> Testimonials ({testimonials.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'settings'}
            className={`admin-tab-btn ${activeTab === 'settings' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <Settings size={15} /> Profile &amp; Settings
          </button>
        </nav>

        {/* TAB 1: INQUIRIES */}
        {activeTab === 'inquiries' && (
          <section className="admin-panel-card">
            <h2 style={{ fontSize: 19, fontWeight: 600 }}>Client Brief Inbox</h2>
            {inquiries.length === 0 ? (
              <p className="body-copy" style={{ fontSize: 14 }}>
                No client inquiries yet. Submit the contact form on the live portfolio to test it!
              </p>
            ) : (
              <div className="admin-item-list">
                {inquiries.map((inq) => (
                  <div key={inq.id} className="admin-item-row">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <strong>{inq.name}</strong>
                        <span className={`admin-badge ${inq.status}`}>{inq.status}</span>
                      </div>
                      <span style={{ fontSize: 13.5, color: 'var(--ink-muted)' }}>
                        {inq.email} · <strong>{inq.service}</strong> · {inq.volume}
                      </span>
                      {inq.linkedin && (
                        <a
                          href={inq.linkedin}
                          target="_blank"
                          rel="noreferrer"
                          style={{ fontSize: 12.5, color: 'var(--crimson)', textDecoration: 'underline' }}
                        >
                          {inq.linkedin}
                        </a>
                      )}
                      <span style={{ fontSize: 11.5, color: 'var(--ink-subtle)' }}>
                        Received: {inq.created_at}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <select
                        className="form-select"
                        style={{ width: 'auto', padding: '6px 10px', fontSize: 12.5 }}
                        value={inq.status}
                        onChange={(e) =>
                          updateInquiryStatus(inq.id, e.target.value as InquiryRow['status'])
                        }
                      >
                        <option value="new">New</option>
                        <option value="replied">Replied</option>
                        <option value="booked">Booked</option>
                        <option value="archived">Archived</option>
                      </select>
                      <button
                        type="button"
                        className="admin-icon-btn"
                        onClick={() => deleteInquiry(inq.id)}
                        aria-label="Delete inquiry"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: PROJECTS */}
        {activeTab === 'projects' && (
          <>
            {/* BULK QUICK UPLOADER FOR 100-200+ DESIGNS */}
            <section className="admin-panel-card" style={{ borderColor: 'rgba(139, 42, 34, 0.3)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <span className="eyebrow">FAST BULK IMPORT · CLOUDFLARE R2</span>
                  <h2 style={{ fontSize: 19, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
                    <Upload size={18} /> Bulk Upload Single Posts / Infographics / Banners
                  </h2>
                  <p className="body-copy" style={{ fontSize: 13.5, marginTop: 4 }}>
                    Select 10–50 design images at once — each file is uploaded to R2 and auto-published as its own card in <code>/work</code>.
                  </p>
                </div>
              </div>

              <div className="admin-form-grid" style={{ alignItems: 'center' }}>
                <select
                  className="form-select"
                  value={bulkCategory}
                  onChange={(e) => setBulkCategory(e.target.value)}
                >
                  <option value="SINGLE POST">Default Category: SINGLE POST</option>
                  <option value="INFOGRAPHIC">Default Category: INFOGRAPHIC</option>
                  <option value="BANNER DESIGN">Default Category: BANNER DESIGN</option>
                  <option value="BRAND SYSTEM">Default Category: BRAND SYSTEM</option>
                </select>

                <label className="btn-send-it" style={{ textAlign: 'center', display: 'block' }}>
                  {bulkUploading ? bulkStatus || 'UPLOADING…' : 'SELECT MULTIPLE IMAGES TO UPLOAD & EDIT'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={bulkUploading}
                    onChange={handleBulkFilesUpload}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>

              {bulkQueue.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                    <strong>Edit Each Uploaded Design ({bulkQueue.length} ready)</strong>
                    <button
                      type="button"
                      className="btn-send-it"
                      style={{ maxWidth: 260 }}
                      disabled={bulkUploading}
                      onClick={publishBulkQueue}
                    >
                      PUBLISH ALL ({bulkQueue.length}) TO VAULT
                    </button>
                  </div>
                  {bulkQueue.map((item, idx) => (
                    <div key={item.tempId} className="admin-item-row" style={{ alignItems: 'center' }}>
                      <img
                        src={item.coverUrl}
                        alt={item.title}
                        style={{ width: 72, height: 72, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
                      />
                      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        <input
                          className="form-input"
                          placeholder="Title"
                          value={item.title}
                          onChange={(e) =>
                            setBulkQueue((prev) =>
                              prev.map((q, i) => (i === idx ? { ...q, title: e.target.value } : q))
                            )
                          }
                        />
                        <select
                          className="form-select"
                          value={item.category}
                          onChange={(e) =>
                            setBulkQueue((prev) =>
                              prev.map((q, i) => (i === idx ? { ...q, category: e.target.value } : q))
                            )
                          }
                        >
                          <option value="SINGLE POST">SINGLE POST</option>
                          <option value="CAROUSEL DESIGN">CAROUSEL DESIGN</option>
                          <option value="INFOGRAPHIC">INFOGRAPHIC</option>
                          <option value="BANNER DESIGN">BANNER DESIGN</option>
                          <option value="BRAND SYSTEM">BRAND SYSTEM</option>
                        </select>
                        <input
                          className="form-input"
                          placeholder="Description / Summary"
                          value={item.summary}
                          onChange={(e) =>
                            setBulkQueue((prev) =>
                              prev.map((q, i) => (i === idx ? { ...q, summary: e.target.value } : q))
                            )
                          }
                        />
                        <input
                          className="form-input"
                          placeholder="Metric (e.g. 2.8× saves)"
                          value={item.metric}
                          onChange={(e) =>
                            setBulkQueue((prev) =>
                              prev.map((q, i) => (i === idx ? { ...q, metric: e.target.value } : q))
                            )
                          }
                        />
                      </div>
                      <button
                        type="button"
                        className="admin-icon-btn"
                        onClick={() => setBulkQueue((prev) => prev.filter((_, i) => i !== idx))}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* SINGLE / MULTI-SLIDE CAROUSEL CREATOR & EDITOR */}
            <form className="admin-panel-card" onSubmit={saveProject}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <h2 style={{ fontSize: 19, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                  {editingProjectId ? <Pencil size={18} /> : <Plus size={18} />}
                  {editingProjectId ? 'Edit Project / Uploaded Design' : 'Add Carousel Deck or Featured Case Study'}
                </h2>
                {editingProjectId && (
                  <button type="button" className="admin-icon-btn" onClick={resetProjectForm}>
                    Cancel Edit
                  </button>
                )}
              </div>
              <div className="admin-form-grid">
                <input
                  className="form-input"
                  required
                  placeholder="Project title (e.g. Viral Founder Carousel Pack)"
                  value={newProject.title}
                  onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                />
                <select
                  className="form-select"
                  value={newProject.category}
                  onChange={(e) => setNewProject({ ...newProject, category: e.target.value })}
                >
                  <option value="CAROUSEL DESIGN">CAROUSEL DESIGN</option>
                  <option value="SINGLE POST">SINGLE POST</option>
                  <option value="INFOGRAPHIC">INFOGRAPHIC</option>
                  <option value="BANNER DESIGN">BANNER DESIGN</option>
                  <option value="BRAND SYSTEM">BRAND SYSTEM</option>
                </select>
                <input
                  className="form-input"
                  required
                  placeholder="Metric highlight (e.g. 4.1× saves · 50K impressions)"
                  value={newProject.metric}
                  onChange={(e) => setNewProject({ ...newProject, metric: e.target.value })}
                />
                <label className="admin-icon-btn" style={{ justifyContent: 'center', padding: '10px 14px' }}>
                  <Upload size={15} />
                  {uploadingSlides
                    ? 'Uploading to R2…'
                    : `Upload Cover / Carousel Slides (${uploadedSlides.length} attached)`}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={uploadingSlides}
                    onChange={handleSlideFilesChange}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>

              {uploadedSlides.length > 0 && (
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {uploadedSlides.map((url, idx) => (
                    <div
                      key={url}
                      style={{
                        position: 'relative',
                        width: 78,
                        height: 78,
                        borderRadius: 8,
                        overflow: 'hidden',
                        border: '1px solid rgba(139, 42, 34, 0.3)',
                      }}
                    >
                      <img
                        src={url}
                        alt={`Slide ${idx + 1}`}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setUploadedSlides((prev) => prev.filter((_, i) => i !== idx))
                        }
                        style={{
                          position: 'absolute',
                          top: 2,
                          right: 2,
                          background: 'rgba(0,0,0,0.75)',
                          color: '#fff',
                          border: 'none',
                          borderRadius: 999,
                          width: 18,
                          height: 18,
                          fontSize: 11,
                          cursor: 'pointer',
                        }}
                        aria-label="Remove slide"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <textarea
                className="admin-textarea"
                required
                placeholder="Short summary shown on the portfolio card…"
                value={newProject.summary}
                onChange={(e) => setNewProject({ ...newProject, summary: e.target.value })}
              />
              <div className="admin-form-grid">
                <input
                  className="form-input"
                  placeholder="Tools (comma-separated)"
                  value={newProject.tools}
                  onChange={(e) => setNewProject({ ...newProject, tools: e.target.value })}
                />
                <input
                  className="form-input"
                  placeholder="Deliverables (comma-separated)"
                  value={newProject.deliverables}
                  onChange={(e) => setNewProject({ ...newProject, deliverables: e.target.value })}
                />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5 }}>
                <input
                  type="checkbox"
                  checked={newProject.featured}
                  onChange={(e) => setNewProject({ ...newProject, featured: e.target.checked })}
                />
                Set as Featured Left Showcase Card on Home Handscroll
              </label>
              <button type="submit" className="btn-send-it" style={{ maxWidth: 260 }}>
                {editingProjectId ? 'SAVE CHANGES' : 'PUBLISH PROJECT'}
              </button>
            </form>

            <section className="admin-panel-card">
              <h2 style={{ fontSize: 19, fontWeight: 600 }}>
                Published Vault Designs ({totalProjects || projects.length})
              </h2>
              <div className="admin-item-list">
                {projects.map((p) => (
                  <div key={p.id} className="admin-item-row">
                    <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                      {p.coverUrl && (
                        <img
                          src={p.coverUrl}
                          alt={p.title}
                          style={{
                            width: 68,
                            height: 68,
                            borderRadius: 8,
                            objectFit: 'cover',
                            flexShrink: 0,
                          }}
                        />
                      )}
                      <div>
                        <span className="eyebrow">
                          {p.category} {p.featured ? '· ★ FEATURED' : ''}{' '}
                          {p.slides && p.slides.length > 1 ? `· ${p.slides.length} SLIDES` : ''}
                        </span>
                        <div style={{ fontSize: 16, fontWeight: 600, marginTop: 2 }}>{p.title}</div>
                        <p className="body-copy" style={{ fontSize: 13.5, marginTop: 3 }}>
                          {p.summary}
                        </p>
                        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--crimson)' }}>
                          {p.metric}
                        </span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                      <button
                        type="button"
                        className="admin-icon-btn"
                        onClick={() => startEditProject(p)}
                      >
                        <Pencil size={14} /> Edit
                      </button>
                      <button
                        type="button"
                        className="admin-icon-btn"
                        onClick={() => deleteProject(p.id)}
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {/* TAB 3: TESTIMONIALS */}
        {activeTab === 'testimonials' && (
          <>
            <form className="admin-panel-card" onSubmit={createTestimonial}>
              <h2 style={{ fontSize: 19, fontWeight: 600 }}>Add Testimonial</h2>
              <input
                className="form-input"
                placeholder='Witty crossed-out fake quote (e.g. "Figma pays him royalties.")'
                value={newTestimonial.fakeQuote}
                onChange={(e) =>
                  setNewTestimonial({ ...newTestimonial, fakeQuote: e.target.value })
                }
              />
              <textarea
                className="admin-textarea"
                required
                placeholder="Real client testimonial quote…"
                value={newTestimonial.realQuote}
                onChange={(e) =>
                  setNewTestimonial({ ...newTestimonial, realQuote: e.target.value })
                }
              />
              <div className="admin-form-grid">
                <input
                  className="form-input"
                  required
                  placeholder="Client Name / Title"
                  value={newTestimonial.author}
                  onChange={(e) => setNewTestimonial({ ...newTestimonial, author: e.target.value })}
                />
                <input
                  className="form-input"
                  required
                  placeholder="Role / Follower Count"
                  value={newTestimonial.role}
                  onChange={(e) => setNewTestimonial({ ...newTestimonial, role: e.target.value })}
                />
              </div>
              <button type="submit" className="btn-send-it" style={{ maxWidth: 260 }}>
                ADD TESTIMONIAL
              </button>
            </form>

            <section className="admin-panel-card">
              <h2 style={{ fontSize: 19, fontWeight: 600 }}>
                Live Testimonials ({testimonials.length})
              </h2>
              <div className="admin-item-list">
                {testimonials.map((t) => (
                  <div key={t.id} className="admin-item-row">
                    <div>
                      <div style={{ fontSize: 12.5, textDecoration: 'line-through', color: 'var(--ink-subtle)' }}>
                        {t.fakeQuote}
                      </div>
                      <p style={{ fontSize: 14, fontWeight: 500, margin: '6px 0' }}>{t.realQuote}</p>
                      <span style={{ fontSize: 12.5, color: 'var(--crimson)', fontWeight: 600 }}>
                        {t.author} — {t.role}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="admin-icon-btn"
                      onClick={() => deleteTestimonial(t.id)}
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {/* TAB 4: SETTINGS */}
        {activeTab === 'settings' && (
          <form className="admin-panel-card" onSubmit={saveSettings}>
            <h2 style={{ fontSize: 19, fontWeight: 600 }}>Live Profile &amp; Stats Settings</h2>
            <div className="admin-form-grid">
              <div>
                <label className="eyebrow">DESIGNER NAME</label>
                <input
                  className="form-input"
                  style={{ marginTop: 6 }}
                  value={settings.designerName || ''}
                  onChange={(e) => setSettings({ ...settings, designerName: e.target.value })}
                />
              </div>
              <div>
                <label className="eyebrow">ROLE HEADLINE</label>
                <input
                  className="form-input"
                  style={{ marginTop: 6 }}
                  value={settings.roleTitle || ''}
                  onChange={(e) => setSettings({ ...settings, roleTitle: e.target.value })}
                />
              </div>
              <div>
                <label className="eyebrow">EXPERIENCE PROOF CHIP</label>
                <input
                  className="form-input"
                  style={{ marginTop: 6 }}
                  value={settings.experienceYears || ''}
                  onChange={(e) => setSettings({ ...settings, experienceYears: e.target.value })}
                />
              </div>
              <div>
                <label className="eyebrow">DESIGNS SHIPPED CHIP</label>
                <input
                  className="form-input"
                  style={{ marginTop: 6 }}
                  value={settings.designsShipped || ''}
                  onChange={(e) => setSettings({ ...settings, designsShipped: e.target.value })}
                />
              </div>
              <div>
                <label className="eyebrow">CREATOR TIER CHIP</label>
                <input
                  className="form-input"
                  style={{ marginTop: 6 }}
                  value={settings.creatorTier || ''}
                  onChange={(e) => setSettings({ ...settings, creatorTier: e.target.value })}
                />
              </div>
              <div>
                <label className="eyebrow">CONTACT EMAIL</label>
                <input
                  className="form-input"
                  style={{ marginTop: 6 }}
                  value={settings.email || ''}
                  onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                />
              </div>
              <div>
                <label className="eyebrow">LINKEDIN URL</label>
                <input
                  className="form-input"
                  style={{ marginTop: 6 }}
                  value={settings.linkedinUrl || ''}
                  onChange={(e) => setSettings({ ...settings, linkedinUrl: e.target.value })}
                />
              </div>
              <div>
                <label className="eyebrow">BEHANCE URL</label>
                <input
                  className="form-input"
                  style={{ marginTop: 6 }}
                  value={settings.behanceUrl || ''}
                  onChange={(e) => setSettings({ ...settings, behanceUrl: e.target.value })}
                />
              </div>
            </div>
            <hr style={{ border: 'none', borderTop: '1px solid rgba(139, 42, 34, 0.16)', margin: '8px 0' }} />
            <h3 style={{ fontSize: 17, fontWeight: 600 }}>Section Names, Headers &amp; Descriptions</h3>
            <p className="body-copy" style={{ fontSize: 13.5 }}>
              Customize any chapter label, heading, or description across the entire handscroll.
            </p>
            <div className="admin-form-grid">
              {[
                { key: 'heroKicker', label: 'CH.01 HERO KICKER' },
                { key: 'heroGreeting', label: 'CH.01 HERO INTRO LINE' },
                { key: 'heroBio', label: 'CH.01 HERO DESCRIPTION' },
                { key: 'craftKicker', label: 'CH.02 CRAFT KICKER' },
                { key: 'craftLead', label: 'CH.02 CRAFT SUBTITLE' },
                { key: 'craftDesc', label: 'CH.02 CRAFT DESCRIPTION' },
                { key: 'workKicker', label: 'CH.03 WORK KICKER' },
                { key: 'workHeading', label: 'CH.03 WORK HEADING' },
                { key: 'workLead', label: 'CH.03 WORK DESCRIPTION' },
                { key: 'interludeHeading', label: 'INTERLUDE HEADING' },
                { key: 'interludeDesc', label: 'INTERLUDE DESCRIPTION' },
                { key: 'specialtiesHeading', label: 'CH.04 FORMATS HEADING' },
                { key: 'specialtiesLead', label: 'CH.04 FORMATS DESCRIPTION' },
                { key: 'toolkitHeading', label: 'CH.05 TOOLKIT HEADING' },
                { key: 'toolkitLead', label: 'CH.05 TOOLKIT DESCRIPTION' },
                { key: 'testimonialsHeading', label: 'CH.06 TESTIMONIALS HEADING' },
                { key: 'resultsHeading', label: 'CH.07 RESULTS HEADING' },
                { key: 'resultsLead', label: 'CH.07 RESULTS DESCRIPTION' },
                { key: 'contactHeading', label: 'CH.09 CONTACT HEADING' },
              ].map((field) => (
                <div key={field.key}>
                  <label className="eyebrow">{field.label}</label>
                  <input
                    className="form-input"
                    style={{ marginTop: 6 }}
                    value={settings[field.key] || ''}
                    placeholder={`Customize ${field.label.toLowerCase()}…`}
                    onChange={(e) => setSettings({ ...settings, [field.key]: e.target.value })}
                  />
                </div>
              ))}
            </div>

            <button type="submit" className="btn-send-it" style={{ maxWidth: 260 }}>
              SAVE ALL SETTINGS
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
