import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dumbbell, Loader2, Eye, EyeOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AuthPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { signIn, signUp } = useAuth();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "login") {
        const { error } = await signIn(email, password);
        if (error) throw error;
        toast({ title: "ยินดีต้อนรับ!", description: "เข้าสู่ระบบสำเร็จ" });
      } else {
        const { error } = await signUp(email, password, name);
        if (error) throw error;
        toast({ title: "สมัครสมาชิกสำเร็จ!", description: "กรุณาตรวจสอบอีเมลเพื่อยืนยัน" });
      }
    } catch (err: any) {
      toast({ title: "เกิดข้อผิดพลาด", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Panel */}
      <div className="hidden lg:flex flex-1 flex-col justify-center items-center relative overflow-hidden bg-[hsl(220_14%_4%)]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(25_100%_55%_/_0.15)_0%,_transparent_70%)]" />
        <div className="relative z-10 text-center px-12">
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center animate-pulse-glow">
              <Dumbbell className="w-9 h-9 text-primary-foreground" />
            </div>
          </div>
          <h1 className="font-display text-6xl font-black mb-4 text-foreground tracking-tight">
            IRON<span className="text-primary">FIT</span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-sm leading-relaxed">
            ระบบจัดการสมาชิก Gym แบบครบวงจร ติดตามการออกกำลังกาย และบริหารแพ็คเกจสมาชิกได้อย่างง่ายดาย
          </p>
          <div className="mt-10 grid grid-cols-3 gap-6 text-center">
            {[["500+", "สมาชิก"], ["50+", "คลาส/เดือน"], ["3", "แพ็คเกจ"]].map(([num, label]) => (
              <div key={label}>
                <div className="font-display text-3xl font-bold text-primary">{num}</div>
                <div className="text-muted-foreground text-sm mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md animate-fade-in">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <Dumbbell className="w-7 h-7 text-primary" />
            <span className="font-display text-2xl font-bold">IRONFIT</span>
          </div>

          <h2 className="font-display text-4xl font-bold mb-2">
            {mode === "login" ? "เข้าสู่ระบบ" : "สมัครสมาชิก"}
          </h2>
          <p className="text-muted-foreground mb-8">
            {mode === "login" ? "ยินดีต้อนรับกลับมา 💪" : "เริ่มต้นการออกกำลังกายของคุณ"}
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {mode === "signup" && (
              <div className="space-y-1.5">
                <Label htmlFor="name">ชื่อ-นามสกุล</Label>
                <Input
                  id="name"
                  placeholder="กรอกชื่อของคุณ"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="bg-secondary border-border h-12"
                />
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="email">อีเมล</Label>
              <Input
                id="email"
                type="email"
                placeholder="example@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-secondary border-border h-12"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">รหัสผ่าน</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="bg-secondary border-border h-12 pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-base"
            >
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {mode === "login" ? "เข้าสู่ระบบ" : "สมัครสมาชิก"}
            </Button>
          </form>

          <p className="mt-6 text-center text-muted-foreground text-sm">
            {mode === "login" ? "ยังไม่มีบัญชี?" : "มีบัญชีแล้ว?"}
            <button
              onClick={() => setMode(mode === "login" ? "signup" : "login")}
              className="text-primary hover:underline ml-1 font-medium"
            >
              {mode === "login" ? "สมัครสมาชิกใหม่" : "เข้าสู่ระบบ"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
