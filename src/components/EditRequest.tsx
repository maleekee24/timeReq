import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Page } from '../App';
import { Request } from '../types';
import { updateRequest } from '../services/db';
import { toast } from 'sonner';

interface EditRequestProps {
  navigate: (page: Page, extra?: any) => void;
  request?: Request;
}

export default function EditRequest({ navigate, request }: EditRequestProps) {
  const [refDoc, setRefDoc] = useState('');
  const [academicYear, setAcademicYear] = useState('');
  const [semester, setSemester] = useState('');
  const [requester, setRequester] = useState('');
  const [activity, setActivity] = useState('');
  const [location, setLocation] = useState('');
  const [studentCount, setStudentCount] = useState('');
  const [status, setStatus] = useState<'pending' | 'approved' | 'edit'>('pending');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (request) {
      setRefDoc(request.ref_doc || '');
      setAcademicYear(request.academic_year || '');
      setSemester(request.semester || '');
      setRequester(request.requester || '');
      setActivity(request.activity_name || '');
      setLocation(request.location || '');
      setStudentCount(request.student_count || '');
      setStatus(request.status || 'pending');
    }
  }, [request]);

  const handleSave = async () => {
    if (!request) return;
    setIsSaving(true);
    try {
      await updateRequest(request.id, {
        ref_doc: refDoc,
        academic_year: academicYear,
        semester: semester,
        requester,
        activity_name: activity,
        location,
        student_count: studentCount,
        status,
      });
      toast.success('บันทึกการแก้ไขแล้ว');
      navigate('adminRequests');
    } catch (error) {
      console.error(error);
      toast.error('เกิดข้อผิดพลาด');
    } finally {
      setIsSaving(false);
    }
  };

  if (!request) {
    return (
      <div className="page fade-in p-5 max-w-[600px] mx-auto text-center">
        <p>ไม่พบข้อมูลคำขอ</p>
        <button onClick={() => navigate('adminRequests')} className="glass-btn px-4 py-2 mt-4">กลับ</button>
      </div>
    );
  }

  return (
    <div className="page fade-in p-5 max-w-[600px] mx-auto">
      <div className="flex items-center gap-3 mb-4 pt-4">
        <button onClick={() => navigate('adminRequests')} className="glass-btn p-2">
          <ArrowLeft className="w-5 h-5 text-primary-600" />
        </button>
        <h2 className="text-lg font-bold text-primary-800">แก้ไขคำขอ</h2>
      </div>

      <div className="glass-card p-5 mb-4">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">ปีการศึกษา</label>
              <input type="text" className="glass-input" value={academicYear} onChange={e => setAcademicYear(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">ภาคเรียน</label>
              <select className="glass-select w-full" value={semester} onChange={e => setSemester(e.target.value)}>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">ฤดูร้อน</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">อ้างถึง</label>
            <input type="text" className="glass-input" value={refDoc} onChange={e => setRefDoc(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">ผู้ขอ</label>
            <input type="text" className="glass-input" value={requester} onChange={e => setRequester(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">กิจกรรม</label>
            <input type="text" className="glass-input" value={activity} onChange={e => setActivity(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">สถานที่</label>
            <input type="text" className="glass-input" value={location} onChange={e => setLocation(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">จำนวนนักเรียน</label>
            <input type="number" className="glass-input" value={studentCount} onChange={e => setStudentCount(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">สถานะ</label>
            <select className="glass-select w-full" value={status} onChange={e => setStatus(e.target.value as any)}>
              <option value="pending">รออนุมัติ</option>
              <option value="approved">อนุมัติ</option>
              <option value="edit">แก้ไข</option>
            </select>
          </div>
        </div>
      </div>

      <button 
        onClick={handleSave} 
        disabled={isSaving}
        className="glass-btn w-full py-3 text-white font-semibold mb-6 bg-gradient-to-br from-primary-500 to-primary-600 disabled:opacity-50"
      >
        {isSaving ? 'กำลังบันทึก...' : 'บันทึกการแก้ไข'}
      </button>
    </div>
  );
}
