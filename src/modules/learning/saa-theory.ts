import { saaCertificationId } from "../certifications/catalog";
import { getLearningContent } from "./content-registry";

export type { TheoryLesson, TheoryModule } from "./domain";

export const saaTheoryModules = getLearningContent(saaCertificationId).modules;
