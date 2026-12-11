import type { Person } from "@/types";

export const MANAGER: Person = {
  id: "mgr-01",
  name: "Sarah Jenkins",
  title: "Engineering Manager",
  department: "Engineering",
};

export const EMPLOYEES: Person[] = [
  {
    id: "emp-01",
    name: "Priya Raman",
    title: "Senior Frontend Engineer",
    department: "Engineering",
  },
  {
    id: "emp-02",
    name: "Mateo Alvarez",
    title: "Backend Engineer",
    department: "Engineering",
  },
  {
    id: "emp-03",
    name: "Chinedu Okafor",
    title: "Staff Engineer",
    department: "Engineering",
  },
  {
    id: "emp-04",
    name: "Wei Zhang",
    title: "Platform Engineer",
    department: "Engineering",
  },
  {
    id: "emp-05",
    name: "Aisha Rahman",
    title: "QA Engineer",
    department: "Engineering",
  },
  {
    id: "emp-06",
    name: "Lukas Novak",
    title: "Mobile Engineer",
    department: "Engineering",
  },
  {
    id: "emp-07",
    name: "Yuki Tanaka",
    title: "Data Engineer",
    department: "Engineering",
  },
  {
    id: "emp-08",
    name: "Amara Diallo",
    title: "Product Designer",
    department: "Design",
  },
  {
    id: "emp-09",
    name: "Sofia Rossi",
    title: "UX Researcher",
    department: "Design",
  },
  {
    id: "emp-10",
    name: "Jae-won Kim",
    title: "Visual Designer",
    department: "Design",
  },
  {
    id: "emp-11",
    name: "Noor Haddad",
    title: "Design Systems Lead",
    department: "Design",
  },
  {
    id: "emp-12",
    name: "Daniel Cohen",
    title: "Senior Product Manager",
    department: "Product",
  },
  {
    id: "emp-13",
    name: "Fatima Al-Sayed",
    title: "Product Manager",
    department: "Product",
  },
  {
    id: "emp-14",
    name: "Rohan Mehta",
    title: "Product Analyst",
    department: "Product",
  },
  {
    id: "emp-15",
    name: "Elena Petrova",
    title: "Technical Program Manager",
    department: "Product",
  },
  {
    id: "emp-16",
    name: "Tunde Adeyemi",
    title: "Operations Lead",
    department: "Operations",
  },
  {
    id: "emp-17",
    name: "Camila Duarte",
    title: "People Operations Partner",
    department: "Operations",
  },
  {
    id: "emp-18",
    name: "Hiroshi Sato",
    title: "Finance Analyst",
    department: "Operations",
  },
  {
    id: "emp-19",
    name: "Grace Mwangi",
    title: "Customer Support Lead",
    department: "Operations",
  },
  {
    id: "emp-20",
    name: "Omar Farouk",
    title: "IT Administrator",
    department: "Operations",
  },
];

export const PEOPLE: Person[] = [MANAGER, ...EMPLOYEES];
