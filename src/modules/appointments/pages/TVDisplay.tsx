import { useClinic } from "@/store/clinicStore";

export default function TVDisplay() {
  const { appointments, patients } = useClinic();
  const today = new Date().toISOString().slice(0, 10);
  const list = appointments.filter((a) => a.scheduledAt.slice(0, 10) === today).sort((a, b) => a.token - b.token);
  const calling = list.find((a) => a.status === "Calling") || list.find((a) => a.status === "In Progress");
  const next = list.find((a) => a.status === "Waiting");

  return (
    <div className="-m-6 min-h-[calc(100vh-3.5rem)]" style={{ background: "var(--gradient-primary)" }}>
      <div className="max-w-6xl mx-auto p-10 text-white">
        <div className="flex items-center justify-between mb-10">
          <div>
            <div className="text-sm uppercase tracking-[0.3em] text-white/70">Luxe Health · Luxembourg</div>
            <div className="text-3xl font-semibold mt-1">Patient Display</div>
          </div>
          <div className="text-right text-sm text-white/70">{new Date().toLocaleString("fr-LU")}</div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white/15 backdrop-blur p-8">
            <div className="text-xs uppercase tracking-widest text-white/70">Now calling</div>
            {calling ? (
              <>
                <div className="text-7xl font-bold mt-3">#{calling.token}</div>
                <div className="text-2xl mt-3">{patients.find((x) => x.id === calling.patientId)?.name}</div>
                <div className="text-white/80 mt-1">Room with {calling.doctor}</div>
              </>
            ) : <div className="text-2xl mt-6 text-white/70">—</div>}
          </div>
          <div className="rounded-2xl bg-white/10 p-8">
            <div className="text-xs uppercase tracking-widest text-white/70">Up next</div>
            {next ? (
              <>
                <div className="text-5xl font-semibold mt-3">#{next.token}</div>
                <div className="text-xl mt-3">{patients.find((x) => x.id === next.patientId)?.name}</div>
              </>
            ) : <div className="text-xl mt-6 text-white/70">—</div>}
          </div>
        </div>

        <div className="mt-8 rounded-2xl bg-white/10 p-6">
          <div className="text-xs uppercase tracking-widest text-white/70 mb-3">Queue</div>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
            {list.map((a) => {
              const tone =
                a.status === "Completed" ? "bg-white/10 text-white/40 line-through" :
                a.status === "Calling" || a.status === "In Progress" ? "bg-white text-primary" :
                "bg-white/20";
              return <div key={a.id} className={`rounded-lg py-3 text-center font-semibold ${tone}`}>#{a.token}</div>;
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
