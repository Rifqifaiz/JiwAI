/**
 * Registri ilustrasi 16 tanaman. Ganti isi berkas per jenis (mis. ./chamomile.tsx)
 * dengan ilustrasi final dari desainer tanpa mengubah PlantAvatar.
 */
import type { PlantCode } from "@/lib/types";
import { bambu } from "./bambu";
import { bungaMatahari } from "./bungaMatahari";
import { chamomile } from "./chamomile";
import { kaktus } from "./kaktus";
import { lavender } from "./lavender";
import { lidahBuaya } from "./lidahBuaya";
import { lidahMertua } from "./lidahMertua";
import { lumut } from "./lumut";
import { melati } from "./melati";
import { mint } from "./mint";
import { monstera } from "./monstera";
import { pakis } from "./pakis";
import type { PlantArt, PlantColors } from "./parts";
import { putriMalu } from "./putriMalu";
import { rosemary } from "./rosemary";
import { sirihGading } from "./sirihGading";
import { sukulen } from "./sukulen";

export const plantArt: Record<PlantCode, PlantArt> = {
  "R-T-H-G": chamomile,
  "R-T-H-U": lavender,
  "R-T-J-G": lidahMertua,
  "R-T-J-U": melati,
  "R-S-H-G": putriMalu,
  "R-S-H-U": sirihGading,
  "R-S-J-G": bungaMatahari,
  "R-S-J-U": mint,
  "L-T-H-G": pakis,
  "L-T-H-U": lumut,
  "L-T-J-G": sukulen,
  "L-T-J-U": rosemary,
  "L-S-H-G": monstera,
  "L-S-H-U": lidahBuaya,
  "L-S-J-G": bambu,
  "L-S-J-U": kaktus,
};

/** Warna dasar (kalem). Per jenis bisa menimpa sebagian. */
export const BASE_COLORS: Omit<PlantColors, "a" | "ad" | "al"> = {
  g: "#8FA375",
  gd: "#6B8158",
  gl: "#B3C29A",
  w: "#FFFDF7",
  y: "#E6C35E",
  br: "#A88C6D",
  st: "#CFC8BA",
  pk: "#E3AFBF",
  bl: "#8FA3CB",
  lil: "#C2B6D8",
  cr: "#F2EAD6",
  or: "#E3A27E",
};

export const colorOverrides: Partial<Record<PlantCode, Partial<PlantColors>>> = {
  "R-T-H-U": { g: "#9DAE8E", gl: "#B9C6AA", gd: "#7E8F70" }, // lavender: abu-hijau
  "R-T-J-G": { a: "#7F9867", g: "#97AB78", gd: "#5E7650" }, // lidah mertua
  "R-T-J-U": { g: "#6E8E5B", gd: "#557447", gl: "#9DB487" }, // melati: hijau mengilap
  "R-S-H-G": { a: "#E4A9BD" }, // putri malu: bunga merah muda
  "R-S-H-U": { g: "#7FA05C", gd: "#62824A" }, // sirih gading
  "R-S-J-G": { a: "#E8C25C", ad: "#D9AC45", br: "#7D5E3D" }, // bunga matahari
  "R-S-J-U": { g: "#7FAA78", gd: "#5F8A5A" }, // mint
  "L-T-H-G": { g: "#7E9466", gl: "#9DB083", gd: "#5E7449" }, // pakis
  "L-T-J-U": { br: "#8C7A5E", g: "#7C9474", gd: "#5E7656" }, // rosemary
  "L-S-H-G": { gd: "#4E683F", gl: "#8FA77E" }, // monstera
  "L-S-J-G": { g: "#8FA766", gl: "#AFC184" }, // bambu
  "L-S-J-U": { pk: "#E7A9A1" }, // kaktus
};
