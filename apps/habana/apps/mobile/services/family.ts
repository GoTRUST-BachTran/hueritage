import { supabase } from "@/lib/supabase";
import type { Family, FamilyMember, FamilyRole } from "@/lib/database.types";

export interface FamilyWithMembers {
  family: Family;
  members: FamilyMember[];
}

export const familyService = {
  async getMyFamilyWithMembers(userId: string): Promise<FamilyWithMembers | null> {
    // 1: Get user's family_id
    const { data: member, error: memberErr } = await supabase
      .from("family_members")
      .select("family_id")
      .eq("user_id", userId)
      .limit(1)
      .single();

    if (memberErr || !member) return null;

    // 2: Get family + all members in parallel
    const [familyRes, membersRes] = await Promise.all([
      supabase.from("families").select("*").eq("id", member.family_id).single(),
      supabase
        .from("family_members")
        .select("*, profiles(*)")
        .eq("family_id", member.family_id)
        .order("joined_at"),
    ]);

    if (familyRes.error || !familyRes.data) return null;

    return {
      family: familyRes.data as Family,
      members: (membersRes.data ?? []) as FamilyMember[],
    };
  },

  async create(name: string, userId: string, role: FamilyRole = "owner") {
    const { data: family, error: famErr } = await supabase
      .from("families")
      .insert({ name })
      .select()
      .single();
    if (famErr) throw famErr;

    const { error: memErr } = await supabase
      .from("family_members")
      .insert({ family_id: family.id, user_id: userId, role });
    if (memErr) throw memErr;

    return family as Family;
  },

  async join(inviteCode: string, userId: string) {
    const { data: target } = await supabase
      .from("families")
      .select("id")
      .eq("invite_code", inviteCode.toUpperCase())
      .single();

    if (!target) throw new Error("Mã mời không hợp lệ");

    const { error } = await supabase
      .from("family_members")
      .insert({ family_id: target.id, user_id: userId, role: "co_parent" as FamilyRole });
    if (error) throw error;

    return target.id;
  },

  async updateName(familyId: string, name: string) {
    const { error } = await supabase.from("families").update({ name }).eq("id", familyId);
    if (error) throw error;
  },

  async generateInviteCode(familyId: string) {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const code = Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
    const { error } = await supabase.from("families").update({ invite_code: code }).eq("id", familyId);
    if (error) throw error;
    return code;
  },

  async removeMember(memberId: string) {
    const { error } = await supabase.from("family_members").delete().eq("id", memberId);
    if (error) throw error;
  },
};
