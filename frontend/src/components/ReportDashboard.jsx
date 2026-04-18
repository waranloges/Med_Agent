import { useState, useEffect } from 'react';
import { getReports, deleteReportRequest } from '../api/client';

export default function ReportDashboard({ threadId }) {
  const [reports, setReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadReports() {
      setIsLoading(true);
      try {
        const data = await getReports(threadId);
        // The API returns historical images in ascending order, reverse to show newest first
        setReports(data.reports.reverse());
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    }
    loadReports();
  }, [threadId]);

  const handleDownload = (report) => {
    // Reconstruct valid JSON with exactly what we render
    const payload = {
      id: report.id,
      patient_data: report.patient_data,
      biomarkers: report.biomarkers,
      summary: report.summary
    };
    const jsonString = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Lab_Report_${report.id.replace(' ', '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDelete = async (reportId) => {
    const confirmDelete = window.confirm("Are you sure you want to permanently delete this report data?");
    if (!confirmDelete) return;

    try {
      await deleteReportRequest(threadId, reportId);
      // Remove from UI state
      setReports(prev => prev.filter(r => r.id !== reportId));
    } catch (err) {
      alert(`Failed to delete: ${err.message}`);
    }
  };

  if (isLoading) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-dim)' }}>
        Loading Lab Reports...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: 24, color: 'var(--color-error)' }}>
        ⚠️ {error}
      </div>
    );
  }

  if (reports.length === 0) {
    return (
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)' }}>
        <div style={{ fontSize: 52, marginBottom: 16 }}>🧪</div>
        <h2 style={{ fontSize: 18, color: 'var(--color-text)' }}>No Reports Available</h2>
        <p style={{ marginTop: 8, fontSize: 13, maxWidth: 320, textAlign: 'center' }}>
          Upload a lab report in the Chat tab. Med-Agent-X will automatically extract and store your biomarkers here.
        </p>
      </div>
    );
  }

  return (
    <div style={{ flex: 1, padding: '32px 40px', overflowY: 'auto', background: '#f8fafc' }}>
      <div style={{ maxWidth: 960, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 32 }}>
        {reports.map((report, idx) => (
          <div 
            key={report.id} 
            style={{ 
              background: '#ffffff', 
              borderRadius: 16, 
              padding: 24, 
              boxShadow: '0 4px 12px -4px rgba(22,163,74,0.08), 0 0 0 1px rgba(22,163,74,0.05)',
              display: 'flex',
              flexDirection: 'column',
              gap: 20
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--color-border)', paddingBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ background: '#ecfdf5', color: '#16a34a', padding: '6px 12px', borderRadius: 8, fontWeight: 700, fontSize: 12 }}>
                  REPORT {reports.length - idx}
                </div>
                <h3 style={{ margin: 0, fontSize: 18, color: '#0f172a' }}>Lab Results</h3>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button 
                  onClick={() => handleDownload(report)}
                  style={{ background: 'transparent', border: '1px solid #cbd5e1', padding: '6px 12px', borderRadius: 6, fontSize: 13, cursor: 'pointer', color: '#475569', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 6 }}
                  onMouseOver={e => { e.target.style.borderColor = '#16a34a'; e.target.style.color = '#16a34a'; }}
                  onMouseOut={e => { e.target.style.borderColor = '#cbd5e1'; e.target.style.color = '#475569'; }}
                >
                  <span style={{ fontSize: 14 }}>📥</span> Download JSON
                </button>
                <button 
                  onClick={() => handleDelete(report.id)}
                  style={{ background: '#fef2f2', border: '1px solid #fca5a5', padding: '6px 12px', borderRadius: 6, fontSize: 13, cursor: 'pointer', color: '#ef4444', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 6 }}
                  onMouseOver={e => { e.target.style.background = '#fee2e2'; }}
                  onMouseOut={e => { e.target.style.background = '#fef2f2'; }}
                >
                  <span style={{ fontSize: 14 }}>🗑️</span> Delete
                </button>
              </div>
            </div>

            {report.patient_data && Object.keys(report.patient_data).length > 0 && (
              <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ margin: '0 0 12px 0', fontSize: 13, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Patient Details (Extracted)</h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16 }}>
                  {Object.entries(report.patient_data).map(([key, value]) => (
                    <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <span style={{ fontSize: 11, color: '#64748b', textTransform: 'capitalize' }}>{key}</span>
                      <span style={{ fontSize: 13, color: '#0f172a', fontWeight: 600 }}>{value || 'N/A'}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {report.biomarkers && report.biomarkers.length > 0 ? (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                  <thead>
                    <tr style={{ textAlign: 'left', borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
                      <th style={{ padding: '12px 16px', fontWeight: 600 }}>Biomarker / Test</th>
                      <th style={{ padding: '12px 16px', fontWeight: 600 }}>Value</th>
                      <th style={{ padding: '12px 16px', fontWeight: 600 }}>Reference Range</th>
                      <th style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'right' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.biomarkers.map((b, i) => {
                      const isHigh = b.status?.toLowerCase().includes('high') || b.status?.toLowerCase().includes('abnormal');
                      const isLow = b.status?.toLowerCase().includes('low');
                      const pillBg = isHigh ? '#fef2f2' : (isLow ? '#fffbeb' : '#ecfdf5');
                      const pillColor = isHigh ? '#ef4444' : (isLow ? '#d97706' : '#16a34a');
                      
                      return (
                        <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '14px 16px', color: '#334155', fontWeight: 500 }}>{b.test}</td>
                          <td style={{ padding: '14px 16px', color: '#0f172a', fontWeight: 600 }}>{b.value}</td>
                          <td style={{ padding: '14px 16px', color: '#64748b' }}>{b.range}</td>
                          <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                            <span style={{ 
                              background: pillBg, color: pillColor, 
                              padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600 
                            }}>
                              {b.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ color: '#475569', fontSize: 14, fontStyle: 'italic' }}>No tabular data was successfully extracted from this report.</div>
            )}

            {report.summary && (
              <div style={{ 
                background: '#f8fafc', padding: '16px 20px', borderRadius: 12, 
                borderLeft: '4px solid #16a34a', color: '#334155', fontSize: 13, lineHeight: 1.6 
              }}>
                <strong style={{ display: 'block', color: '#0f172a', marginBottom: 6 }}>Clinical Summary</strong>
                {report.summary}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
