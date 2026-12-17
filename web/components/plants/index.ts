/**
 * Registri ilustrasi 16 tanaman tanpa pot. Ganti isi berkas per jenis (mis. ./chamomile.tsx)
 * tanpa mengubah PlantAvatar.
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

/** Warna dasar (kalem & hangat). Per jenis menimpa sebagian agar mudah dibedakan sekilas. */
export const BASE_COLORS: Omit<PlantColors, "a" | "ad" | "al"> = {
  g: "#8AA370",
  gd: "#60784D",
  gl: "#B3C699",
  w: "#FFFDF8",
  y: "#ECC85C",
  br: "#B28E69",
  st: "#CCC4B6",
  pk: "#E7A9BD",
  bl: "#8EA6D8",
  lil: "#C2B1DC",
  cr: "#F4ECE0",
  or: "#E7996D",
  ln: "#CFC8B8",
};

export const colorOverrides: Partial<Record<PlantCode, Partial<PlantColors>>> = {
  "R-T-H-G": { y: "#F0CC60", ad: "#DFB23E", g: "#8FA874", gd: "#5E784A", ln: "#CCC3AE" }, // chamomile
  "R-T-H-U": { a: "#B8A6D6", ad: "#8F7BB6", al: "#D7CBEB", g: "#93A98C", gl: "#B7C8B0", gd: "#6C8265" }, // lavender
  "R-T-J-G": { a: "#8EAA75", g: "#6E8B5B", gd: "#4D683F", gl: "#B5C99A", y: "#EBD573" }, // lidah mertua
  "R-T-J-U": { a: "#FFFDF8", ad: "#EDE8DA", g: "#5D8353", gd: "#40613A", gl: "#8BB07B", cr: "#F7EECA", ln: "#C5C2B2" }, // melati
  "R-S-H-G": { a: "#E7A6BC", ad: "#CF839E", al: "#F6CEDC", pk: "#F0B9CB", g: "#85A46E", gd: "#5E7B4B", gl: "#A9C292" }, // putri malu
  "R-S-H-U": { a: "#DCE187", ad: "#C2C967", al: "#EEF0B4", g: "#7FA55B", gd: "#587C3E", gl: "#9DC078" }, // sirih gading
  "R-S-J-G": { a: "#F3C646", ad: "#DC9A28", al: "#FCE184", br: "#D59854", st: "#8D5626", g: "#739E53", gd: "#4B7334" }, // bunga matahari
  "R-S-J-U": { a: "#7DC094", ad: "#569A70", al: "#BBE3C8", g: "#6BB084", gd: "#47825E", gl: "#9ED4B0", lil: "#C4B1DF" }, // mint
  "L-T-H-G": { a: "#8FAE6E", g: "#78985A", gl: "#B2C98A", gd: "#516F3C" }, // pakis
  "L-T-H-U": { a: "#91A159", ad: "#708041", al: "#B9C67E", g: "#A6B56B", gd: "#5C6B35", st: "#CBC3B4", ln: "#B5ADA0", or: "#EA9A64" }, // lumut
  "L-T-J-G": { a: "#9EC2B5", ad: "#799F92", al: "#C4DDD3", g: "#8AB2A4", gd: "#5F8478", pk: "#E5A1AC", or: "#EC9A72" }, // sukulen
  "L-T-J-U": { a: "#74927B", ad: "#57745F", al: "#A4BFA9", g: "#6E8D75", gd: "#4E6A55", gl: "#96B29C", br: "#927557", bl: "#8EA8DF" }, // rosemary
  "L-S-H-G": { a: "#7AA466", ad: "#4D6F41", al: "#A4C692", g: "#5E844F", gd: "#3A5731", gl: "#8FB27D" }, // monstera
  "L-S-H-U": { a: "#93BB85", ad: "#719B66", al: "#BDDAB0", g: "#82AC76", gd: "#4E7445", or: "#EC8B5B", y: "#F4C852" }, // lidah buaya
  "L-S-J-G": { a: "#B8C970", ad: "#96AC52", al: "#D7E2A0", g: "#8FA957", gd: "#627B3B", gl: "#B4C87B" }, // bambu
  "L-S-J-U": { a: "#75955F", ad: "#5A7848", al: "#9CB984", gd: "#466038", pk: "#ED928E" }, // kaktus
};
