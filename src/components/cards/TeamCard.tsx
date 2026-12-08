import Image from "next/image";
import { TeamMember } from "@/types";
import { cn } from "@/lib/utils";

interface TeamCardProps {
  member: TeamMember;
  className?: string;
}

export function TeamCard({ member, className }: TeamCardProps) {
  return (
    <article className={cn("group flex flex-col", className)}>
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-bg-warm">
        <Image
          src={member.photo}
          alt={`${member.name}, ${member.designation}`}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      </div>

      <div className="mt-5 border-t border-border-subtle pt-4">
        <h3 className="font-editorial text-2xl font-normal text-text-primary">
          {member.name}
        </h3>
        <p className="mt-1 text-xs font-medium uppercase tracking-[0.16em] text-accent-gold">
          {member.designation}
        </p>
        {member.biography && (
          <p className="mt-3 text-sm leading-relaxed text-text-secondary">
            {member.biography}
          </p>
        )}
      </div>
    </article>
  );
}
