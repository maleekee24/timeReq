import React, { useState } from 'react';
import { ArrowLeft, Download, FileText, Table } from 'lucide-react';
import { Page } from '../App';
import { Request, SystemSettings } from '../types';
import { format } from 'date-fns';
import { th } from 'date-fns/locale';
import { toast } from 'sonner';
import Papa from 'papaparse';

interface AdminDashboardProps {
  navigate: (page: Page) => void;
  requests: Request[];
  settings: SystemSettings;
}

export default function AdminDashboard({ navigate, requests, settings }: AdminDashboardProps) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'internal' | 'external'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'edit'>('all');
  const [filterYear, setFilterYear] = useState('all');
  const [filterSemester, setFilterSemester] = useState('all');

  // Get unique academic years from requests
  const availableYears = Array.from(new Set(requests.map(r => r.academic_year).filter(Boolean))).sort().reverse();

  const filteredRequests = requests.filter(r => {
    let matchDate = true;
    if (startDate && endDate) {
      matchDate = r.start_date >= startDate && r.start_date <= endDate;
    } else if (startDate) {
      matchDate = r.start_date >= startDate;
    } else if (endDate) {
      matchDate = r.start_date <= endDate;
    }

    const matchType = filterType === 'all' || r.activity_type === filterType;
    const matchStatus = filterStatus === 'all' || r.status === filterStatus;
    const matchYear = filterYear === 'all' || r.academic_year === filterYear;
    const matchSemester = filterSemester === 'all' || r.semester === filterSemester;

    return matchDate && matchType && matchStatus && matchYear && matchSemester;
  });

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'รออนุมัติ';
      case 'approved': return 'อนุมัติ';
      case 'edit': return 'แก้ไข';
      default: return status;
    }
  };

  const getTypeText = (type: string) => {
    return type === 'internal' ? 'ภายใน' : 'ภายนอก';
  };

  const handleDownloadPDF = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('กรุณาอนุญาต Pop-up เพื่อพิมพ์รายงาน');
      return;
    }

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>รายงานสรุปการขอเวลาเรียน</title>
        <style>
          * { font-family: 'Prompt', Tahoma, sans-serif; margin: 0; padding: 0; box-sizing: border-box; }
          body { padding: 40px; max-width: 1000px; margin: 0 auto; color: #000; }
          h2 { text-align: center; margin-bottom: 8px; font-size: 20px; }
          .subtitle { text-align: center; font-size: 14px; margin-bottom: 4px; }
          .date-range { text-align: center; font-size: 14px; margin-bottom: 24px; color: #444; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 13px; }
          th, td { border: 1px solid #000; padding: 8px; text-align: left; }
          th { background-color: #f0f0f0; text-align: center; }
          .text-center { text-align: center; }
          .footer { text-align: right; font-size: 12px; color: #666; margin-top: 20px; }
          @media print {
            body { padding: 20px; }
            th { background-color: #f0f0f0 !important; -webkit-print-color-adjust: exact; }
          }
        </style>
      </head>
      <body>
        <h2>รายงานสรุปการขอเวลาเรียนเข้าร่วมกิจกรรม</h2>
        <div class="subtitle">${settings.schoolName}</div>
        <div class="date-range">
          ${startDate && endDate ? `ตั้งแต่วันที่ ${format(new Date(startDate), 'dd MMM yyyy', {locale: th})} ถึง ${format(new Date(endDate), 'dd MMM yyyy', {locale: th})}` : 
            startDate ? `ตั้งแต่วันที่ ${format(new Date(startDate), 'dd MMM yyyy', {locale: th})}` :
            endDate ? `ถึงวันที่ ${format(new Date(endDate), 'dd MMM yyyy', {locale: th})}` : 'ข้อมูลทั้งหมด'}
        </div>
        
        <table>
          <thead>
            <tr>
              <th>วันที่เริ่ม</th>
              <th>ผู้ขอ</th>
              <th>กิจกรรม</th>
              <th>ประเภท</th>
              <th>จำนวน (คน)</th>
              <th>สถานะ</th>
            </tr>
          </thead>
          <tbody>
            ${filteredRequests.length > 0 ? filteredRequests.map(r => `
              <tr>
                <td class="text-center">${r.start_date ? format(new Date(r.start_date), 'dd/MM/yyyy') : '-'}</td>
                <td>${r.requester}</td>
                <td>${r.activity_name}</td>
                <td class="text-center">${getTypeText(r.activity_type)}</td>
                <td class="text-center">${r.student_count}</td>
                <td class="text-center">${getStatusText(r.status)}</td>
              </tr>
            `).join('') : `
              <tr>
                <td colspan="6" class="text-center" style="padding: 20px; color: #666;">ไม่มีข้อมูล</td>
              </tr>
            `}
          </tbody>
        </table>
        
        <div class="footer">
          พิมพ์เมื่อ: ${format(new Date(), 'dd MMM yyyy HH:mm', {locale: th})}
        </div>
        
        <script>
          window.onload = () => {
            window.print();
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
  };

  const handleDownloadCSV = () => {
    if (filteredRequests.length === 0) return;

    const data = filteredRequests.map(r => ({
      'รหัสคำขอ': r.id,
      'วันที่ยื่นคำขอ': r.created_at ? format(new Date(r.created_at), 'dd/MM/yyyy HH:mm:ss') : '-',
      'ปีการศึกษา': r.academic_year || '-',
      'ภาคเรียน': r.semester || '-',
      'ประเภทกิจกรรม': getTypeText(r.activity_type),
      'อ้างถึงเอกสาร': r.ref_doc || '-',
      'ชื่อผู้ขอ': r.requester,
      'ชื่อกิจกรรม': r.activity_name,
      'สถานที่': r.location || '-',
      'วันที่เริ่ม': r.start_date,
      'เวลาเริ่ม': `${r.start_hour}:${r.start_minute}`,
      'วันที่สิ้นสุด': r.end_date,
      'เวลาสิ้นสุด': `${r.end_hour}:${r.end_minute}`,
      'จำนวนนักเรียน': r.student_count,
      'นักเรียนทั้งโรงเรียน': r.all_school ? 'ใช่' : 'ไม่ใช่',
      'รายชื่อนักเรียน': r.student_name,
      'รหัสนักเรียน (IDs)': r.student_ids || '-',
      'สถานะการอนุมัติ': getStatusText(r.status),
    }));

    const csv = Papa.unparse(data);
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `รายงานสรุป_${format(new Date(), 'yyyyMMdd_HHmm')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('ดาวน์โหลดไฟล์ CSV สำเร็จ');
  };

  return (
    <div className="page fade-in p-5 max-w-[800px] mx-auto">
      <div className="flex items-center justify-between mb-4 pt-4">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('home')} className="glass-btn p-2">
            <ArrowLeft className="w-5 h-5 text-primary-600" />
          </button>
          <h2 className="text-lg font-bold text-primary-800">สรุปผลและรายงาน</h2>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleDownloadCSV} 
            disabled={filteredRequests.length === 0}
            className="glass-btn px-4 py-2 flex items-center gap-2 text-primary-700 bg-white hover:bg-primary-50 disabled:opacity-50"
          >
            <Table className="w-4 h-4" />
            ดาวน์โหลด CSV
          </button>
          <button 
            onClick={handleDownloadPDF} 
            disabled={filteredRequests.length === 0}
            className="glass-btn px-4 py-2 flex items-center gap-2 text-white bg-gradient-to-br from-primary-500 to-primary-600 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            พิมพ์ / PDF
          </button>
        </div>
      </div>

      <div className="glass-card p-5 mb-6">
        <h3 className="font-medium text-gray-700 mb-3">ตัวกรองข้อมูล</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-3">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">ปีการศึกษา</label>
            <select className="glass-select w-full text-sm py-1.5" value={filterYear} onChange={e => setFilterYear(e.target.value)}>
              <option value="all">ทั้งหมด</option>
              {availableYears.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">ภาคเรียน</label>
            <select className="glass-select w-full text-sm py-1.5" value={filterSemester} onChange={e => setFilterSemester(e.target.value)}>
              <option value="all">ทั้งหมด</option>
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">ฤดูร้อน</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">ประเภทกิจกรรม</label>
            <select className="glass-select w-full text-sm py-1.5" value={filterType} onChange={e => setFilterType(e.target.value as any)}>
              <option value="all">ทั้งหมด</option>
              <option value="internal">ภายในโรงเรียน</option>
              <option value="external">ภายนอกโรงเรียน</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">ตั้งแต่วันที่</label>
            <input type="date" className="glass-input w-full text-sm py-1.5" value={startDate} onChange={e => setStartDate(e.target.value)} />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">ถึงวันที่</label>
            <input type="date" className="glass-input w-full text-sm py-1.5" value={endDate} onChange={e => setEndDate(e.target.value)} />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">สถานะ</label>
            <select className="glass-select w-full text-sm py-1.5" value={filterStatus} onChange={e => setFilterStatus(e.target.value as any)}>
              <option value="all">ทั้งหมด</option>
              <option value="pending">รออนุมัติ</option>
              <option value="approved">อนุมัติแล้ว</option>
              <option value="edit">แก้ไข</option>
            </select>
          </div>
        </div>
      </div>

      <div className="glass-card p-5 overflow-x-auto">
        {/* Visible table */}
        <h3 className="font-medium text-gray-700 mb-3 flex items-center gap-2">
          <FileText className="w-4 h-4" /> รายการทั้งหมด ({filteredRequests.length})
        </h3>
        <div className="min-w-[600px]">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-600 bg-white/50 border-b border-gray-200">
              <tr>
                <th className="p-2 font-medium">วันที่เริ่ม</th>
                <th className="p-2 font-medium">ผู้ขอ</th>
                <th className="p-2 font-medium">กิจกรรม</th>
                <th className="p-2 font-medium">ประเภท</th>
                <th className="p-2 font-medium">สถานะ</th>
              </tr>
            </thead>
            <tbody>
              {filteredRequests.map(r => (
                <tr key={r.id} className="border-b border-gray-100 hover:bg-white/30">
                  <td className="p-2">{r.start_date ? format(new Date(r.start_date), 'dd/MM/yyyy') : '-'}</td>
                  <td className="p-2">{r.requester}</td>
                  <td className="p-2">{r.activity_name}</td>
                  <td className="p-2">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${r.activity_type === 'internal' ? 'bg-primary-100 text-primary-700' : 'bg-blue-100 text-blue-700'}`}>
                      {getTypeText(r.activity_type)}
                    </span>
                  </td>
                  <td className="p-2">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${
                      r.status === 'approved' ? 'bg-primary-100 text-primary-700' : 
                      r.status === 'edit' ? 'bg-yellow-100 text-yellow-700' : 
                      'bg-red-100 text-red-700'
                    }`}>
                      {getStatusText(r.status)}
                    </span>
                  </td>
                </tr>
              ))}
              {filteredRequests.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-gray-500">ไม่มีข้อมูลที่ตรงกับเงื่อนไข</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
