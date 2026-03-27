import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { Page } from '../App';
import { Student, SystemSettings } from '../types';
import { addRequest } from '../services/db';
import { toast } from 'sonner';

interface RequestFormProps {
  navigate: (page: Page) => void;
  formType: 'internal' | 'external';
  students: Student[];
  settings: SystemSettings;
}

export default function RequestForm({ navigate, formType, students, settings }: RequestFormProps) {
  const currentYear = new Date().getFullYear() + 543;
  const currentMonth = new Date().getMonth() + 1;
  const defaultSemester = currentMonth >= 5 && currentMonth <= 10 ? '1' : '2';
  const defaultYear = currentMonth < 5 ? (currentYear - 1).toString() : currentYear.toString();

  const [refDoc, setRefDoc] = useState('');
  const [requester, setRequester] = useState('');
  const [activity, setActivity] = useState('');
  const [startDate, setStartDate] = useState('');
  const [startHour, setStartHour] = useState('08');
  const [startMin, setStartMin] = useState('00');
  const [endDate, setEndDate] = useState('');
  const [endHour, setEndHour] = useState('17');
  const [endMin, setEndMin] = useState('00');
  const [location, setLocation] = useState('');
  const [studentCount, setStudentCount] = useState('');
  
  const [allSchool, setAllSchool] = useState(false);
  const [filterClass, setFilterClass] = useState('');
  const [filterRoom, setFilterRoom] = useState('');
  const [selectedStudents, setSelectedStudents] = useState<Set<string>>(new Set());
  const [selectAllRoom, setSelectAllRoom] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const classes = Array.from(new Set(students.map(s => s.student_class).filter(Boolean))).sort();
  const rooms = filterClass 
    ? Array.from(new Set(students.filter(s => s.student_class === filterClass).map(s => s.student_room).filter(Boolean))).sort((a,b) => Number(a)-Number(b))
    : [];

  const filteredStudents = students.filter(s => {
    if (filterClass && s.student_class !== filterClass) return false;
    if (filterRoom && s.student_room !== filterRoom) return false;
    return true;
  }).sort((a,b) => Number(a.student_number||0) - Number(b.student_number||0));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Set actual size in memory (scaled to account for extra pixel density)
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
    
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, []);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const startDrawing = (e: React.PointerEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const draw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const pos = getPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const getSignatureData = () => {
    const canvas = canvasRef.current;
    if (!canvas) return '';
    const blank = document.createElement('canvas');
    blank.width = canvas.width;
    blank.height = canvas.height;
    return canvas.toDataURL() === blank.toDataURL() ? '' : 'signed';
  };

  const handleSelectAllRoom = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    setSelectAllRoom(checked);
    if (checked) {
      const newSet = new Set(selectedStudents);
      filteredStudents.forEach(s => newSet.add(s.id));
      setSelectedStudents(newSet);
    } else {
      const newSet = new Set(selectedStudents);
      filteredStudents.forEach(s => newSet.delete(s.id));
      setSelectedStudents(newSet);
    }
  };

  const handleStudentToggle = (id: string) => {
    const newSet = new Set(selectedStudents);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedStudents(newSet);
  };

  const getSelectedStudentNames = () => {
    if (allSchool) return 'นักเรียนทั้งโรงเรียน';
    const names: string[] = [];
    students.forEach(s => {
      if (selectedStudents.has(s.id)) {
        names.push(`${s.student_name} (${s.student_class}/${s.student_room})`);
      }
    });
    return names.join(', ');
  };

  const getSelectedStudentIds = () => {
    if (allSchool) return 'ALL';
    return Array.from(selectedStudents).join(',');
  };

  const handleSubmit = async () => {
    if (!requester || !activity || !startDate || !endDate || !studentCount) {
      toast.error('ข้อมูลไม่ครบถ้วน กรุณากรอกข้อมูลที่มีเครื่องหมาย *');
      return;
    }

    if (settings.requireRefDoc && !refDoc) {
      toast.error('กรุณากรอกเลขที่หนังสืออ้างอิง');
      return;
    }

    if (settings.requireLocation && !location) {
      toast.error('กรุณาระบุสถานที่จัดกิจกรรม');
      return;
    }

    setIsSubmitting(true);

    try {
      await addRequest({
        activity_type: formType,
        ref_doc: refDoc,
        requester,
        activity_name: activity,
        start_date: startDate,
        start_hour: startHour,
        start_minute: startMin,
        end_date: endDate,
        end_hour: endHour,
        end_minute: endMin,
        location,
        student_count: studentCount,
        student_ids: getSelectedStudentIds(),
        student_name: getSelectedStudentNames(),
        academic_year: settings.currentAcademicYear || defaultYear,
        semester: settings.currentSemester || defaultSemester,
        all_school: allSchool,
        signature_data: getSignatureData(),
        status: 'pending',
        created_at: new Date().toISOString(),
      });

      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        navigate('home');
      }, 2000);
    } catch (error) {
      console.error(error);
      toast.error('เกิดข้อผิดพลาด กรุณาลองใหม่');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page fade-in p-5 max-w-[600px] mx-auto">
      <div className="flex items-center gap-3 mb-4 pt-4">
        <button onClick={() => navigate('home')} className="glass-btn p-2">
          <ArrowLeft className="w-5 h-5 text-primary-600" />
        </button>
        <h2 className="text-lg font-bold text-primary-800">
          {formType === 'internal' ? 'กิจกรรมภายในโรงเรียน' : 'กิจกรรมภายนอกโรงเรียน'}
        </h2>
      </div>

      <div className="glass-card p-5 mb-4">
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              อ้างถึง หนังสือ/คำสั่งที่ {!settings.requireRefDoc && <span className="text-gray-400">(ไม่บังคับ)</span>}
              {settings.requireRefDoc && <span className="text-red-400">*</span>}
            </label>
            <input type="text" className="glass-input" placeholder="เลขที่หนังสือ/คำสั่ง" value={refDoc} onChange={e => setRefDoc(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">ผู้ขอ (ชื่อ-นามสกุล) <span className="text-red-400">*</span></label>
            <input type="text" className="glass-input" placeholder="ชื่อ-นามสกุล" value={requester} onChange={e => setRequester(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">นำนักเรียนเข้าร่วมกิจกรรม <span className="text-red-400">*</span></label>
            <input type="text" className="glass-input" placeholder="ชื่อกิจกรรม" value={activity} onChange={e => setActivity(e.target.value)} />
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">ระหว่างวันที่ <span className="text-red-400">*</span></label>
              <input type="date" className="glass-input" value={startDate} onChange={e => setStartDate(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">เวลา (ชั่วโมง)</label>
              <select className="glass-select w-full" value={startHour} onChange={e => setStartHour(e.target.value)}>
                {Array.from({length: 10}, (_, i) => i + 8).map(h => (
                  <option key={h} value={String(h).padStart(2,'0')}>{String(h).padStart(2,'0')}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">นาที</label>
              <select className="glass-select w-full" value={startMin} onChange={e => setStartMin(e.target.value)}>
                <option value="00">00</option>
                {Array.from({length: 59}, (_, i) => i + 1).map(m => (
                  <option key={m} value={String(m).padStart(2,'0')}>{String(m).padStart(2,'0')}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">ถึงวันที่ <span className="text-red-400">*</span></label>
              <input type="date" className="glass-input" value={endDate} onChange={e => setEndDate(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">เวลา (ชั่วโมง)</label>
              <select className="glass-select w-full" value={endHour} onChange={e => setEndHour(e.target.value)}>
                {Array.from({length: 10}, (_, i) => i + 8).map(h => (
                  <option key={h} value={String(h).padStart(2,'0')}>{String(h).padStart(2,'0')}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">นาที</label>
              <select className="glass-select w-full" value={endMin} onChange={e => setEndMin(e.target.value)}>
                <option value="00">00</option>
                {Array.from({length: 59}, (_, i) => i + 1).map(m => (
                  <option key={m} value={String(m).padStart(2,'0')}>{String(m).padStart(2,'0')}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              สถานที่จัดกิจกรรม {!settings.requireLocation && <span className="text-gray-400">(ไม่บังคับ)</span>}
              {settings.requireLocation && <span className="text-red-400">*</span>}
            </label>
            <input type="text" className="glass-input" placeholder="สถานที่" value={location} onChange={e => setLocation(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">จำนวนนักเรียน <span className="text-red-400">*</span></label>
            <input type="number" className="glass-input" placeholder="จำนวน" value={studentCount} onChange={e => setStudentCount(e.target.value)} />
          </div>

          {/* Student selection */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">รายชื่อนักเรียน</label>
            <div className="flex items-center gap-2 mb-2">
              <input type="checkbox" id="fAllSchool" checked={allSchool} onChange={e => setAllSchool(e.target.checked)} />
              <label htmlFor="fAllSchool" className="text-sm text-gray-600 cursor-pointer">เลือกนักเรียนทั้งโรงเรียน</label>
            </div>
            
            {!allSchool ? (
              <div id="studentSelectionArea">
                <div className="flex gap-2 mb-2">
                  <select className="glass-select flex-1" value={filterClass} onChange={e => { setFilterClass(e.target.value); setFilterRoom(''); }}>
                    <option value="">-- เลือกชั้น --</option>
                    {classes.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <select className="glass-select flex-1" value={filterRoom} onChange={e => setFilterRoom(e.target.value)}>
                    <option value="">-- เลือกห้อง --</option>
                    {rooms.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                
                {filterClass && filterRoom && (
                  <div className="flex items-center gap-2 mb-2">
                    <input type="checkbox" id="fSelectAllRoom" checked={selectAllRoom} onChange={handleSelectAllRoom} />
                    <label htmlFor="fSelectAllRoom" className="text-sm text-gray-600 cursor-pointer">เลือกทั้งห้อง</label>
                  </div>
                )}
                
                <div className="max-h-48 overflow-y-auto space-y-1 p-2 bg-white/30 rounded-xl">
                  {(!filterClass && !filterRoom) ? (
                    <p className="text-gray-400 text-xs p-2">เลือกชั้นและห้องเพื่อแสดงรายชื่อ</p>
                  ) : filteredStudents.length === 0 ? (
                    <p className="text-gray-400 text-xs p-2">ไม่พบนักเรียน</p>
                  ) : (
                    filteredStudents.map(s => (
                      <label key={s.id} className="flex items-center gap-2 p-1 rounded hover:bg-white/30 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={selectedStudents.has(s.id)}
                          onChange={() => handleStudentToggle(s.id)}
                        />
                        <span className="text-sm">{s.student_number ? s.student_number + '. ' : ''}{s.student_name} ({s.student_class}/{s.student_room})</span>
                      </label>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div className="p-3 text-center text-primary-700 font-semibold">
                🏫 นักเรียนทั้งโรงเรียน
              </div>
            )}
            
            <div className="mt-2 text-xs text-gray-500">
              {allSchool ? 'เลือก: นักเรียนทั้งโรงเรียน' : selectedStudents.size > 0 ? `เลือกแล้ว ${selectedStudents.size} คน` : ''}
            </div>
          </div>

          {/* Signature */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">เซ็นชื่อ</label>
            <canvas 
              ref={canvasRef}
              className="sig-canvas w-full h-[150px]"
              onPointerDown={startDrawing}
              onPointerMove={draw}
              onPointerUp={stopDrawing}
              onPointerLeave={stopDrawing}
            />
            <div className="flex gap-2 mt-2">
              <button onClick={clearSignature} className="glass-btn px-4 py-1 text-sm text-gray-600">ล้างลายเซ็น</button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-3 mb-8">
        <button onClick={() => navigate('home')} className="glass-btn flex-1 py-3 text-gray-600 font-semibold flex items-center justify-center gap-2">
          <ArrowLeft className="w-4 h-4" /> ย้อนกลับ
        </button>
        <button 
          onClick={handleSubmit} 
          disabled={isSubmitting}
          className="glass-btn flex-1 py-3 text-white font-semibold flex items-center justify-center gap-2 bg-gradient-to-br from-primary-500 to-primary-600 disabled:opacity-50"
        >
          <Check className="w-4 h-4" /> {isSubmitting ? 'กำลังบันทึก...' : 'ยืนยันการขอ'}
        </button>
      </div>

      {showSuccess && (
        <div className="modal-overlay flex">
          <div className="glass-card p-10 text-center pop-in">
            <svg width="80" height="80" viewBox="0 0 80 80" className="mx-auto mb-4">
              <circle cx="40" cy="40" r="36" fill="none" stroke="currentColor" className="text-primary-500" strokeWidth="4" opacity="0.3" />
              <circle cx="40" cy="40" r="36" fill="currentColor" className="text-primary-500/10" />
              <path d="M24 42 L35 53 L56 28" fill="none" stroke="currentColor" className="text-primary-500" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="50" style={{strokeDashoffset: 50, animation: 'checkDraw 0.6s 0.3s ease forwards'}} />
            </svg>
            <p className="text-xl font-semibold text-primary-700">บันทึกข้อมูลแล้ว</p>
            <p className="text-gray-500 mt-2 text-sm">ข้อมูลการขอเวลาเรียนถูกบันทึกเรียบร้อย</p>
          </div>
        </div>
      )}
    </div>
  );
}
