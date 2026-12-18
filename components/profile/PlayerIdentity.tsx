import Link from "next/link";
import { ArrowUpRight, Camera } from "lucide-react";
import type { GetMeResponse } from "@/lib/redux/features/users/usersApiSlice";
import { ProfileAvatar } from "./ProfileAvatar";
import s from "./profile.module.css";

export function PlayerIdentity({ user, onEdit }: { user?: GetMeResponse; onEdit: () => void }) {
  const name = user?.profile?.displayName;
  return (
    <div className={s.identity}>
      <button type="button" onClick={onEdit} aria-label="Edit profile picture">
        <ProfileAvatar
          avatarUrl={user?.profile?.avatarUrl}
          label={name || "Player"}
          className="size-full rounded-full"
          fallbackClassName="bg-[#baf4e8] text-[#101d30] text-2xl"
        />
        <Camera size={27} aria-hidden />
      </button>
      <div>
        <strong>{name || "Player"}</strong>
        {user?.id && <Link href={`/players/${user.id}`}>View public profile <ArrowUpRight size={16} /></Link>}
      </div>
      {user?.skillTier && <div><small>Tier</small><b>{user.skillTier}</b></div>}
      {name && <div><small>Rank points</small><b>{(user?.rankPoints ?? 0).toLocaleString()}</b></div>}
    </div>
  );
}
