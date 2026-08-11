import type { Course } from "../types";
import { codebase } from "./codebase";
import { weekend } from "./weekend";
import { protocol } from "./protocol";
import { year1 } from "./year1";
import { year2 } from "./year2";
import { year3 } from "./year3";
import { year4 } from "./year4";
import { year5 } from "./year5";

export const COURSES: Course[] = [
  codebase,
  weekend,
  protocol,
  year1,
  year2,
  year3,
  year4,
  year5
].sort((a, b) => a.order - b.order);
