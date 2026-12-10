import { cn } from "@avenue/ui";
import Image from "next/image";

type Props = { profile: { firstName: string; lastName: string; avatar: string }; size: number; className?: string; priority?: boolean };

/** Decorative: the candidate's name is always written next to it or on its control. */
export function Avatar({ profile, size, className, priority }: Props) {
  const box = cn("shrink-0 rounded-full object-cover", className);
  if (!profile.avatar)
    return (
      <span aria-hidden="true" className={cn(box, "inline-flex items-center justify-center bg-navy font-medium text-white")} style={{ width: size, height: size, fontSize: size / 2.8 }}>
        {profile.firstName.charAt(0)}
        {profile.lastName.charAt(0)}
      </span>
    );
  // A photo picked in this demonstration is a local object URL, which cannot be optimised.
  return <Image src={profile.avatar} alt="" width={size} height={size} priority={priority} unoptimized={profile.avatar.startsWith("blob:")} className={box} style={{ width: size, height: size }} />;
}
