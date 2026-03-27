import React, { useState } from 'react';
import { ArrowLeft, Save, Settings, Palette, FileText, Image, Building } from 'lucide-react';
import { Page } from '../App';
import { SystemSettings } from '../types';
import { saveSettings } from '../services/db';
import { toast } from 'sonner';

interface AdminSettingsProps {
  navigate: (page: Page) => void;
  settings: SystemSettings;
}

export default function AdminSettings({ navigate, settings }: AdminSettingsProps) {
  const [formData, setFormData] = useState<SystemSettings>(settings);
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const target = e.target;
    const value = target.type === 'checkbox' ? (target as HTMLInputElement).checked : target.value;
    const name = target.name;
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await saveSettings(formData);
      toast.success('บันทึกการตั้งค่าสำเร็จ');
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('เกิดข้อผิดพลาดในการบันทึกการตั้งค่า');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="page fade-in p-5 max-w-[800px] mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <button 
          onClick={() => navigate('home')} 
          className="p-2 bg-white rounded-full shadow-sm text-primary-700 hover:bg-primary-50 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-xl font-bold text-primary-800 flex items-center gap-2">
          <Settings className="w-6 h-6" /> ตั้งค่าระบบ
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-primary-800 mb-4 flex items-center gap-2 border-b border-primary-100 pb-2">
            <Building className="w-5 h-5" /> ข้อมูลโรงเรียน
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-primary-800 mb-1">ชื่อโรงเรียน</label>
              <input 
                type="text" 
                name="schoolName"
                value={formData.schoolName}
                onChange={handleChange}
                className="glass-input w-full"
                placeholder="เช่น โรงเรียนเฉลิมพระเกียรติสมเด็จพระศรีนครินทร์ ยะลา"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-primary-800 mb-1">URL โลโก้โรงเรียน</label>
              <input 
                type="url" 
                name="logoUrl"
                value={formData.logoUrl}
                onChange={handleChange}
                className="glass-input w-full"
                placeholder="https://example.com/logo.png"
              />
              <p className="text-xs text-gray-500 mt-1">ใส่ลิงก์รูปภาพโลโก้ของโรงเรียน</p>
            </div>
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-primary-800 mb-4 flex items-center gap-2 border-b border-primary-100 pb-2">
            <Palette className="w-5 h-5" /> การแสดงผล
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-primary-800 mb-1">สีหลักของระบบ</label>
              <div className="flex items-center gap-3">
                <input 
                  type="color" 
                  name="primaryColor"
                  value={formData.primaryColor}
                  onChange={handleChange}
                  className="w-10 h-10 rounded cursor-pointer border-0 p-0"
                />
                <input 
                  type="text" 
                  name="primaryColor"
                  value={formData.primaryColor}
                  onChange={handleChange}
                  className="glass-input flex-1"
                  placeholder="#16a34a"
                  pattern="^#+([a-fA-F0-9]{6}|[a-fA-F0-9]{3})$"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-primary-800 mb-1">ฟอนต์ของระบบ (Google Fonts)</label>
              <select 
                name="fontFamily"
                value={formData.fontFamily || 'Prompt'}
                onChange={handleChange}
                className="glass-select w-full"
              >
                <option value="Prompt">Prompt (ค่าเริ่มต้น)</option>
                <option value="Sarabun">Sarabun</option>
                <option value="Kanit">Kanit</option>
                <option value="Mitr">Mitr</option>
                <option value="Chakra Petch">Chakra Petch</option>
                <option value="Bai Jamjuree">Bai Jamjuree</option>
                <option value="Niramit">Niramit</option>
                <option value="K2D">K2D</option>
                <option value="Mali">Mali</option>
                <option value="Taviraj">Taviraj</option>
              </select>
            </div>
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-primary-800 mb-4 flex items-center gap-2 border-b border-primary-100 pb-2">
            <FileText className="w-5 h-5" /> การกรอกข้อมูลคำขอ
          </h3>
          
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-primary-800 mb-1">ปีการศึกษาปัจจุบัน</label>
                <input 
                  type="text" 
                  name="currentAcademicYear"
                  value={formData.currentAcademicYear || ''}
                  onChange={handleChange}
                  className="glass-input w-full"
                  placeholder="เช่น 2567"
                />
                <p className="text-xs text-gray-500 mt-1">ใช้เป็นค่าเริ่มต้นสำหรับคำขอใหม่</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-primary-800 mb-1">ภาคเรียนปัจจุบัน</label>
                <select 
                  name="currentSemester"
                  value={formData.currentSemester || '1'}
                  onChange={handleChange}
                  className="glass-select w-full"
                >
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">ฤดูร้อน</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">ใช้เป็นค่าเริ่มต้นสำหรับคำขอใหม่</p>
              </div>
            </div>

            <label className="flex items-center gap-3 p-3 bg-white/50 rounded-xl border border-primary-100 cursor-pointer hover:bg-white/80 transition-colors">
              <input 
                type="checkbox" 
                name="requireRefDoc"
                checked={formData.requireRefDoc}
                onChange={handleChange}
                className="w-5 h-5 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
              />
              <div>
                <span className="block font-medium text-gray-800">บังคับกรอก "หนังสืออ้างอิง"</span>
                <span className="text-sm text-gray-500">ผู้ขอต้องกรอกเลขที่หนังสืออ้างอิงเสมอ</span>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 bg-white/50 rounded-xl border border-primary-100 cursor-pointer hover:bg-white/80 transition-colors">
              <input 
                type="checkbox" 
                name="requireLocation"
                checked={formData.requireLocation}
                onChange={handleChange}
                className="w-5 h-5 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
              />
              <div>
                <span className="block font-medium text-gray-800">บังคับกรอก "สถานที่จัดกิจกรรม"</span>
                <span className="text-sm text-gray-500">ผู้ขอระบุสถานที่จัดกิจกรรมเสมอ</span>
              </div>
            </label>
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-primary-800 mb-4 flex items-center gap-2 border-b border-primary-100 pb-2">
            <FileText className="w-5 h-5" /> ลายเซ็นอิเล็กทรอนิกส์ (E-Signature)
          </h3>
          
          <div className="space-y-4">
            <label className="flex items-center gap-3 p-3 bg-white/50 rounded-xl border border-primary-100 cursor-pointer hover:bg-white/80 transition-colors">
              <input 
                type="checkbox" 
                name="enableEsignature"
                checked={formData.enableEsignature || false}
                onChange={handleChange}
                className="w-5 h-5 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
              />
              <div>
                <span className="block font-medium text-gray-800">เปิดใช้งานลายเซ็นอิเล็กทรอนิกส์</span>
                <span className="text-sm text-gray-500">ประทับลายเซ็นลงใน PDF เมื่อพิมพ์คำขอที่อนุมัติแล้ว</span>
              </div>
            </label>

            {formData.enableEsignature && (
              <div className="space-y-4 p-4 bg-primary-50/30 rounded-xl border border-primary-100">
                <div>
                  <label className="block text-sm font-medium text-primary-800 mb-1">ชื่อผู้อนุมัติ</label>
                  <input 
                    type="text" 
                    name="approverName"
                    value={formData.approverName || ''}
                    onChange={handleChange}
                    className="glass-input w-full"
                    placeholder="เช่น นายสมชาย ใจดี"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-primary-800 mb-1">ตำแหน่งผู้อนุมัติ</label>
                  <input 
                    type="text" 
                    name="approverTitle"
                    value={formData.approverTitle || ''}
                    onChange={handleChange}
                    className="glass-input w-full"
                    placeholder="เช่น ผู้อำนวยการโรงเรียน"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-primary-800 mb-1">รูปลายเซ็น (URL หรืออัปโหลดรูปภาพ)</label>
                  <div className="flex flex-col gap-2">
                    <input 
                      type="text" 
                      name="approverSignatureUrl"
                      value={formData.approverSignatureUrl || ''}
                      onChange={handleChange}
                      className="glass-input w-full"
                      placeholder="URL ของรูปลายเซ็น (พื้นหลังโปร่งใส .png จะดีที่สุด)"
                    />
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-500">หรือ</span>
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setFormData(prev => ({ ...prev, approverSignatureUrl: reader.result as string }));
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
                      />
                    </div>
                  </div>
                  {formData.approverSignatureUrl && (
                    <div className="mt-4 p-4 bg-white rounded-xl border border-gray-200 flex justify-center">
                      <img 
                        src={formData.approverSignatureUrl} 
                        alt="ลายเซ็น" 
                        className="max-h-24 object-contain"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <button 
          type="submit" 
          disabled={isSaving}
          className="glass-btn w-full py-3 text-white bg-primary-600 hover:bg-primary-700 font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Save className="w-5 h-5" />
          {isSaving ? 'กำลังบันทึก...' : 'บันทึกการตั้งค่า'}
        </button>
      </form>
    </div>
  );
}
