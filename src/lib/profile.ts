import data from "../../profile-data.json";

export interface Project {
  name: string;
  description: string;
  repo: string;
  demo?: string;
  stack: string[];
}

export const profile = data.profile;
export const projects = data.projects as Project[];
export const experience = data.experience;
export const education = data.education;
export const skills = data.skills;
export const languages = data.languages;
export const awards = data.awards;
