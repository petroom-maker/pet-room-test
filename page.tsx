'use client';
import { useState } from 'react';

export default function PetRoomApp() {
  const [formData, setFormData] = useState({ 
    name: '', phone: '', type: '빌라/원룸', repairType: '경제적',
    parts: [] as { name: string, size: string }[],
    images: [] as string[],
    extra: ''
  });
  const [isLoading, setIsLoading] = useState(false); // 로딩 상태 추가
  const [previews, setPreviews] = useState<string[]>([]);

  const togglePart = (partName: string) => {
    const exists = formData.parts.find(p => p.name === partName);
    if (exists) {
      setFormData({ ...formData, parts: formData.parts.filter(p => p.name !== partName) });
    } else {
      setFormData({ ...formData, parts: [...formData.parts, { name: partName, size: '중간(M)' }] });
    }
  };

  const updateSize = (partName: string, size: string) => {
    setFormData({
      ...formData,
      parts: formData.parts.map(p => p.name === partName ? { ...p, size } : p)
    });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (formData.images.length + files.length > 5) {
      alert("사진은 최대 5장까지만 업로드 가능합니다.");
      return;
    }
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setFormData(prev => ({ ...prev, images: [...prev.images, result] }));
        setPreviews(prev => [...prev, result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.parts.length === 0) {
      alert("최소 하나 이상의 파손 부위를 선택해주세요.");
      return;
    }

    setIsLoading(true); // 로딩 시작
    
    const GOOGLE_URL = "https://script.google.com/macros/s/AKfycbwI5FnEE98m1DIItRzSitLqV2cb0dmrywjJM0FDPglc2-T2w1JtPfJTDIlEnvoqby024g/exec";

    const payload = {
      name: formData.name,
      phone: formData.phone,
      type: formData.type,
      repairType: formData.repairType,
      partsDetail: formData.parts.map(p => `${p.name}(${p.size})`).join(', '),
      extra: formData.extra,
      images: formData.images
    };

    try {
      await fetch(GOOGLE_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload),
      });
      alert("접수 완료! 확인 후 입력하신 번호로 빠르게 안내해 드리겠습니다.");
      setFormData({ name: '', phone: '', type: '빌라/원룸', repairType: '경제적', parts: [], images: [], extra: '' });
      setPreviews([]);
    } catch (err) {
      alert("오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
    } finally {
      setIsLoading(false); // 로딩 종료
    }
  };

  const mainColor = '#1a4a5e';
  const cardStyle = { backgroundColor: '#fff', borderRadius: '16px', padding: '20px', marginBottom: '15px', border: '1px solid #e2e8f0' };
  const labelStyle = { display: 'block', fontSize: '14px', fontWeight: 'bold', color: mainColor, marginBottom: '12px' };
  const btnStyle = (isSelected: boolean) => ({
    flex: 1, padding: '12px 5px', textAlign: 'center' as const, borderRadius: '10px', cursor: 'pointer',
    border: `2px solid ${isSelected ? mainColor : '#f1f5f9'}`,
    backgroundColor: isSelected ? '#f0f9ff' : '#fff',
    color: isSelected ? mainColor : '#94a3b8',
    fontSize: '13px', fontWeight: 'bold'
  });

  return (
    <main style={{ backgroundColor: '#f8fafc', minHeight: '100vh', padding: '20px' }}>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
      
      <div style={{ maxWidth: '480px', margin: '0 auto' }}>
        <header style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', marginBottom: '30px' }}>
          <img src="/logo.png" alt="PET ROOM" style={{ width: '120px', height: 'auto', marginBottom: '10px' }} />
          <h1 style={{ color: mainColor, fontSize: '26px', fontWeight: '900', margin: '0' }}>PET ROOM</h1>
          <p style={{ color: '#64748b', fontSize: '14px', marginTop: '5px' }}>합리적 원상복구 파트너</p>
        </header>

        <form onSubmit={handleSubmit}>
          <div style={cardStyle}>
            <label style={labelStyle}>1. 기본 정보</label>
            <input style={{ width: '100%', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1', marginBottom: '10px' }} 
              placeholder="성함" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
            <input style={{ width: '100%', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1' }} 
              placeholder="연락처" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} required />
          </div>

          <div style={cardStyle}>
            <label style={labelStyle}>2. 거주 형태</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              {['빌라/원룸', '오피스텔', '아파트'].map(t => (
                <div key={t} onClick={() => setFormData({...formData, type: t})} style={btnStyle(formData.type === t)}>{t}</div>
              ))}
            </div>
          </div>

          <div style={cardStyle}>
            <label style={labelStyle}>3. 복구 방식 선택</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <div onClick={() => setFormData({...formData, repairType: '경제적'})} style={btnStyle(formData.repairType === '경제적')}>💰 경제적 복구</div>
              <div onClick={() => setFormData({...formData, repairType: '완벽'})} style={btnStyle(formData.repairType === '완벽')}>✨ 완벽 복구</div>
            </div>
          </div>

          <div style={cardStyle}>
            <label style={labelStyle}>4. 파손 부위 (중복 선택)</label>
            {['벽지', '장판/바닥', '몰딩/문짝'].map(partName => {
              const selectedPart = formData.parts.find(p => p.name === partName);
              return (
                <div key={partName} style={{ marginBottom: '12px' }}>
                  <div onClick={() => togglePart(partName)} style={{ ...btnStyle(!!selectedPart), width: '100%', marginBottom: selectedPart ? '8px' : '0' }}>
                    {partName} {selectedPart ? '✅' : ''}
                  </div>
                  {selectedPart && (
                    <div style={{ display: 'flex', gap: '5px', paddingLeft: '10px' }}>
                      {['부분(S)', '중간(M)', '전체(L)'].map(size => (
                        <div key={size} onClick={() => updateSize(partName, size)} 
                          style={{ ...btnStyle(selectedPart.size === size), padding: '8px 2px', fontSize: '11px' }}>
                          {size}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div style={cardStyle}>
            <label style={labelStyle}>5. 사진 첨부 (최대 5장)</label>
            <input type="file" accept="image/*" multiple onChange={handleImageChange} style={{ fontSize: '13px', marginBottom: '10px', width: '100%' }} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '5px' }}>
              {previews.map((src, i) => (
                <div key={i} style={{ aspectRatio: '1/1', overflow: 'hidden', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                  <img src={src} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="미리보기" />
                </div>
              ))}
            </div>
          </div>

          <div style={cardStyle}>
            <label style={{ ...labelStyle, lineHeight: '1.4' }}>6. (선택사항) 파손관련 추가 설명 및 견적 받은내역이 있다면 자유롭게 기재해주세요.</label>
            <textarea 
              style={{ width: '100%', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1', height: '100px', fontSize: '14px', resize: 'none' }}
              placeholder="상세 내용을 입력하세요"
              value={formData.extra}
              onChange={e => setFormData({...formData, extra: e.target.value})}
            />
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            style={{ 
              width: '100%', padding: '20px', backgroundColor: isLoading ? '#94a3b8' : mainColor, color: '#fff', 
              border: 'none', borderRadius: '16px', fontSize: '18px', fontWeight: 'bold', cursor: isLoading ? 'not-allowed' : 'pointer',
              display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px'
            }}
          >
            {isLoading ? (
              <>
                <div style={{ 
                  width: '20px', height: '20px', border: '3px solid rgba(255,255,255,0.3)', 
                  borderTop: '3px solid #fff', borderRadius: '50%', animation: 'spin 1s linear infinite' 
                }}></div>
                전송 중...
              </>
            ) : "견적 신청하기"}
          </button>
        </form>
      </div>
    </main>
  );
}