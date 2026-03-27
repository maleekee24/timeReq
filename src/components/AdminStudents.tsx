import React, { useState, useRef } from 'react';
import { ArrowLeft, Trash2, Upload } from 'lucide-react';
import { Page } from '../App';
import { Student } from '../types';
import { addStudent, deleteStudent } from '../services/db';
import { toast } from 'sonner';
import Papa from 'papaparse';

interface AdminStudentsProps {
  navigate: (page: Page) => void;
  students: Student[];
}

export default function AdminStudents({ navigate, students }: AdminStudentsProps) {
  const [name, setName] = useState('');
  const [number, setNumber] = useState('');
  const [studentClass, setStudentClass] = useState('');
  const [room, setRoom] = useState('');
  
  const [filterClass, setFilterClass] = useState('');
  const [filterRoom, setFilterRoom] = useState('');

  const [isAdding, setIsAdding] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const classes = Array.from(new Set(students.map(s => s.student_class).filter(Boolean))).sort();
  const rooms = filterClass 
    ? Array.from(new Set(students.filter(s => s.student_class === filterClass).map(s => s.student_room).filter(Boolean))).sort((a,b) => Number(a)-Number(b))
    : [];

  let filteredStudents = students;
  if (filterClass) filteredStudents = filteredStudents.filter(s => s.student_class === filterClass);
  if (filterRoom) filteredStudents = filteredStudents.filter(s => s.student_room === filterRoom);
  
  filteredStudents.sort((a,b) => 
    (a.student_class||'').localeCompare(b.student_class||'') || 
    Number(a.student_room||0)-Number(b.student_room||0) || 
    Number(a.student_number||0)-Number(b.student_number||0)
  );

  const handleAddStudent = async () => {
    if (!name || !studentClass || !room) {
      toast.error('กรุณากรอกข้อมูลให้ครบ');
      return;
    }

    setIsAdding(true);
    try {
      await addStudent({
        student_name: name,
        student_class: studentClass,
        student_room: room,
        student_number: number,
      });
      toast.success('เพิ่มนักเรียนแล้ว');
      setName('');
      setNumber('');
    } catch (error) {
      console.error(error);
      toast.error('เกิดข้อผิดพลาด');
    } finally {
      setIsAdding(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        try {
          let importedCount = 0;
          for (const row of results.data as any[]) {
            // Map possible column names
            const sName = row['ชื่อ-นามสกุล'] || row['ชื่อ'] || row['name'] || row['student_name'];
            const sClass = row['ชั้น'] || row['class'] || row['student_class'];
            const sRoom = row['ห้อง'] || row['room'] || row['student_room'];
            const sNumber = row['เลขที่'] || row['number'] || row['student_number'] || '';

            if (sName && sClass && sRoom) {
              await addStudent({
                student_name: String(sName).trim(),
                student_class: String(sClass).trim(),
                student_room: String(sRoom).trim(),
                student_number: String(sNumber).trim(),
              });
              importedCount++;
            }
          }
          toast.success(`นำเข้าข้อมูลสำเร็จ ${importedCount} รายการ`);
        } catch (error) {
          console.error(error);
          toast.error('เกิดข้อผิดพลาดในการนำเข้าข้อมูล');
        } finally {
          setIsImporting(false);
          if (fileInputRef.current) fileInputRef.current.value = '';
        }
      },
      error: (error) => {
        console.error(error);
        toast.error('ไม่สามารถอ่านไฟล์ CSV ได้');
        setIsImporting(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    });
  };

  const confirmDelete = async () => {
    if (!pendingDeleteId) return;
    try {
      await deleteStudent(pendingDeleteId);
      toast.success('ลบแล้ว');
    } catch (error) {
      console.error(error);
      toast.error('เกิดข้อผิดพลาด');
    } finally {
      setPendingDeleteId(null);
    }
  };

  return (
    <div className="page fade-in p-5 max-w-[600px] mx-auto">
      <div className="flex items-center justify-between mb-4 pt-4">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('home')} className="glass-btn p-2">
            <ArrowLeft className="w-5 h-5 text-primary-600" />
          </button>
          <h2 className="text-lg font-bold text-primary-800">จัดการข้อมูลนักเรียน</h2>
        </div>
        <div>
          <input 
            type="file" 
            accept=".csv" 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleFileUpload}
          />
          <button 
            onClick={() => fileInputRef.current?.click()} 
            disabled={isImporting}
            className="glass-btn px-3 py-2 flex items-center gap-2 text-sm text-primary-700 font-medium disabled:opacity-50"
          >
            <Upload className="w-4 h-4" />
            {isImporting ? 'กำลังนำเข้า...' : 'นำเข้า CSV'}
          </button>
        </div>
      </div>

      <div className="glass-card p-5 mb-4">
        <h3 className="font-medium text-gray-700 mb-3">เพิ่มนักเรียน</h3>
        <div className="grid grid-cols-2 gap-2 mb-2">
          <input type="text" className="glass-input" placeholder="ชื่อ-นามสกุล" value={name} onChange={e => setName(e.target.value)} />
          <input type="text" className="glass-input" placeholder="เลขที่" value={number} onChange={e => setNumber(e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-2 mb-3">
          <select className="glass-select w-full" value={studentClass} onChange={e => setStudentClass(e.target.value)}>
            <option value="">ชั้น</option>
            <option>ม.1</option><option>ม.2</option><option>ม.3</option><option>ม.4</option><option>ม.5</option><option>ม.6</option>
          </select>
          <input type="text" className="glass-input" placeholder="ห้อง (เช่น 1, 2)" value={room} onChange={e => setRoom(e.target.value)} />
        </div>
        <button onClick={handleAddStudent} disabled={isAdding} className="glass-btn w-full py-2 text-primary-800 font-medium disabled:opacity-50">
          {isAdding ? 'กำลังเพิ่ม...' : 'เพิ่มนักเรียน'}
        </button>
      </div>

      <div className="glass-card p-5 mb-6">
        <h3 className="font-medium text-gray-700 mb-3">รายชื่อนักเรียน ({filteredStudents.length})</h3>
        <div className="flex gap-2 mb-3">
          <select className="glass-select flex-1" value={filterClass} onChange={e => { setFilterClass(e.target.value); setFilterRoom(''); }}>
            <option value="">ทุกชั้น</option>
            {classes.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select className="glass-select flex-1" value={filterRoom} onChange={e => setFilterRoom(e.target.value)}>
            <option value="">ทุกห้อง</option>
            {rooms.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {filteredStudents.length === 0 ? (
            <p className="text-gray-400 text-sm">ไม่มีข้อมูลนักเรียน</p>
          ) : (
            filteredStudents.map(s => (
              <div key={s.id} className="flex items-center justify-between p-2 rounded-xl hover:bg-white/30">
                <span className="text-sm">
                  {s.student_number ? s.student_number + '. ' : ''}{s.student_name} <span className="text-gray-400">({s.student_class}/{s.student_room})</span>
                </span>
                <button onClick={() => setPendingDeleteId(s.id)} className="text-red-400 hover:text-red-600 p-1">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {pendingDeleteId && (
        <div className="modal-overlay flex" onClick={(e) => {
          if (e.target === e.currentTarget) setPendingDeleteId(null);
        }}>
          <div className="modal-content max-w-[400px] text-center">
            <p className="text-gray-700 mb-6 text-lg">ต้องการลบนักเรียนนี้?</p>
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
