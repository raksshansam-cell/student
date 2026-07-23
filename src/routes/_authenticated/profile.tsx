import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getProfile, updateProfile } from "@/lib/tasks";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { z } from "zod";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({ meta: [{ title: "Profile — StudyFlow" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["profile"], queryFn: getProfile });
  const [name, setName] = useState("");

  useEffect(() => {
    if (data?.profile) setName(data.profile.full_name);
  }, [data]);

  const saveName = useMutation({
    mutationFn: () => updateProfile(name),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["profile"] }); toast.success("Profile updated"); },
    onError: (e: any) => toast.error(e?.message ?? "Failed to save"),
  });

  const [pwd, setPwd] = useState("");
  const [pwd2, setPwd2] = useState("");
  const [pwdLoading, setPwdLoading] = useState(false);

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    const parsed = z.string().min(8, "Password must be at least 8 characters").max(72).safeParse(pwd);
    if (!parsed.success) return toast.error(parsed.error.issues[0].message);
    if (pwd !== pwd2) return toast.error("Passwords don't match");
    setPwdLoading(true);
    const { error } = await supabase.auth.updateUser({ password: pwd });
    setPwdLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Password updated");
    setPwd(""); setPwd2("");
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">Profile</h1>
        <p className="text-sm text-muted-foreground">Manage your account information.</p>
      </div>

      <Card>
        <CardHeader><CardTitle className="font-display">Account info</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label>Email</Label>
            <Input value={data?.email ?? ""} disabled />
          </div>
          <div className="space-y-1.5">
            <Label>Full name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} disabled={isLoading} />
          </div>
          <Button onClick={() => saveName.mutate()} disabled={saveName.isPending} className="gradient-violet border-0 text-white hover:opacity-90">
            {saveName.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save changes"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="font-display">Change password</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={changePassword} className="space-y-4">
            <div className="space-y-1.5">
              <Label>New password</Label>
              <Input type="password" value={pwd} onChange={(e) => setPwd(e.target.value)} minLength={8} required />
            </div>
            <div className="space-y-1.5">
              <Label>Confirm new password</Label>
              <Input type="password" value={pwd2} onChange={(e) => setPwd2(e.target.value)} required />
            </div>
            <Button type="submit" disabled={pwdLoading} className="gradient-violet border-0 text-white hover:opacity-90">
              {pwdLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Update password"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}