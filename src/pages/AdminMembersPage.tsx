import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Users, Plus, Search, Pencil, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminMembersPage() {
  const { toast } = useToast();
  const [members, setMembers] = useState<any[]>([]);
  const [plans, setPlans] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [showDialog, setShowDialog] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [form, setForm] = useState({ user_id: "", plan_id: "", start_date: "", end_date: "", status: "active" });

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    const [{ data: m }, { data: p }] = await Promise.all([
      supabase.from("members").select("*, profiles:user_id(name, email), membership_plans:plan_id(name, price)").order("created_at", { ascending: false }),
      supabase.from("membership_plans").select("*").eq("is_active", true),
    ]);
    setMembers(m || []);
    setPlans(p || []);
  };

  const openCreate = () => {
    setEditItem(null);
    const today = new Date().toISOString().split("T")[0];
    setForm({ user_id: "", plan_id: "", start_date: today, end_date: "", status: "active" });
    setShowDialog(true);
  };

  const openEdit = (item: any) => {
    setEditItem(item);
    setForm({ user_id: item.user_id, plan_id: item.plan_id || "", start_date: item.start_date, end_date: item.end_date, status: item.status });
    setShowDialog(true);
  };

  const handleSave = async () => {
    if (!form.plan_id || !form.start_date || !form.end_date) {
      toast({ title: "กรุณากรอกข้อมูลให้ครบ", variant: "destructive" }); return;
    }
    if (editItem) {
      const { error } = await supabase.from("members").update({ plan_id: form.plan_id, start_date: form.start_date, end_date: form.end_date, status: form.status }).eq("id", editItem.id);
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    } else {
      if (!form.user_id) { toast({ title: "กรุณาใส่ User ID", variant: "destructive" }); return; }
      const { error } = await supabase.from("members").insert({ user_id: form.user_id, plan_id: form.plan_id, start_date: form.start_date, end_date: form.end_date, status: form.status });
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    }
    toast({ title: "บันทึกสำเร็จ" });
    setShowDialog(false);
    fetchAll();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("ลบสมาชิกนี้?")) return;
    await supabase.from("members").delete().eq("id", id);
    toast({ title: "ลบสำเร็จ" });
    fetchAll();
  };

  const filtered = members.filter(m =>
    (m.profiles?.name || "").toLowerCase().includes(search.toLowerCase()) ||
    (m.profiles?.email || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-4xl font-bold mb-1">จัดการสมาชิก</h1>
          <p className="text-muted-foreground">CRUD สมาชิกทั้งหมดในระบบ</p>
        </div>
        <Button onClick={openCreate} className="bg-primary hover:bg-primary/90 text-primary-foreground">
          <Plus size={16} className="mr-2" /> เพิ่มสมาชิก
        </Button>
      </div>

      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="ค้นหาสมาชิก..." value={search} onChange={e => setSearch(e.target.value)}
          className="pl-9 bg-secondary border-border" />
      </div>

      <div className="gym-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                {["สมาชิก", "แพ็คเกจ", "วันเริ่ม", "วันหมด", "สถานะ", ""].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((m) => (
                <tr key={m.id} className="border-b border-border last:border-0 hover:bg-secondary/40 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs">
                        {(m.profiles?.name || m.profiles?.email || "?")[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{m.profiles?.name || "—"}</p>
                        <p className="text-xs text-muted-foreground">{m.profiles?.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm">{m.membership_plans?.name || "—"}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{m.start_date}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{m.end_date}</td>
                  <td className="px-4 py-3">
                    <span className={m.status === "active" ? "badge-active" : m.status === "expired" ? "badge-expired" : "badge-pending"}>
                      {m.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(m)} className="h-7 w-7 text-muted-foreground hover:text-foreground">
                        <Pencil size={13} />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(m.id)} className="h-7 w-7 text-destructive hover:text-destructive">
                        <Trash2 size={13} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground text-sm">ไม่พบข้อมูล</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">{editItem ? "แก้ไขสมาชิก" : "เพิ่มสมาชิกใหม่"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {!editItem && (
              <div className="space-y-1.5">
                <Label>User ID</Label>
                <Input placeholder="UUID ของ user" value={form.user_id} onChange={e => setForm({ ...form, user_id: e.target.value })}
                  className="bg-secondary border-border" />
              </div>
            )}
            <div className="space-y-1.5">
              <Label>แพ็คเกจ</Label>
              <Select value={form.plan_id} onValueChange={v => {
                const plan = plans.find(p => p.id === v);
                const end = plan ? new Date(new Date(form.start_date).getTime() + plan.duration_days * 86400000).toISOString().split("T")[0] : form.end_date;
                setForm({ ...form, plan_id: v, end_date: end });
              }}>
                <SelectTrigger className="bg-secondary border-border">
                  <SelectValue placeholder="เลือกแพ็คเกจ" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  {plans.map(p => <SelectItem key={p.id} value={p.id}>{p.name} - ฿{p.price}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>วันเริ่ม</Label>
                <Input type="date" value={form.start_date} onChange={e => setForm({ ...form, start_date: e.target.value })}
                  className="bg-secondary border-border" />
              </div>
              <div className="space-y-1.5">
                <Label>วันหมด</Label>
                <Input type="date" value={form.end_date} onChange={e => setForm({ ...form, end_date: e.target.value })}
                  className="bg-secondary border-border" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>สถานะ</Label>
              <Select value={form.status} onValueChange={v => setForm({ ...form, status: v })}>
                <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-card border-border">
                  {["active", "expired", "cancelled", "pending"].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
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
