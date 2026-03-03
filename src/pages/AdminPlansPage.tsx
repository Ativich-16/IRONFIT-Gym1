import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Dumbbell } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminPlansPage() {
  const { toast } = useToast();
  const [plans, setPlans] = useState<any[]>([]);
  const [showDialog, setShowDialog] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [form, setForm] = useState({ name: "", description: "", price: "", duration_days: "30", features: "", is_active: true });

  useEffect(() => { fetchPlans(); }, []);

  const fetchPlans = async () => {
    const { data } = await supabase.from("membership_plans").select("*").order("price");
    setPlans(data || []);
  };

  const openCreate = () => {
    setEditItem(null);
    setForm({ name: "", description: "", price: "", duration_days: "30", features: "", is_active: true });
    setShowDialog(true);
  };

  const openEdit = (item: any) => {
    setEditItem(item);
    setForm({ name: item.name, description: item.description || "", price: item.price.toString(), duration_days: item.duration_days.toString(), features: (item.features || []).join("\n"), is_active: item.is_active });
    setShowDialog(true);
  };

  const handleSave = async () => {
    const payload = {
      name: form.name,
      description: form.description,
      price: parseFloat(form.price),
      duration_days: parseInt(form.duration_days),
      features: form.features.split("\n").filter(f => f.trim()),
      is_active: form.is_active,
    };
    if (editItem) {
      const { error } = await supabase.from("membership_plans").update(payload).eq("id", editItem.id);
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    } else {
      const { error } = await supabase.from("membership_plans").insert(payload);
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    }
    toast({ title: "บันทึกสำเร็จ" });
    setShowDialog(false);
    fetchPlans();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("ลบแพ็คเกจนี้?")) return;
    await supabase.from("membership_plans").delete().eq("id", id);
    toast({ title: "ลบสำเร็จ" });
    fetchPlans();
  };

  const toggleActive = async (item: any) => {
    await supabase.from("membership_plans").update({ is_active: !item.is_active }).eq("id", item.id);
    fetchPlans();
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-4xl font-bold mb-1">จัดการแพ็คเกจ</h1>
          <p className="text-muted-foreground">เพิ่ม แก้ไข ลบแพ็คเกจสมาชิก</p>
        </div>
        <Button onClick={openCreate} className="bg-primary hover:bg-primary/90 text-primary-foreground">
          <Plus size={16} className="mr-2" /> เพิ่มแพ็คเกจ
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {plans.map((plan) => (
          <div key={plan.id} className={`gym-card p-5 ${!plan.is_active ? "opacity-60" : ""}`}>
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                <Dumbbell size={18} className="text-primary" />
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" onClick={() => openEdit(plan)} className="h-7 w-7 text-muted-foreground hover:text-foreground">
                  <Pencil size={13} />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(plan.id)} className="h-7 w-7 text-destructive hover:text-destructive">
                  <Trash2 size={13} />
                </Button>
              </div>
            </div>
            <h3 className="font-display text-xl font-bold mb-1">{plan.name}</h3>
            <p className="text-muted-foreground text-sm mb-3">{plan.description}</p>
            <div className="flex items-end gap-1 mb-3">
              <span className="font-display text-3xl font-black text-primary">฿{plan.price.toLocaleString()}</span>
              <span className="text-muted-foreground text-sm pb-0.5">/{plan.duration_days} วัน</span>
            </div>
            <div className="flex items-center justify-between">
              <span className={plan.is_active ? "badge-active" : "badge-expired"}>{plan.is_active ? "Active" : "Inactive"}</span>
              <button onClick={() => toggleActive(plan)} className="text-xs text-muted-foreground hover:text-foreground underline">
                {plan.is_active ? "ปิด" : "เปิด"}ใช้งาน
              </button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">{editItem ? "แก้ไขแพ็คเกจ" : "เพิ่มแพ็คเกจใหม่"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>ชื่อแพ็คเกจ</Label>
              <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Basic, Pro, Premium..." className="bg-secondary border-border" />
            </div>
            <div className="space-y-1.5">
              <Label>รายละเอียด</Label>
              <Input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="bg-secondary border-border" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>ราคา (บาท)</Label>
                <Input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} className="bg-secondary border-border" />
              </div>
              <div className="space-y-1.5">
                <Label>จำนวนวัน</Label>
                <Input type="number" value={form.duration_days} onChange={e => setForm({ ...form, duration_days: e.target.value })} className="bg-secondary border-border" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>สิทธิพิเศษ (1 บรรทัด = 1 ข้อ)</Label>
              <Textarea value={form.features} onChange={e => setForm({ ...form, features: e.target.value })}
                rows={4} className="bg-secondary border-border resize-none" placeholder="เข้าใช้งานได้ทุกวัน&#10;คลาสกลุ่มไม่จำกัด" />
            </div>
            <div className="flex gap-3 pt-2">
              <Button variant="outline" onClick={() => setShowDialog(false)} className="flex-1 border-border">ยกเลิก</Button>
              <Button onClick={handleSave} className="flex-1 bg-primary text-primary-foreground">บันทึก</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
