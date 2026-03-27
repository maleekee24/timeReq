import React, { useState } from 'react';
import { addStudent, addRequest } from '../services/db';
import { toast } from 'sonner';

export default function MockDataGenerator() {
  const [isGenerating, setIsGenerating] = useState(false);

  const generateMockData = async () => {
    setIsGenerating(true);
    try {
      // Create mock students
      const mockStudents = [
        { student_name: 'นายสมชาย ใจดี', student_class: 'ม.1', student_room: '1', student_number: '1' },
        { student_name: 'ด.ช.รักเรียน เพียรศึกษา', student_class: 'ม.1', student_room: '1', student_number: '2' },
        { student_name: 'ด.ญ.สวยงาม นามไพเราะ', student_class: 'ม.1', student_room: '2', student_number: '1' },
        { student_name: 'นายก้องเกียรติ เกรียงไกร', student_class: 'ม.2', student_room: '1', student_number: '1' },
        { student_name: 'นางสาวสุดสวย รวยเสน่ห์', student_class: 'ม.3', student_room: '1', student_number: '1' },
        { student_name: 'นายมานะ อดทน', student_class: 'ม.4', student_room: '1', student_number: '1' },
        { student_name: 'นางสาวปิติ ยินดี', student_class: 'ม.5', student_room: '1', student_number: '1' },
        { student_name: 'นายชูใจ ไชโย', student_class: 'ม.6', student_room: '1', student_number: '1' },
      ];

      for (const student of mockStudents) {
        await addStudent(student);
      }

      // Create mock requests
      const today = new Date().toISOString().split('T')[0];
      const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

      const mockRequests = [
        {
          activity_type: 'internal' as const,
          ref_doc: 'ศธ 1234/2567',
          requester: 'ครูสมปอง ทองดี',
          activity_name: 'อบรมคุณธรรมจริยธรรม',
          start_date: today,
          start_hour: '08',
          start_minute: '30',
          end_date: today,
          end_hour: '16',
          end_minute: '00',
          location: 'หอประชุมโรงเรียน',
          student_count: '2',
          student_ids: 'mock1,mock2',
          student_name: 'นายสมชาย ใจดี (ม.1/1), ด.ช.รักเรียน เพียรศึกษา (ม.1/1)',
          all_school: false,
          signature_data: 'signed',
          status: 'pending' as const,
          created_at: new Date().toISOString(),
        },
        {
          activity_type: 'external' as const,
          ref_doc: '',
          requester: 'ครูใจดี มีเมตตา',
          activity_name: 'แข่งขันตอบปัญหาวิชาการ',
          start_date: tomorrow,
          start_hour: '09',
          start_minute: '00',
          end_date: tomorrow,
          end_hour: '15',
          end_minute: '00',
          location: 'มหาวิทยาลัยราชภัฏยะลา',
          student_count: '1',
          student_ids: 'mock3',
          student_name: 'นางสาวสุดสวย รวยเสน่ห์ (ม.3/1)',
          all_school: false,
          signature_data: 'signed',
          status: 'approved' as const,
          created_at: new Date(Date.now() - 3600000).toISOString(),
        },
        {
          activity_type: 'internal' as const,
          ref_doc: 'วช 001/2567',
          requester: 'ครูวิทยา ศาสตร์',
          activity_name: 'สัปดาห์วิทยาศาสตร์',
          start_date: yesterday,
          start_hour: '08',
          start_minute: '00',
          end_date: yesterday,
          end_hour: '16',
          end_minute: '00',
          location: 'ลานกิจกรรม',
          student_count: '800',
          student_ids: 'ALL',
          student_name: 'นักเรียนทั้งโรงเรียน',
          all_school: true,
          signature_data: 'signed',
          status: 'edit' as const,
          created_at: new Date(Date.now() - 7200000).toISOString(),
        }
      ];

      for (const request of mockRequests) {
        await addRequest(request);
      }

      toast.success('สร้างข้อมูลจำลองสำเร็จ');
    } catch (error) {
      console.error(error);
      toast.error('เกิดข้อผิดพลาดในการสร้างข้อมูลจำลอง');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="glass-card p-5 mb-6 text-center">
      <h3 className="font-semibold text-primary-800 mb-2">ข้อมูลจำลอง (Mock Data)</h3>
      <p className="text-sm text-gray-600 mb-4">คลิกเพื่อสร้างข้อมูลจำลองสำหรับทดสอบระบบ (นักเรียน 8 คน, คำขอ 3 รายการ)</p>
      <button 
        onClick={generateMockData} 
        disabled={isGenerating}
        className="glass-btn px-6 py-2 text-primary-800 font-medium disabled:opacity-50"
      >
        {isGenerating ? 'กำลังสร้าง...' : 'สร้างข้อมูลจำลอง'}
      </button>
    </div>
  );
}
