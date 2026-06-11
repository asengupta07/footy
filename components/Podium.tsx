"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Avatar from "@/components/Avatar";

export interface PodiumEntry {
  username: string;
  displayName: string;
  avatarGradient: string;
  title: string;
  total: number;
  exactCount: number;
}

const HEIGHTS = [148, 110, 86]; // 1st, 2nd, 3rd
const COLORS = ["text-gold", "text-foreground", "text-[#cd7f32]"];
const LABELS = ["the goat (for now)", "so close", "podium merchant"];

export default function Podium({ top3 }: { top3: PodiumEntry[] }) {
  if (top3.length === 0) {
    return (
      <div className="glass p-10 text-center text-muted">
        the table is empty. points drop when the first whistle does.
      </div>
    );
  }

  // visual order: 2nd, 1st, 3rd
  const order = [top3[1], top3[0], top3[2]].filter(Boolean);

  return (
    <div className="flex items-end justify-center gap-3 sm:gap-6">
      {order.map((entry) => {
        const place = top3.indexOf(entry); // 0-based
        return (
          <motion.div
            key={entry.username}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 * (2 - place), type: "spring", stiffness: 120, damping: 14 }}
            className="flex flex-col items-center w-28 sm:w-36"
          >
            <Link
              href={`/profile/${entry.username}`}
              className="flex flex-col items-center group"
            >
              <Avatar
                name={entry.displayName}
                gradientId={entry.avatarGradient}
                size={place === 0 ? 72 : 56}
                className={place === 0 ? "pulse-glow" : ""}
              />
              <span className="mt-2 font-display font-bold text-sm sm:text-base text-center leading-tight group-hover:text-pitch transition-colors">
                {entry.displayName}
              </span>
              <span className="text-[11px] text-muted italic">{entry.title}</span>
            </Link>
            <span className={`font-display font-bold text-2xl mt-1 tabular-nums ${COLORS[place]}`}>
              {entry.total}
            </span>
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: HEIGHTS[place] }}
              transition={{ delay: 0.1, duration: 0.6, ease: "easeOut" }}
              className={`w-full rounded-t-xl border border-white/10 border-b-0 mt-2 flex items-start justify-center pt-2 ${
                place === 0
                  ? "bg-gradient-to-b from-gold/30 to-gold/5"
                  : place === 1
                    ? "bg-gradient-to-b from-white/15 to-white/5"
                    : "bg-gradient-to-b from-[#cd7f32]/25 to-[#cd7f32]/5"
              }`}
            >
              <span className="font-display font-bold text-3xl opacity-60">{place + 1}</span>
            </motion.div>
            <span className="text-[10px] text-muted font-mono mt-1.5 text-center">
              {LABELS[place]}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}
