import React, { useState } from 'react';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { Page } from '../App';
import { Admin } from '../types';
import { addAdmin, deleteAdmin } from '../services/db';
import { toast } from 'sonner';

interface AdminAdminsProps {
  navigate: (page: Page) => void;
  admins: Admin[];
}

export default function AdminAdmins({ navigate, admins }: AdminAdminsProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const handleAddAdmin = async () => {
    if (!email || !password) {
      toast.error('กรุณากรอกข้อมูล');
      return;
    }

    setIsAdding(true);
    try {
      await addAdmin({
        admin_user: email,
        admin_pass: password,
      });
      toast.success('เพิ่มผู้ดูแลแล้ว');
      setEmail('');
      setPassword('');
    } catch (error) {
      console.error(error);
      toast.error('เกิดข้อผิดพลาด');
    } finally {
      setIsAdding(false);
    }
  };

  const confirmDelete = async () => {
    if (!pendingDeleteId) return;
    try {
      await deleteAdmin(pendingDeleteId);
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
      <div className="flex items-center gap-3 mb-4 pt-4">
        <button onClick={() => navigate('home')} className="glass-btn p-2">
          <ArrowLeft className="w-5 h-5 text-primary-600" />
        </button>
        <h2 className="text-lg font-bold text-primary-800">จัดการผู้ดูแลระบบ</h2>
      </div>

      <div className="glass-card p-5 mb-4">
        <h3 className="font-medium text-gray-700 mb-3">เพิ่มผู้ดูแล</h3>
        <input 
          type="email" 
          className="glass-input mb-2" 
          placeholder="อีเมล" 
          value={email} 
          onChange={e => setEmail(e.target.value)} 
        />
        <input 
          type="password" 
          className="glass-input mb-3" 
          placeholder="รหัสผ่าน" 
          value={password} 
          onChange={e => setPassword(e.target.value)} 
        />
        <button 
          onClick={handleAddAdmin} 
          disabled={isAdding} 
          className="glass-btn w-full py-2 text-primary-800 font-medium disabled:opacity-50"
        >
          {isAdding ? 'กำลังเพิ่ม...' : 'เพิ่มผู้ดูแล'}
        </button>
      </div>

      <div className="glass-card p-5 mb-6">
        <h3 className="font-medium text-gray-700 mb-3">รายชื่อผู้ดูแล</h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between p-2 rounded-xl bg-primary-50/50">
            <span className="text-sm">maleekee@swyl.ac.th <span className="text-gray-400">(ผู้ดูแลหลัก)</span></span>
          </div>
          {admins.map(a => (
            <div key={a.id} className="flex items-center justify-between p-2 rounded-xl hover:bg-white/30">
              <span className="text-sm">{a.admin_user}</span>
              <button onClick={() => setPendingDeleteId(a.id)} className="text-red-400 hover:text-red-600 p-1">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {pendingDeleteId && (
        <div className="modal-overlay flex" onClick={(e) => {
          if (e.target === e.currentTarget) setPendingDeleteId(null);
        }}>
          <div className="modal-content max-w-[400px] text-center">
            <p className="text-gray-700 mb-6 text-lg">ต้องการลบผู้ดูแลนี้?</p>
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
