import { useState } from 'react';

// Thanh thông báo nhỏ chỉ hiện trong bản Live Demo.
export default function DemoBanner() {
  const [open, setOpen] = useState(true);

  const reset = () => {
    sessionStorage.removeItem('studentdocs_demo_db_v1');
    sessionStorage.removeItem('studentdocs_demo_session');
    window.location.hash = '#/dashboard';
    window.location.reload();
  };

  const box = {
    position: 'fixed', right: 16, bottom: 16, zIndex: 10000, maxWidth: 340,
    background: '#0F172A', color: '#E2E8F0', borderRadius: 12, padding: '12px 14px',
    fontSize: 12, lineHeight: 1.5, boxShadow: '0 12px 30px rgba(15,23,42,.35)',
  };
  const btn = {
    background: 'transparent', color: '#93C5FD', border: '1px solid #334155',
    borderRadius: 6, padding: '3px 8px', fontSize: 11, cursor: 'pointer', textDecoration: 'none',
  };

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} style={{ ...box, padding: '8px 12px', cursor: 'pointer', border: 'none' }}>
        🧪 Bản demo
      </button>
    );
  }

  return (
    <div style={box}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
        <strong style={{ color: '#fff' }}>🧪 Live Demo – dữ liệu mẫu</strong>
        <button type="button" onClick={() => setOpen(false)} style={{ ...btn, border: 'none', padding: 0 }}>✕</button>
      </div>
      <div style={{ marginTop: 4 }}>
        Mọi thao tác chỉ lưu trong tab này. Đăng xuất rồi đăng nhập bằng <code>moderator@huit.edu.vn</code> (mật khẩu bất kỳ) để xem giao diện Moderator.
      </div>
      <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
        <a href="../" style={btn}>← Trang demo</a>
        <a href="../mobile/" style={btn}>📱 Mobile App</a>
        <button type="button" onClick={reset} style={btn}>↺ Đặt lại dữ liệu</button>
      </div>
    </div>
  );
}
