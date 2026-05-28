// Mock Doctena import — Luxembourg-style names
export interface DoctenaAppointment {
  external_id: string;
  patient: {
    name: string;
    dob: string;
    gender: "Male" | "Female";
    mobile: string;
    address: string;
  };
  doctor: string;
  scheduled_at: string;
}

const SAMPLES: DoctenaAppointment[] = [
  {
    external_id: "DCT-1042",
    patient: { name: "Léa Hoffmann", dob: "1991-03-14", gender: "Female", mobile: "+352 661 234 891", address: "12 Rue de la Gare, Luxembourg-Ville" },
    doctor: "Dr. Marc Weber",
    scheduled_at: new Date(Date.now() + 30 * 60_000).toISOString(),
  },
  {
    external_id: "DCT-1043",
    patient: { name: "Julien Reuter", dob: "1978-11-02", gender: "Male", mobile: "+352 691 553 002", address: "5 Avenue Pasteur, Esch-sur-Alzette" },
    doctor: "Dr. Marc Weber",
    scheduled_at: new Date(Date.now() + 60 * 60_000).toISOString(),
  },
  {
    external_id: "DCT-1044",
    patient: { name: "Anouk Schmitz", dob: "1985-06-21", gender: "Female", mobile: "+352 621 887 410", address: "23 Boulevard Royal, Luxembourg" },
    doctor: "Dr. Marc Weber",
    scheduled_at: new Date(Date.now() + 90 * 60_000).toISOString(),
  },
  {
    external_id: "DCT-1045",
    patient: { name: "Pierre Mertens", dob: "1962-01-09", gender: "Male", mobile: "+352 671 220 334", address: "8 Rue Notre-Dame, Differdange" },
    doctor: "Dr. Marc Weber",
    scheduled_at: new Date(Date.now() + 120 * 60_000).toISOString(),
  },
];

export async function fetchMockDoctena(): Promise<DoctenaAppointment[]> {
  await new Promise((r) => setTimeout(r, 600));
  // Pick 2 random ones each time
  const shuffled = [...SAMPLES].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 2).map((a, i) => ({
    ...a,
    external_id: `${a.external_id}-${Date.now().toString().slice(-4)}${i}`,
  }));
}
