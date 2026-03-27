import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Page } from '../App';
import { Request, SystemSettings } from '../types';
import { updateRequest, deleteRequest } from '../services/db';
import { toast } from 'sonner';

interface AdminRequestsProps {
  navigate: (page: Page, extra?: any) => void;
  requests: Request[];
  settings: SystemSettings;
}

const THAI_MONTHS = ['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];

function toThaiDate(dateStr: string) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return `${d.getDate()} ${THAI_MONTHS[d.getMonth()]} พ.ศ. ${d.getFullYear() + 543}`;
}

export default function AdminRequests({ navigate, requests, settings }: AdminRequestsProps) {
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const sortedRequests = [...requests].sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));

  const handleApprove = async (id: string) => {
    try {
      await updateRequest(id, { status: 'approved' });
      toast.success('อนุมัติแล้ว');
      
      // Call generatePDF logic here if needed
      const r = requests.find(x => x.id === id);
      if (r) generatePDF(r);
    } catch (error) {
      console.error(error);
      toast.error('เกิดข้อผิดพลาด');
    }
  };

  const confirmDelete = async () => {
    if (!pendingDeleteId) return;
    try {
      await deleteRequest(pendingDeleteId);
      toast.success('ลบแล้ว');
    } catch (error) {
      console.error(error);
      toast.error('เกิดข้อผิดพลาด');
    } finally {
      setPendingDeleteId(null);
    }
  };

  const generatePDF = (r: Request) => {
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
        <p>☑ อนุมัติ</p>
      </div>
      <script>window.print()</script>
    </body></html>`;
  
    const w = window.open('', '_blank');
    if (w) { w.document.write(html); w.document.close(); }
  };

  return (
    <div className="page fade-in p-5 max-w-[700px] mx-auto">
      <div className="flex items-center gap-3 mb-4 pt-4">
        <button onClick={() => navigate('home')} className="glass-btn p-2">
          <ArrowLeft className="w-5 h-5 text-primary-600" />
        </button>
        <h2 className="text-lg font-bold text-primary-800">จัดการคำขอเวลาเรียน</h2>
      </div>

      <div className="space-y-3 mb-6">
        {sortedRequests.length === 0 ? (
          <div className="glass-card p-5 text-center text-gray-400">ไม่มีคำขอ</div>
        ) : (
          sortedRequests.map(r => (
            <div key={r.id} className="glass-card p-4 rounded-2xl">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="font-semibold text-gray-800">{r.activity_name || '-'}</p>
                  <p className="text-xs text-gray-500">{r.requester || '-'} | {r.activity_type === 'internal' ? 'ภายใน' : 'ภายนอก'}</p>
                  <p className="text-xs text-gray-400">{toThaiDate(r.start_date)} - {toThaiDate(r.end_date)}</p>
                  <p className="text-xs text-gray-400">{r.location || ''} | {r.student_count || ''} คน</p>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${r.status === 'pending' ? 'badge-pending' : r.status === 'approved' ? 'badge-approved' : 'badge-edit'}`}>
                  {r.status === 'pending' ? 'รออนุมัติ' : r.status === 'approved' ? 'อนุมัติ' : 'แก้ไข'}
                </span>
              </div>
              <div className="flex gap-2 flex-wrap">
                <button onClick={() => navigate('editRequest', r.id)} className="glass-btn px-3 py-1 text-xs text-yellow-700">แก้ไข</button>
                {r.status !== 'approved' && (
                  <button onClick={() => handleApprove(r.id)} className="glass-btn px-3 py-1 text-xs text-primary-700">อนุมัติ</button>
                )}
                <button onClick={() => setPendingDeleteId(r.id)} className="glass-btn px-3 py-1 text-xs text-red-600">ลบ</button>
              </div>
            </div>
          ))
        )}
      </div>

      {pendingDeleteId && (
        <div className="modal-overlay flex" onClick={(e) => {
          if (e.target === e.currentTarget) setPendingDeleteId(null);
        }}>
          <div className="modal-content max-w-[400px] text-center">
            <p className="text-gray-700 mb-6 text-lg">ต้องการลบคำขอนี้?</p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setPendingDeleteId(null)} className="glass-btn px-6 py-2 text-gray-600">ยกเลิก</button>
              <button onClick={confirmDelete} className="glass-btn px-6 py-2 text-white bg-gradient-to-br from-red-500 to-red-600">ยืนยัน</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
