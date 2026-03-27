import React, { useState } from 'react';
import { School, MapPin, BarChart3, Lock, X, Users, FileText, Shield, Settings, LogOut } from 'lucide-react';
import { Page } from '../App';
import { Request, Admin, Student, SystemSettings } from '../types';
import { format } from 'date-fns';
import { th } from 'date-fns/locale';
import { toast } from 'sonner';
import MockDataGenerator from './MockDataGenerator';

interface HomeProps {
  navigate: (page: Page, extra?: any) => void;
  requests: Request[];
  admins: Admin[];
  loggedInAdmin: string | null;
  setLoggedInAdmin: (admin: string | null) => void;
  students: Student[];
  settings: SystemSettings;
}

const THAI_MONTHS = ['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];

function toThaiDate(dateStr: string) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return `${d.getDate()} ${THAI_MONTHS[d.getMonth()]} พ.ศ. ${d.getFullYear() + 543}`;
}

export default function Home({ navigate, requests, admins, loggedInAdmin, setLoggedInAdmin, students, settings }: HomeProps) {
  const [statsDate, setStatsDate] = useState(new Date().toISOString().split('T')[0]);
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved'>('all');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [loginError, setLoginError] = useState('');
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [selectedStudentNames, setSelectedStudentNames] = useState<string | null>(null);

  const handleAdminLogin = () => {
    if (adminEmail === 'maleekee@swyl.ac.th' && adminPass === '12345') {
      setLoggedInAdmin(adminEmail);
      toast.success('เข้าสู่ระบบสำเร็จ');
      setLoginError('');
      setShowLoginModal(false);
      return;
    }

    const found = admins.find(a => a.admin_user === adminEmail && a.admin_pass === adminPass);
    if (found) {
      setLoggedInAdmin(adminEmail);
      toast.success('เข้าสู่ระบบสำเร็จ');
      setLoginError('');
      setShowLoginModal(false);
      return;
    }

    setLoginError('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
  };

  const handleAdminLogout = () => {
    setLoggedInAdmin(null);
    toast.success('ออกจากระบบแล้ว');
  };

  const filteredRequests = requests.filter(r => {
    const matchDate = statsDate === '' || 
      r.start_date === statsDate || 
      r.end_date === statsDate || 
      (r.start_date <= statsDate && r.end_date >= statsDate);
    
    const matchStatus = filterStatus === 'all' || r.status === filterStatus;

    return matchDate && matchStatus;
  });

  const pending = filteredRequests.filter(r => r.status === 'pending');
  const edit = filteredRequests.filter(r => r.status === 'edit');
  const approved = filteredRequests.filter(r => r.status === 'approved');

  const handlePrintPDF = (r: Request) => {
    const docId = r.activity_type === 'internal' ? '1uzdU2-BdKOsoojIte1inZK53ANNbrP6oOH_Sz1eIvj8' : '1c-0PhP_UWMwghhxH3u44Fe0OWghlJBzVpiDZ-TJGwN4';
    
    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>
      *{font-family:'Prompt',Tahoma,sans-serif;margin:0;padding:0}
      body{padding:40px;max-width:800px;margin:0 auto}
      h2{text-align:center;margin-bottom:8px}
      p{margin:4px 0;font-size:14px}
      .header{text-align:center;margin-bottom:24px}
      .field{margin:8px 0}
      .label{font-weight:bold}
      table{width:100%;border-collapse:collapse;margin:16px 0}
      td,th{border:1px solid #333;padding:6px;text-align:left;font-size:13px}
      @media print{body{padding:20px}}
    </style></head><body>
      <div class="header">
        <h2>แบบขอเวลาเรียนนักเรียนเข้าร่วมกิจกรรม</h2>
        <p>${r.activity_type === 'internal' ? 'กิจกรรมภายในโรงเรียน' : 'กิจกรรมภายนอกโรงเรียน'}</p>
        <p>ภาคเรียนที่ ${r.semester || '-'} ปีการศึกษา ${r.academic_year || '-'}</p>
        <p>กลุ่มบริหารงานวิชาการ ${settings.schoolName}</p>
        <p style="font-size:11px;color:#666">Google Doc ID: ${docId}</p>
      </div>
      <div class="field"><span class="label">อ้างถึง:</span> ${r.ref_doc || '-'}</div>
      <div class="field"><span class="label">ผู้ขอ:</span> ${r.requester || '-'}</div>
      <div class="field"><span class="label">กิจกรรม:</span> ${r.activity_name || '-'}</div>
      <div class="field"><span class="label">ระหว่างวันที่:</span> ${toThaiDate(r.start_date)} เวลา ${r.start_hour||''}:${r.start_minute||''} น.</div>
      <div class="field"><span class="label">ถึงวันที่:</span> ${toThaiDate(r.end_date)} เวลา ${r.end_hour||''}:${r.end_minute||''} น.</div>
      <div class="field"><span class="label">สถานที่:</span> ${r.location || '-'}</div>
      <div class="field"><span class="label">จำนวนนักเรียน:</span> ${r.student_count || '-'} คน</div>
      <div class="field"><span class="label">รายชื่อนักเรียน:</span></div>
      <p>${r.student_name || '-'}</p>
      <br><br>
      <div style="text-align:right">
        <p>ลงชื่อ ...............................</p>
        <p>(${r.requester || '...........................'})</p>
        <p>ผู้ขอ</p>
      </div>
      <br>
      <div style="text-align:center">
        <p>☑ อนุมัติ &nbsp;&nbsp;&nbsp;&nbsp; ☐ ไม่อนุมัติ</p>
        ${settings.enableEsignature && r.status === 'approved' && settings.approverSignatureUrl ? `
          <img src="${settings.approverSignatureUrl}" style="max-height: 60px; margin: 10px auto; display: block;" />
        ` : '<br><br>'}
        <p>(${settings.approverName || '...................................................'})</p>
        <p>${settings.approverTitle || 'ผู้อำนวยการโรงเรียน'}</p>
      </div>
      <script>window.print()</script>
    </body></html>`;
  
    const w = window.open('', '_blank');
    if (w) { 
      w.document.write(html); 
      w.document.close(); 
    } else {
      toast.error('กรุณาอนุญาต Pop-up เพื่อพิมพ์รายงาน');
    }
  };

  return (
    <div className="page fade-in p-5 max-w-[600px] mx-auto">
      <div className="text-center mb-6 pt-8 pb-8 px-5 rounded-3xl shadow-xl relative overflow-hidden" style={{ background: `linear-gradient(135deg, var(--color-primary-800), var(--color-primary-900))` }}>
        <div className="relative z-10">
          <img 
            src={settings.logoUrl || "https://img2.imgbiz.com/imgbiz/logo-design.png"} 
            alt="โลโก้" 
            className="logo-img mx-auto mb-4 w-[130px] bg-white/10 backdrop-blur-md p-3 rounded-3xl shadow-lg border border-white/20" 
            loading="lazy" 
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.background = `linear-gradient(135deg,${settings.primaryColor},#16a34a)`;
              target.style.borderRadius = '20px';
              target.style.padding = '20px';
            }}
          />
          <h1 className="text-2xl font-bold text-white mb-2 drop-shadow-md">ขอเวลาเรียนนักเรียนเข้าร่วมกิจกรรม</h1>
          <p className="text-primary-100 font-medium text-lg">กลุ่มบริหารงานวิชาการ</p>
          <p className="text-primary-200 text-sm mt-1">{settings.schoolName}</p>
        </div>
        
        {/* Decorative background elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        </div>
      </div>

      <div className="flex flex-col gap-4 mb-6">
        <button onClick={() => navigate('form', 'internal')} className="glass-btn py-4 px-6 flex items-center gap-3 text-primary-800 font-semibold text-lg" style={{ background: 'linear-gradient(135deg, var(--color-primary-50), var(--color-primary-100))' }}>
          <span className="bg-white/50 p-2.5 rounded-xl flex shadow-sm">
            <School className="w-6 h-6 text-primary-600" />
          </span> 
          กิจกรรมภายในโรงเรียน
        </button>
        <button onClick={() => navigate('form', 'external')} className="glass-btn py-4 px-6 flex items-center gap-3 text-primary-800 font-semibold text-lg" style={{ background: 'linear-gradient(135deg, var(--color-primary-100), var(--color-primary-200))' }}>
          <span className="bg-white/50 p-2.5 rounded-xl flex shadow-sm">
            <MapPin className="w-6 h-6 text-primary-600" />
          </span> 
          กิจกรรมภายนอกโรงเรียน
        </button>
      </div>

      {/* Stats section */}
      <div className="glass-card p-5 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-primary-800 flex items-center gap-2">
            <BarChart3 className="w-5 h-5" /> สถิติการขอเวลาเรียน
          </h2>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-6 bg-white/50 p-3 rounded-xl border border-primary-100">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">วันที่:</label>
            <input 
              type="date" 
              className="glass-input w-auto py-1.5 px-3 text-sm" 
              value={statsDate}
              onChange={(e) => setStatsDate(e.target.value)}
            />
            <button 
              onClick={() => setStatsDate('')} 
              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${statsDate === '' ? 'bg-primary-500 text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              ทุกช่วงเวลา
            </button>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">สถานะ:</label>
            <select 
              className="glass-input w-auto py-1.5 px-3 text-sm"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
            >
              <option value="all">ทั้งหมด</option>
              <option value="pending">รออนุมัติ</option>
              <option value="approved">อนุมัติแล้ว</option>
            </select>
          </div>
        </div>

        {pending.length > 0 && (
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-gray-600 mb-2 flex items-center gap-1">
              <span className="inline-block w-3 h-3 rounded-full bg-red-400"></span> รายการรออนุมัติ
            </h3>
            <div className="space-y-2 text-sm">
              {pending.map(r => (
                <div key={r.id} className="glass-card p-3 rounded-xl border-l-4 border-l-red-500 bg-primary-50/60">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-gray-800 text-sm">{r.activity_name || '-'}</p>
                      <p className="text-xs text-gray-600">{r.requester || '-'}</p>
                      <p className="text-xs text-gray-500">{r.activity_type === 'internal' ? '🏫 ภายใน' : '🌍 ภายนอก'} | {r.location || '-'}</p>
                      <p className="text-xs text-gray-400 mt-1">{toThaiDate(r.start_date)} {r.start_hour||'--'}:{r.start_minute||'--'} - {toThaiDate(r.end_date)} {r.end_hour||'--'}:{r.end_minute||'--'}</p>
                      <p className="text-xs text-gray-400">👥 {r.student_count || '-'} คน</p>
                    </div>
                    <div className="flex flex-col items-end gap-2 ml-2">
                      <button onClick={() => setSelectedStudentNames(r.student_name)} className="text-xs text-red-600 underline font-medium whitespace-nowrap">📋 ดูรายชื่อ</button>
                      <button onClick={() => handlePrintPDF(r)} className="text-xs text-blue-600 font-medium hover:underline">📄 PDF</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {edit.length > 0 && (
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-gray-600 mb-2 flex items-center gap-1">
              <span className="inline-block w-3 h-3 rounded-full bg-yellow-400"></span> รายการที่ต้องแก้ไข
            </h3>
            <div className="space-y-2 text-sm">
              {edit.map(r => (
                <div key={r.id} className="glass-card p-3 rounded-xl border-l-4 border-l-yellow-500 bg-primary-100/60">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-gray-800 text-sm">{r.activity_name || '-'}</p>
                      <p className="text-xs text-gray-600">{r.requester || '-'}</p>
                      <p className="text-xs text-gray-500">{r.activity_type === 'internal' ? '🏫 ภายใน' : '🌍 ภายนอก'} | {r.location || '-'}</p>
                      <p className="text-xs text-gray-400 mt-1">{toThaiDate(r.start_date)} - {toThaiDate(r.end_date)}</p>
                      <p className="text-xs text-gray-400">👥 {r.student_count || '-'} คน</p>
                    </div>
                    <div className="flex flex-col items-end gap-2 ml-2">
                      <button onClick={() => setSelectedStudentNames(r.student_name)} className="text-xs text-yellow-600 underline font-medium whitespace-nowrap">📋 ดูรายชื่อ</button>
                      <button onClick={() => handlePrintPDF(r)} className="text-xs text-blue-600 font-medium hover:underline">📄 PDF</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {approved.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-gray-600 mb-2 flex items-center gap-1">
              <span className="inline-block w-3 h-3 rounded-full bg-primary-400"></span> รายการอนุมัติแล้ว
            </h3>
            <div className="space-y-2 text-sm">
              {approved.map(r => (
                <div key={r.id} className="glass-card p-3 rounded-xl border-l-4 border-l-primary-500 bg-primary-200/60">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-gray-800 text-sm flex items-center gap-2">
                        <span>✓ {r.activity_name || '-'}</span>
                      </p>
                      <p className="text-xs text-gray-600">{r.requester || '-'}</p>
                      <p className="text-xs text-gray-500">{r.activity_type === 'internal' ? '🏫 ภายใน' : '🌍 ภายนอก'} | {r.location || '-'}</p>
                      <p className="text-xs text-gray-400 mt-1">{toThaiDate(r.start_date)} - {toThaiDate(r.end_date)}</p>
                      <p className="text-xs text-gray-400">👥 {r.student_count || '-'} คน</p>
                    </div>
                    <div className="flex flex-col items-end gap-2 ml-2">
                      <button onClick={() => setSelectedStudentNames(r.student_name)} className="text-xs text-primary-600 underline font-medium">📋 ดูรายชื่อ</button>
                      <button onClick={() => handlePrintPDF(r)} className="text-xs text-blue-600 font-medium hover:underline">📄 PDF</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {pending.length === 0 && edit.length === 0 && approved.length === 0 && (
          <p className="text-gray-400 text-xs p-2">ไม่มีรายการที่ตรงกับเงื่อนไข</p>
        )}
      </div>

      {/* Admin login */}
      {!loggedInAdmin ? (
        <div className="text-center mb-6">
          <button 
            onClick={() => setShowLoginModal(true)} 
            className="inline-flex items-center gap-2 px-4 py-2 text-sm text-gray-500 hover:text-primary-700 hover:bg-primary-50 rounded-full transition-colors"
          >
            <Lock className="w-4 h-4" /> เข้าสู่ระบบผู้ดูแล
          </button>
        </div>
      ) : (
        <div className="glass-card p-5 mb-6">
          <h3 className="font-semibold text-primary-800 mb-3 flex items-center gap-2">
            <Lock className="w-4 h-4" /> ผู้ดูแลระบบ
          </h3>
          <div>
            <p className="text-primary-700 mb-3 text-sm">เข้าสู่ระบบแล้ว: <span>{loggedInAdmin}</span></p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
              <button onClick={() => navigate('adminStudents')} className="p-4 rounded-2xl border border-white/60 shadow-sm transition-all hover:-translate-y-1 text-primary-800 font-medium flex flex-col items-center gap-2" style={{ background: 'linear-gradient(135deg, var(--color-primary-50), var(--color-primary-100))' }}>
                <Users className="w-6 h-6 text-primary-600" />
                <span className="text-sm">จัดการนักเรียน</span>
              </button>
              <button onClick={() => navigate('adminRequests')} className="p-4 rounded-2xl border border-white/60 shadow-sm transition-all hover:-translate-y-1 text-primary-800 font-medium flex flex-col items-center gap-2" style={{ background: 'linear-gradient(135deg, var(--color-primary-100), var(--color-primary-200))' }}>
                <FileText className="w-6 h-6 text-primary-600" />
                <span className="text-sm">จัดการคำขอ</span>
              </button>
              <button onClick={() => navigate('adminDashboard')} className="p-4 rounded-2xl border border-white/60 shadow-sm transition-all hover:-translate-y-1 text-primary-800 font-medium flex flex-col items-center gap-2" style={{ background: 'linear-gradient(135deg, var(--color-primary-50), white)' }}>
                <BarChart3 className="w-6 h-6 text-primary-600" />
                <span className="text-sm">สรุปผล</span>
              </button>
              <button onClick={() => navigate('adminAdmins')} className="p-4 rounded-2xl border border-white/60 shadow-sm transition-all hover:-translate-y-1 text-primary-800 font-medium flex flex-col items-center gap-2" style={{ background: 'linear-gradient(135deg, white, var(--color-primary-100))' }}>
                <Shield className="w-6 h-6 text-primary-600" />
                <span className="text-sm">จัดการผู้ดูแล</span>
              </button>
              <button onClick={() => navigate('adminSettings')} className="p-4 rounded-2xl border border-white/60 shadow-sm transition-all hover:-translate-y-1 text-primary-800 font-medium flex flex-col items-center gap-2" style={{ background: 'linear-gradient(135deg, var(--color-primary-100), var(--color-primary-50))' }}>
                <Settings className="w-6 h-6 text-primary-600" />
                <span className="text-sm">ตั้งค่าระบบ</span>
              </button>
              <button onClick={handleAdminLogout} className="p-4 rounded-2xl border border-white/60 shadow-sm transition-all hover:-translate-y-1 text-red-700 font-medium flex flex-col items-center gap-2" style={{ background: 'linear-gradient(135deg, #fef2f2, #fee2e2)' }}>
                <LogOut className="w-6 h-6 text-red-500" />
                <span className="text-sm">ออกจากระบบ</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {requests.length === 0 && (
        <MockDataGenerator />
      )}

      <footer className="text-center py-4">
        <p className="text-primary-700 text-xs opacity-70">พัฒนาระบบโดย :: นายมาลีกี เด็งมาซา</p>
      </footer>

      {/* Admin Login Modal */}
      {showLoginModal && (
        <div className="modal-overlay flex" onClick={(e) => {
          if (e.target === e.currentTarget) setShowLoginModal(false);
        }}>
          <div className="modal-content max-w-sm">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-primary-800 flex items-center gap-2">
                <Lock className="w-5 h-5" /> ผู้ดูแลระบบ
              </h3>
              <button onClick={() => setShowLoginModal(false)} className="p-1 rounded-full hover:bg-gray-200">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <input 
                type="email" 
                className="glass-input mb-3" 
                placeholder="อีเมลผู้ดูแล"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
              />
              <input 
                type="password" 
                className="glass-input mb-3" 
                placeholder="รหัสผ่าน"
                value={adminPass}
                onChange={(e) => setAdminPass(e.target.value)}
              />
              <button onClick={handleAdminLogin} className="glass-btn w-full py-3 text-primary-800 font-semibold">เข้าสู่ระบบ</button>
              {loginError && <p className="text-red-500 text-sm mt-2">{loginError}</p>}
            </div>
          </div>
        </div>
      )}

      {/* Student List Modal */}
      {selectedStudentNames !== null && (
        <div className="modal-overlay flex" onClick={(e) => {
          if (e.target === e.currentTarget) setSelectedStudentNames(null);
        }}>
          <div className="modal-content">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-700">รายชื่อนักเรียน</h3>
              <button onClick={() => setSelectedStudentNames(null)} className="p-1 rounded-full hover:bg-gray-200">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              {selectedStudentNames === 'นักเรียนทั้งโรงเรียน' ? (
                <p className="text-center text-primary-700 font-semibold py-4">🏫 นักเรียนทั้งโรงเรียน</p>
              ) : !selectedStudentNames ? (
                <p className="text-gray-400 text-sm">ไม่มีข้อมูล</p>
              ) : (
                selectedStudentNames.split(', ').map((n, i) => (
                  <p key={i} className="py-1 border-b border-gray-100 text-sm">{i+1}. {n}</p>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
